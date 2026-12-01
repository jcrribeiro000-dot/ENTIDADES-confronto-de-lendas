/* =================================================================
 * calendario-tematico.js — V203 + V204 (Calendário de Anhangá)
 * -----------------------------------------------------------------
 * • 1 missão por dia, igual para todos os jogadores (seed da data)
 * • recompensa diária sorteada pela data (nunca fixa)
 * • grade MENSAL: todos os dias do mês (28/29/30/31) em uma tela
 * • concluir todos os dias do mês → baú com roleta + resgate manual
 * • dias perdidos não podem refeitos; progresso SEMANAL para a aura
 * • versão visível no perfil do jogador
 *
 * Carregado por último em index.html. Não edita aldeia.js, historia.js
 * nem os arquivos de combate: apenas embrulha saveStoryProgress().
 * ================================================================= */
(function () {
    'use strict';
    if (window._calendarioTematicoV203) return;
    window._calendarioTematicoV203 = true;

    // Versão dinâmica: versao-jogo.js lê o valor real do sw.js.
    function versao() {
        if (typeof window.getVersaoJogo === 'function') return window.getVersaoJogo();
        if (typeof window.VERSAO_JOGO === 'string') return window.VERSAO_JOGO;
        return 'v211';
    }
    const VERSAO = versao(); // apenas para o log de boot
    const DIAS_PARA_BAU = 30; // legado: apenas para saves antigos já migrados
    const DIAS_PARA_AURA = 7;

    // ─────────────────────────────────────────────────────────────
    // MISSÕES — todas sempre atingíveis, nada de "subir nível" ou
    // "resgatar conquista" (podem esgotar) e nada de boss fixo.
    // ─────────────────────────────────────────────────────────────
    const MISSOES = [
        { id: 'atos2',   tipo: 'inimigos', meta: 2, texto: 'Derrote 2 inimigos nos atos',              icone: '⚔️' },
        { id: 'atos3',   tipo: 'inimigos', meta: 3, texto: 'Derrote 3 inimigos nos atos',              icone: '⚔️' },
        { id: 'atos5',   tipo: 'inimigos', meta: 5, texto: 'Derrote 5 inimigos nos atos',              icone: '⚔️' },
        { id: 'boss1',   tipo: 'boss',     meta: 1, texto: 'Derrote 1 boss (ato ou evento)',           icone: '👹' },
        { id: 'todos3',  tipo: 'qualquer', meta: 3, texto: 'Derrote 3 inimigos em qualquer conteúdo',  icone: '💀' },
        { id: 'todos5',  tipo: 'qualquer', meta: 5, texto: 'Derrote 5 inimigos em qualquer conteúdo',  icone: '💀' },
        { id: 'todos8',  tipo: 'qualquer', meta: 8, texto: 'Derrote 8 inimigos em qualquer conteúdo',  icone: '💀' },
        { id: 'craft1',  tipo: 'craft',    meta: 1, texto: 'Crie 1 arma em qualquer ato',              icone: '🔨' },
        { id: 'ato3',    tipo: 'ato',      meta: 3, texto: 'Derrote 3 inimigos de um mesmo ato',       icone: '🗺️' },
    ];

    // ─────────────────────────────────────────────────────────────
    // RECOMPENSAS DIÁRIAS — sorteadas pela data. Materiais sempre
    // em quantidade (10 ou 20), nunca 1.
    // ─────────────────────────────────────────────────────────────
    const MAT_COMUNS = ['espinho', 'couro_anta', 'garra_onca', 'escama_brilhante', 'flor_boto'];
    const MAT_RAROS = ['chifre_ancestral', 'garra_lendaria', 'escama_dourada'];

    const RECOMPENSAS = [
        { peso: 22, ouro: 600,  xp: 150, ess: 100, qtd: 10, texto: '600 ouro · 150 XP · 100 essência · 10 materiais' },
        { peso: 18, ouro: 800,  xp: 120, ess: 60,  qtd: 20, texto: '800 ouro · 120 XP · 60 essência · 20 materiais' },
        { peso: 12, ouro: 500,  xp: 0,   ess: 0,   qtd: 10, chave: 1, texto: '1 chave · 500 ouro · 10 materiais' },
        { peso: 12, ouro: 600,  xp: 0,   ess: 200, qtd: 20, texto: '200 essência · 600 ouro · 20 materiais' },
        { peso: 10, ouro: 2000, xp: 100, ess: 0,   qtd: 20, texto: '2.000 ouro · 100 XP · 20 materiais' },
        { peso: 10, ouro: 0,    xp: 0,   ess: 150, qtd: 10, raro: 1, texto: '150 essência · 1 material raro · 10 materiais' },
        { peso: 10, ouro: 700,  xp: 350, ess: 0,   qtd: 10, texto: '350 XP · 700 ouro · 10 materiais' },
        { peso: 5,  ouro: 500,  xp: 0,   ess: 0,   qtd: 10, nucleo: 1, texto: '1 Núcleo do Abismo · 500 ouro · 10 materiais' },
        { peso: 1,  ouro: 0,    xp: 0,   ess: 0,   qtd: 10, item: 1, texto: '1 item de evento antigo · 10 materiais' },
    ];

    // ─────────────────────────────────────────────────────────────
    // BAÚ — sem material de craft (decisão do usuário).
    // ─────────────────────────────────────────────────────────────
    const PREMIOS_BAU = [
        { id: 'ess5000',  peso: 24, nome: '5.000 essência sombria', icone: '🖤' },
        { id: 'chaves10', peso: 20, nome: '10 chaves do Sete Selados', icone: '🔑' },
        { id: 'nucleos3', peso: 16, nome: '3 Núcleos do Abismo', icone: '💀' },
        { id: 'arma',     peso: 13, nome: '1 arma de evento/ato', icone: '⚔️' },
        { id: 'amuleto',  peso: 11, nome: '1 amuleto de ato/Nações', icone: '📿' },
        { id: 'ess2000',  peso: 10, nome: '2.000 essência + 1.000 ouro', icone: '✨' },
        { id: 'coracao',  peso: 3,  nome: 'Coração do Vazio', icone: '🕳️' },
        { id: 'ess7500',  peso: 2,  nome: '7.500 essência sombria', icone: '💜' },
        { id: 'ess10000', peso: 1,  nome: '10.000 essência sombria (JACKPOT)', icone: '🏆' },
    ];

    // ─────────────────────────────────────────────────────────────
    // SAVE
    // ─────────────────────────────────────────────────────────────
    function garantirCheckin() {
        if (typeof STORY_PROGRESS === 'undefined' || !STORY_PROGRESS) return null;
        let c = STORY_PROGRESS.checkin;
        if (!c || c.versao !== 1) {
            c = {
                versao: 1,
                diaAtual: null,
                missao: null,
                diarias: 0,
                recompensa: null,
                recompensaCreditada: false,
                recompensaPendente: false,
                resgatadaEm: null,
                ba: null,
                semanas: {},
                auras: [],
                atos: {},
                atosDia: null,
                historico: [],
                meses: {},
                calendarioMensalV235: true,
            };
            STORY_PROGRESS.checkin = c;
        }
        c.semanas = c.semanas || {};
        c.auras = Array.isArray(c.auras) ? c.auras : [];
        c.atos = c.atos || {};
        c.historico = Array.isArray(c.historico) ? c.historico : [];
        c.meses = c.meses || {};
        // Saves antigos continuam com o baú que já tinham; novos baús são mensais.
        if (c.calendarioMensalV235 !== true) c.calendarioMensalV235 = true;
        migrarHistoricoParaMeses(c);
        if (typeof c.recompensaPendente !== 'boolean') {
            // Compatibilidade: saves antigos com missão concluída e não creditada.
            c.recompensaPendente = !!(c.recompensaCreditada === false && c.missao && c.missao.concluidaEm);
        }
        if (c.recompensaCreditada) c.recompensaPendente = false;
        return c;
    }
    window.calendarioGarantir = garantirCheckin;

    function salvar() {
        try {
            if (typeof saveStoryProgress === 'function') saveStoryProgress();
        } catch (e) {}
    }

    function hojeStr(d) {
        const x = d instanceof Date ? d : new Date();
        return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
    }

    // ─────────────────────────────────────────────────────────────
    // GRADE MENSAL — 28, 29, 30 ou 31 dias conforme o mês real.
    // ─────────────────────────────────────────────────────────────
    function pad2(n) { return String(n).padStart(2, '0'); }

    function chaveMes(d) {
        const x = d instanceof Date ? d : new Date();
        return x.getFullYear() + '-' + pad2(x.getMonth() + 1);
    }

    function diasNoMes(d) {
        const x = d instanceof Date ? d : new Date();
        return new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate();
    }

    function garantirMes(c, d) {
        if (!c) return null;
        const ref = d instanceof Date ? d : new Date();
        const ym = chaveMes(ref);
        let mes = c.meses[ym];
        if (!mes || mes.mes !== ym) {
            mes = { mes: ym, total: diasNoMes(ref), dias: {}, concluidas: 0, bau: null };
            c.meses[ym] = mes;
        }
        mes.total = diasNoMes(ref);
        mes.dias = mes.dias || {};
        const contados = Object.keys(mes.dias).filter(k => mes.dias[k] && mes.dias[k].concluidaEm).length;
        if (!Number.isFinite(Number(mes.concluidas)) || mes.concluidas < contados) mes.concluidas = contados;
        mes.concluidas = Math.min(mes.total, mes.concluidas || 0);
        return mes;
    }

    function migrarHistoricoParaMeses(c) {
        if (!c || c._mesesMigradosV235) return;
        (c.historico || []).forEach(h => {
            if (!h || !/^\d{4}-\d{2}-\d{2}$/.test(h.dia || '')) return;
            const mes = garantirMes(c, dataDeStr(h.dia));
            if (mes.dias[h.dia]) return;
            mes.dias[h.dia] = {
                dia: h.dia,
                missaoId: h.missao || null,
                concluidaEm: h.concluidaEm || 1,
                recompensaTexto: h.recompensa || '',
                recompensaCreditada: false,
            };
            mes.concluidas = Object.keys(mes.dias).length;
        });
        c._mesesMigradosV235 = true;
    }

    function bauAtual(c) {
        if (!c) return null;
        const mes = garantirMes(c);
        return mes && mes.bau ? mes.bau : (c.ba || null);
    }

    function definirBau(c, bau) {
        const mes = garantirMes(c);
        if (mes) mes.bau = bau;
        c.ba = bau;
    }

    function seedData(d) {
        const x = d instanceof Date ? d : new Date();
        let h = x.getFullYear() * 10000 + (x.getMonth() + 1) * 100 + x.getDate();
        h = (h ^ (h >>> 7)) * 2654435761 >>> 0;
        h = (h ^ (h >>> 13)) * 1274126177 >>> 0;
        return (h ^ (h >>> 16)) >>> 0;
    }

    function sortearPonderado(lista, seed) {
        const total = lista.reduce((s, x) => s + (x.peso || 0), 0);
        let r = seed % total;
        for (const item of lista) {
            r -= (item.peso || 0);
            if (r < 0) return item;
        }
        return lista[lista.length - 1];
    }

    // ─────────────────────────────────────────────────────────────
    // ROTAÇÃO DAS MISSÕES
    // • mesmo dia -> mesma missão para todos (determinístico);
    // • cada ciclo de MISSOES.length dias usa uma ordem embaralhada;
    // • o 1º item de um ciclo nunca repete o último do ciclo anterior,
    //   então nunca há a mesma missão em dois dias seguidos.
    // ─────────────────────────────────────────────────────────────
    function indiceDia(d) {
        const x = d instanceof Date ? d : new Date();
        const utc = Date.UTC(x.getFullYear(), x.getMonth(), x.getDate());
        return Math.floor(utc / 86400000);
    }

    function hashInt(n) {
        let h = (n | 0) ^ 0x9e3779b9;
        h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
        h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
        return (h ^ (h >>> 16)) >>> 0;
    }

    function embaralharCiclo(ciclo) {
        const arr = MISSOES.slice();
        let s = hashInt((ciclo | 0) + 0x6d2b79f5);
        for (let i = arr.length - 1; i > 0; i--) {
            s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
            const j = s % (i + 1);
            const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
        }
        return arr;
    }

    const _ciclosMissao = [];
    let _ultimaDoCiclo = null;

    function missaoDoCiclo(ciclo) {
        if (ciclo < 0) return embaralharCiclo(ciclo);
        if (!_ciclosMissao.length) {
            const primeiro = embaralharCiclo(0);
            _ciclosMissao.push(primeiro);
            _ultimaDoCiclo = primeiro[primeiro.length - 1];
        }
        while (_ciclosMissao.length <= ciclo) {
            const n = _ciclosMissao.length;
            const perm = embaralharCiclo(n);
            if (perm.length > 1 && perm[0].id === _ultimaDoCiclo.id) {
                const troca = perm[0]; perm[0] = perm[1]; perm[1] = troca;
            }
            _ciclosMissao.push(perm);
            _ultimaDoCiclo = perm[perm.length - 1];
        }
        return _ciclosMissao[ciclo];
    }

    function getMissaoDoDia(d) {
        const idx = indiceDia(d);
        const n = MISSOES.length;
        const ciclo = Math.floor(idx / n);
        const pos = ((idx % n) + n) % n;
        return missaoDoCiclo(ciclo)[pos];
    }
    function getRecompensaDoDia(d) {
        return sortearPonderado(RECOMPENSAS, seedData(d) >>> 3);
    }

    // A recompensa é sorteada no início do dia, mas só é creditada quando o
    // jogador clica em RECEBER. Tudo o que será dado fica preparado no save:
    // assim a prévia e o crédito são sempre idênticos, mesmo noutro momento.
    function dataDeStr(s) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return new Date();
        const p = s.split('-').map(Number);
        return new Date(p[0], p[1] - 1, p[2]);
    }

    function nomeMaterial(id) {
        try {
            if (typeof STORY_MATERIALS !== 'undefined' && STORY_MATERIALS[id]) {
                return STORY_MATERIALS[id].name || STORY_MATERIALS[id].nome || id;
            }
        } catch (e) {}
        return String(id);
    }

    function emojiMaterial(id) {
        try {
            if (typeof STORY_MATERIALS !== 'undefined' && STORY_MATERIALS[id]) {
                return STORY_MATERIALS[id].emoji || '📦';
            }
        } catch (e) {}
        return '📦';
    }

    function prepararRecompensa(base, dia) {
        const rec = Object.assign({}, base || {}); // nunca mutar RECOMPENSAS
        const ref = dataDeStr(dia);
        const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        const detalhes = [];

        if (rec.ouro)   detalhes.push({ icone: '🪙', texto: fmt(rec.ouro) + ' de ouro' });
        if (rec.xp)     detalhes.push({ icone: '⭐', texto: fmt(rec.xp) + ' de XP' });
        if (rec.ess)    detalhes.push({ icone: '🖤', texto: fmt(rec.ess) + ' de essência sombria' });
        if (rec.nucleo) detalhes.push({ icone: '💀', texto: rec.nucleo + '× Núcleo do Abismo' });
        if (rec.chave)  detalhes.push({ icone: '🔑', texto: rec.chave + '× Chave do Sete Selados' });

        if (rec.qtd) {
            const seed = seedData(ref) >>> 5;
            rec.materiais = [];
            for (let i = 0; i < rec.qtd; i++) rec.materiais.push(MAT_COMUNS[(seed + i) % MAT_COMUNS.length]);
            const contagem = {};
            rec.materiais.forEach(id => { contagem[id] = (contagem[id] || 0) + 1; });
            Object.keys(contagem).forEach(id => {
                detalhes.push({ icone: emojiMaterial(id), texto: contagem[id] + '× ' + nomeMaterial(id) });
            });
        }

        if (rec.raro) {
            rec.materialRaro = MAT_RAROS[seedData(ref) % MAT_RAROS.length];
            detalhes.push({ icone: emojiMaterial(rec.materialRaro), texto: '1× ' + nomeMaterial(rec.materialRaro) + ' (raro)' });
        }

        if (rec.item) {
            const arms = (typeof window.STORY_WEAPONS !== 'undefined') ? window.STORY_WEAPONS : {};
            rec.itemId = itemAleatorioDe(arms, seedData(ref) >>> 7);
            let nome = rec.itemId || 'item de evento antigo';
            let icone = '⚔️';
            try {
                const arm = (typeof getWeaponById === 'function') ? getWeaponById(rec.itemId) : (arms[rec.itemId] || null);
                if (arm) { nome = arm.nome || nome; icone = arm.emoji || icone; }
            } catch (e) {}
            detalhes.push({ icone, texto: '1× ' + nome + ' (item de evento antigo)' });
        }

        rec.detalhes = detalhes;
        return rec;
    }

    function prepararSeNecessario(c) {
        if (!c || !c.recompensa || Array.isArray(c.recompensa.detalhes)) return false;
        c.recompensa = prepararRecompensa(c.recompensa, c.diaAtual || hojeStr());
        return true;
    }

    // ─────────────────────────────────────────────────────────────
    // CRÉDITOS
    // ─────────────────────────────────────────────────────────────
    function addInv(id, qtd) {
        if (!STORY_PROGRESS.inventory) STORY_PROGRESS.inventory = {};
        STORY_PROGRESS.inventory[id] = (STORY_PROGRESS.inventory[id] || 0) + qtd;
    }

    function darChaves(qtd) {
        try {
            if (typeof window.getChaveData !== 'function' || typeof window.salvarChaveData !== 'function') return false;
            const data = window.getChaveData() || { quantidade: 0, totalGasto: 0 };
            data.quantidade = Math.min(30, (data.quantidade || 0) + qtd);
            window.salvarChaveData(data);
            return true;
        } catch (e) { return false; }
    }

    function uid(base) {
        return String(base) + '#' + Date.now() + Math.floor(Math.random() * 1000000);
    }

    function itemAleatorioDe(pool, seed) {
        const ids = Object.keys(pool || {});
        if (!ids.length) return null;
        return ids[seed % ids.length];
    }

    function creditarRecompensaDiaria(rec) {
        if (!rec) return;
        if (rec.ouro) STORY_PROGRESS.gold = (STORY_PROGRESS.gold || 0) + rec.ouro;
        if (rec.xp) STORY_PROGRESS.totalXP = (STORY_PROGRESS.totalXP || 0) + rec.xp;
        if (rec.ess) addInv('essencia_sombria', rec.ess);
        if (rec.nucleo) addInv('nucleo_abismo', rec.nucleo);
        if (rec.chave) darChaves(rec.chave);
        if (Array.isArray(rec.materiais)) rec.materiais.forEach(id => addInv(id, 1));
        else if (rec.qtd) {
            const seed = seedData() >>> 5;
            for (let i = 0; i < rec.qtd; i++) addInv(MAT_COMUNS[(seed + i) % MAT_COMUNS.length], 1);
        }
        if (rec.raro) addInv(rec.materialRaro || MAT_RAROS[seedData() % MAT_RAROS.length], 1);
        if (rec.item) {
            const arms = (typeof window.STORY_WEAPONS !== 'undefined') ? window.STORY_WEAPONS : {};
            const id = rec.itemId || itemAleatorioDe(arms, seedData() >>> 7);
            if (id) {
                if (!Array.isArray(STORY_PROGRESS.craftedWeapons)) STORY_PROGRESS.craftedWeapons = [];
                STORY_PROGRESS.craftedWeapons.push(uid(id));
            }
        }
    }

    function creditarPremioBau(premio) {
        if (!premio) return;
        switch (premio.id) {
            case 'ess5000':  addInv('essencia_sombria', 5000); break;
            case 'ess7500':  addInv('essencia_sombria', 7500); break;
            case 'ess10000': addInv('essencia_sombria', 10000); break;
            case 'ess2000':  addInv('essencia_sombria', 2000); STORY_PROGRESS.gold = (STORY_PROGRESS.gold || 0) + 1000; break;
            case 'chaves10': darChaves(10); break;
            case 'nucleos3': addInv('nucleo_abismo', 3); break;
            case 'coracao':  addInv('coracao_vazio', 1); break;
            case 'arma': {
                const arms = (typeof window.STORY_WEAPONS !== 'undefined') ? window.STORY_WEAPONS : {};
                const id = itemAleatorioDe(arms, seedData() >>> 9);
                if (id) {
                    if (!Array.isArray(STORY_PROGRESS.craftedWeapons)) STORY_PROGRESS.craftedWeapons = [];
                    STORY_PROGRESS.craftedWeapons.push(uid(id));
                }
                break;
            }
            case 'amuleto': {
                const ams = (typeof window.STORY_AMULETS !== 'undefined') ? window.STORY_AMULETS : {};
                const id = itemAleatorioDe(ams, seedData() >>> 11);
                if (id) {
                    if (!Array.isArray(STORY_PROGRESS.craftedAmulets)) STORY_PROGRESS.craftedAmulets = [];
                    STORY_PROGRESS.craftedAmulets.push(uid(id));
                }
                break;
            }
        }
    }

    function som(nome) {
        try {
            if (typeof playSfx === 'function') playSfx(nome || 'win');
            else if (typeof window.playSfx === 'function') window.playSfx(nome || 'win');
        } catch (e) {}
    }
    function aviso(titulo, texto, icone) {
        try {
            if (typeof showToast === 'function') showToast(titulo, texto, icone || '📅');
        } catch (e) {}
    }

    function registrarDiaTema(c) {
        const tema = (typeof window.getTemaAtual === 'function') ? window.getTemaAtual() : null;
        if (!tema) return;
        const s = c.semanas[tema.id] || (c.semanas[tema.id] = { dias: [], auraPendente: false, auraResgatada: false });
        if (!Array.isArray(s.dias)) s.dias = [];
        const hoje = hojeStr();
        if (!s.dias.includes(hoje)) s.dias.push(hoje);
        if (s.dias.length >= DIAS_PARA_AURA && !s.auraPendente && !s.auraResgatada) {
            s.auraPendente = true;
            som('asas');
            aviso('✨ AURA TEMÁTICA!', tema.nome + ' — resgate no Calendário', tema.icone);
        }
    }

    function completarMissao(c) {
        if (!c.missao || c.missao.concluidaEm || c.recompensaCreditada || c.recompensaPendente) return;
        c.missao.concluidaEm = Date.now();
        if (!c.recompensa) c.recompensa = getRecompensaDoDia();
        prepararSeNecessario(c);
        // A missão só libera o resgate; o crédito acontece em resgatarRecompensa().
        c.recompensaPendente = true;
        c.recompensaCreditada = false;
        c.resgatadaEm = null;
        c.diarias = (c.diarias || 0) + 1;
        const hoje = hojeStr();
        c.historico.push({ dia: hoje, missao: c.missao.id, recompensa: c.recompensa.texto, concluidaEm: Date.now() });
        if (c.historico.length > 90) c.historico = c.historico.slice(-90);

        const mes = garantirMes(c);
        if (mes && !mes.dias[hoje]) {
            mes.dias[hoje] = {
                dia: hoje,
                missaoId: c.missao.id,
                missaoTexto: c.missao.texto,
                icone: c.missao.icone,
                concluidaEm: Date.now(),
                recompensaTexto: c.recompensa.texto,
                recompensaCreditada: false,
            };
            mes.concluidas = Object.keys(mes.dias).filter(k => mes.dias[k] && mes.dias[k].concluidaEm).length;
        }

        registrarDiaTema(c);

        // O baú é do mês: aparece quando TODOS os dias deste mês foram concluídos.
        // Meses de 28/29/30/31 dias usam o próprio total, nunca um número fixo.
        if (mes && mes.concluidas >= mes.total) {
            if (!mes.bau) {
                const premio = sortearPonderado(PREMIOS_BAU,
                    (seedData(dataDeStr(mes.mes + '-01')) ^ (mes.concluidas * 7919)) >>> 0);
                definirBau(c, { prontoEm: Date.now(), premioId: premio.id, girado: false, resgatadoEm: null, mes: mes.mes });
            }
            aviso('🎁 BAÚ DO MÊS DESBLOQUEADO!', 'Resgate a recompensa e abra o baú no Calendário', '🎁');
        } else {
            aviso('✅ MISSÃO DIÁRIA CONCLUÍDA', 'Resgate sua recompensa no Calendário', c.missao.icone);
        }
        som('win');
        atualizarIndicador();
        renderizarSeAberto();
    }

    // ─────────────────────────────────────────────────────────────
    // DETECÇÃO POR DELTA — um único wrapper, cobre atos/evento/craft
    // ─────────────────────────────────────────────────────────────
    function snapshot() {
        if (typeof STORY_PROGRESS === 'undefined' || !STORY_PROGRESS) return null;
        const p = STORY_PROGRESS;
        let eventBoss = 0, eventFases = 0;
        try {
            Object.values(p.eventoProgresso || {}).forEach(x => {
                const f = Array.isArray(x.fasesConcluidas) ? x.fasesConcluidas : [];
                if (f.includes('boss')) eventBoss++;
                eventFases += f.length;
            });
        } catch (e) {}
        const cap = (typeof storyCurrentPhase !== 'undefined' && storyCurrentPhase && storyCurrentPhase.chapter)
            || p.currentChapter || 1;
        return {
            inimigos: p.enemiesDefeated || 0,
            chefes: Array.isArray(p.bossesDefeated) ? p.bossesDefeated.length : 0,
            eventBoss, eventFases,
            armas: Array.isArray(p.craftedWeapons) ? p.craftedWeapons.length : 0,
            cap,
        };
    }

    function processarDelta(antes, depois) {
        const c = garantirCheckin();
        if (!c || !c.missao || c.missao.concluidaEm || c.missao.dia !== hojeStr()) return;
        const m = c.missao;
        const din = Math.max(0, depois.inimigos - antes.inimigos);
        const dchefe = Math.max(0, depois.chefes - antes.chefes) + Math.max(0, depois.eventBoss - antes.eventBoss);
        const darmas = Math.max(0, depois.armas - antes.armas);
        const dfases = Math.max(0, depois.eventFases - antes.eventFases);
        let prog = m.progresso || 0;

        if (m.tipo === 'inimigos' || m.tipo === 'qualquer') prog += din + (m.tipo === 'qualquer' ? dfases : 0);
        else if (m.tipo === 'boss') prog += dchefe;
        else if (m.tipo === 'craft') prog += darmas;
        else if (m.tipo === 'ato') {
            if (din > 0) {
                const chave = String(depois.cap);
                c.atos[chave] = (c.atos[chave] || 0) + din;
            }
            prog = Math.max(prog, ...Object.values(c.atos || {}).map(v => Number(v) || 0), 0);
        }

        if (prog > 0) {
            m.progresso = Math.min(m.meta, prog);
            renderizarSeAberto();
        }
        if (m.progresso >= m.meta) completarMissao(c);
    }

    let _ultimoSnapshot = null;
    const _origSave = window.saveStoryProgress;
    window.saveStoryProgress = function () {
        const agora = snapshot();
        if (_ultimoSnapshot && agora) {
            try { processarDelta(_ultimoSnapshot, agora); } catch (e) { console.warn('[calendário] delta:', e); }
        }
        _ultimoSnapshot = agora;
        return typeof _origSave === 'function' ? _origSave.apply(this, arguments) : undefined;
    };

    function garantirMissaoDoDia() {
        const c = garantirCheckin();
        if (!c) return null;
        const hoje = hojeStr();
        // Kills por ato são contados por dia. O marcador também limpa saves
        // antigos (criados antes deste campo) sem depender da troca de missão.
        if (c.atosDia !== hoje) {
            c.atos = {};
            c.atosDia = hoje;
        }
        garantirMes(c);
        if (!c.diaAtual || c.diaAtual !== hoje || !c.missao || c.missao.dia !== hoje) {
            const base = getMissaoDoDia();
            c.diaAtual = hoje;
            c.missao = { id: base.id, tipo: base.tipo, meta: base.meta, progresso: 0, dia: hoje, concluidaEm: null, texto: base.texto, icone: base.icone };
            c.recompensa = prepararRecompensa(getRecompensaDoDia(), hoje);
            c.recompensaCreditada = false;
            c.recompensaPendente = false;
            c.resgatadaEm = null;
            salvar();
        } else if (prepararSeNecessario(c)) {
            salvar(); // migra saves antigos para o formato com prévia detalhada
        }
        return c;
    }
    window.calendarioGarantirHoje = garantirMissaoDoDia;

    // ─────────────────────────────────────────────────────────────
    // API PÚBLICA (usada pelo módulo de auras e por testes)
    // ─────────────────────────────────────────────────────────────
    window.calendarioEstado = function () {
        const c = garantirMissaoDoDia();
        if (!c) return null;
        const mes = garantirMes(c);
        return {
            versao: versao(),
            dia: c.diaAtual,
            missao: c.missao,
            recompensaTexto: c.recompensa ? c.recompensa.texto : '',
            recompensaPendente: !!(c.recompensaPendente && !c.recompensaCreditada),
            recompensaCreditada: !!c.recompensaCreditada,
            diarias: c.diarias || 0,
            mes: mes ? mes.mes : null,
            totalMes: mes ? mes.total : 0,
            concluidasMes: mes ? mes.concluidas : 0,
            faltam: mes ? Math.max(0, mes.total - mes.concluidas) : 0,
            bau: bauAtual(c),
            semanas: c.semanas,
        };
    };
    window.calendarioPremiosBau = PREMIOS_BAU;
    window.calendarioMissaoDoDia = getMissaoDoDia;
    window.calendarioRecompensaDoDia = getRecompensaDoDia;
    window.calendarioSortear = sortearPonderado;
    window._calExtrasV206 = [];
    window.calendarioRegistrarExtra = function (fn) {
        if (typeof fn === 'function' && !window._calExtrasV206.includes(fn)) window._calExtrasV206.push(fn);
    };
    window.calendarioRenderizar = function () { renderizarPainel(); };

    // Grade mensal completa: um item por dia real do mês (28/29/30/31).
    window.calendarioGradeDoMes = function (d) {
        const c = garantirCheckin();
        if (!c) return [];
        const ref = d instanceof Date ? d : new Date();
        const mes = garantirMes(c, ref);
        if (!mes) return [];
        const hojeRef = hojeStr(ref);
        const ym = chaveMes(ref);
        const total = diasNoMes(ref);
        const grade = [];
        for (let dia = 1; dia <= total; dia++) {
            const data = ym + '-' + pad2(dia);
            const base = getMissaoDoDia(dataDeStr(data));
            const reg = mes.dias[data];
            const concluida = !!(reg && reg.concluidaEm);
            grade.push({
                dia,
                data,
                missaoId: base.id,
                nome: base.texto,
                icone: base.icone,
                concluida,
                hoje: data === hojeRef,
                perdida: !concluida && data < hojeRef,
                futura: !concluida && data > hojeRef,
                recompensaCreditada: !!(reg && reg.recompensaCreditada),
            });
        }
        return grade;
    };
    window.calendarioInfoMes = function (d) {
        const c = garantirCheckin();
        if (!c) return null;
        const mes = garantirMes(c, d instanceof Date ? d : new Date());
        if (!mes) return null;
        return {
            chave: mes.mes,
            total: mes.total,
            concluidas: mes.concluidas,
            faltam: Math.max(0, mes.total - mes.concluidas),
            bau: bauAtual(c),
        };
    };
    window.calendarioAurasPendentes = function () {
        const c = garantirCheckin();
        if (!c) return [];
        return Object.keys(c.semanas)
            .filter(id => c.semanas[id] && c.semanas[id].auraPendente && !c.semanas[id].auraResgatada)
            .map(id => ({ temaId: id, tema: (typeof window.getTemaById === 'function') ? window.getTemaById(id) : null }))
            .filter(x => !!x.tema);
    };
    window.calendarioMarcarAuraResgatada = function (temaId) {
        const c = garantirCheckin();
        if (!c || !c.semanas[temaId]) return false;
        c.semanas[temaId].auraResgatada = true;
        c.semanas[temaId].auraPendente = false;
        salvar();
        renderizarSeAberto();
        return true;
    };

    function temRecompensaParaResgatar() {
        const c = garantirCheckin();
        return !!(c && c.recompensaPendente && !c.recompensaCreditada
            && c.missao && c.missao.concluidaEm
            && c.diaAtual === hojeStr() && c.missao.dia === c.diaAtual);
    }
    window.calendarioTemRecompensa = temRecompensaParaResgatar;
    window.calendarioRecompensaPendente = function () {
        const c = garantirCheckin();
        if (!c || !c.recompensa) return null;
        prepararSeNecessario(c);
        return {
            texto: c.recompensa.texto,
            detalhes: (c.recompensa.detalhes || []).map(d => Object.assign({}, d)),
            pendente: temRecompensaParaResgatar(),
            creditada: !!c.recompensaCreditada,
            resgatadaEm: c.resgatadaEm || null,
        };
    };

    function resgatarRecompensa() {
        const c = garantirMissaoDoDia();
        if (!c || !temRecompensaParaResgatar()) return false;
        const rec = Object.assign({}, c.recompensa); // exatamente o que foi mostrado na prévia
        creditarRecompensaDiaria(rec);
        c.recompensaCreditada = true;
        c.recompensaPendente = false;
        c.resgatadaEm = Date.now();
        const mes = garantirMes(c);
        const reg = mes && mes.dias[c.diaAtual];
        if (reg) reg.recompensaCreditada = true;
        salvar();
        som('win');
        aviso('🎁 RECOMPENSA RECEBIDA', rec.texto, '📅');
        atualizarIndicador();
        renderizarSeAberto();
        return true;
    }
    window.calendarioResgatarRecompensa = resgatarRecompensa;

    function resgatarBau() {
        const c = garantirCheckin();
        const ba = bauAtual(c);
        if (!c || !ba || !ba.girado || ba.resgatadoEm) return false;
        const premio = PREMIOS_BAU.find(p => p.id === ba.premioId);
        creditarPremioBau(premio);
        ba.resgatadoEm = Date.now();
        salvar();
        som('win');
        aviso('🎁 PRÊMIO RESGATADO', premio ? premio.nome : '', '🎁');
        renderizarSeAberto();
        return true;
    }
    window.calendarioResgatarBau = resgatarBau;

    // ─────────────────────────────────────────────────────────────
    // UI
    // ─────────────────────────────────────────────────────────────
    const CSS = `
    <style id="calendarioV206CSS">
      #btnCalendarioV206{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;padding:0;flex:0 0 auto;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:linear-gradient(135deg,#2b2350,#3b2c6e);color:#fff;font-size:14px;line-height:1;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,.35)}
      #btnCalendarioV206{position:relative}
      #btnCalendarioV206:hover{filter:brightness(1.15)}
      #btnCalendarioV206.pendente{border-color:#ffd54f;box-shadow:0 0 0 2px rgba(255,213,79,.35),0 3px 14px rgba(255,179,0,.55);animation:cal-piscar 1.1s ease-in-out infinite}
      #btnCalendarioV206.pendente::after{content:'!';position:absolute;top:-5px;right:-5px;width:15px;height:15px;border-radius:50%;background:#ff3d00;color:#fff;font-size:11px;font-weight:900;line-height:15px;text-align:center;border:1px solid #fff}
      @keyframes cal-piscar{0%,100%{transform:scale(1);filter:brightness(1)}50%{transform:scale(1.12);filter:brightness(1.45)}}
      @media(prefers-reduced-motion:reduce){#btnCalendarioV206.pendente{animation:none;box-shadow:0 0 0 2px rgba(255,213,79,.5)}}
      .cal-overlay{position:fixed;inset:0;z-index:60000;display:none;align-items:center;justify-content:center;padding:14px;background:rgba(3,4,10,.82)}
      .cal-overlay.active{display:flex}
      .cal-panel{width:min(820px,96vw);max-height:92vh;overflow:auto;border-radius:20px;border:1px solid rgba(255,255,255,.16);box-shadow:0 20px 70px rgba(0,0,0,.7);color:#fff;padding:16px;position:relative}
      .cal-panel h3{margin:0 0 4px;font-size:19px}
      .cal-sub{opacity:.82;font-size:12px;margin-bottom:12px}
      .cal-fechar{position:absolute;top:10px;right:12px;background:rgba(0,0,0,.35);border:0;color:#fff;width:30px;height:30px;border-radius:50%;font-size:17px;cursor:pointer}
      .cal-card{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:12px;margin-bottom:10px}
      .cal-missao{display:flex;align-items:center;gap:10px;font-weight:800}
      .cal-missao .icone{font-size:24px}
      .cal-barra{height:9px;border-radius:9px;background:rgba(0,0,0,.45);overflow:hidden;margin-top:9px}
      .cal-barra i{display:block;height:100%;background:linear-gradient(90deg,#7c4dff,#00e5ff);width:0}
      .cal-pequeno{font-size:11px;opacity:.8;margin-top:6px}
      .cal-detalhes{display:grid;gap:5px;margin-top:9px;padding:9px;border-radius:10px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.1)}
      .cal-detalhe{display:flex;gap:8px;align-items:center;font-size:12px}
      .cal-detalhe span:first-child{width:20px;text-align:center}
      .cal-linha{display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:12px;margin:5px 0}
      .cal-btn{border:0;border-radius:12px;padding:10px 14px;font-weight:900;cursor:pointer;background:linear-gradient(135deg,#ffb300,#ff6f00);color:#1a1200}
      .cal-btn:disabled{opacity:.45;cursor:default}
      .cal-roleta{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:9px}
      .cal-premio{border-radius:10px;padding:8px 4px;text-align:center;font-size:10px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.1);min-height:60px}
      .cal-premio .e{display:block;font-size:20px}
      .cal-premio.girando{background:linear-gradient(135deg,#ffd54f,#ff8f00);color:#1a1200;transform:scale(1.06);box-shadow:0 0 18px #ffb300}
      .cal-premio.venceu{background:linear-gradient(135deg,#00e5ff,#7c4dff);color:#fff;box-shadow:0 0 22px #00e5ff}
      .cal-mes{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:12px;margin-bottom:10px}
      .cal-mes-titulo{display:flex;justify-content:space-between;gap:8px;align-items:center;font-weight:900;font-size:14px;margin-bottom:4px}
      .cal-mes-barra{height:8px;border-radius:8px;background:rgba(0,0,0,.45);overflow:hidden;margin:8px 0 10px}
      .cal-mes-barra i{display:block;height:100%;background:linear-gradient(90deg,#00e5ff,#7c4dff);width:0}
      .cal-dias{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
      .cal-dia{border-radius:10px;padding:7px 6px;min-height:64px;background:rgba(0,0,0,.32);border:1px solid rgba(255,255,255,.1);font-size:10px;line-height:1.25;overflow:hidden}
      .cal-dia b{display:block;font-size:12px;margin-bottom:2px}
      .cal-dia .cal-dia-icone{font-size:14px;margin-right:3px}
      .cal-dia .cal-dia-status{display:block;margin-top:3px;font-size:9px;opacity:.9;font-weight:800}
      .cal-dia.concluida{background:rgba(0,200,120,.18);border-color:rgba(0,230,150,.5)}
      .cal-dia.hoje{border-color:#ffd54f;box-shadow:0 0 0 2px rgba(255,213,79,.35),0 0 16px rgba(255,179,0,.35);background:rgba(255,179,0,.16)}
      .cal-dia.perdida{opacity:.5;background:rgba(120,0,0,.16);border-color:rgba(255,80,80,.25)}
      .cal-dia.futura{opacity:.68}
      .cal-legenda{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:10px;opacity:.82;margin-top:9px}
      .cal-versao{font-size:10px;opacity:.65;text-align:center;margin-top:10px}
      .perfil-versao-v206{display:inline-block;margin-left:8px;padding:2px 7px;border-radius:99px;background:linear-gradient(135deg,#7c4dff,#00e5ff);color:#fff;font-size:10px;font-weight:900;letter-spacing:.5px;vertical-align:middle}
      @media(max-width:640px){.cal-dias{grid-template-columns:repeat(4,minmax(0,1fr))}}
      @media(max-width:480px){.cal-panel{padding:12px}.cal-roleta{grid-template-columns:repeat(3,1fr)}.cal-dias{grid-template-columns:repeat(3,minmax(0,1fr))}}
    </style>`;

    function injetarCSS() {
        if (!document.getElementById('calendarioV206CSS')) document.head.insertAdjacentHTML('beforeend', CSS);
    }

    function criarPainel() {
        if (document.getElementById('calendarioOverlay')) return document.getElementById('calendarioOverlay');
        const div = document.createElement('div');
        div.id = 'calendarioOverlay';
        div.className = 'cal-overlay';
        div.innerHTML = '<div class="cal-panel" id="calendarioPanel"></div>';
        document.body.appendChild(div);
        div.addEventListener('click', e => { if (e.target === div) fecharPainel(); });
        return div;
    }

    function renderizarSeAberto() {
        const ov = document.getElementById('calendarioOverlay');
        if (ov && ov.classList.contains('active')) renderizarPainel();
    }

    function renderizarPainel() {
        injetarCSS();
        const c = garantirMissaoDoDia();
        if (!c) return;
        const ov = criarPainel();
        const panel = document.getElementById('calendarioPanel');
        const tema = (typeof window.getTemaAtual === 'function') ? window.getTemaAtual() : null;
        const fundo = (typeof window.getFundoStyleTema === 'function') ? window.getFundoStyleTema(tema) : '';
        panel.setAttribute('style', fundo);

        const m = c.missao;
        const prog = Math.min(m.meta, m.progresso || 0);
        const pct = Math.round((prog / m.meta) * 100);
        const feita = !!m.concluidaEm;
        const pendentes = (typeof window.calendarioAurasPendentes === 'function') ? window.calendarioAurasPendentes() : [];
        const semana = tema ? (c.semanas[tema.id] || { dias: [] }) : { dias: [] };
        const diasSemana = Array.isArray(semana.dias) ? semana.dias.length : 0;
        const ba = bauAtual(c);
        const premio = ba ? PREMIOS_BAU.find(p => p.id === ba.premioId) : null;
        const infoMes = (typeof window.calendarioInfoMes === 'function') ? window.calendarioInfoMes() : null;
        const gradeMes = (typeof window.calendarioGradeDoMes === 'function') ? window.calendarioGradeDoMes() : [];
        const pendente = temRecompensaParaResgatar();
        const creditada = !!c.recompensaCreditada;
        const detalhes = (c.recompensa && Array.isArray(c.recompensa.detalhes)) ? c.recompensa.detalhes : [];
        atualizarIndicador();

        let html = '<button class="cal-fechar" onclick="window.calendarioFechar()">✕</button>';
        html += '<h3>' + (tema ? tema.icone + ' Calendário de Anhangá — ' + tema.nome : '📅 Calendário de Anhangá') + '</h3>';
        html += '<div class="cal-sub">Missão única por dia · igual para todos os jogadores · grade do mês inteiro</div>';

        html += '<div class="cal-card"><div class="cal-missao"><span class="icone">' + m.icone + '</span><span>' + m.texto + '</span></div>';
        html += '<div class="cal-barra"><i style="width:' + pct + '%"></i></div>';
        html += '<div class="cal-pequeno">' + (feita ? '✅ Concluída hoje' : prog + ' / ' + m.meta) + '</div></div>';

        if (infoMes) {
            const pctMes = infoMes.total ? Math.round((infoMes.concluidas / infoMes.total) * 100) : 0;
            html += '<div class="cal-mes"><div class="cal-mes-titulo"><span>📆 ' + infoMes.chave + ' — ' + infoMes.total + ' dias</span><b>' + infoMes.concluidas + ' / ' + infoMes.total + '</b></div>';
            html += '<div class="cal-mes-barra"><i style="width:' + pctMes + '%"></i></div>';
            html += '<div class="cal-dias">';
            gradeMes.forEach(dia => {
                const cls = ['cal-dia'];
                let status = '⏳ Futura';
                if (dia.hoje) cls.push('hoje');
                if (dia.concluida) { cls.push('concluida'); status = dia.hoje ? '📍 HOJE · ✅ Concluída' : '✅ Concluída'; }
                else if (dia.hoje) { status = '📍 HOJE — disponível'; }
                else if (dia.perdida) { cls.push('perdida'); status = '❌ Perdida'; }
                else { cls.push('futura'); }
                html += '<div class="' + cls.join(' ') + '" title="' + dia.data + ' — ' + dia.nome + '">';
                html += '<b>' + dia.dia + '</b><span class="cal-dia-icone">' + dia.icone + '</span>' + dia.nome;
                html += '<span class="cal-dia-status">' + status + '</span></div>';
            });
            html += '</div>';
            html += '<div class="cal-legenda"><span>✅ Concluída</span><span>📍 Dia atual</span><span>❌ Perdida — não pode ser refeita</span><span>⏳ Futura</span></div>';
            html += '</div>';
        }

        html += '<div class="cal-card"><div class="cal-linha"><span>🎁 Recompensa de hoje</span><b>' + (!feita ? '??? surpresa' : (pendente ? 'PRONTA PARA RESGATE' : (creditada ? 'RECEBIDA' : c.recompensa.texto))) + '</b></div>';
        if (!feita) {
            html += '<div class="cal-pequeno">Conclua a missão para revelar e resgatar.</div>';
        } else {
            if (detalhes.length) {
                html += '<div class="cal-detalhes">';
                detalhes.forEach(d => { html += '<div class="cal-detalhe"><span>' + d.icone + '</span><span>' + d.texto + '</span></div>'; });
                html += '</div>';
            }
            if (pendente) {
                html += '<div class="cal-linha" style="margin-top:9px"><span>Você receberá tudo acima</span><button class="cal-btn cal-receber" onclick="window.calendarioResgatarRecompensa()">RECEBER</button></div>';
            } else if (creditada) {
                html += '<div class="cal-pequeno">✅ Recebida' + (c.resgatadaEm ? ' hoje' : '') + ' · ' + c.recompensa.texto + '</div>';
            }
        }
        html += '<div class="cal-linha"><span>📆 Concluídas neste mês</span><b>' + (infoMes ? infoMes.concluidas + ' / ' + infoMes.total : '—') + '</b></div>';
        html += '<div class="cal-pequeno">Dias passados sem conclusão ficam como perdidos e não podem ser refeitos.</div></div>';

        if (tema) {
            html += '<div class="cal-card"><div class="cal-linha"><span>✨ Semana temática</span><b>' + diasSemana + ' / 7 dias</b></div>';
            html += '<div class="cal-pequeno">7 missões em 7 dias corridos liberam a aura <b>' + tema.aura + '</b>.</div></div>';
        }

        if (pendentes.length) {
            html += '<div class="cal-card"><b>✨ Aura pendente para resgate</b>';
            pendentes.forEach(p => {
                html += '<div class="cal-linha"><span>' + p.tema.icone + ' ' + p.tema.nome + '</span><button class="cal-btn" onclick="window.calendarioResgatarAura(\'' + p.temaId + '\')">RESGATAR</button></div>';
            });
            html += '</div>';
        }

        html += '<div class="cal-card"><b>🏆 Baú do mês</b>';
        if (!ba) {
            const faltam = infoMes ? infoMes.faltam : Math.max(0, DIAS_PARA_BAU - (c.diarias || 0));
            html += '<div class="cal-pequeno">Faltam ' + faltam + ' miss' + (faltam === 1 ? 'ão' : 'ões') + ' neste mês (' + (infoMes ? infoMes.concluidas + '/' + infoMes.total : '—') + ').</div>';
        } else {
            html += '<div class="cal-pequeno">' + (ba.mes || (infoMes ? infoMes.chave : '')) + ' · ' + (ba.resgatadoEm ? 'resgatado' : 'desbloqueado') + '</div>';
            html += '<div class="cal-roleta" id="calRoleta">';
            PREMIOS_BAU.forEach(p => {
                html += '<div class="cal-premio" data-id="' + p.id + '"><span class="e">' + p.icone + '</span>' + p.nome + '</div>';
            });
            html += '</div>';
            html += '<div class="cal-linha" style="margin-top:10px"><span id="calResultado">' + (ba.resgatadoEm ? 'Resgatado: ' + (premio ? premio.nome : '') : (ba.girado ? 'Prêmio: ' + (premio ? premio.nome : '') : 'Clique para girar')) + '</span>';
            if (!ba.girado) html += '<button class="cal-btn" onclick="window.calendarioGirar()">ABRIR BAÚ</button>';
            else if (!ba.resgatadoEm) html += '<button class="cal-btn" onclick="window.calendarioResgatarBau()">RESGATAR</button>';
            html += '</div>';
        }
        html += '</div>';
        html += '<div class="cal-versao">' + versao() + ' · Calendário de Anhangá · fundos configuráveis em temas-catalogo.js</div>';
        try {
            (window._calExtrasV206 || []).forEach(fn => { html += fn(c) || ''; });
        } catch (e) {}
        panel.innerHTML = html;
        ov.classList.add('active');
    }

    function abrirPainel() {
        injetarCSS();
        renderizarPainel();
        som('click');
    }
    function fecharPainel() {
        const ov = document.getElementById('calendarioOverlay');
        if (ov) ov.classList.remove('active');
    }
    window.calendarioAbrir = abrirPainel;
    window.calendarioFechar = fecharPainel;

    function girarBau() {
        const c = garantirCheckin();
        const ba = bauAtual(c);
        if (!c || !ba || ba.girado || ba.resgatadoEm) return;
        ba.girado = true;
        salvar();
        som('chocalho');
        renderizarPainel();
        const itens = Array.from(document.querySelectorAll('#calRoleta .cal-premio'));
        if (!itens.length) return;
        const alvo = itens.find(el => el.dataset.id === ba.premioId) || itens[0];
        let passo = 0;
        const total = 26;
        const timer = setInterval(() => {
            itens.forEach(el => el.classList.remove('girando'));
            itens[passo % itens.length].classList.add('girando');
            passo++;
            if (passo >= total) {
                clearInterval(timer);
                itens.forEach(el => el.classList.remove('girando'));
                alvo.classList.add('venceu');
                const res = document.getElementById('calResultado');
                const premio = PREMIOS_BAU.find(p => p.id === ba.premioId);
                if (res) res.textContent = 'Prêmio: ' + (premio ? premio.nome : '');
                const btn = document.querySelector('#calendarioPanel .cal-btn[onclick*="calendarioResgatarBau"]');
                if (!btn) {
                    const linha = res ? res.parentElement : null;
                    if (linha) {
                        const b = document.createElement('button');
                        b.className = 'cal-btn';
                        b.textContent = 'RESGATAR';
                        b.onclick = window.calendarioResgatarBau;
                        linha.appendChild(b);
                    }
                }
                som('forja');
            }
        }, 70 + passo * 4);
    }
    window.calendarioGirar = girarBau;

    window.calendarioResgatarAura = function (temaId) {
        try {
            if (typeof window.aurasResgatar === 'function') window.aurasResgatar(temaId);
        } catch (e) {}
        window.calendarioMarcarAuraResgatada(temaId);
        renderizarSeAberto();
    };

    // ─────────────────────────────────────────────────────────────
    // BOTÃO NA ALDEIA + SELO DE VERSÃO NO PERFIL
    // ─────────────────────────────────────────────────────────────
    function atualizarIndicador() {
        const b = document.querySelector('#btnCalendarioV206');
        if (!b) return;
        const pendente = temRecompensaParaResgatar();
        const ba = bauAtual(garantirCheckin());
        const bauPendente = !!(ba && !ba.resgatadoEm);
        b.classList.toggle('pendente', pendente || bauPendente);
        const titulo = pendente ? 'Recompensa diária para resgatar — clique no calendário'
            : (bauPendente ? 'Baú do mês disponível — clique no calendário' : 'Calendário de Anhangá');
        b.title = titulo;
        b.setAttribute('aria-label', titulo);
    }
    window.calendarioAtualizarIndicador = atualizarIndicador;

    function injetarBotao() {
        injetarCSS();
        const jaExiste = !!document.getElementById('btnCalendarioV206');
        atualizarIndicador();
        if (jaExiste) return;
        const hosts = ['.modern-ald-header', '.aldeia-top-bar', '#aldeiaVisualWrap'];
        let host = null;
        for (const sel of hosts) {
            const el = document.querySelector(sel);
            if (el) { host = el; break; }
        }
        if (!host) return;
        const b = document.createElement('button');
        b.id = 'btnCalendarioV206';
        b.innerHTML = '📅';
        b.title = 'Calendário de Anhangá';
        b.setAttribute('aria-label', 'Calendário de Anhangá');
        b.onclick = abrirPainel;
        host.appendChild(b);
        atualizarIndicador();
    }

    function injetarVersaoPerfil() {
        injetarCSS();
        document.querySelectorAll('.perfil-versao-v206').forEach(el => el.remove());
        const alvos = ['#storyScreen .profile-name', '#storyScreen .profile-leader-title'];
        for (const sel of alvos) {
            const el = document.querySelector(sel);
            if (!el) continue;
            const badge = document.createElement('span');
            badge.className = 'perfil-versao-v206';
            badge.textContent = versao();
            el.appendChild(badge);
            break;
        }
    }

    function instalarHooksUI() {
        const nomes = ['renderAldeiaScreen', '_abrirTelaPerfilV3'];
        nomes.forEach(nome => {
            const orig = window[nome];
            if (typeof orig !== 'function' || orig._calHookV206) return;
            window[nome] = function () {
                const r = orig.apply(this, arguments);
                setTimeout(() => { try { injetarBotao(); injetarVersaoPerfil(); } catch (e) {} }, 60);
                return r;
            };
            window[nome]._calHookV206 = true;
        });
    }

    function garantirUI() {
        window.calendarioUITicks = (window.calendarioUITicks || 0) + 1;
        try { injetarBotao(); injetarVersaoPerfil(); } catch (e) {}
    }
    window.calendarioInjetarUI = garantirUI;

    // boot
    injetarCSS();
    instalarHooksUI();
    document.addEventListener('DOMContentLoaded', () => setTimeout(garantirUI, 200));
    setTimeout(() => { try { garantirMissaoDoDia(); } catch (e) {} garantirUI(); atualizarIndicador(); }, 120);

    // A aldeia troca window.renderAldeiaScreen durante o init dela (que espera
    // SPRITES_STORY). Reinstalamos o hook e reinserimos o botão caso isso ocorra.
    setInterval(() => {
        instalarHooksUI();
        garantirUI();
    }, 500);

    // A versão chega de forma assíncrona (fetch do sw.js): atualiza o que
    // já estiver na tela assim que ela for resolvida.
    if (typeof window.addEventListener === 'function') {
        window.addEventListener('versaojogo:ready', () => {
            try {
                document.querySelectorAll('.perfil-versao-v206').forEach(el => { el.textContent = versao(); });
                document.querySelectorAll('.cal-versao').forEach(el => {
                    el.textContent = versao() + ' · Calendário de Anhangá · fundos configuráveis em temas-catalogo.js';
                });
            } catch (e) {}
        });
    }

    console.log('✅ [V203/V204] Calendário de Anhangá ativo (' + versao() + ').');
})();
