/* =================================================================
 * calendario-tematico.js — V203 + V204 (Calendário de Anhangá)
 * Reformulação das missões diárias: 18 missões de objetivo único,
 * contagem por contexto/save, resgate no card da missão/dia e
 * compensação dos dias de dezembro/2026 até 11/12/2026.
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
        { id: 'inimigos_qualquer3', tipo: 'inimigos_qualquer', meta: 3,  categoria: 'combate',   texto: 'Derrote 3 inimigos',                              icone: '⚔️' },
        { id: 'inimigos_qualquer5', tipo: 'inimigos_qualquer', meta: 5,  categoria: 'combate',   texto: 'Derrote 5 inimigos',                              icone: '💀' },
        { id: 'boss1',              tipo: 'boss',              meta: 1,  categoria: 'combate',   texto: 'Derrote 1 boss (ato, evento ou raid)',            icone: '👹' },
        { id: 'mesmo_ato3',         tipo: 'mesmo_ato',         meta: 3,  categoria: 'combate',   texto: 'Derrote 3 inimigos de um mesmo ato',              icone: '🗺️' },
        { id: 'inimigos_atos3',     tipo: 'inimigos_atos',     meta: 3,  categoria: 'atos',      texto: 'Derrote 3 inimigos nos atos',                     icone: '⚔️' },
        { id: 'inimigos_atos5',     tipo: 'inimigos_atos',     meta: 5,  categoria: 'atos',      texto: 'Derrote 5 inimigos nos atos',                     icone: '⚔️' },
        { id: 'fase_ato1',          tipo: 'fases_ato',         meta: 1,  categoria: 'atos',      texto: 'Conclua 1 fase de ato',                           icone: '🏁' },
        { id: 'fases_ato2',         tipo: 'fases_ato',         meta: 2,  categoria: 'atos',      texto: 'Conclua 2 fases de ato',                          icone: '🏁' },
        { id: 'fases_qualquer2',    tipo: 'fases_qualquer',    meta: 2,  categoria: 'progresso', texto: 'Conclua 2 fases em qualquer conteúdo',            icone: '🧭' },
        { id: 'batalhas2',          tipo: 'batalhas',          meta: 2,  categoria: 'progresso', texto: 'Jogue 2 batalhas até o fim',                      icone: '🎲' },
        { id: 'vitoria_de_pe1',     tipo: 'vitoria_de_pe',     meta: 1,  categoria: 'progresso', texto: 'Vença 1 fase com todos os heróis de pé',          icone: '🛡️' },
        { id: 'materiais5',         tipo: 'materiais',         meta: 5,  categoria: 'coleta',    texto: 'Colete 5 materiais em batalhas',                  icone: '🎒' },
        { id: 'materiais10',        tipo: 'materiais',         meta: 10, categoria: 'coleta',    texto: 'Colete 10 materiais em batalhas',                 icone: '🎒' },
        { id: 'forma1',             tipo: 'formas',            meta: 1,  categoria: 'mecanica',  texto: 'Faça 1 forma de 4 tiles',                         icone: '🔷' },
        { id: 'formas2',            tipo: 'formas',            meta: 2,  categoria: 'mecanica',  texto: 'Faça 2 formas de 4 tiles',                        icone: '🔶' },
        { id: 'poder_ancestral1',   tipo: 'poder_ancestral',   meta: 1,  categoria: 'mecanica',  texto: 'Use o Poder Ancestral 1 vez',                     icone: '✨' },
        { id: 'solo_sagrado1',      tipo: 'solo_sagrado',      meta: 1,  categoria: 'mecanica',  texto: 'Use o Solo Sagrado 1 vez',                        icone: '🌿' },
        { id: 'turnos12',           tipo: 'turnos',            meta: 12, categoria: 'mecanica',  texto: 'Jogue 12 turnos',                                 icone: '⏳' },
    ];

    // Compensação pelos bugs de contagem: saves existentes até o fim de
    // 11/12/2026 recebem os dias de dezembro até essa data como concluídos.
    // A data é fixa de propósito: abrir o jogo depois não gera dias grátis
    // novos, e save criado depois do corte não recebe a compensação.
    const COMPENSACAO_MISSOES = { id: 'bugs-missoes-2026-12-11', mes: '2026-12', ate: '2026-12-11' };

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

    // Permutação determinística do ciclo sem categoria repetida em dias
    // seguidos: a cada posição, entre as categorias diferentes da anterior,
    // escolhe uma das que ainda têm mais missões restantes (desempate pela
    // semente do ciclo). Como a maior categoria tem 5 de 18, sempre há
    // escolha válida; a categoria final do ciclo anterior entra como
    // "anterior" inicial, então a virada de ciclo também não repete.
    function embaralharCiclo(ciclo, categoriaAnterior) {
        const restantes = MISSOES.slice();
        let seed = hashInt((ciclo | 0) + 0x6d2b79f5);
        const proximo = () => {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            return seed;
        };
        // Embaralha a ordem interna primeiro para o desempate variar por ciclo.
        for (let i = restantes.length - 1; i > 0; i--) {
            const j = proximo() % (i + 1);
            const t = restantes[i]; restantes[i] = restantes[j]; restantes[j] = t;
        }
        const ordem = [];
        let anterior = categoriaAnterior || null;
        while (restantes.length) {
            const contagem = {};
            restantes.forEach(m => { contagem[m.categoria] = (contagem[m.categoria] || 0) + 1; });
            let maior = 0;
            Object.keys(contagem).forEach(cat => {
                if (cat !== anterior && contagem[cat] > maior) maior = contagem[cat];
            });
            let idx = restantes.findIndex(m => m.categoria !== anterior && contagem[m.categoria] === maior);
            if (idx < 0) idx = 0; // inalcançável com o pool atual; nunca trava
            const escolhida = restantes.splice(idx, 1)[0];
            ordem.push(escolhida);
            anterior = escolhida.categoria;
        }
        return ordem;
    }

    const _ciclosMissao = [];

    function missaoDoCiclo(ciclo) {
        // Ciclos são construídos em ordem desde o 0 para a categoria final
        // de cada um alimentar o próximo. São ~1.2 mil ciclos até hoje e
        // cada um tem 18 itens: custo desprezível e fica em cache.
        if (ciclo < 0) return embaralharCiclo(ciclo, null);
        while (_ciclosMissao.length <= ciclo) {
            const n = _ciclosMissao.length;
            const anterior = n > 0
                ? _ciclosMissao[n - 1][_ciclosMissao[n - 1].length - 1].categoria
                : null;
            _ciclosMissao.push(embaralharCiclo(n, anterior));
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
        if (!c.missao || c.missao.concluidaEm || c.recompensaCreditada) return;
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
                recompensa: c.recompensa,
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
    // CONTAGEM POR CONTEXTO E POR SAVE
    // Antes a detecção era por diferença de listas únicas
    // (bossesDefeated.length etc.): repetir boss não contava, evento
    // contava como ato e trocar de save creditava a diferença.
    // Agora cada evento do jogo incrementa contadores do dia que
    // vivem dentro do checkin do próprio save.
    // ─────────────────────────────────────────────────────────────
    let _dentroSave = false;
    let _garantindoMissao = false;
    let _creditandoRecompensa = false;
    let _finalizandoFase = 0;
    const _resgatandoDias = new Set();
    const _hooksInstalados = {};

    function nomeSaveAtual() {
        try {
            if (typeof STORY_CURRENT_SAVE_NAME !== 'undefined' && STORY_CURRENT_SAVE_NAME) {
                return String(STORY_CURRENT_SAVE_NAME);
            }
        } catch (e) {}
        try {
            if (typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS && STORY_PROGRESS.saveName) {
                return String(STORY_PROGRESS.saveName);
            }
        } catch (e) {}
        return '';
    }

    function contadoresPadrao(dia, saveNome) {
        return {
            dia: dia,
            saveNome: saveNome || '',
            inimigos_qualquer: 0,
            inimigos_atos: 0,
            boss: 0,
            fases_ato: 0,
            fases_qualquer: 0,
            batalhas: 0,
            vitoria_de_pe: 0,
            materiais: 0,
            formas: 0,
            poder_ancestral: 0,
            solo_sagrado: 0,
            turnos: 0,
            atos: {},
        };
    }

    function garantirContadores(c) {
        const hoje = hojeStr();
        const saveNome = nomeSaveAtual();
        if (!c.contadores || c.contadores.dia !== hoje) {
            const novos = contadoresPadrao(hoje, saveNome);
            // Migra a contagem antiga por ato se ela era de hoje.
            if (c.atosDia === hoje && c.atos && typeof c.atos === 'object') {
                novos.atos = Object.assign({}, c.atos);
            }
            c.contadores = novos;
        }
        if (!c.contadores.atos || typeof c.contadores.atos !== 'object') c.contadores.atos = {};
        // O checkin já é do save carregado; só registra a quem pertence.
        // Trocar de save carrega outro checkin, nunca mistura contadores.
        if (!c.contadores.saveNome) c.contadores.saveNome = saveNome;
        return c.contadores;
    }

    function progressoDoContador(c, tipo) {
        const cont = garantirContadores(c);
        if (tipo === 'mesmo_ato') {
            return Math.max(0, ...Object.values(cont.atos).map(v => Number(v) || 0));
        }
        return Number(cont[tipo]) || 0;
    }

    function atualizarProgressoMissao(c) {
        if (!c || !c.missao) return;
        const atual = progressoDoContador(c, c.missao.tipo);
        // Nunca regride o progresso já exibido (ex.: missão antiga migrada).
        c.missao.progresso = Math.min(c.missao.meta, Math.max(c.missao.progresso || 0, atual));
        if (!c.missao.concluidaEm && c.missao.progresso >= c.missao.meta) {
            completarMissao(c);
        }
    }

    // mapa: { tipo: quantidade, ... }; capAto: capítulo para mesmo_ato.
    function registrarContadores(mapa, capAto) {
        try {
            if (!nomeSaveAtual()) return; // sem save carregado, nada conta
            const c = garantirMissaoDoDia();
            if (!c) return;
            const cont = garantirContadores(c);
            let mudou = false;
            Object.keys(mapa || {}).forEach(tipo => {
                const qtd = Number(mapa[tipo]) || 0;
                if (qtd <= 0) return;
                if (tipo === 'mesmo_ato') {
                    const chave = String(capAto || 1);
                    cont.atos[chave] = (Number(cont.atos[chave]) || 0) + qtd;
                    c.atos = cont.atos;
                    c.atosDia = cont.dia;
                } else if (tipo in cont) {
                    cont[tipo] = (Number(cont[tipo]) || 0) + qtd;
                } else {
                    return;
                }
                mudou = true;
            });
            if (!mudou) return;
            atualizarProgressoMissao(c);
            renderizarSeAberto();
            atualizarIndicador();
            // Dentro do wrapper de save quem persiste é o save original;
            // durante garantirMissaoDoDia ela mesma salva no fim.
            if (!_dentroSave && !_garantindoMissao) salvar();
        } catch (e) {
            console.warn('[calendário] registrarContadores:', e);
        }
    }

    function contextoAtual() {
        let phase = null;
        try { phase = (typeof storyCurrentPhase !== 'undefined') ? storyCurrentPhase : null; } catch (e) {}
        let enemyId = null, restantes = 0;
        try {
            if (typeof storyEnemiesRemaining !== 'undefined' && Array.isArray(storyEnemiesRemaining)) {
                enemyId = storyEnemiesRemaining[0] || null;
                restantes = storyEnemiesRemaining.length;
            }
        } catch (e) {}
        const eb = window._eventoBatalha || null;
        const nb = window._nacaoBatalha || null;
        // Flags antigas (_eventoMode, _nacaoAtivo, _raidMode, _pvpMode)
        // podem ficar ligadas depois de sair desses modos; quem manda é a
        // batalha ativa de verdade. Fase de ato carregada + _storyMode é
        // ato, mesmo com flag velha ligada — era isso que fazia a missão
        // "Conclua 2 fases de ato" não contabilizar (13/12/2026).
        const emEvento = !!(eb && eb.ativa);
        const emNacao = !!(nb && nb.ativa);
        const emAto = !!(phase && window._storyMode && !emEvento && !emNacao);
        const emRaid = !!window._raidMode && !emAto;
        const emPvp = !!window._pvpMode && !emAto;
        const tipo = emAto ? 'ato' : emRaid ? 'raid' : emNacao ? 'nacao'
            : emEvento ? 'evento' : emPvp ? 'pvp' : (phase ? 'ato' : 'qualquer');
        const cap = (phase && phase.chapter)
            || (typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS && STORY_PROGRESS.currentChapter)
            || 1;
        let isBoss = false;
        if (emRaid) {
            isBoss = !!window.raidAtual && (enemyId === window.raidAtual || restantes <= 1);
        } else if (emNacao) {
            isBoss = !!(nb && nb.isFinal && restantes <= 1);
        } else if (emEvento) {
            isBoss = !!(eb && eb.faseId === 'boss'
                && (enemyId === eb.bossId || eb.isPesadelo || restantes <= 1));
        } else if (phase && phase.isBoss) {
            const fila = Array.isArray(phase.enemies) ? phase.enemies : [];
            isBoss = restantes <= 1 || (fila.length > 0 && enemyId === fila[fila.length - 1]);
        }
        return { tipo, cap, phase, enemyId, restantes, isBoss };
    }

    function emBatalha() {
        try {
            if (typeof storyBattleActive !== 'undefined' && storyBattleActive) return true;
        } catch (e) {}
        return !!(window._storyMode || window._raidMode || window._nacaoAtivo
            || window._eventoAtivo || window._eventoMode
            || (window._eventoBatalha && window._eventoBatalha.ativa)
            || (window._nacaoBatalha && window._nacaoBatalha.ativa));
    }

    function algumHeroiCaido() {
        try {
            if (typeof players !== 'undefined' && Array.isArray(players)) {
                return players.some(p => p && p.dead);
            }
        } catch (e) {}
        return false;
    }

    // ─────────────────────────────────────────────────────────────
    // COMPENSAÇÃO (dezembro/2026 até 11/12) + RESGATE POR DIA
    // ─────────────────────────────────────────────────────────────
    function recompensaPreparadaParaDia(dia) {
        return prepararRecompensa(getRecompensaDoDia(dataDeStr(dia)), dia);
    }

    function sincronizarRegHoje(c) {
        if (!c || !c.missao || !c.diaAtual) return;
        const mes = garantirMes(c, dataDeStr(c.diaAtual));
        if (!mes) return;
        let reg = mes.dias[c.diaAtual];
        if (c.missao.concluidaEm && !reg) {
            reg = mes.dias[c.diaAtual] = {
                dia: c.diaAtual,
                missaoId: c.missao.id,
                missaoTexto: c.missao.texto,
                icone: c.missao.icone,
                concluidaEm: c.missao.concluidaEm,
                recompensaTexto: c.recompensa ? c.recompensa.texto : '',
                recompensa: c.recompensa || recompensaPreparadaParaDia(c.diaAtual),
                recompensaCreditada: !!c.recompensaCreditada,
            };
        }
        if (reg) {
            if (c.recompensaCreditada) reg.recompensaCreditada = true;
            if (!reg.recompensa && !reg.recompensaCreditada) {
                reg.recompensa = (c.diaAtual === hojeStr() && c.recompensa)
                    ? c.recompensa : recompensaPreparadaParaDia(c.diaAtual);
                reg.recompensaTexto = reg.recompensa.texto;
            }
        }
        mes.concluidas = Object.keys(mes.dias)
            .filter(k => mes.dias[k] && mes.dias[k].concluidaEm).length;
    }

    function aplicarCompensacao(c) {
        if (!c || c.compensacaoMissoes === COMPENSACAO_MISSOES.id) return false;
        if (!nomeSaveAtual()) return false; // progresso padrão, sem save
        let criadoEm = null;
        try {
            criadoEm = (typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS)
                ? Number(STORY_PROGRESS.createdAt) : null;
        } catch (e) {}
        const fimDoCorte = dataDeStr(COMPENSACAO_MISSOES.ate);
        fimDoCorte.setHours(23, 59, 59, 999);
        if (Number.isFinite(criadoEm) && criadoEm > fimDoCorte.getTime()) {
            return false; // save criado depois dos bugs: sem compensação
        }
        const mes = garantirMes(c, dataDeStr(COMPENSACAO_MISSOES.mes + '-01'));
        if (!mes) return false;
        const ultimoDia = Number(COMPENSACAO_MISSOES.ate.slice(8, 10));
        let novos = 0;
        for (let diaNum = 1; diaNum <= ultimoDia; diaNum++) {
            const dia = COMPENSACAO_MISSOES.mes + '-' + pad2(diaNum);
            let reg = mes.dias[dia];
            if (reg && reg.concluidaEm) {
                if (!reg.recompensa && !reg.recompensaCreditada) {
                    reg.recompensa = (dia === c.diaAtual && c.recompensa)
                        ? c.recompensa : recompensaPreparadaParaDia(dia);
                    reg.recompensaTexto = reg.recompensa.texto;
                }
                continue;
            }
            const base = getMissaoDoDia(dataDeStr(dia));
            const rec = (dia === c.diaAtual && c.recompensa)
                ? c.recompensa : recompensaPreparadaParaDia(dia);
            // Hoje mantém a missão que já estava aberta no save (pode ser
            // do pool antigo); a grade e o card principal mostram o mesmo.
            const missaoDia = (dia === c.diaAtual && c.missao) ? c.missao : base;
            reg = mes.dias[dia] = {
                dia: dia,
                missaoId: missaoDia.id,
                missaoTexto: missaoDia.texto,
                icone: missaoDia.icone,
                concluidaEm: Date.now(),
                recompensaTexto: rec.texto,
                recompensa: rec,
                recompensaCreditada: false,
                compensacao: true,
            };
            novos++;
            if (!c.historico.some(h => h && h.dia === dia)) {
                c.historico.push({ dia: dia, missao: base.id, recompensa: rec.texto, concluidaEm: reg.concluidaEm });
            }
        }
        if (c.historico.length > 90) c.historico = c.historico.slice(-90);
        c.diarias = (c.diarias || 0) + novos;
        mes.concluidas = Object.keys(mes.dias)
            .filter(k => mes.dias[k] && mes.dias[k].concluidaEm).length;

        // Hoje dentro do período compensado: missão do dia já nasce concluída.
        if (c.diaAtual && c.diaAtual <= COMPENSACAO_MISSOES.ate
            && c.diaAtual.slice(0, 7) === COMPENSACAO_MISSOES.mes && c.missao) {
            const regHoje = mes.dias[c.diaAtual];
            if (regHoje && regHoje.concluidaEm) {
                c.missao.progresso = c.missao.meta;
                if (!c.missao.concluidaEm) c.missao.concluidaEm = regHoje.concluidaEm;
                if (!c.recompensa) c.recompensa = regHoje.recompensa;
                if (regHoje.recompensaCreditada || c.recompensaCreditada) {
                    regHoje.recompensaCreditada = true;
                    c.recompensaCreditada = true;
                    c.recompensaPendente = false;
                } else {
                    c.recompensaPendente = true;
                    c.recompensaCreditada = false;
                }
            }
        }

        // Baú só se o mês inteiro estiver concluído (não é o caso do corte
        // em 11/12). Aura/semana temática NÃO é concedida pela compensação:
        // ela continua exigindo o fluxo normal de missões concluídas jogando.
        if (mes.concluidas >= mes.total && !mes.bau) {
            const premio = sortearPonderado(PREMIOS_BAU,
                (seedData(dataDeStr(mes.mes + '-01')) ^ (mes.concluidas * 7919)) >>> 0);
            definirBau(c, { prontoEm: Date.now(), premioId: premio.id, girado: false, resgatadoEm: null, mes: mes.mes });
        }

        c.compensacaoMissoes = COMPENSACAO_MISSOES.id;
        if (novos > 0) {
            aviso('📅 MISSÕES COMPENSADAS',
                'Os dias de dezembro até 11/12 foram concluídos pelos bugs de contagem. Resgate clicando nos cards dos dias.',
                '📅');
        }
        return true;
    }

    function diasResgataveis(c) {
        if (!c) return [];
        const lista = [];
        Object.keys(c.meses || {}).forEach(ym => {
            const mes = c.meses[ym];
            Object.keys((mes && mes.dias) || {}).forEach(dia => {
                const reg = mes.dias[dia];
                if (reg && reg.concluidaEm && !reg.recompensaCreditada) {
                    lista.push({ dia: dia, reg: reg });
                }
            });
        });
        // Pendência antiga de hoje sem registro no mês (saves muito antigos).
        if (c.recompensaPendente && !c.recompensaCreditada && c.missao
            && c.missao.concluidaEm && c.diaAtual
            && !lista.some(x => x.dia === c.diaAtual)) {
            lista.push({ dia: c.diaAtual, reg: null });
        }
        return lista.sort((a, b) => a.dia < b.dia ? -1 : 1);
    }

    function resgatarDia(dia) {
        if (!dia || _resgatandoDias.has(dia)) return false;
        const c = garantirMissaoDoDia();
        if (!c) return false;
        sincronizarRegHoje(c);
        const mes = garantirMes(c, dataDeStr(dia));
        const reg = mes && mes.dias[dia];
        const ehHoje = dia === c.diaAtual;
        if (ehHoje && c.recompensaCreditada) {
            if (reg) reg.recompensaCreditada = true;
            return false;
        }
        if (!reg || !reg.concluidaEm || reg.recompensaCreditada) return false;
        const rec = reg.recompensa
            || (ehHoje && c.recompensa ? c.recompensa : recompensaPreparadaParaDia(dia));
        _resgatandoDias.add(dia);
        try {
            // Marca antes de creditar: clique duplo nunca paga duas vezes.
            reg.recompensa = rec;
            reg.recompensaCreditada = true;
            reg.creditadaEm = Date.now();
            if (ehHoje) {
                c.recompensa = rec;
                c.recompensaCreditada = true;
                c.recompensaPendente = false;
                c.resgatadaEm = Date.now();
            }
            _creditandoRecompensa = true;
            try { creditarRecompensaDiaria(Object.assign({}, rec)); }
            finally { _creditandoRecompensa = false; }
            salvar();
            som('win');
            aviso('🎁 RECOMPENSA RECEBIDA', rec.texto, '📅');
            atualizarIndicador();
            renderizarSeAberto();
            return true;
        } finally {
            _resgatandoDias.delete(dia);
        }
    }
    window.calendarioResgatarDia = resgatarDia;

    // ─────────────────────────────────────────────────────────────
    // MATERIAIS POR DELTA DE INVENTÁRIO (amarrado ao save)
    // Só conta aumento de materiais durante batalha; o resgate da
    // própria recompensa é excluído pela flag _creditandoRecompensa
    // e compras na aldeia ficam fora por não haver batalha ativa.
    // ─────────────────────────────────────────────────────────────
    function totalMateriais() {
        try {
            if (typeof STORY_PROGRESS === 'undefined' || !STORY_PROGRESS) return 0;
            const inv = STORY_PROGRESS.inventory || {};
            const ids = Array.from(new Set(
                ((typeof STORY_MATERIALS !== 'undefined' && STORY_MATERIALS)
                    ? Object.keys(STORY_MATERIALS) : [])
                .concat(MAT_COMUNS, MAT_RAROS)));
            return ids.reduce((soma, id) => soma + (Number(inv[id]) || 0), 0);
        } catch (e) { return 0; }
    }

    let _snapshotMateriais = null; // { saveNome, total }
    const _origSave = window.saveStoryProgress;
    window.saveStoryProgress = function () {
        const saveNome = nomeSaveAtual();
        const total = totalMateriais();
        if (_snapshotMateriais && _snapshotMateriais.saveNome === saveNome
            && saveNome && !_creditandoRecompensa && !_garantindoMissao
            && emBatalha() && total > _snapshotMateriais.total) {
            _dentroSave = true;
            try {
                registrarContadores({ materiais: total - _snapshotMateriais.total });
            } finally { _dentroSave = false; }
        }
        // Troca de save (ou primeiro save): só reinicia a base, sem crédito.
        _snapshotMateriais = { saveNome: saveNome, total: totalMateriais() };
        return typeof _origSave === 'function' ? _origSave.apply(this, arguments) : undefined;
    };
    if (_origSave) Object.assign(window.saveStoryProgress, _origSave);

    // ─────────────────────────────────────────────────────────────
    // MISSÃO DO DIA
    // ─────────────────────────────────────────────────────────────
    const TIPOS_ANTIGOS = {
        inimigos: 'inimigos_atos',
        qualquer: 'inimigos_qualquer',
        boss: 'boss',
        ato: 'mesmo_ato',
    };

    function garantirMissaoDoDia() {
        if (_garantindoMissao) return garantirCheckin();
        _garantindoMissao = true;
        try {
            const c = garantirCheckin();
            if (!c) return null;
            const hoje = hojeStr();
            let mudou = false;
            if (c.atosDia !== hoje) {
                c.atos = {};
                c.atosDia = hoje;
                mudou = true;
            }
            garantirMes(c);
            garantirContadores(c);
            if (!c.diaAtual || c.diaAtual !== hoje || !c.missao || c.missao.dia !== hoje) {
                const base = getMissaoDoDia();
                c.diaAtual = hoje;
                c.missao = {
                    id: base.id, tipo: base.tipo, categoria: base.categoria,
                    meta: base.meta, progresso: 0, dia: hoje,
                    concluidaEm: null, texto: base.texto, icone: base.icone,
                };
                c.recompensa = prepararRecompensa(getRecompensaDoDia(), hoje);
                c.recompensaCreditada = false;
                c.recompensaPendente = false;
                c.resgatadaEm = null;
                mudou = true;
            } else {
                const base = MISSOES.find(m => m.id === c.missao.id);
                if (base) {
                    c.missao.tipo = base.tipo;
                    c.missao.categoria = base.categoria;
                    c.missao.meta = base.meta;
                    c.missao.texto = base.texto;
                    c.missao.icone = base.icone;
                } else if (TIPOS_ANTIGOS[c.missao.tipo]) {
                    // Missão do pool antigo ainda aberta hoje: mantém texto e
                    // progresso, só traduz o tipo para o contador novo.
                    c.missao.tipo = TIPOS_ANTIGOS[c.missao.tipo];
                } else {
                    // Ex.: antiga missão de craft: troca pela missão nova do
                    // dia carregando o progresso que já existia.
                    const nova = getMissaoDoDia();
                    const progressoAntes = c.missao.progresso || 0;
                    const concluidaAntes = c.missao.concluidaEm || null;
                    c.missao = {
                        id: nova.id, tipo: nova.tipo, categoria: nova.categoria,
                        meta: nova.meta, progresso: Math.min(nova.meta, progressoAntes),
                        dia: hoje, concluidaEm: concluidaAntes,
                        texto: nova.texto, icone: nova.icone,
                    };
                    mudou = true;
                }
                if (prepararSeNecessario(c)) mudou = true;
            }
            // Progresso já contado hoje entra no contador (migração) e o
            // contador manda no progresso exibido daqui em diante.
            const cont = garantirContadores(c);
            if (c.missao.tipo === 'mesmo_ato') {
                const maior = Math.max(0, ...Object.values(cont.atos).map(v => Number(v) || 0));
                if ((c.missao.progresso || 0) > maior && c.atosDia === hoje) {
                    cont.atos[String((typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS.currentChapter) || 1)] = c.missao.progresso;
                }
            } else if (c.missao.tipo in cont) {
                cont[c.missao.tipo] = Math.max(Number(cont[c.missao.tipo]) || 0, c.missao.progresso || 0);
            }
            sincronizarRegHoje(c);
            if (aplicarCompensacao(c)) mudou = true;
            sincronizarRegHoje(c);
            if (!c.missao.concluidaEm) atualizarProgressoMissao(c);
            if (mudou) salvar();
            return c;
        } finally {
            _garantindoMissao = false;
        }
    }
    window.calendarioGarantirHoje = garantirMissaoDoDia;

    // ─────────────────────────────────────────────────────────────
    // HOOKS DE DETECÇÃO (instalados uma vez; copiam as flags dos
    // wrappers anteriores para os reinstaladores deles não duplicarem)
    // ─────────────────────────────────────────────────────────────
    function embrulhar(nome, fabrica) {
        if (_hooksInstalados[nome]) return;
        const orig = window[nome];
        if (typeof orig !== 'function') return; // tenta de novo no próximo tick
        const wrapper = fabrica(orig);
        try { Object.assign(wrapper, orig); } catch (e) {}
        wrapper._calMissaoHook = true;
        window[nome] = wrapper;
        _hooksInstalados[nome] = true;
    }

    function instalarHooksMissao() {
        embrulhar('handleStoryBossDefeat', orig => async function () {
            const ctx = contextoAtual();
            const saveNome = nomeSaveAtual();
            let inimigosAntes = 0;
            try { inimigosAntes = Number(STORY_PROGRESS.enemiesDefeated) || 0; } catch (e) {}
            try {
                return await orig.apply(this, arguments);
            } finally {
                try {
                    let inimigosDepois = inimigosAntes;
                    try { inimigosDepois = Number(STORY_PROGRESS.enemiesDefeated) || 0; } catch (e) {}
                    const delta = inimigosDepois - inimigosAntes;
                    // Só conta se o abate realmente aconteceu neste save:
                    // chamada duplicada barrada pelo jogo tem delta zero.
                    if (delta > 0 && saveNome && saveNome === nomeSaveAtual()) {
                        const mapa = { inimigos_qualquer: delta };
                        if (ctx.tipo === 'ato') {
                            mapa.inimigos_atos = delta;
                            mapa.mesmo_ato = delta;
                        }
                        if (ctx.isBoss) mapa.boss = 1;
                        registrarContadores(mapa, ctx.cap);
                    }
                } catch (e) { console.warn('[calendário] hook derrota:', e); }
            }
        });

        embrulhar('finishStoryPhase', orig => function (victory) {
            let batalhaAtiva = false;
            try { batalhaAtiva = typeof storyBattleActive !== 'undefined' && !!storyBattleActive; } catch (e) {}
            const ctx = contextoAtual();
            const saveNome = nomeSaveAtual();
            const caidoAntes = algumHeroiCaido();
            _finalizandoFase++;
            try {
                return orig.apply(this, arguments);
            } finally {
                _finalizandoFase--;
                try {
                    if (batalhaAtiva && saveNome && saveNome === nomeSaveAtual()) {
                        const mapa = { batalhas: 1 };
                        if (victory) {
                            mapa.fases_qualquer = 1;
                            if (ctx.tipo === 'ato') mapa.fases_ato = 1;
                            if (!caidoAntes) mapa.vitoria_de_pe = 1;
                        }
                        registrarContadores(mapa);
                    }
                } catch (e) { console.warn('[calendário] hook fim de fase:', e); }
            }
        });

        embrulhar('eventoFinalizarPartida', orig => async function (vitoria, saindo) {
            const estavaAtivo = emBatalha();
            const saveNome = nomeSaveAtual();
            const caidoAntes = algumHeroiCaido();
            try {
                return await orig.apply(this, arguments);
            } finally {
                try {
                    // Se veio via finishStoryPhase, ele já contou.
                    if (_finalizandoFase === 0 && estavaAtivo && !saindo
                        && saveNome && saveNome === nomeSaveAtual()) {
                        const mapa = { batalhas: 1 };
                        if (vitoria) {
                            mapa.fases_qualquer = 1;
                            if (!caidoAntes) mapa.vitoria_de_pe = 1;
                        }
                        registrarContadores(mapa);
                    }
                } catch (e) { console.warn('[calendário] hook fim de evento:', e); }
            }
        });

        let ultimoFimRaid = '';
        embrulhar('raidMostrarTelaFinal', orig => function (vitoria) {
            const emRaid = !!window._raidMode;
            const saveNome = nomeSaveAtual();
            const caidoAntes = algumHeroiCaido();
            try {
                return orig.apply(this, arguments);
            } finally {
                try {
                    const chave = saveNome + '|' + (window.raidAtual || '') + '|' + Math.floor(Date.now() / 3000);
                    if (emRaid && saveNome && saveNome === nomeSaveAtual() && chave !== ultimoFimRaid) {
                        ultimoFimRaid = chave;
                        const mapa = { batalhas: 1 };
                        if (vitoria) {
                            mapa.boss = 1;
                            mapa.inimigos_qualquer = 1;
                            mapa.fases_qualquer = 1;
                            if (!caidoAntes) mapa.vitoria_de_pe = 1;
                        }
                        registrarContadores(mapa);
                    }
                } catch (e) { console.warn('[calendário] hook fim de raid:', e); }
            }
        });

        embrulhar('executeAction', orig => async function () {
            let valido = false, forma = null, tiles = 0, limiarPA = 9, turnosAntes = 0;
            const saveNome = nomeSaveAtual();
            try {
                const emTutorial = typeof tutorialMode !== 'undefined' && !!tutorialMode;
                const executando = typeof isExecutingAction !== 'undefined' && !!isExecutingAction;
                const bossAgindo = typeof bossAIIsRunning !== 'undefined' && !!bossAIIsRunning;
                const replayCoop = (typeof coopReplayRodando !== 'undefined' && !!coopReplayRodando)
                    || !!window._coopReplaySkillActive;
                const ativo = typeof gameActive === 'undefined' || !!gameActive;
                if (ativo && !emTutorial && !executando && !bossAgindo && !replayCoop
                    && typeof path !== 'undefined' && Array.isArray(path) && path.length > 0) {
                    valido = true;
                    tiles = path.length;
                    try { forma = typeof detectShape === 'function' ? detectShape(path.slice()) : null; } catch (e) {}
                    try {
                        const el = document.getElementById('bravely_tiles');
                        limiarPA = parseInt(el && el.value) || 9;
                    } catch (e) {}
                }
                try { turnosAntes = Number(RANKING.turns) || 0; } catch (e) {}
            } catch (e) {}
            try {
                return await orig.apply(this, arguments);
            } finally {
                try {
                    let turnosDepois = turnosAntes;
                    try { turnosDepois = Number(RANKING.turns) || 0; } catch (e) {}
                    const deltaTurnos = turnosDepois - turnosAntes;
                    // Só conta turno que o jogo realmente executou.
                    if (valido && deltaTurnos > 0 && saveNome && saveNome === nomeSaveAtual()) {
                        const mapa = { turnos: deltaTurnos };
                        if (forma) mapa.formas = 1;
                        if (tiles >= limiarPA) mapa.poder_ancestral = 1;
                        registrarContadores(mapa);
                    }
                } catch (e) { console.warn('[calendário] hook ação:', e); }
            }
        });

        embrulhar('handleSelect', orig => function () {
            let soloArmado = false, jogador = null;
            const saveNome = nomeSaveAtual();
            try {
                const emTutorial = typeof tutorialMode !== 'undefined' && !!tutorialMode;
                soloArmado = !emTutorial
                    && typeof skillActive !== 'undefined' && !!skillActive
                    && (typeof gameActive === 'undefined' || !!gameActive);
                if (typeof players !== 'undefined' && Array.isArray(players)) {
                    jogador = players[currentPlayerIdx] || null;
                }
            } catch (e) {}
            try {
                return orig.apply(this, arguments);
            } finally {
                try {
                    const consumiu = soloArmado && jogador && jogador.skillUsed
                        && typeof skillActive !== 'undefined' && !skillActive;
                    if (consumiu && saveNome && saveNome === nomeSaveAtual()) {
                        registrarContadores({ solo_sagrado: 1 });
                    }
                } catch (e) { console.warn('[calendário] hook solo sagrado:', e); }
            }
        });

        const aoTrocarSave = orig => function () {
            const r = orig.apply(this, arguments);
            try {
                // Base nova para o save carregado: nada da diferença conta.
                _snapshotMateriais = { saveNome: nomeSaveAtual(), total: totalMateriais() };
                garantirMissaoDoDia();
                atualizarIndicador();
            } catch (e) {}
            return r;
        };
        embrulhar('loadStoryProgressByName', aoTrocarSave);
        embrulhar('createNewStorySave', aoTrocarSave);
    }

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
                missaoId: (reg && reg.missaoId) || base.id,
                nome: (reg && reg.missaoTexto) || base.texto,
                icone: (reg && reg.icone) || base.icone,
                concluida,
                hoje: data === hojeRef,
                perdida: !concluida && data < hojeRef,
                futura: !concluida && data > hojeRef,
                recompensaCreditada: !!(reg && reg.recompensaCreditada),
                resgatavel: !!(concluida && reg && !reg.recompensaCreditada),
                recompensaTexto: (reg && reg.recompensaTexto) || '',
                compensacao: !!(reg && reg.compensacao),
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

    // Qualquer dia concluído e não resgatado (hoje ou anterior).
    function temRecompensaParaResgatar() {
        const c = garantirCheckin();
        return !!(c && diasResgataveis(c).length);
    }
    window.calendarioTemRecompensa = temRecompensaParaResgatar;
    window.calendarioDiasResgataveis = function () {
        const c = garantirMissaoDoDia();
        return c ? diasResgataveis(c).map(x => x.dia) : [];
    };
    window.calendarioRecompensaPendente = function () {
        const c = garantirCheckin();
        if (!c || !c.recompensa) return null;
        prepararSeNecessario(c);
        return {
            texto: c.recompensa.texto,
            detalhes: (c.recompensa.detalhes || []).map(d => Object.assign({}, d)),
            pendente: temRecompensaParaResgatar(),
            diasResgataveis: diasResgataveis(c).map(x => x.dia),
            creditada: !!c.recompensaCreditada,
            resgatadaEm: c.resgatadaEm || null,
        };
    };

    // Compatibilidade: resgatar a recompensa de hoje.
    function resgatarRecompensa() {
        const c = garantirMissaoDoDia();
        if (!c || !c.diaAtual) return false;
        return resgatarDia(c.diaAtual);
    }
    window.calendarioResgatarRecompensa = resgatarRecompensa;
    window.calendarioResgatarHojeTecla = function (ev) {
        if (ev && (ev.key === 'Enter' || ev.key === ' ')) {
            ev.preventDefault();
            resgatarRecompensa();
        }
    };

    function resgatarBau() {
        const c = garantirCheckin();
        const ba = bauAtual(c);
        if (!c || !ba || !ba.girado || ba.resgatadoEm) return false;
        const premio = PREMIOS_BAU.find(p => p.id === ba.premioId);
        ba.resgatadoEm = Date.now();
        _creditandoRecompensa = true;
        try { creditarPremioBau(premio); }
        finally { _creditandoRecompensa = false; }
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
      .cal-missao-card.resgatavel{cursor:pointer;border-color:#ffd54f;background:rgba(255,179,0,.16);box-shadow:0 0 0 2px rgba(255,213,79,.35),0 0 18px rgba(255,179,0,.35)}
      .cal-missao-card.resgatavel:hover{filter:brightness(1.12)}
      .cal-missao-card.resgatavel:focus-visible{outline:3px solid #ffd54f;outline-offset:2px}
      .cal-resgatar-cta{margin-top:9px;padding:10px 12px;border-radius:12px;background:linear-gradient(135deg,#ffb300,#ff6f00);color:#1a1200;font-weight:900;text-align:center}
      button.cal-dia{color:#fff;font:inherit;text-align:left;width:100%}
      .cal-dia.resgatavel{cursor:pointer;border-color:#ffd54f;background:rgba(255,179,0,.22);box-shadow:0 0 0 1px rgba(255,213,79,.5)}
      .cal-dia.resgatavel:hover{filter:brightness(1.15)}
      .cal-dia.resgatavel:focus-visible{outline:3px solid #ffd54f;outline-offset:2px}
      .cal-dia.recebida{background:rgba(0,200,120,.12)}
      .cal-pendentes-antigos{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}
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
        const resgataveis = diasResgataveis(c);
        const pendenteHoje = resgataveis.some(x => x.dia === c.diaAtual);
        const pendentesOutrosMeses = resgataveis.filter(x => x.dia.slice(0, 7) !== chaveMes());
        const creditada = !!c.recompensaCreditada;
        const detalhes = (c.recompensa && Array.isArray(c.recompensa.detalhes)) ? c.recompensa.detalhes : [];
        atualizarIndicador();

        let html = '<button class="cal-fechar" onclick="window.calendarioFechar()">✕</button>';
        html += '<h3>' + (tema ? tema.icone + ' Calendário de Anhangá — ' + tema.nome : '📅 Calendário de Anhangá') + '</h3>';
        html += '<div class="cal-sub">Missão única por dia · igual para todos os jogadores · grade do mês inteiro</div>';

        // V332: anuncia a raid temática da semana no próprio painel do
        // tema — ela existia, mas só aparecia enterrada no fim da tela
        // antiga de raids e nunca no menu de Eventos > RAIDS.
        // V336: procura QUALQUER raid temática ativa, não só a do tema
        // atual do painel — na compensação do Natal de 2026 (raid até
        // 30/12) o tema atual de 27–30/12 já é Ano Novo, e o anúncio
        // do Lobisomem de Natal precisa continuar aparecendo.
        const raidTemaSemana = (Array.isArray(window.RAIDS_TEMATICAS)
            && typeof window.raidTemaAtivo === 'function')
            ? window.RAIDS_TEMATICAS.find(r => window.raidTemaAtivo(r.id)) : null;
        if (raidTemaSemana) {
            const temaRaid = (typeof window.getTemaById === 'function')
                ? window.getTemaById(raidTemaSemana.id) : tema;
            let ateTexto = '';
            if (temaRaid && typeof window.getJanelaTema === 'function') {
                const j = window.getJanelaTema(temaRaid, new Date().getFullYear());
                ateTexto = ' · até ' + String(j.fim.getDate()).padStart(2, '0')
                    + '/' + String(j.fim.getMonth() + 1).padStart(2, '0');
            }
            html += '<div class="cal-card"><b>' + (temaRaid ? temaRaid.icone : '✨')
                + ' Raid temática em cartaz: ' + raidTemaSemana.titulo + '</b>'
                + '<div class="cal-pequeno">Em Eventos &gt; RAIDS (ou no card RAID da aldeia), '
                + 'primeiro card da tela' + ateTexto
                + ' · 5 tentativas por dia · encanto único do tema.</div></div>';
        }

        // Card principal da missão: concluída e não resgatada, o próprio
        // card é o botão de resgate (sem card separado abaixo da grade).
        html += '<div class="cal-card cal-missao-card' + (pendenteHoje ? ' resgatavel' : '') + '"'
            + (pendenteHoje
                ? ' role="button" tabindex="0" title="Clique para resgatar a recompensa de hoje"'
                  + ' aria-label="Missão concluída. Clique para resgatar a recompensa de hoje"'
                  + ' onclick="window.calendarioResgatarRecompensa()"'
                  + ' onkeydown="window.calendarioResgatarHojeTecla(event)"'
                : '')
            + '><div class="cal-missao"><span class="icone">' + m.icone + '</span><span>' + m.texto + '</span></div>';
        html += '<div class="cal-barra"><i style="width:' + pct + '%"></i></div>';
        html += '<div class="cal-pequeno">' + (feita ? '✅ Concluída hoje' : prog + ' / ' + m.meta) + '</div>';
        if (!feita) {
            html += '<div class="cal-pequeno">🎁 Recompensa surpresa ao concluir.</div>';
        } else {
            if (detalhes.length) {
                html += '<div class="cal-detalhes">';
                detalhes.forEach(d => { html += '<div class="cal-detalhe"><span>' + d.icone + '</span><span>' + d.texto + '</span></div>'; });
                html += '</div>';
            }
            if (pendenteHoje) {
                html += '<div class="cal-resgatar-cta">🎁 CLIQUE NESTE CARD PARA RESGATAR</div>';
            } else if (creditada) {
                html += '<div class="cal-pequeno">✅ Recompensa recebida' + (c.resgatadaEm ? ' hoje' : '') + ' · ' + c.recompensa.texto + '</div>';
            }
        }
        html += '</div>';

        if (pendentesOutrosMeses.length) {
            html += '<div class="cal-card"><b>🎁 Recompensas de dias anteriores</b>';
            html += '<div class="cal-pequeno">Clique num dia para resgatar a recompensa dele.</div>';
            html += '<div class="cal-pendentes-antigos">';
            pendentesOutrosMeses.forEach(x => {
                html += '<button type="button" class="cal-btn" title="Resgatar recompensa de ' + x.dia + '"'
                    + ' aria-label="Resgatar recompensa de ' + x.dia + '"'
                    + ' onclick="window.calendarioResgatarDia(\'' + x.dia + '\')">🎁 ' + x.dia + '</button>';
            });
            html += '</div></div>';
        }

        if (infoMes) {
            const pctMes = infoMes.total ? Math.round((infoMes.concluidas / infoMes.total) * 100) : 0;
            html += '<div class="cal-mes"><div class="cal-mes-titulo"><span>📆 ' + infoMes.chave + ' — ' + infoMes.total + ' dias</span><b>' + infoMes.concluidas + ' / ' + infoMes.total + '</b></div>';
            html += '<div class="cal-mes-barra"><i style="width:' + pctMes + '%"></i></div>';
            html += '<div class="cal-dias">';
            gradeMes.forEach(dia => {
                const cls = ['cal-dia'];
                let status = '⏳ Futura';
                if (dia.hoje) cls.push('hoje');
                if (dia.resgatavel) {
                    cls.push('concluida', 'resgatavel');
                    status = '🎁 Clique para resgatar';
                } else if (dia.concluida) {
                    cls.push('concluida', 'recebida');
                    status = dia.hoje ? '📍 HOJE · ✅ Recebida' : '✅ Recebida';
                }
                else if (dia.hoje) { status = '📍 HOJE — disponível'; }
                else if (dia.perdida) { cls.push('perdida'); status = '❌ Perdida'; }
                else { cls.push('futura'); }
                const conteudo = '<b>' + dia.dia + '</b><span class="cal-dia-icone">' + dia.icone + '</span>' + dia.nome
                    + '<span class="cal-dia-status">' + status + '</span>';
                if (dia.resgatavel) {
                    html += '<button type="button" class="' + cls.join(' ') + '"'
                        + ' title="' + dia.data + ' — ' + dia.nome + '. Clique para resgatar: ' + (dia.recompensaTexto || '') + '"'
                        + ' aria-label="Dia ' + dia.dia + ' concluído. Clique para resgatar a recompensa"'
                        + ' onclick="window.calendarioResgatarDia(\'' + dia.data + '\')">' + conteudo + '</button>';
                } else {
                    html += '<div class="' + cls.join(' ') + '" title="' + dia.data + ' — ' + dia.nome + '">' + conteudo + '</div>';
                }
            });
            html += '</div>';
            html += '<div class="cal-legenda"><span>🎁 Clique no dia para resgatar</span><span>✅ Recebida</span><span>📍 Dia atual</span><span>❌ Perdida — não pode ser refeita</span><span>⏳ Futura</span></div>';
            html += '</div>';
        }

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
        _creditandoRecompensa = true;
        try {
            if (typeof window.aurasResgatar === 'function') window.aurasResgatar(temaId);
        } catch (e) {} finally { _creditandoRecompensa = false; }
        window.calendarioMarcarAuraResgatada(temaId);
        renderizarSeAberto();
    };

    // ─────────────────────────────────────────────────────────────
    // BOTÃO NA ALDEIA + SELO DE VERSÃO NO PERFIL
    // ─────────────────────────────────────────────────────────────
    function atualizarIndicador() {
        const b = document.querySelector('#btnCalendarioV206');
        if (!b) return;
        const cInd = garantirCheckin();
        const qtdResgataveis = cInd ? diasResgataveis(cInd).length : 0;
        const pendente = qtdResgataveis > 0;
        const ba = bauAtual(cInd);
        const bauPendente = !!(ba && !ba.resgatadoEm);
        b.classList.toggle('pendente', pendente || bauPendente);
        const titulo = pendente ? qtdResgataveis + ' recompensa(s) diária(s) para resgatar — clique no calendário'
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
        const alvos = ['#storyScreen .profile-name', '#storyScreen .profile-leader-title'];
        let alvo = null;
        for (const sel of alvos) {
            const el = document.querySelector(sel);
            if (el) { alvo = el; break; }
        }
        const existentes = document.querySelectorAll('.perfil-versao-v206');
        // v326: idempotente — selo ja no lugar certo e com o texto
        // certo nao e removido/recriado a cada tick de 500ms.
        if (alvo && existentes.length === 1
            && existentes[0].parentNode === alvo
            && existentes[0].textContent === versao()) return;
        existentes.forEach(el => el.remove());
        if (!alvo) return;
        const badge = document.createElement('span');
        badge.className = 'perfil-versao-v206';
        badge.textContent = versao();
        alvo.appendChild(badge);
    }

    function instalarHooksUI() {
        const nomes = ['renderAldeiaScreen', '_abrirTelaPerfilV3'];
        nomes.forEach(nome => {
            const orig = window[nome];
            if (typeof orig !== 'function' || orig._calHookV206) return;
            const wrapped = function () {
                const r = orig.apply(this, arguments);
                setTimeout(() => { try { injetarBotao(); injetarVersaoPerfil(); } catch (e) {} }, 60);
                return r;
            };
            // v326: preserva TODAS as flags (_conqHooked, _conqTitHooked,
            // _ajudaV2...). Sem isso, este instalador (500ms) e o do
            // perfil/conquistas (2s) se envolviam um por cima do outro
            // para sempre, empilhando camada a cada volta.
            try { Object.assign(wrapped, orig); } catch (e) {}
            wrapped._calHookV206 = true;
            window[nome] = wrapped;
        });
    }

    function garantirUI() {
        window.calendarioUITicks = (window.calendarioUITicks || 0) + 1;
        try { injetarBotao(); injetarVersaoPerfil(); } catch (e) {}
    }
    window.calendarioInjetarUI = garantirUI;

    // boot
    injetarCSS();
    instalarHooksMissao();
    instalarHooksUI();
    document.addEventListener('DOMContentLoaded', () => setTimeout(garantirUI, 200));
    setTimeout(() => { try { garantirMissaoDoDia(); } catch (e) {} garantirUI(); atualizarIndicador(); }, 120);

    // A aldeia troca window.renderAldeiaScreen durante o init dela (que espera
    // SPRITES_STORY). Reinstalamos o hook e reinserimos o botão caso isso ocorra.
        setInterval(() => {
        instalarHooksMissao();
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
