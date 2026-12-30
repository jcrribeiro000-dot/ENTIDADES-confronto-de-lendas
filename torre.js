/* =================================================================
 * torre.js — V294 — Torre Infinita: Samaúma Ancestral (solo) + ranking online
 * -----------------------------------------------------------------
 * Desenho: ENTIDADES-torre-infinita-desenho.md (17/12/2026).
 * Solo primeiro, coop desenhado: o estado da run é 100% serializável
 * (JSON puro, seed, donos por herói, escolha pendente) para a dupla
 * virar dois jogadores sem reescrever a torre.
 *
 * COMO ENTRA NA BATALHA (auditoria de eventos/raid-solo):
 *   Reaproveita o motor do modo história como historia-eventos.js faz:
 *   fila storyEnemiesRemaining com 1 inimigo, storyCurrentPhase fake,
 *   initStoryBattle() e IA/skills do próprio inimigo. NÃO toca em
 *   coop.js/pvp.js/raid.js nem nos arquivos de solo: só hooks em
 *   window (finishStoryPhase, handleStoryDefeat, handleStoryBossDefeat,
 *   handleSelect, renderAldeiaScreen) que só agem com a torre ativa.
 *   Equipamento do save NÃO vale: applyHeroEquipment vira no-op só
 *   durante o init da batalha da torre (mesmo padrão do coop) e é
 *   restaurado em seguida. Nível/skills valem (motor normal).
 *   Dificuldade da história é forçada para Normal durante a batalha
 *   (senão o hook de dificuldade escalaria HP/ATK por cima da torre)
 *   e restaurada ao sair. Elemento/ATK do inimigo são ajustados
 *   temporariamente em STORY_ENEMIES e restaurados ao sair.
 *
 * DECISÕES ADOTADAS (abertas no desenho, declarar a Jonatan):
 *   1. Nome: Samaúma Ancestral.
 *   2. Entrada após fechar o Ato 4 quando detectável no save; se o
 *      save não tiver sinal detectável, libera com aviso.
 *   3. Reserva entra pela borda da arena (tile livre mais próximo
 *      da borda inferior), não no tile de quem caiu.
 *   4. V294: ranking ONLINE (livre + semanal com reset pela semana),
 *      econômico (lê só o topo 50, grava só quando o recorde
 *      melhora), nome único confirmado obrigatório p/ entrar, tetos
 *      anti-999 nas regras (semanal <=30, livre <=200, só sobe).
 *      Sem regra/sem rede: fica local/pendente, sem quebrar.
 *   5. Skin de marco/ranking para os DOIS heróis usados.
 *
 * SAVE: STORY_PROGRESS.torre (campo novo, saneado na leitura; sobe
 * junto no save da nuvem porque é o JSON inteiro). Run em andamento
 * fica salva e pode ser retomada fechando/abrin­do o jogo.
 * ================================================================= */
(function () {
    'use strict';
    var RAIZ = (typeof window !== 'undefined') ? window : globalThis;
    if (RAIZ._torreV282) return;
    RAIZ._torreV282 = true;
    var temDOM = (typeof document !== 'undefined');

    /* ============================================================
     * 1. LÓGICA PURA (testável em Node, sem DOM)
     * ============================================================ */

    var ELEMENTOS = ['FOGO', 'TERRA', 'AR', 'AGUA'];
    // Ciclo do jogo: FOGO > TERRA > AR > AGUA > FOGO
    var VENCE = { FOGO: 'TERRA', TERRA: 'AR', AR: 'AGUA', AGUA: 'FOGO' };

    // Heróis canônicos (mesma lista de skins.js) + classe/elemento base.
    // elemento null = Tupã/Sumé/Caipora (elemento do save).
    var HEROIS = {
        'Tupa':              { nome: 'Tupã',              classe: 'Guerreiro', elemento: null,    hp: 16, atk: 3 },
        'Sume':              { nome: 'Sumé',              classe: 'Mago',      elemento: null,    hp: 8,  atk: 2 },
        'Caipora':           { nome: 'Caipora',           classe: 'Arqueiro',  elemento: null,    hp: 10, atk: 2 },
        'Kanarott':          { nome: 'Kanarott',          classe: 'Guerreiro', elemento: 'TERRA', hp: 14, atk: 4 },
        'Teperesik':         { nome: 'Teperesik',         classe: 'Guerreiro', elemento: 'TERRA', hp: 20, atk: 2 },
        'Eru':               { nome: 'Eru',               classe: 'Guerreiro', elemento: 'FOGO',  hp: 12, atk: 5 },
        'Anduré':            { nome: 'Anduré',            classe: 'Mago',      elemento: 'AGUA',  hp: 10, atk: 1 },
        'Mãe da Mata':       { nome: 'Mãe da Mata',       classe: 'Mago',      elemento: 'TERRA', hp: 11, atk: 1 },
        'Pajé Anhanguera':   { nome: 'Pajé Anhanguera',   classe: 'Mago',      elemento: 'FOGO',  hp: 9,  atk: 3 },
        'Juruá':             { nome: 'Juruá',             classe: 'Arqueiro',  elemento: 'TERRA', hp: 11, atk: 3 },
        'Araci':             { nome: 'Araci',             classe: 'Arqueiro',  elemento: 'AR',    hp: 9,  atk: 2 },
        'Bicho Folharal':    { nome: 'Bicho Folharal',    classe: 'Arqueiro',  elemento: 'AR',    hp: 10, atk: 2 },
        'Tapyra-Yawara':     { nome: 'Tapyra-Yawara',     classe: 'Arqueiro',  elemento: 'TERRA', hp: 12, atk: 3 },
        'Curupira':          { nome: 'Curupira',          classe: 'Arqueiro',  elemento: 'TERRA', hp: 11, atk: 4 },
        'Kianumanka-Manã':   { nome: 'Kianumanka-Manã',   classe: 'Guerreiro', elemento: 'FOGO',  hp: 16, atk: 4 },
        'Anhanga-Mirim':     { nome: 'Anhanga-Mirim',     classe: 'Mago',      elemento: 'AR',    hp: 12, atk: 4 },
        'Matinta Pereira':   { nome: 'Matinta Pereira',   classe: 'Arqueiro',  elemento: 'AR',    hp: 9,  atk: 4 },
        'Naiá':              { nome: 'Naiá',              classe: 'Arqueiro',  elemento: 'AGUA',  hp: 12, atk: 2 },
        'Kuatí':             { nome: 'Kuatí',             classe: 'Arqueiro',  elemento: 'FOGO',  hp: 10, atk: 3 },
        'Caboclo d Água':    { nome: 'Caboclo dágua',     classe: 'Guerreiro', elemento: 'AGUA',  hp: 18, atk: 3 },
        'Tupinambá':         { nome: 'Tupinambá',         classe: 'Guerreiro', elemento: 'TERRA', hp: 20, atk: 4 },
        'Mbaraká':           { nome: 'Mbaraká',           classe: 'Guerreiro', elemento: 'AR',    hp: 15, atk: 4 },
        'Mãe-do-Ouro':       { nome: 'Mãe-do-Ouro',       classe: 'Mago',      elemento: 'TERRA', hp: 10, atk: 4 },
        'Pajé-Açu':          { nome: 'Pajé-Açu',          classe: 'Mago',      elemento: 'FOGO',  hp: 11, atk: 3 },
        'Negrinho do Pastoreio': { nome: 'Negrinho do Pastoreio', classe: 'Mago', elemento: 'AGUA', hp: 10, atk: 3 },
        // v329: stats iguais ao cadastro canônico (historia-eventos.js:
        // Rudá hp 14/atk 5; nacoes.js: Abya hp 16/atk 6). A tabela da
        // torre estava com valores menores por erro, não balanceamento.
        'Rudá':              { nome: 'Rudá',              classe: 'Mago',      elemento: 'AR',    hp: 14, atk: 5 },
        // v328: Abya é Mago (nacoes.js: role Mago, range 3) — a tabela
        // da torre dizia Guerreiro e ele entrava na Semana dos
        // Guerreiros e fora da Semana dos Magos.
        'Abya':              { nome: 'Abya',              classe: 'Mago',      elemento: 'TERRA', hp: 16, atk: 6 }
    };
    var HEROI_IDS = Object.keys(HEROIS);

    // Bônus de nível (historia-progresso.js): HP +1 no 2, +2 no 10;
    // ATK +1 no 4. Nível 11 (ascensão) é snapshot do motor no browser.
    function bonusNivel(nivel) {
        var n = Math.max(1, Math.min(11, nivel || 1));
        return {
            hp: (n >= 2 ? 1 : 0) + (n >= 10 ? 2 : 0),
            atk: (n >= 4 ? 1 : 0),
            formAtk: (n >= 6 ? 1 : 0),
            paAtk: (n >= 8 ? 1 : 0)
        };
    }

    /* ---------- Escala (desenho seção 4 e 6) ---------- */
    function blocoDoAndar(andar) { return Math.floor((andar - 1) / 5) + 1; }
    function ehBoss(andar) { return andar % 5 === 0; }
    function ehAnhanga(andar) { return andar % 25 === 0; }

    function multHP(andar, enemyId) {
        if (enemyId === 'anhanga' && andar === 25) return 1.50; // exceção do desenho
        if (andar <= 30) return 1 + 0.035 * (andar - 1);
        return 2.015 * Math.pow(1.022, andar - 30);
    }
    function hpEscalado(hpBase, andar, enemyId) {
        return Math.max(1, Math.round(hpBase * multHP(andar, enemyId)));
    }
    function bonusATK(andar, isBoss) {
        if (andar > 30) {
            var extra = Math.floor((andar - 30) / 8);
            return (isBoss ? 2 : 2) + extra;
        }
        if (isBoss) return andar >= 30 ? 2 : (andar >= 15 ? 1 : 0);
        return andar >= 21 ? 2 : (andar >= 11 ? 1 : 0);
    }
    function atkEscalado(atkBase, andar, isBoss, enemyId) {
        if (enemyId === 'anhanga' && andar === 25) return 7; // 6+1 do desenho
        return atkBase + bonusATK(andar, isBoss);
    }
    // Elemento dominante por altura: várzea ÁGUA → terra firme TERRA →
    // copa AR → topo seco FOGO, repetindo. Anhangá é neutro (null).
    function elementoDoBloco(bloco) {
        return ['AGUA', 'TERRA', 'AR', 'FOGO'][(bloco - 1) % 4];
    }
    function elementoDoAndar(andar) {
        if (ehAnhanga(andar)) return null;
        return elementoDoBloco(blocoDoAndar(andar));
    }

    /* ---------- RNG determinístico (seed da run: coop-ready) ---------- */
    function hashSeed(str) {
        var h = 2166136261;
        str = String(str);
        for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
        return h >>> 0;
    }
    function rngDe(seedStr) {
        var s = hashSeed(seedStr) || 1;
        return function () {
            s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
            return s / 4294967296;
        };
    }
    function escolher(rng, lista) { return lista[Math.floor(rng() * lista.length) % lista.length]; }

    /* ---------- Inimigos por bloco (elenco real de STORY_ENEMIES) ---------- */
    var COMUNS_FRACOS = ['porco_espinho', 'jacare', 'cervo', 'piranha', 'tamandua', 'cascavel', 'coral', 'morcego', 'urubu'];
    var COMUNS_MEDIOS = ['lontra', 'bode', 'carcaara', 'coruja', 'mariposa_gigante', 'cabra_preta', 'cachorro_mato', 'raposa', 'tucunare', 'jararaca', 'tatu', 'sapo_cururu', 'quati', 'gato_mato', 'ariranha', 'carneiro', 'guaxinim', 'vaca_louca', 'gaviao', 'urutau'];
    var COMUNS_FORTES = ['onca_parda', 'anta', 'queixada', 'piraiba', 'dourada', 'cavalo_selvagem', 'bufalo', 'falcao'];
    var MINIS = ['sucuri', 'pirarucu', 'tartaruga', 'touro_bravo', 'lobo_guara', 'jaguatirica', 'seriema', 'peixe_boi', 'zebu', 'sucuarana', 'aguia_cinzenta'];
    var ESPECTROS = ['espectro_saci', 'espectro_mapinguari', 'espectro_iara', 'espectro_boitata', 'espectro_mula', 'espectro_corposeco', 'espectro_lobisomem', 'espectro_cuca', 'espectro_boto', 'espectro_boi', 'espectro_jaci', 'espectro_guaraci'];
    var BOSSES_FORTES = ['mula', 'corpo_seco', 'lobisomem', 'cuca', 'boto', 'boi', 'jaci', 'guaraci'];
    var GUARDIAO_POR_ELEMENTO = { FOGO: 'boitata', AGUA: 'iara', TERRA: 'mapinguari', AR: 'saci' };

    // Stats base (espelho de STORY_ENEMIES; no browser o motor manda,
    // aqui serve para anunciar HP/ATK e para os testes).
    var INIMIGO_BASE = {
        porco_espinho: [10, 2], jacare: [12, 2], cervo: [12, 2], onca_parda: [20, 3], saci: [30, 4],
        tamandua: [14, 2], anta: [20, 3], queixada: [18, 3], sucuri: [28, 3], mapinguari: [40, 4],
        piranha: [12, 2], lontra: [16, 2], ariranha: [18, 3], pirarucu: [26, 3], iara: [40, 4],
        cascavel: [14, 2], coral: [14, 2], jararaca: [18, 3], tartaruga: [28, 3], boitata: [42, 4],
        bode: [16, 2], carneiro: [18, 2], cavalo_selvagem: [20, 3], touro_bravo: [30, 3], mula: [42, 4],
        urubu: [14, 2], carcaara: [16, 3], tatu: [18, 2], lobo_guara: [28, 3], corpo_seco: [44, 4],
        cachorro_mato: [16, 2], raposa: [16, 2], guaxinim: [18, 3], jaguatirica: [30, 3], lobisomem: [46, 4],
        morcego: [14, 2], coruja: [16, 3], sapo_cururu: [18, 2], seriema: [28, 3], cuca: [46, 5],
        tucunare: [16, 2], piraiba: [20, 3], dourada: [20, 3], peixe_boi: [32, 3], boto: [48, 5],
        bufalo: [20, 3], vaca_louca: [18, 3], cabra_preta: [16, 2], zebu: [32, 4], boi: [50, 5],
        gato_mato: [18, 3], mariposa_gigante: [16, 2], quati: [18, 3], sucuarana: [32, 4], jaci: [50, 5],
        gaviao: [18, 3], falcao: [20, 3], urutau: [18, 3], aguia_cinzenta: [34, 4], guaraci: [52, 5],
        anhanga: [60, 6]
    };
    ESPECTROS.forEach(function (id) { INIMIGO_BASE[id] = [20, 3]; });

    function bossDoBloco(bloco, andar, tema, rng) {
        if (ehAnhanga(andar)) return 'anhanga';
        if (bloco === 1) return 'saci';
        if (bloco === 2) return escolher(rng, ['mapinguari', 'iara']);
        if (bloco === 3) return 'boitata';
        if (bloco === 4) return escolher(rng, ['lobisomem', 'cuca']);
        if (bloco === 6) {
            // Guardião final reaproveitado, fortalecido (HP base 52).
            if (tema && tema.guardiao) return tema.guardiao;
            return 'guaraci';
        }
        return BOSSES_FORTES[(bloco - 7) % BOSSES_FORTES.length < 0 ? 0 : (bloco - 7) % BOSSES_FORTES.length];
    }

    // Inimigo anunciado do andar: determinístico por seed+andar.
    function inimigoDoAndar(run, andar) {
        var rng = rngDe(run.seed + ':andar:' + andar);
        var bloco = blocoDoAndar(andar);
        var posNoBloco = ((andar - 1) % 5) + 1;
        var id, tipo;
        if (ehBoss(andar)) {
            id = bossDoBloco(bloco, andar, run.tema, rng);
            tipo = (id === 'anhanga') ? 'anhanga' : 'boss';
        } else if (posNoBloco === 4 && bloco >= 3) {
            id = escolher(rng, bloco >= 5 ? MINIS.concat(ESPECTROS) : MINIS);
            tipo = 'elite';
        } else {
            var pool = bloco === 1 ? COMUNS_FRACOS
                : bloco === 2 ? COMUNS_FRACOS.concat(COMUNS_MEDIOS)
                : bloco === 3 ? COMUNS_MEDIOS
                : COMUNS_MEDIOS.concat(COMUNS_FORTES);
            if (bloco >= 5) pool = pool.concat(COMUNS_FORTES, ESPECTROS);
            id = escolher(rng, pool);
            tipo = 'comum';
        }
        var base = INIMIGO_BASE[id] || [20, 3];
        var hpBase = (bloco === 6 && tipo === 'boss') ? 52 : base[0];
        var hp = hpEscalado(hpBase, andar, tipo !== 'comum', id);
        if (run.bossBonusHpPct && tipo !== 'comum') hp = Math.round(hp * (1 + run.bossBonusHpPct));
        return {
            id: id, tipo: tipo, bloco: bloco,
            elemento: elementoDoAndar(andar),
            hpBase: hpBase, hp: hp,
            atk: atkEscalado(base[1], andar, tipo !== 'comum', id)
        };
    }

    /* ---------- Torre temática semanal (7 dias, vira segunda) ---------- */
    var TEMAS = [
        { id: 'guerreiros', nome: 'Semana dos Guerreiros', restricao: { tipo: 'classe', valor: 'Guerreiro' }, guardiao: 'mapinguari' },
        { id: 'magos',      nome: 'Semana dos Magos',      restricao: { tipo: 'classe', valor: 'Mago' },      guardiao: 'iara' },
        { id: 'arqueiros',  nome: 'Semana dos Arqueiros',  restricao: { tipo: 'classe', valor: 'Arqueiro' },  guardiao: 'saci' },
        { id: 'terra',      nome: 'Semana da Terra Firme', restricao: { tipo: 'elemento', valor: 'TERRA' },   guardiao: 'mapinguari' },
        { id: 'agua',       nome: 'Semana da Várzea',      restricao: { tipo: 'elemento', valor: 'AGUA' },    guardiao: 'iara' },
        { id: 'ar',         nome: 'Semana da Copa',        restricao: { tipo: 'elemento', valor: 'AR' },      guardiao: 'saci' },
        { id: 'fogo',       nome: 'Semana do Topo Seco',   restricao: { tipo: 'elemento', valor: 'FOGO' },    guardiao: 'boitata' }
    ];
    function semanaIdDe(data) {
        var d = new Date(data.getFullYear(), data.getMonth(), data.getDate());
        var dia = (d.getDay() + 6) % 7; // segunda = 0
        d.setDate(d.getDate() - dia);
        var p = function (n) { return (n < 10 ? '0' : '') + n; };
        return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
    }
    function temaDaSemana(data) {
        var id = semanaIdDe(data || new Date());
        var idx = Math.abs(hashSeed('tema:' + id)) % TEMAS.length;
        var tema = TEMAS[idx];
        return { semanaId: id, id: tema.id, nome: tema.nome, restricao: tema.restricao, guardiao: tema.guardiao };
    }
    // elementoEfetivo: resolve Tupã/Sumé/Caipora pelo elemento do save.
    function heroiAtendeRestricao(className, tema, elementoDoSave) {
        if (!tema || !tema.restricao) return true;
        var h = HEROIS[className];
        if (!h) return false;
        if (tema.restricao.tipo === 'classe') return h.classe === tema.restricao.valor;
        var el = h.elemento || elementoDoSave || null;
        return el === tema.restricao.valor;
    }
    function validarDupla(dupla, tema, elementoDoSave) {
        if (!Array.isArray(dupla) || dupla.length !== 2) return { ok: false, erro: 'Escolha exatamente 2 heróis.' };
        if (dupla[0] === dupla[1]) return { ok: false, erro: 'Os dois heróis precisam ser diferentes.' };
        for (var i = 0; i < 2; i++) {
            if (!HEROIS[dupla[i]]) return { ok: false, erro: 'Herói desconhecido: ' + dupla[i] };
            if (!heroiAtendeRestricao(dupla[i], tema, elementoDoSave)) {
                return { ok: false, erro: HEROIS[dupla[i]].nome + ' não atende à restrição da semana.' };
            }
        }
        return { ok: true };
    }

    /* ---------- Sinergias escondidas (72 pares, sem dica) ---------- */
    // Efeito na ordem de uma carta ★★. A tela de descobertas mostra só
    // silhueta genérica igual para todas + contador; nada aqui vaza
    // para a seleção de dupla.
    function par(a, b, nome, efeito, lore) { return { a: a, b: b, nome: nome, efeito: efeito, lore: lore || '' }; }
    var SINERGIAS = [
        par('Tupa', 'Sume', 'Céu e Palavra', { danoPct: 0.12 }),
        par('Tupa', 'Caipora', 'Trovão da Mata', { atk: 1 }),
        par('Sume', 'Caipora', 'Olhos da Floresta', { hp: 3 }),
        par('Tupa', 'Kianumanka-Manã', 'Dois Sóis', { danoPct: 0.12 }),
        par('Curupira', 'Caipora', 'Pés que Enganam', { escudo: 3 }),
        par('Curupira', 'Mãe da Mata', 'Guardiões do Verde', { hp: 3 }),
        par('Matinta Pereira', 'Anhanga-Mirim', 'Noite que Escuta', { danoPct: 0.12 }),
        par('Naiá', 'Caboclo d Água', 'Águas que Guardam', { hp: 3 }),
        par('Naiá', 'Anduré', 'Rio e Lua', { vantagemExtra: 0.15 }),
        par('Anduré', 'Negrinho do Pastoreio', 'Mãos que Curam', { curaBlocoExtra: 0.10 }),
        par('Eru', 'Pajé Anhanguera', 'Fogo Antigo', { danoPct: 0.12 }),
        par('Eru', 'Kuatí', 'Brasa Viva', { atk: 1 }),
        par('Kianumanka-Manã', 'Pajé-Açu', 'Meteoro e Reza', { danoBossPct: 0.15 }),
        par('Kanarott', 'Teperesik', 'Muralha da Terra', { escudo: 3 }),
        par('Tupinambá', 'Kanarott', 'Avalanche Dupla', { hp: 3 }),
        par('Tupinambá', 'Abya', 'Terra que Lembra', { hp: 3 }),
        par('Abya', 'Mãe da Mata', 'Raiz Profunda', { curaBlocoExtra: 0.10 }),
        par('Abya', 'Mãe-do-Ouro', 'Ouro da Terra', { escudo: 3 }),
        par('Mãe-do-Ouro', 'Mãe da Mata', 'Duas Mães', { hp: 3 }),
        par('Juruá', 'Tapyra-Yawara', 'Flechas Gêmeas', { atk: 1 }),
        par('Araci', 'Bicho Folharal', 'Vento nas Folhas', { vantagemExtra: 0.15 }),
        par('Araci', 'Mbaraká', 'Céu em Ritmo', { danoPct: 0.12 }),
        par('Mbaraká', 'Anhanga-Mirim', 'Tempestade Cantada', { danoPct: 0.12 }),
        par('Bicho Folharal', 'Curupira', 'Mata que Anda', { escudo: 3 }),
        par('Rudá', 'Naiá', 'Amor e Água', { curaBlocoExtra: 0.10 }),
        par('Rudá', 'Abya', 'Amor e Terra', { hp: 3 }),
        par('Rudá', 'Tupa', 'Coração do Céu', { danoBossPct: 0.15 }),
        par('Sume', 'Pajé-Açu', 'Dois Pajés', { vantagemExtra: 0.15 }),
        par('Caipora', 'Juruá', 'Trilha Certeira', { atk: 1 }),
        par('Teperesik', 'Tupinambá', 'Gigantes Gentis', { hp: 3 }),
        par('Caboclo d Água', 'Negrinho do Pastoreio', 'Margem e Campo', { escudo: 3 }),
        par('Kuatí', 'Matinta Pereira', 'Noite em Chamas', { danoPct: 0.12 }),
        par('Pajé Anhanguera', 'Anhanga-Mirim', 'Sombra e Fogo', { danoBossPct: 0.15 }),
        par('Tapyra-Yawara', 'Curupira', 'Caça Antiga', { atk: 1 }),
        par('Mãe da Mata', 'Juruá', 'Filhos da Mata', { hp: 3 }),
        par('Eru', 'Tupa', 'Filho do Trovão', { danoPct: 0.12 }),
        par('Tupa', 'Araci', 'Sol e Trovão', { danoPct: 0.10 }, 'Araci anuncia o dia e Tupã responde com o trovão: o céu inteiro luta junto.'),
        par('Tupa', 'Juruá', 'Flecha do Céu', { atk: 1 }, 'Juruá lê o vento da mata e marca o alvo para a força de Tupã cair no lugar certo.'),
        par('Sume', 'Naiá', 'Palavra e Rio', { curaBlocoExtra: 0.08 }, 'Sumé ensina o caminho e Naiá lava as feridas de quem escuta a floresta.'),
        par('Sume', 'Anduré', 'Dois Caminhos da Água', { vantagemExtra: 0.12 }, 'A palavra antiga de Sumé encontra a correnteza de Anduré e vira direção.'),
        par('Caipora', 'Araci', 'Alvorada da Mata', { escudo: 3 }, 'Quando Araci clareia a trilha, Caipora já sabe onde nenhum caçador deve pisar.'),
        par('Kanarott', 'Abya', 'Pedra e Raiz', { hp: 3 }, 'Kanarott segura a montanha enquanto Abya finca a raiz que ninguém arranca.'),
        par('Teperesik', 'Mãe-do-Ouro', 'Guardiões do Tesouro', { escudo: 3 }, 'Teperesik guarda a entrada e a Mãe-do-Ouro guarda o brilho escondido da terra.'),
        par('Eru', 'Mbaraká', 'Fogo em Ritmo', { danoPct: 0.10 }, 'O tambor de Mbaraká marca o passo e a brasa de Eru dança sem se apagar.'),
        par('Anduré', 'Caboclo d Água', 'Correnteza Dupla', { hp: 3 }, 'Dois filhos do rio nadando na mesma direção fazem a água trabalhar por eles.'),
        par('Mãe da Mata', 'Tupinambá', 'Filhos da Terra Firme', { hp: 3 }, 'A Mãe protege quem protege a mata, e Tupinambá nunca recua da própria terra.'),
        par('Pajé Anhanguera', 'Pajé-Açu', 'Conselho de Pajés', { vantagemExtra: 0.12 }, 'Dois pajés, duas rezas: o que um não vê no fogo, o outro enxerga na fumaça.'),
        par('Juruá', 'Araci', 'Olhos do Amanhecer', { atk: 1 }, 'Araci acende o horizonte e Juruá acerta o que ainda tenta se esconder.'),
        par('Araci', 'Rudá', 'Amor ao Nascer do Sol', { curaBlocoExtra: 0.08 }, 'Rudá desperta o coração e Araci traz um dia novo para curar o ontem.'),
        par('Bicho Folharal', 'Matinta Pereira', 'Sussurros da Noite', { danoBossPct: 0.12 }, 'Folha que anda e assobio que chama: a noite inteira aponta para o inimigo.'),
        par('Tapyra-Yawara', 'Kanarott', 'Garra e Pedra', { atk: 1 }, 'A onça abre o caminho na mata e Kanarott fecha a porta atrás do inimigo.'),
        par('Curupira', 'Juruá', 'Trilha Invertida', { escudo: 3 }, 'Curupira confunde os rastros e Juruá conhece a única trilha verdadeira.'),
        par('Kianumanka-Manã', 'Eru', 'Dois Fogos', { danoPct: 0.10 }, 'Sol e brasa lado a lado não deixam sombra onde o inimigo se esconda.'),
        par('Anhanga-Mirim', 'Rudá', 'Sombra e Coração', { danoBossPct: 0.12 }, 'Nem a sombra resiste quando Rudá lembra por quem vale a pena lutar.'),
        par('Matinta Pereira', 'Araci', 'Assobio e Alvorada', { vantagemExtra: 0.12 }, 'Matinta anuncia a noite que parte e Araci chega com a primeira luz.'),
        par('Naiá', 'Mãe-do-Ouro', 'Ouro do Rio', { escudo: 3 }, 'Naiá guarda as águas e a Mãe-do-Ouro, o tesouro que o rio esconde no fundo.'),
        par('Kuatí', 'Tapyra-Yawara', 'Caça em Chamas', { atk: 1 }, 'A lança de fogo levanta a presa e a onça termina a caçada.'),
        par('Caboclo d Água', 'Abya', 'Margem e Raiz', { hp: 3 }, 'Onde o rio encontra a terra, Caboclo e Abya fazem a fronteira virar fortaleza.'),
        par('Tupinambá', 'Mbaraká', 'Guerra Cantada', { danoPct: 0.10 }, 'O canto de Mbaraká levanta Tupinambá como o vento levanta a copa inteira.'),
        par('Mbaraká', 'Rudá', 'Canção do Coração', { curaBlocoExtra: 0.08 }, 'Mbaraká toca e Rudá faz cada batida lembrar por que continuar subindo.'),
        par('Mãe-do-Ouro', 'Kanarott', 'Veio Profundo', { hp: 3 }, 'Kanarott conhece a pedra e a Mãe-do-Ouro, o veio dourado que corre dentro dela.'),
        par('Pajé-Açu', 'Anduré', 'Reza da Correnteza', { vantagemExtra: 0.12 }, 'A reza de Pajé-Açu desce o rio com Anduré e chega onde a mão não alcança.'),
        par('Negrinho do Pastoreio', 'Rudá', 'Campo e Coração', { curaBlocoExtra: 0.08 }, 'Negrinho cuida de quem se perdeu e Rudá devolve a vontade de voltar.'),
        par('Negrinho do Pastoreio', 'Caipora', 'Campo e Mata', { escudo: 3 }, 'Um guarda o campo aberto, a outra a mata fechada: nenhum caminho fica sem vigia.'),
        par('Abya', 'Teperesik', 'Muralha Viva', { hp: 3 }, 'Raiz e gigante lado a lado viram a muralha que a samaúma reconhece.'),
        par('Mãe da Mata', 'Naiá', 'Mata e Rio', { curaBlocoExtra: 0.08 }, 'A mata segura a margem e o rio devolve vida a tudo que ela protege.'),
        par('Sume', 'Matinta Pereira', 'Palavra da Noite', { danoBossPct: 0.12 }, 'Sumé conhece o nome das coisas e Matinta sabe chamá-las no escuro.'),
        par('Tupa', 'Mbaraká', 'Trovão em Ritmo', { danoPct: 0.10 }, 'Cada batida de Mbaraká vira o compasso do próximo trovão de Tupã.'),
        par('Curupira', 'Araci', 'Pés e Luz', { escudo: 3 }, 'Curupira embaralha o caminho do inimigo e Araci clareia o da dupla.'),
        par('Eru', 'Abya', 'Brasa e Raiz', { atk: 1 }, 'A brasa de Eru não queima a raiz de Abya: ela forja a ponta da lança.'),
        par('Kianumanka-Manã', 'Mãe-do-Ouro', 'Sol e Ouro', { danoBossPct: 0.12 }, 'O sol de Kianumanka faz o ouro da Mãe brilhar até cegar o guardião.'),
        par('Anhanga-Mirim', 'Curupira', 'Sombra da Mata', { escudo: 3 }, 'Sombra que observa e pés que enganam: o inimigo nunca sabe onde a dupla está.'),
        par('Juruá', 'Naiá', 'Rio e Trilha', { vantagemExtra: 0.12 }, 'Juruá segue a trilha da margem e Naiá lê o que o rio traz de aviso.')
    ];

    var LORE_ORIGINAIS = {"Céu e Palavra": "Tupã traz a força do céu e Sumé, a palavra que ensina a usá-la.", "Trovão da Mata": "O trovão de Tupã só cai onde Caipora permite que a mata seja defendida.", "Olhos da Floresta": "Sumé conhece os nomes e Caipora, os caminhos: juntos, nada escapa.", "Dois Sóis": "Dois sóis no mesmo céu aquecem a dupla e cegam quem vem contra ela.", "Pés que Enganam": "Caipora protege os animais e Curupira embaralha quem ousa caçá-los.", "Guardiões do Verde": "A Mãe é a mata e Curupira é o seu passo: defender um é defender o outro.", "Noite que Escuta": "Matinta assobia no escuro e a sombra de Anhanga-Mirim escuta primeiro.", "Águas que Guardam": "Naiá e o Caboclo guardam o mesmo rio por margens opostas.", "Rio e Lua": "Anduré segue a correnteza e Naiá lê a lua refletida nela.", "Mãos que Curam": "Quem cura o corpo e quem cuida dos perdidos nunca deixam a dupla cair.", "Fogo Antigo": "O fogo de Eru é velho conhecido da reza de Pajé Anhanguera.", "Brasa Viva": "Kuatí carrega a brasa e Eru sopra até ela virar chama de guerra.", "Meteoro e Reza": "Kianumanka cai do céu e Pajé-Açu aponta onde a reza deve acertar.", "Muralha da Terra": "Dois gigantes de pedra: passar por um já é difícil, pelos dois é impossível.", "Avalanche Dupla": "Tupinambá e Kanarott descem a encosta como pedra que ninguém segura.", "Terra que Lembra": "Abya guarda a memória da terra e Tupinambá luta por ela.", "Raiz Profunda": "A raiz de Abya bebe da mesma terra que a Mãe da Mata protege.", "Ouro da Terra": "Abya conhece o chão e a Mãe-do-Ouro, o que ele esconde.", "Duas Mães": "Duas mães da floresta juntas: nenhum filho da mata luta sozinho.", "Flechas Gêmeas": "Duas flechas, um só alvo: Juruá e Tapyra-Yawara caçam em silêncio.", "Vento nas Folhas": "Araci traz o vento e o Bicho Folharal vira a própria mata em movimento.", "Céu em Ritmo": "Araci marca o amanhecer e Mbaraká marca o compasso da luta.", "Tempestade Cantada": "O canto de Mbaraká chama a sombra e a tempestade responde.", "Mata que Anda": "Curupira pisa e o Folharal se move: a floresta inteira troca de lugar.", "Amor e Água": "Rudá desperta o coração e Naiá acalma a correnteza.", "Amor e Terra": "O amor de Rudá finca raiz na terra de Abya e não arranca.", "Coração do Céu": "Rudá lembra Tupã por quem o trovão deve cair.", "Dois Pajés": "Duas rezas antigas se completam como rio e margem.", "Trilha Certeira": "Caipora abre a trilha e Juruá não erra o caminho nem o tiro.", "Gigantes Gentis": "Força de gigante e coração de guardião: Teperesik e Tupinambá protegem juntos.", "Margem e Campo": "O Caboclo guarda a margem e Negrinho, o campo: ninguém se perde.", "Noite em Chamas": "O assobio de Matinta acende a lança de fogo de Kuatí no escuro.", "Sombra e Fogo": "Sombra e fogo lado a lado fazem o guardião hesitar.", "Caça Antiga": "Onça e Curupira caçam juntos desde que a mata era jovem.", "Filhos da Mata": "Juruá é filho da mata que a Mãe protege desde o primeiro broto.", "Filho do Trovão": "Eru carrega no peito uma faísca do trovão de Tupã."};
    SINERGIAS.forEach(function (s) { if (!s.lore) s.lore = LORE_ORIGINAIS[s.nome] || ''; });
    function chavePar(a, b) { return [a, b].sort().join('|'); }
    var SINERGIA_POR_CHAVE = {};
    SINERGIAS.forEach(function (s) { SINERGIA_POR_CHAVE[chavePar(s.a, s.b)] = s; });

    // Decisão do desenho: ou a dupla tem sinergia escondida, ou
    // não tem bônus nenhum. Sem bônus genérico.
    function sinergiaDaDupla(a, b, elementoDoSave) {
        var esp = SINERGIA_POR_CHAVE[chavePar(a, b)];
        if (!esp) return null;
        return { nome: esp.nome, efeito: esp.efeito, lore: esp.lore, generica: false, chave: chavePar(a, b) };
    }
    // Descrição do bônus a partir do efeito REAL aplicado no motor
    // (hpMaxDoHeroi, aplicarStatsNoPlayer, envolverApplyDmg,
    // curaDeBloco e escudo de entrada/substituição). Só é exibida
    // depois da descoberta (card/run/tabuleiro); a seleção de dupla
    // e as não descobertas continuam sem nome, sem bônus e sem dica.
    function descricaoEfeitoSinergia(efeito) {
        var e = efeito || {}, partes = [];
        var pct = function (v) { return Math.round(v * 100) + '%'; };
        if (e.danoPct) partes.push('+' + pct(e.danoPct) + ' de dano da dupla');
        if (e.danoBossPct) partes.push('+' + pct(e.danoBossPct) + ' de dano contra boss e elite');
        if (e.vantagemExtra) partes.push('com vantagem elemental, +' + pct(e.vantagemExtra) + ' de dano extra');
        if (e.atk) partes.push('+' + e.atk + ' ATK para quem estiver ativo');
        if (e.hp) partes.push('+' + e.hp + ' HP máx. nos dois');
        if (e.escudo) partes.push('escudo ' + e.escudo + ' ao entrar em cada andar');
        if (e.curaBlocoExtra) partes.push('ao fechar bloco, cura ' + pct(0.20 + e.curaBlocoExtra) +
            ' do HP máx. nos dois (+' + pct(e.curaBlocoExtra) + ' da sinergia)');
        return partes.join(' · ');
    }

    /* ---------- Cartas (desenho seção 5) ---------- */
    // tipo: 'bencao' (dupla) | 'equip' (individual) | 'cura'
    var CARTAS = [
        // ★ bênçãos
        { id: 'b_dano5',    raridade: 1, tipo: 'bencao', nome: 'Seiva Forte',        desc: '+5% de dano da dupla', efeito: { danoPct: 0.05 } },
        { id: 'b_hp2',      raridade: 1, tipo: 'bencao', nome: 'Casca Nova',         desc: '+2 HP máx. nos dois', efeito: { hpDupla: 2 } },
        { id: 'b_escudo2',  raridade: 1, tipo: 'bencao', nome: 'Folha Escudo',       desc: 'Escudo 2 ao entrar em cada andar', efeito: { escudo: 2 } },
        { id: 'c_cura4',    raridade: 1, tipo: 'cura',   nome: 'Chuva Breve',        desc: 'Curar 4 nos dois agora', efeito: { curaAgora: 4 } },
        // ★ equipamentos
        { id: 'e_atk1',     raridade: 1, tipo: 'equip',  nome: 'Espinho da Samaúma', desc: '+1 ATK neste herói', efeito: { atk: 1 } },
        { id: 'e_hp3',      raridade: 1, tipo: 'equip',  nome: 'Cinto de Cipó',      desc: '+3 HP máx. neste herói', efeito: { hp: 3 } },
        { id: 'e_cura3t',   raridade: 1, tipo: 'equip',  nome: 'Gota da Copa',       desc: 'Cura 1 a cada 3 turnos neste herói', efeito: { cura3Turnos: 1 } },
        // ★★ bênçãos
        { id: 'b_dano12',   raridade: 2, tipo: 'bencao', nome: 'Seiva Ancestral',    desc: '+12% de dano da dupla', efeito: { danoPct: 0.12 } },
        { id: 'b_hp4',      raridade: 2, tipo: 'bencao', nome: 'Casca Grossa',       desc: '+4 HP máx. nos dois', efeito: { hpDupla: 4 } },
        { id: 'c_cura8',    raridade: 2, tipo: 'cura',   nome: 'Chuva da Iara',      desc: 'Curar 8 nos dois agora', efeito: { curaAgora: 8 } },
        { id: 'b_vantagem', raridade: 2, tipo: 'bencao', nome: 'Elemento Desperto',  desc: 'Vantagem elemental rende ainda mais (+15% extra)', efeito: { vantagemExtra: 0.15 } },
        { id: 'b_revive30', raridade: 2, tipo: 'bencao', nome: 'Raiz que Segura',    desc: 'Reviver quem caiu com 30% (1× na run)', efeito: { revive: 0.30 } },
        { id: 'b_escudo4',  raridade: 2, tipo: 'bencao', nome: 'Manto de Folhas',    desc: 'Escudo 4 ao entrar em cada andar', efeito: { escudo: 4 } },
        // ★★ equipamentos
        { id: 'e_atk2',     raridade: 2, tipo: 'equip',  nome: 'Garra de Raiz',      desc: '+2 ATK neste herói', efeito: { atk: 2 } },
        { id: 'e_hp5',      raridade: 2, tipo: 'equip',  nome: 'Armadura de Casca',  desc: '+5 HP máx. neste herói', efeito: { hp: 5 } },
        { id: 'e_forma1',   raridade: 2, tipo: 'equip',  nome: 'Forma Afiada',       desc: '+1 ATK em Formas neste herói', efeito: { formAtk: 1 } },
        { id: 'e_tilecura', raridade: 2, tipo: 'equip',  nome: 'Pé no Elemento',     desc: 'Tiles do elemento dele curam 1/turno', efeito: { tileCura: 1 } },
        // ★★★ bênçãos
        { id: 'b_dano25',   raridade: 3, tipo: 'bencao', nome: 'Coração da Samaúma', desc: '+25% de dano da dupla', efeito: { danoPct: 0.25 } },
        { id: 'b_curaturno',raridade: 3, tipo: 'bencao', nome: 'Fonte da Copa',      desc: 'Cura 1/turno nos dois (só na torre)', efeito: { curaTurno: 1 } },
        { id: 'b_revive50', raridade: 3, tipo: 'bencao', nome: 'Semente que Volta',  desc: 'Reviver quem caiu com 50% (1× na run)', efeito: { revive: 0.50 } },
        { id: 'b_danoboss', raridade: 3, tipo: 'bencao', nome: 'Fúria do Tronco',    desc: '+30% de dano contra boss', efeito: { danoBossPct: 0.30 } },
        { id: 'b_golpe',    raridade: 3, tipo: 'bencao', nome: 'Entrada Triunfal',   desc: 'Reserva entra causando 6 de dano ao substituir', efeito: { golpeSubstituir: 6 } },
        { id: 'b_chuva',    raridade: 3, tipo: 'bencao', nome: 'Chuva Permanente',   desc: 'Neste bloco, tiles viram ÁGUA a cada andar', efeito: { tabuleiro: 'chuva' } },
        { id: 'b_seca',     raridade: 3, tipo: 'bencao', nome: 'Seca Permanente',    desc: 'Neste bloco, tiles queimam (FOGO) a cada andar', efeito: { tabuleiro: 'seca' } },
        { id: 'b_vento',    raridade: 3, tipo: 'bencao', nome: 'Vento do Saci',      desc: 'Neste bloco, o vento empurra o inimigo 1 tile/turno', efeito: { tabuleiro: 'vento' } },
        // ★★★ equipamentos
        { id: 'e_atk3',     raridade: 3, tipo: 'equip',  nome: 'Tacape de Raiz-Mãe', desc: '+3 ATK neste herói', efeito: { atk: 3 } },
        { id: 'e_hp8',      raridade: 3, tipo: 'equip',  nome: 'Coração de Casca',   desc: '+8 HP máx. neste herói', efeito: { hp: 8 } },
        { id: 'e_pa2',      raridade: 3, tipo: 'equip',  nome: 'Poder Desperto',     desc: '+2 ATK no Poder Ancestral neste herói', efeito: { paAtk: 2 } },
        { id: 'e_escudo6',  raridade: 3, tipo: 'equip',  nome: 'Manto do Guardião',  desc: 'Escudo 6 ao entrar em cada andar (este herói)', efeito: { escudo: 6 } }
    ];
    var CARTA_POR_ID = {};
    CARTAS.forEach(function (c) { CARTA_POR_ID[c.id] = c; });

    var PROB_RARIDADE = [
        null,
        [0.65, 0.30, 0.05], [0.65, 0.30, 0.05],       // blocos 1-2
        [0.50, 0.38, 0.12], [0.50, 0.38, 0.12],       // blocos 3-4
        [0.35, 0.45, 0.20], [0.35, 0.45, 0.20]        // blocos 5-6
    ];
    function probRaridade(bloco) {
        return bloco >= 7 ? [0.30, 0.45, 0.25] : PROB_RARIDADE[Math.min(6, bloco)];
    }
    function sortearRaridade(rng, bloco) {
        var p = probRaridade(bloco), r = rng();
        return r < p[0] ? 1 : (r < p[0] + p[1] ? 2 : 3);
    }
    // 1 entre 3: pelo menos 1 bênção e pelo menos 1 equip/cura.
    // Proteção de azar: 3 escolhas sem ★★+ garante uma ★★+.
    function sortearCartas(rng, bloco, escolhasSemBoa) {
        var cartas = [], tentativas = 0;
        while (cartas.length < 3 && tentativas++ < 200) {
            var rar = sortearRaridade(rng, bloco);
            var pool = CARTAS.filter(function (c) { return c.raridade === rar; });
            var carta = escolher(rng, pool);
            if (cartas.indexOf(carta) === -1) cartas.push(carta);
        }
        var temBencao = cartas.some(function (c) { return c.tipo === 'bencao'; });
        var temEquipCura = cartas.some(function (c) { return c.tipo !== 'bencao'; });
        if (!temBencao) cartas[0] = escolher(rng, CARTAS.filter(function (c) { return c.tipo === 'bencao'; }));
        if (!temEquipCura) cartas[2] = escolher(rng, CARTAS.filter(function (c) { return c.tipo !== 'bencao'; }));
        if ((escolhasSemBoa || 0) >= 3 && !cartas.some(function (c) { return c.raridade >= 2; })) {
            cartas[1] = escolher(rng, CARTAS.filter(function (c) { return c.raridade === 2; }));
        }
        return cartas;
    }

    var TETOS = { danoPct: 0.60, curaTurno: 1, reviveCartas: 1, atkIndividual: 4, escudo: 8 };

    function modsPadrao() {
        return {
            danoPct: 0, danoBossPct: 0, vantagemExtra: 0, escudoEntrada: 0,
            curaTurno: 0, revive: [], reviveOferta: 0, golpeSubstituir: 0,
            tabuleiro: null, tabuleiroAteBloco: 0
        };
    }
    function equipPadrao() {
        return { atk: 0, hp: 0, formAtk: 0, paAtk: 0, tileCura: 0, cura3Turnos: 0, escudo: 0 };
    }
    function hpMaxDoHeroi(run, idx) {
        var h = run.herois[idx];
        return h.hpMaxBase + (h.hpMaxBonus || 0) + (h.equip.hp || 0) + (run.sinergiaEfeito.hp || 0);
    }
    function curarHeroi(run, idx, qtd) {
        var h = run.herois[idx];
        if (h.hp <= 0) return 0;
        var antes = h.hp;
        h.hp = Math.min(hpMaxDoHeroi(run, idx), h.hp + qtd);
        return h.hp - antes;
    }
    // Aplica carta respeitando tetos; repetida além do teto vira
    // cura imediata de 6 nos dois (nunca carta morta).
    function aplicarCarta(run, carta, heroIdx) {
        var e = carta.efeito, m = run.mods, convertida = false;
        function converter() {
            convertida = true;
            curarHeroi(run, 0, 6); curarHeroi(run, 1, 6);
        }
        if (e.danoPct) {
            if (m.danoPct + m.danoBossPct >= TETOS.danoPct) converter();
            else m.danoPct = Math.min(TETOS.danoPct, m.danoPct + e.danoPct);
        }
        if (e.danoBossPct) {
            if (m.danoPct + m.danoBossPct >= TETOS.danoPct) converter();
            else m.danoBossPct = Math.min(TETOS.danoPct, m.danoBossPct + e.danoBossPct);
        }
        if (e.hpDupla) run.herois.forEach(function (h) { h.hpMaxBonus += e.hpDupla; if (h.hp > 0) h.hp += e.hpDupla; });
        if (e.escudo && carta.tipo === 'bencao') m.escudoEntrada = Math.min(TETOS.escudo, m.escudoEntrada + e.escudo);
        if (e.curaAgora) { curarHeroi(run, 0, e.curaAgora); curarHeroi(run, 1, e.curaAgora); }
        if (e.vantagemExtra) m.vantagemExtra += e.vantagemExtra;
        if (e.curaTurno) {
            if (m.curaTurno >= TETOS.curaTurno) converter();
            else m.curaTurno = Math.min(TETOS.curaTurno, m.curaTurno + e.curaTurno);
        }
        if (e.revive) {
            if (m.revive.length >= TETOS.reviveCartas) converter();
            else m.revive.push(e.revive);
        }
        if (e.golpeSubstituir) m.golpeSubstituir = Math.max(m.golpeSubstituir, e.golpeSubstituir);
        if (e.tabuleiro) { m.tabuleiro = e.tabuleiro; m.tabuleiroAteBloco = blocoDoAndar(run.andar); }
        if (carta.tipo === 'equip') {
            var idx = (heroIdx === 1) ? 1 : 0;
            var eq = run.herois[idx].equip;
            if (e.atk) {
                if (eq.atk >= TETOS.atkIndividual) converter();
                else eq.atk = Math.min(TETOS.atkIndividual, eq.atk + e.atk);
            }
            if (e.hp) { eq.hp += e.hp; if (run.herois[idx].hp > 0) run.herois[idx].hp += e.hp; }
            if (e.formAtk) eq.formAtk += e.formAtk;
            if (e.paAtk) eq.paAtk += e.paAtk;
            if (e.tileCura) eq.tileCura += e.tileCura;
            if (e.cura3Turnos) eq.cura3Turnos += e.cura3Turnos;
            if (e.escudo) eq.escudo = Math.min(TETOS.escudo, eq.escudo + e.escudo);
        }
        run.cartas.push(carta.id);
        return { convertida: convertida };
    }

    /* ---------- Run (estado serializável, coop-ready) ---------- */
    // heroisInfo: [{className, nivel, hpMaxBase?, ownerId?}]
    function criarRun(opts) {
        var tema = opts.modo === 'semanal' ? opts.tema : null;
        var sin = sinergiaDaDupla(opts.dupla[0], opts.dupla[1], opts.elementoDoSave);
        var run = {
            v: 1,
            id: opts.id || ('run-' + hashSeed(String(Date.now()) + opts.dupla.join('+')).toString(36)),
            modo: opts.modo, // 'livre' | 'semanal'
            semanaId: tema ? tema.semanaId : null,
            tema: tema ? { id: tema.id, nome: tema.nome, restricao: tema.restricao, guardiao: tema.guardiao } : null,
            seed: opts.seed || ('seed-' + hashSeed(String(Date.now())).toString(36)),
            andar: 1,
            ativoIdx: 0,
            herois: opts.dupla.map(function (className, i) {
                var info = (opts.heroisInfo || [])[i] || {};
                var nivel = info.nivel || 1;
                var hpMaxBase = info.hpMaxBase || (HEROIS[className].hp + bonusNivel(nivel).hp);
                return {
                    className: className,
                    ownerId: info.ownerId || (i === 0 ? 'local' : 'local-reserva'),
                    nivel: nivel,
                    hpMaxBase: hpMaxBase,
                    hpMaxBonus: 0,
                    hp: 0, // preenchido abaixo (precisa da sinergia)
                    equip: equipPadrao()
                };
            }),
            sinergiaNome: sin ? sin.nome : null,
            sinergiaGenerica: false,
            sinergiaChave: sin ? sin.chave : null,
            sinergiaLore: sin ? (sin.lore || '') : '',
            sinergiaEfeito: sin ? sin.efeito : {},
            mods: modsPadrao(),
            cartas: [],
            colapso: [],          // índices 0..63 de tiles fechados
            colapsoElemento: [],  // após o piso: viram elemento dominante
            escolhasSemBoa: 0,
            bossBonusHpPct: 0,
            quedaNoBloco: false,
            blocosSemQueda: 0,
            ofertasAceitas: 0,
            ofertasRecusadas: 0,
            ofertaResolvidaNoAndar: 0,
            estado: 'pre-andar', // pre-andar | batalha | cartas | oferta | fim
            escolhaPendente: null, // {tipo:'cartas', opcoes:[ids], quemEscolhe:ownerId}
            criadaEm: Date.now(),
            atualizadaEm: Date.now()
        };
        run.herois.forEach(function (h, i) { h.hp = hpMaxDoHeroi(run, i); });
        return run;
    }
    function serializarRun(run) { return JSON.parse(JSON.stringify(run)); }
    function validarRun(run) {
        if (!run || run.v !== 1 || !Array.isArray(run.herois) || run.herois.length !== 2) return false;
        if (!HEROIS[run.herois[0].className] || !HEROIS[run.herois[1].className]) return false;
        if (!(run.andar >= 1) || !run.seed || !run.mods) return false;
        return true;
    }
    // Cura ao fechar bloco: +20% do HP máx. dos dois (não revive).
    function curaDeBloco(run) {
        var extra = run.sinergiaEfeito.curaBlocoExtra || 0;
        run.herois.forEach(function (h, i) {
            if (h.hp > 0) curarHeroi(run, i, Math.ceil(hpMaxDoHeroi(run, i) * (0.20 + extra)));
        });
    }

    /* ---------- Colapso da Mata ---------- */
    var COLAPSO_MAX_FECHADOS = 38; // restam ~40% dos 64 tiles
    function aplicarColapso(run, rng) {
        var ocupados = {};
        run.colapso.concat(run.colapsoElemento).forEach(function (i) { ocupados[i] = true; });
        var livres = [];
        for (var i = 0; i < 64; i++) if (!ocupados[i]) livres.push(i);
        if (!livres.length) return null;
        var idx = escolher(rng, livres);
        if (run.colapso.length < COLAPSO_MAX_FECHADOS) {
            run.colapso.push(idx);
            return { idx: idx, tipo: 'mata' };
        }
        run.colapsoElemento.push(idx);
        return { idx: idx, tipo: 'elemento', elemento: elementoDoBloco(blocoDoAndar(run.andar)) };
    }

    /* ---------- Oferta da sombra (Anhangá) ---------- */
    var OFERTAS = [
        { id: 'poder_reserva', nome: 'Poder pela Reserva', desc: '+12% de dano da dupla. Preço: a reserva entra com metade da vida.', efeito: { danoPct: 0.12 }, preco: 'reserva-metade' },
        { id: 'poder_boss',    nome: 'Poder pelo Desafio', desc: '+12% de dano da dupla. Preço: o próximo boss vem 20% mais forte.', efeito: { danoPct: 0.12 }, preco: 'boss-mais-forte' },
        { id: 'vida_tile',     nome: 'Vida pelo Chão',     desc: 'Curar 8 nos dois e +2 HP máx. Preço: um tile a mais vira mata fechada.', efeito: { curaAgora: 8, hpDupla: 2 }, preco: 'tile-perdido' },
        { id: 'revive_preco',  nome: 'Segunda Chance',     desc: 'Reviver quem caiu com 50% (1×). Preço: o próximo boss vem 20% mais forte.', efeito: { reviveOferta: 0.50 }, preco: 'boss-mais-forte' }
    ];
    function ofertaDoAndar(run, andar) {
        if (andar % 7 !== 0 || ehBoss(andar)) return null;
        if (run.ofertaResolvidaNoAndar === andar) return null;
        var rng = rngDe(run.seed + ':oferta:' + andar);
        return escolher(rng, OFERTAS);
    }
    function aceitarOferta(run, oferta, rng) {
        var e = oferta.efeito;
        if (e.danoPct) run.mods.danoPct = Math.min(TETOS.danoPct, run.mods.danoPct + e.danoPct);
        if (e.curaAgora) { curarHeroi(run, 0, e.curaAgora); curarHeroi(run, 1, e.curaAgora); }
        if (e.hpDupla) run.herois.forEach(function (h) { h.hpMaxBonus += e.hpDupla; if (h.hp > 0) h.hp += e.hpDupla; });
        if (e.reviveOferta) run.mods.reviveOferta = Math.max(run.mods.reviveOferta, e.reviveOferta);
        if (oferta.preco === 'reserva-metade') {
            var reserva = run.herois[1 - run.ativoIdx];
            if (reserva.hp > 0) reserva.hp = Math.max(1, Math.floor(reserva.hp / 2));
        }
        if (oferta.preco === 'boss-mais-forte') run.bossBonusHpPct = 0.20;
        if (oferta.preco === 'tile-perdido') aplicarColapso(run, rng || rngDe(run.seed + ':colapso-oferta:' + run.andar));
        run.ofertasAceitas++;
        run.ofertaResolvidaNoAndar = run.andar;
    }

    /* ---------- Nome online único (v293: EXATO, sem normalizar) ----------
     * Decisão do Jonatan: maiúsculas/minúsculas e acentos DIFERENCIAM
     * ("Dark" != "dark", "João" != "Joao"). O registro de verdade é o
     * nome-online.js (perfil + criação de save); aqui só a chave exata
     * p/ ranking e a tela da torre delegando ao mesmo registro. */
    function normalizarNome(nome) {
        return String(nome == null ? '' : nome).trim();
    }
    function nomeValido(nome) {
        var n = normalizarNome(nome);
        return n.length >= 2 && n.length <= 20 && !/[<>\/\\]/.test(n) &&
            /[\p{L}\p{N}]/u.test(n);
    }
    function sugerirNomes(nome, ocupados) {
        var base = normalizarNome(nome), sugestoes = [];
        for (var i = 1; sugestoes.length < 3 && i < 100; i++) {
            var cand = base.slice(0, 20 - String(i).length) + i;
            if (nomeValido(cand) && !(ocupados && ocupados[cand])) sugestoes.push(cand);
        }
        return sugestoes;
    }

    /* ---------- Ranking ONLINE (v294) + espelho local ---------- */
    var RANKING_TOPO = 50;
    var RANKING_TETO = { livre: 200, semanal: 30 };
    function registrarRankingLocal(lista, entrada) {
        var nova = (lista || []).concat([entrada]);
        nova.sort(function (a, b) { return b.andar - a.andar || a.em - b.em; });
        return nova.slice(0, 50);
    }
    function rankingDaSemana(lista, semanaId) {
        return (lista || []).filter(function (e) { return e.modo === 'semanal' && e.semanaId === semanaId; });
    }
    function semanaAnteriorId(semanaId) {
        var partes = String(semanaId || '').split('-');
        if (partes.length !== 3) return null;
        var d = new Date(+partes[0], +partes[1] - 1, +partes[2]);
        d.setDate(d.getDate() - 7);
        return semanaIdDe(d);
    }
    // Validação anti-999 (cliente; as regras repetem os tetos):
    // semanal nunca passa do marco 30, livre tem teto são de 200,
    // andar inteiro, dupla de 2 heróis conhecidos e diferentes.
    function validarEntradaRanking(entrada) {
        if (!entrada || (entrada.modo !== 'livre' && entrada.modo !== 'semanal')) return false;
        if (!Number.isInteger(entrada.andar) || entrada.andar < 1) return false;
        if (entrada.andar > RANKING_TETO[entrada.modo]) return false;
        if (entrada.modo === 'semanal' && !/^\d{4}-\d{2}-\d{2}$/.test(entrada.semanaId || '')) return false;
        if (!Array.isArray(entrada.dupla) || entrada.dupla.length !== 2) return false;
        if (entrada.dupla[0] === entrada.dupla[1]) return false;
        if (!HEROIS[entrada.dupla[0]] || !HEROIS[entrada.dupla[1]]) return false;
        return nomeValido(entrada.nome);
    }
    function caminhoRanking(entrada, uid) {
        // Semanal em subcoleção da semana: reset natural (semana nova
        // = coleção nova) e leitura do topo sem índice composto.
        if (entrada.modo === 'semanal') {
            return { colecao: 'torre_ranking_semanal', docSemana: entrada.semanaId, sub: 'jogadores', docId: uid };
        }
        return { colecao: 'torre_ranking_livre', docSemana: null, sub: null, docId: uid };
    }
    function dadosRankingServidor(entrada, uid, nomeChave) {
        return {
            nome: entrada.nome, nomeChave: nomeChave, uid: uid,
            andar: entrada.andar, modo: entrada.modo,
            semanaId: entrada.modo === 'semanal' ? entrada.semanaId : null,
            temaId: entrada.temaId || null,
            dupla: entrada.dupla.slice(), origem: 'torre-v294'
            // em: serverTimestamp no envio (regra exige == request.time)
        };
    }
    // Compat: formato antigo usado em simulações anteriores.
    function docRankingServidor(entrada, uid) {
        var c = caminhoRanking(entrada, uid);
        return { colecao: c.colecao, docId: c.docId, semanaId: c.docSemana,
                 dados: dadosRankingServidor(entrada, uid, null) };
    }
    function ordenarRanking(lista) {
        return (lista || []).slice().sort(function (a, b) {
            return (b.andar - a.andar) || ((a.emMs || 0) - (b.emMs || 0));
        }).slice(0, RANKING_TOPO);
    }
    // Premiação semanal: 3 primeiros da semana ANTERIOR ganham a skin
    // de campeão dos heróis da dupla registrada.
    function posicaoPremiada(posicao) { return posicao >= 1 && posicao <= 3; }

    var API_PURA = {
        HEROIS: HEROIS, HEROI_IDS: HEROI_IDS, CARTAS: CARTAS, CARTA_POR_ID: CARTA_POR_ID,
        SINERGIAS: SINERGIAS, TEMAS: TEMAS, TETOS: TETOS, OFERTAS: OFERTAS,
        bonusNivel: bonusNivel, blocoDoAndar: blocoDoAndar, ehBoss: ehBoss, ehAnhanga: ehAnhanga,
        multHP: multHP, hpEscalado: hpEscalado, atkEscalado: atkEscalado,
        elementoDoBloco: elementoDoBloco, elementoDoAndar: elementoDoAndar,
        rngDe: rngDe, inimigoDoAndar: inimigoDoAndar,
        semanaIdDe: semanaIdDe, temaDaSemana: temaDaSemana,
        heroiAtendeRestricao: heroiAtendeRestricao, validarDupla: validarDupla,
        sinergiaDaDupla: sinergiaDaDupla, descricaoEfeitoSinergia: descricaoEfeitoSinergia,
        sortearCartas: sortearCartas,
        probRaridade: probRaridade, aplicarCarta: aplicarCarta,
        criarRun: criarRun, serializarRun: serializarRun, validarRun: validarRun,
        hpMaxDoHeroi: hpMaxDoHeroi, curarHeroi: curarHeroi, curaDeBloco: curaDeBloco,
        aplicarColapso: aplicarColapso, ofertaDoAndar: ofertaDoAndar, aceitarOferta: aceitarOferta,
        normalizarNome: normalizarNome, nomeValido: nomeValido, sugerirNomes: sugerirNomes,
        registrarRankingLocal: registrarRankingLocal, rankingDaSemana: rankingDaSemana,
        docRankingServidor: docRankingServidor, validarEntradaRanking: validarEntradaRanking,
        caminhoRanking: caminhoRanking, dadosRankingServidor: dadosRankingServidor,
        ordenarRanking: ordenarRanking, semanaAnteriorId: semanaAnteriorId,
        posicaoPremiada: posicaoPremiada, RANKING_TETO: RANKING_TETO, VENCE: VENCE
    };
    RAIZ.TORRE = API_PURA;
    if (typeof module !== 'undefined' && module.exports) module.exports = API_PURA;
    if (!temDOM) return;

    /* ============================================================
     * 2. SAVE / ESTADO PERSISTENTE
     * ============================================================ */
    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
        });
    }
    function progresso() {
        return (typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS) ? STORY_PROGRESS : null;
    }
    function garantirTorre() {
        var p = progresso();
        if (!p) return null;
        if (!p.torre || typeof p.torre !== 'object') p.torre = {};
        var t = p.torre;
        if (t.v !== 1) t.v = 1;
        if (!('run' in t)) t.run = null;
        if (typeof t.recordeLivre !== 'number') t.recordeLivre = 0;
        if (!t.recordeSemanal || typeof t.recordeSemanal !== 'object') t.recordeSemanal = {};
        if (!Array.isArray(t.sinergiasDescobertas)) t.sinergiasDescobertas = [];
        if (!Array.isArray(t.rankingLocal)) t.rankingLocal = [];
        if (typeof t.sementes !== 'number') t.sementes = 0;
        if (!Array.isArray(t.titulosTorre)) t.titulosTorre = [];
        if (!('nomeUnico' in t)) t.nomeUnico = null;
        if (!Array.isArray(t.rankingPendente)) t.rankingPendente = [];
        if (!t.rankingCache || typeof t.rankingCache !== 'object') t.rankingCache = {};
        if (!t.premiosSemana || typeof t.premiosSemana !== 'object') t.premiosSemana = {};
        if (!t.rankingSincronizado || typeof t.rankingSincronizado !== 'object') t.rankingSincronizado = {};
        if (!t.stats || typeof t.stats !== 'object') t.stats = {};
        var s = t.stats;
        ['andarMaxLivre', 'andarMaxSemanal', 'marco30', 'carta3Estrelas', 'blocoSemQueda',
         'ofertasAceitas', 'ofertasRecusadas', 'rankingSemana', 'contaVinculada',
         'saveSubido', 'saveBaixado', 'nomeReservado', 'andar100'].forEach(function (k) {
            if (typeof s[k] !== 'number') s[k] = 0;
        });
        if (t.run && !validarRun(t.run)) t.run = null;
        // V292: run antiga com bônus genérico perde o bônus (decisão:
        // ou tem sinergia escondida, ou não tem). HP é limitado ao
        // novo máximo para não ficar acima do teto.
        if (t.run && (t.run.sinergiaGenerica || !t.run.sinergiaChave)) {
            t.run.sinergiaNome = null;
            t.run.sinergiaGenerica = false;
            t.run.sinergiaChave = null;
            t.run.sinergiaLore = '';
            t.run.sinergiaEfeito = {};
            t.run.herois.forEach(function (h, i) {
                var max = hpMaxDoHeroi(t.run, i);
                if (h.hp > max) h.hp = max;
            });
        } else if (t.run && !t.run.sinergiaLore && t.run.sinergiaChave) {
            t.run.sinergiaLore = (SINERGIA_POR_CHAVE[t.run.sinergiaChave] || {}).lore || '';
        }
        if (t.run && !t.run.sinergiaEfeito) t.run.sinergiaEfeito = {};
        return t;
    }
    function salvar() {
        var t = garantirTorre();
        if (t && t.run) t.run.atualizadaEm = Date.now();
        try { if (typeof saveStoryProgress === 'function') saveStoryProgress(); } catch (e) {}
    }
    function aviso(titulo, corpo, icone) {
        try { if (typeof showToast === 'function') showToast(titulo, corpo, icone || '🌳'); } catch (e) {}
    }
    function checarConquistas() {
        try { if (typeof window.checkAchievements === 'function') window.checkAchievements(); } catch (e) {}
    }
    function elementoDoSave() {
        try { if (typeof getSaveElement === 'function') return getSaveElement(); } catch (e) {}
        return 'FOGO';
    }
    function heroisDesbloqueados() {
        var p = progresso();
        var lista = (p && Array.isArray(p.unlockedHeroesStory)) ? p.unlockedHeroesStory.slice() : ['Tupa', 'Sume', 'Caipora'];
        if (p && p.eventoRudaDesbloqueado && lista.indexOf('Rudá') === -1) lista.push('Rudá');
        if (p && p.abyaDesbloqueado && lista.indexOf('Abya') === -1) lista.push('Abya');
        return lista.filter(function (h) { return HEROIS[h]; });
    }
    function nivelDoHeroi(className) {
        try { if (typeof getHeroLevel === 'function') return getHeroLevel(className); } catch (e) {}
        var p = progresso();
        return (p && p.heroLevels && p.heroLevels[className]) || 1;
    }
    function hpMaxBaseMotor(className) {
        // Snapshot do motor: base + bônus de nível (inclui ascensão lv11
        // quando o motor expõe healPerTurn/hp extra via getHeroBonusFromLevel).
        var nivel = nivelDoHeroi(className);
        var bonus = bonusNivel(nivel);
        try {
            if (typeof getHeroBonusFromLevel === 'function') {
                var b = getHeroBonusFromLevel(className);
                if (b && typeof b.hp === 'number') bonus.hp = b.hp;
            }
        } catch (e) {}
        var base = HEROIS[className].hp;
        try {
            if (typeof STORY_HERO_CLASSES !== 'undefined' && STORY_HERO_CLASSES[className]) {
                base = STORY_HERO_CLASSES[className].hp || base;
            }
        } catch (e) {}
        return base + bonus.hp;
    }
    // Entrada: pós-Ato 4 quando detectável; sem sinal, libera com aviso.
    function estadoEntrada() {
        var p = progresso();
        if (!p) return { liberado: true, aviso: 'Save não detectado: entrada liberada com aviso.' };
        var fechouAto4 =
            (Array.isArray(p.completedPhases) && p.completedPhases.indexOf('4-BOSS') !== -1) ||
            (Array.isArray(p.bossesDefeated) && p.bossesDefeated.indexOf('boitata') !== -1) ||
            (Array.isArray(p.unlockedChapters) && p.unlockedChapters.indexOf(5) !== -1) ||
            (p.difficultyProgress && Object.keys(p.difficultyProgress).some(function (d) {
                var dp = p.difficultyProgress[d];
                return dp && Array.isArray(dp.completedPhases) && dp.completedPhases.indexOf('4-BOSS') !== -1;
            }));
        if (fechouAto4) return { liberado: true, aviso: null };
        var detectavel = Array.isArray(p.completedPhases) || Array.isArray(p.unlockedChapters);
        if (!detectavel) return { liberado: true, aviso: 'Progresso do Ato 4 não detectável neste save: entrada liberada com aviso. Recomendado após o Ato 4.' };
        return { liberado: false, aviso: 'A Samaúma Ancestral abre após fechar o Ato 4 (Boitatá).' };
    }

    /* ============================================================
     * 3. CONQUISTAS (categoria nova, sem tocar nas atuais)
     * ============================================================ */
    function instalarConquistas() {
        if (!Array.isArray(window.ACHIEVEMENTS)) return;
        if (window.CONQUISTAS_CATEGORIAS && !window.CONQUISTAS_CATEGORIAS.torre) {
            window.CONQUISTAS_CATEGORIAS.torre = { nome: 'Samaúma Ancestral', emojiKey: 'cat_torre', cor: '#4a7c59' };
            window.CONQUISTAS_CATEGORIAS.conta = { nome: 'Conta', emojiKey: 'cat_conta', cor: '#5b7fa6' };
        }
        if (window.SPRITES_CONQUISTAS) {
            window.SPRITES_CONQUISTAS.cat_torre = '🌳';
            window.SPRITES_CONQUISTAS.cat_conta = '☁️';
        }
        if (window.TITULOS_COSMETICOS) {
            window.TITULOS_COSMETICOS.guardiao_samauma = { id: 'guardiao_samauma', nome: 'Guardião da Samaúma', emojiKey: 'cat_torre', cor: '#4a7c59', conquista: 'torre_marco30' };
            window.TITULOS_COSMETICOS.lenda_samauma = { id: 'lenda_samauma', nome: 'Lenda da Samaúma', emojiKey: 'cat_torre', cor: '#e8b923', conquista: 'torre_andar100' };
        }
        var st = function () { var t = garantirTorre(); return t ? t.stats : {}; };
        var desc = function () { var t = garantirTorre(); return t ? t.sinergiasDescobertas.length : 0; };
        var novas = [
            { id: 'torre_andar10', categoria: 'torre', raridade: 'comum', nome: 'Primeiros Galhos', desc: 'Alcance o andar 10 da torre livre.', condicao: function () { return st().andarMaxLivre >= 10; }, progresso: function () { return { atual: Math.min(10, st().andarMaxLivre), meta: 10 }; }, recompensa: { ouro: 500, xp: 250 } },
            { id: 'torre_andar25', categoria: 'torre', raridade: 'raro', nome: 'Sombra no Tronco', desc: 'Alcance o andar 25 da torre livre (Anhangá).', condicao: function () { return st().andarMaxLivre >= 25; }, progresso: function () { return { atual: Math.min(25, st().andarMaxLivre), meta: 25 }; }, recompensa: { ouro: 1200, xp: 600 } },
            { id: 'torre_andar50', categoria: 'torre', raridade: 'raro', nome: 'Copa Alta', desc: 'Alcance o andar 50 da torre livre.', condicao: function () { return st().andarMaxLivre >= 50; }, progresso: function () { return { atual: Math.min(50, st().andarMaxLivre), meta: 50 }; }, recompensa: { ouro: 2500, xp: 1200, essenciaAncestral: 5 } },
            { id: 'torre_andar100', categoria: 'torre', raridade: 'lendario', nome: 'Lenda da Samaúma', desc: 'Alcance o andar 100 da torre livre.', condicao: function () { return st().andarMaxLivre >= 100; }, progresso: function () { return { atual: Math.min(100, st().andarMaxLivre), meta: 100 }; }, recompensa: { ouro: 6000, xp: 3000, essenciaAncestral: 20 } },
            { id: 'torre_marco30', categoria: 'torre', raridade: 'lendario', nome: 'Guardião da Samaúma', desc: 'Feche o marco 30 da torre temática semanal.', condicao: function () { return st().marco30 >= 1; }, recompensa: { ouro: 3000, xp: 1500, essenciaAncestral: 10 } },
            { id: 'torre_carta3', categoria: 'torre', raridade: 'raro', nome: 'Bênção Rara', desc: 'Escolha uma carta ★★★ na torre.', condicao: function () { return st().carta3Estrelas >= 1; }, recompensa: { ouro: 800, xp: 400 } },
            { id: 'torre_bloco_limpo', categoria: 'torre', raridade: 'comum', nome: 'Bloco Limpo', desc: 'Feche um bloco sem perder herói.', condicao: function () { return st().blocoSemQueda >= 1; }, recompensa: { ouro: 500, xp: 250 } },
            { id: 'torre_sinergia5', categoria: 'torre', raridade: 'comum', nome: 'Duplas Descobertas I', desc: 'Descubra 5 sinergias escondidas.', condicao: function () { return desc() >= 5; }, progresso: function () { return { atual: Math.min(5, desc()), meta: 5 }; }, recompensa: { ouro: 600, xp: 300 } },
            { id: 'torre_sinergia15', categoria: 'torre', raridade: 'raro', nome: 'Duplas Descobertas II', desc: 'Descubra 15 sinergias escondidas.', condicao: function () { return desc() >= 15; }, progresso: function () { return { atual: Math.min(15, desc()), meta: 15 }; }, recompensa: { ouro: 1500, xp: 750 } },
            { id: 'torre_sinergia_todas', categoria: 'torre', raridade: 'lendario', nome: 'Todas as Duplas', desc: 'Descubra todas as sinergias escondidas.', condicao: function () { return desc() >= SINERGIAS.length; }, progresso: function () { return { atual: desc(), meta: SINERGIAS.length }; }, recompensa: { ouro: 5000, xp: 2500, essenciaAncestral: 15 } },
            { id: 'torre_oferta_aceita', categoria: 'torre', raridade: 'comum', nome: 'Pacto com a Sombra', desc: 'Aceite uma oferta de Anhangá na torre.', condicao: function () { return st().ofertasAceitas >= 1; }, recompensa: { ouro: 400, xp: 200 } },
            { id: 'torre_oferta_recusa', categoria: 'torre', raridade: 'comum', nome: 'Sem Negociar', desc: 'Recuse uma oferta de Anhangá na torre.', condicao: function () { return st().ofertasRecusadas >= 1; }, recompensa: { ouro: 400, xp: 200 } },
            { id: 'torre_ranking_semana', categoria: 'torre', raridade: 'raro', nome: 'Marca no Tronco', desc: 'Entre no ranking da semana da torre temática.', condicao: function () { return st().rankingSemana >= 1; }, recompensa: { ouro: 1000, xp: 500 } },
            { id: 'conta_google_vinculada', categoria: 'conta', raridade: 'comum', nome: 'Conta Protegida', desc: 'Vincule sua conta Google.', condicao: function () { return st().contaVinculada >= 1; }, recompensa: { ouro: 500, xp: 250 } },
            { id: 'conta_save_subido', categoria: 'conta', raridade: 'comum', nome: 'Save nas Nuvens', desc: 'Suba uma cópia do save para a nuvem.', condicao: function () { return st().saveSubido >= 1; }, recompensa: { ouro: 500, xp: 250 } },
            { id: 'conta_save_baixado', categoria: 'conta', raridade: 'raro', nome: 'De Volta à Mata', desc: 'Baixe seu save da nuvem em um aparelho.', condicao: function () { return st().saveBaixado >= 1; }, recompensa: { ouro: 800, xp: 400 } },
            { id: 'conta_nome_unico', categoria: 'conta', raridade: 'raro', nome: 'Nome Gravado', desc: 'Reserve seu nome online único.', condicao: function () { return st().nomeReservado >= 1; }, recompensa: { ouro: 800, xp: 400 } }
        ];
        var existentes = {};
        window.ACHIEVEMENTS.forEach(function (a) { existentes[a.id] = true; });
        novas.forEach(function (a) { if (!existentes[a.id]) window.ACHIEVEMENTS.push(a); });
    }
    // Conta: detecta vínculo Google e envolve subir/baixar do conta-google.js.
    function vigiarConta() {
        var marcar = function (chave) {
            var t = garantirTorre();
            if (t && !t.stats[chave]) { t.stats[chave] = 1; salvar(); checarConquistas(); }
        };
        var checarAuth = function () {
            try {
                var u = window.firebase && firebase.auth && firebase.auth().currentUser;
                if (u && !u.isAnonymous) marcar('contaVinculada');
            } catch (e) {}
        };
        checarAuth();
        try {
            if (window.firebase && firebase.auth) firebase.auth().onAuthStateChanged(checarAuth);
        } catch (e) {}
        var cg = window._contaGoogle;
        if (cg && !cg._torreVigiado) {
            cg._torreVigiado = true;
            ['subirCopias', 'baixarSave'].forEach(function (nome) {
                if (typeof cg[nome] !== 'function') return;
                var orig = cg[nome];
                cg[nome] = function () {
                    var r = orig.apply(this, arguments);
                    var chave = nome === 'subirCopias' ? 'saveSubido' : 'saveBaixado';
                    if (r && typeof r.then === 'function') r.then(function () { marcar(chave); checarAuth(); }).catch(function () {});
                    else { marcar(chave); checarAuth(); }
                    return r;
                };
            });
        }
    }

    /* ============================================================
     * 4. UI (overlay próprio, não depende de telas existentes)
     * ============================================================ */
    var _sel = { modo: 'livre', dupla: [] };
    function fundoTorre() {
        var bg = (window.A_TORRE && window.A_TORRE.background) || {};
        var mobile = window.innerWidth && window.innerWidth < 700;
        return (mobile && bg.mobile) || bg.wide || bg.mobile || '';
    }
    function injetarCSS() {
        if (document.getElementById('torreCSS')) return;
        var s = document.createElement('style');
        s.id = 'torreCSS';
        var fundo = fundoTorre();
        s.textContent =
            '#torreOverlay{position:fixed;inset:0;z-index:9800;overflow-y:auto;color:#f0e2c0;font-family:Georgia,serif;background:#0a140c}' +
            '#torreOverlay::before{content:"";position:fixed;inset:0;background:' +
                (fundo ? 'linear-gradient(180deg,rgba(6,16,9,.55),rgba(6,16,9,.82) 70%),url("' + fundo + '") center/cover no-repeat' : 'radial-gradient(circle at 50% 0%,#1d3a24,#0a140c 70%)') +
                ';pointer-events:none}' +
            '.torre-wrap{position:relative;max-width:920px;margin:0 auto;padding:64px 14px 70px}' +
            '.torre-voltar-topo{position:fixed;top:16px;left:16px;z-index:9810;padding:10px 18px;background:linear-gradient(180deg,rgba(232,185,35,.15),transparent 45%),linear-gradient(135deg,#6a5024,#4a3418 60%,#2a1f10);color:#f0e2c0;border:2px solid #c9a227;border-radius:4px;cursor:pointer;font-family:Cinzel,serif;font-weight:700;font-size:.85rem;letter-spacing:1.5px;box-shadow:0 4px 15px rgba(0,0,0,.6)}' +
            '.torre-voltar-topo:hover{border-color:#e8b923;color:#fff5dc}' +
            '@media(max-width:600px){.torre-voltar-topo{top:10px;left:10px;padding:8px 14px;font-size:.75rem}}' +
            '.torre-titulo{font-family:Cinzel,serif;text-align:center;color:#f3c94e;letter-spacing:3px;margin:10px 0 2px;font-size:1.9rem;text-shadow:0 2px 14px rgba(0,0,0,.9),0 0 26px rgba(232,185,35,.35)}' +
            '.torre-sub{text-align:center;color:#cfe3b8;margin-bottom:16px;text-shadow:0 1px 6px #000}' +
            '.torre-card{background:linear-gradient(180deg,rgba(24,44,28,.92),rgba(12,26,16,.94));border:1px solid #6b8f4e;border-radius:14px;padding:16px;margin:12px 0;box-shadow:0 10px 28px rgba(0,0,0,.55),inset 0 1px 0 rgba(240,226,192,.14)}' +
            '.torre-card h3{font-family:Cinzel,serif;color:#f3c94e;margin:2px 0 10px;letter-spacing:1px}' +
            '.torre-btn{background:linear-gradient(180deg,#3a6b45,#1d3a24);color:#f7ecd2;border:1px solid #c9a227;border-radius:10px;padding:11px 18px;font-family:Cinzel,serif;cursor:pointer;margin:4px;box-shadow:0 4px 14px rgba(0,0,0,.45);transition:transform .12s,filter .12s}' +
            '.torre-btn:hover:not(:disabled){filter:brightness(1.18);transform:translateY(-1px)}' +
            '.torre-btn:disabled{opacity:.45;cursor:not-allowed}' +
            '.torre-btn.sec{background:rgba(8,20,12,.72)}' +
            '.torre-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:10px}' +
            '.torre-heroi{position:relative;border:1px solid #6b8f4e;border-radius:14px;padding:12px 8px 10px;cursor:pointer;background:linear-gradient(180deg,rgba(30,54,34,.92),rgba(10,24,14,.95));text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.5);transition:transform .12s,border-color .12s}' +
            '.torre-heroi:hover{transform:translateY(-2px);border-color:#c9a227}' +
            '.torre-heroi.sel{border:2px solid #f3c94e;box-shadow:0 0 18px rgba(243,201,78,.55)}' +
            '.torre-heroi.bloq{opacity:.38;cursor:not-allowed;filter:grayscale(.7)}' +
            '.torre-sprite{width:96px;height:96px;object-fit:contain;image-rendering:auto;filter:drop-shadow(0 6px 8px rgba(0,0,0,.65))}' +
            '.torre-sprite-pq{width:64px;height:64px;object-fit:contain;filter:drop-shadow(0 4px 6px rgba(0,0,0,.65));vertical-align:middle}' +
            '.torre-heroi-nome{font-family:Cinzel,serif;font-size:1.02rem;color:#f7ecd2;margin-top:4px}' +
            '.torre-papel{position:absolute;top:8px;left:50%;transform:translateX(-50%);background:linear-gradient(180deg,#c9a227,#8a6d14);color:#1a1206;font-weight:bold;border-radius:12px;padding:2px 12px;font-size:.78rem;white-space:nowrap;box-shadow:0 3px 8px rgba(0,0,0,.5)}' +
            '.torre-dupla{display:flex;gap:14px;justify-content:center;align-items:stretch;flex-wrap:wrap}' +
            '.torre-dupla-card{flex:1 1 220px;max-width:320px;text-align:center}' +
            '.torre-vs{align-self:center;font-family:Cinzel,serif;color:#f3c94e;font-size:1.3rem;text-shadow:0 2px 8px #000}' +
            '.torre-cartas{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px}' +
            '.torre-carta{position:relative;border:2px solid #8a7a52;border-radius:16px;padding:20px 16px 16px;background:linear-gradient(180deg,#2c4423,#131f10);cursor:pointer;text-align:center;box-shadow:0 12px 26px rgba(0,0,0,.6);transition:transform .14s,box-shadow .14s;overflow:hidden}' +
            '.torre-carta::before{content:"";position:absolute;inset:6px;border:1px solid rgba(240,226,192,.28);border-radius:12px;pointer-events:none}' +
            '.torre-carta:hover{transform:translateY(-4px) scale(1.015);border-color:#f3c94e}' +
            '.torre-carta.r2{border-color:#5aa7d6;background:linear-gradient(180deg,#1e3a4a,#101d16)}' +
            '.torre-carta.r3{border-color:#f3c94e;background:linear-gradient(180deg,#4a3a14,#1d1a0c);box-shadow:0 0 24px rgba(243,201,78,.45)}' +
            '.torre-carta-icone{width:76px;height:76px;object-fit:contain;filter:drop-shadow(0 5px 9px rgba(0,0,0,.7))}' +
            '.torre-carta h3{font-family:Cinzel,serif;color:#f7ecd2;margin:8px 0 6px}' +
            '.torre-estrelas{font-size:1.35rem;color:#f3c94e;letter-spacing:4px;text-shadow:0 0 10px rgba(243,201,78,.6)}' +
            '.torre-silhuetas{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}' +
            '.torre-silh{border:1px dashed #6b8f4e;border-radius:14px;padding:14px 8px;text-align:center;color:#b9d3a2;background:rgba(10,24,14,.78)}' +
            '.torre-silh.desc{border:1px solid #c9a227;color:#f7ecd2;background:linear-gradient(180deg,rgba(42,58,28,.92),rgba(14,26,16,.94))}' +
            '.torre-silh .torre-sprite-pq{width:56px;height:56px}' +
            '.torre-aviso{background:rgba(201,162,39,.16);border:1px solid #c9a227;border-radius:10px;padding:10px;margin:10px 0}' +
            '.torre-input{background:rgba(6,16,9,.9);color:#f7ecd2;border:1px solid #6b8f4e;border-radius:8px;padding:10px;width:220px}' +
            '.torre-colapso{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:1.3rem;pointer-events:none;background:rgba(10,30,14,.75);border-radius:4px;z-index:3}' +
            '.torre-badge{display:inline-flex;align-items:center;gap:5px;background:rgba(24,48,30,.92);border:1px solid #c9a227;border-radius:14px;padding:3px 11px 3px 5px;margin:3px;font-size:.85rem}' +
            '.torre-badge img{width:24px;height:24px;object-fit:contain}' +
            '.torre-sinergia{display:flex;align-items:center;gap:10px;background:linear-gradient(180deg,rgba(74,58,20,.55),rgba(24,48,30,.92));border:1px solid #f3c94e;border-radius:14px;padding:9px 13px;margin:10px 0;text-align:left;box-shadow:0 0 16px rgba(243,201,78,.28)}' +
            '.torre-sinergia img{width:34px;height:34px;object-fit:contain;flex:0 0 auto}' +
            '.torre-sinergia-nome{font-family:Cinzel,serif;color:#f3c94e}' +
            '.torre-sinergia-bonus{color:#e8f3d8;font-size:.92rem}' +
            '.torre-silh .torre-sinergia-bonus{margin-top:6px;color:#ffe9a8;font-size:.86rem;line-height:1.35}' +
            '.torre-inimigo{display:flex;gap:16px;align-items:center;flex-wrap:wrap}' +
            '.torre-inimigo .torre-sprite{width:128px;height:128px}' +
            '@media(max-width:640px){.torre-titulo{font-size:1.45rem}.torre-grid{grid-template-columns:repeat(auto-fill,minmax(128px,1fr))}.torre-sprite{width:80px;height:80px}}';
        document.head.appendChild(s);
    }
    // Botão voltar no canto superior esquerdo, como nas outras
    // telas (floating-back-btn). destino: 'eventos' na tela
    // principal da torre; 'hub' nas sub-telas (run fica salva).
    function abrirOverlay(html, destino) {
        injetarCSS();
        fecharOverlay();
        var ov = document.createElement('div');
        ov.id = 'torreOverlay';
        ov.innerHTML = '<button type="button" class="torre-voltar-topo" id="torreVoltarTopo">← VOLTAR</button>' +
            '<div class="torre-wrap">' + html + '</div>';
        document.body.appendChild(ov);
        ov.querySelector('#torreVoltarTopo').onclick = function () {
            if (destino === 'eventos') {
                fecharOverlay();
                try {
                    if (typeof window.renderEventosHubScreen === 'function') window.renderEventosHubScreen();
                    else if (typeof window.renderAldeiaScreen === 'function') window.renderAldeiaScreen();
                } catch (e) {}
            } else {
                salvar();
                renderTorreScreen();
            }
        };
        return ov;
    }
    function fecharOverlay() {
        var ov = document.getElementById('torreOverlay');
        if (ov) ov.remove();
    }
    function nomeInimigo(id) {
        try {
            if (typeof STORY_ENEMIES !== 'undefined' && STORY_ENEMIES[id]) return STORY_ENEMIES[id].name;
        } catch (e) {}
        return id;
    }
    function elemLabel(el) {
        return el ? ({ FOGO: '🔥 Fogo', AGUA: '💧 Água', TERRA: '🌍 Terra', AR: '🌪️ Ar' }[el] || el) : '🌑 Neutro';
    }
    function hpBarra(hp, max) {
        var pct = Math.max(0, Math.min(100, Math.round(100 * hp / Math.max(1, max))));
        return '<div style="background:#222;border-radius:6px;height:10px;overflow:hidden"><div style="width:' + pct + '%;height:100%;background:#6ba35c"></div></div>';
    }


    // Sprite do herói nos menus: skin equipada (skins.js) ou original.
    function spriteHeroi(className) {
        try {
            if (typeof window.getHeroSpriteURL === 'function') {
                var url = window.getHeroSpriteURL(className);
                if (url) return url;
            }
        } catch (e) {}
        try {
            if (typeof SPRITES !== 'undefined' && SPRITES[className]) return SPRITES[className];
        } catch (e) {}
        return '';
    }
    function imgHeroi(className, classe) {
        var url = spriteHeroi(className);
        if (!url) return '';
        return '<img class="' + (classe || 'torre-sprite') + '" src="' + esc(url) + '" alt="' +
            esc(HEROIS[className] ? HEROIS[className].nome : className) + '" loading="lazy" ' +
            'onerror="this.style.display=\'none\'">';
    }
    // Ícone de conceito reaproveitado da tabela soberana de emojis.
    function iconeEmoji(emoji, classe) {
        var url = (window.A_EMOJIS_SPRITES && window.A_EMOJIS_SPRITES[emoji]) || '';
        if (!url) return '<span style="font-size:2.6rem">' + emoji + '</span>';
        return '<img class="' + (classe || 'torre-carta-icone') + '" src="' + esc(url) + '" alt="" loading="lazy" ' +
            'onerror="this.outerHTML=\'<span style=&quot;font-size:2.6rem&quot;>' + emoji + '</span>\'">';
    }
    // Ícone por carta: conceito da bênção/equipamento, sem arte nova.
    var ICONE_CARTA = {
        b_dano5: '🌿', b_hp2: '🌳', b_escudo2: '🛡️', c_cura4: '💧',
        e_atk1: '🌿', e_hp3: '🌿', e_cura3t: '💧',
        b_dano12: '🌳', b_hp4: '🌲', c_cura8: '🌊', b_vantagem: '✨',
        b_revive30: '🌱', b_escudo4: '🛡️',
        e_atk2: '⚔️', e_hp5: '🛡️', e_forma1: '🔶', e_tilecura: '💚',
        b_dano25: '👑', b_curaturno: '💚', b_revive50: '🌱',
        b_danoboss: '🔥', b_golpe: '💥', b_chuva: '🌊', b_seca: '🔥',
        b_vento: '🌪️', e_atk3: '🪓', e_hp8: '❤️', e_pa2: '⭐', e_escudo6: '🛡️'
    };
    function iconeCarta(carta, classe) {
        return iconeEmoji(ICONE_CARTA[carta.id] || (carta.tipo === 'cura' ? '💚' : '🌿'), classe);
    }
    // Bônus da sinergia ATIVA da run, como carta/badge. A run só
    // existe depois de a dupla entrar (descoberta já registrada em
    // comecarRun), então nada vaza para a seleção. Dupla sem
    // sinergia não tem badge nem bônus.
    function badgeSinergiaRun(run) {
        if (!run || !run.sinergiaNome) return '';
        var bonus = descricaoEfeitoSinergia(run.sinergiaEfeito);
        var lore = run.sinergiaLore || ((SINERGIA_POR_CHAVE[run.sinergiaChave] || {}).lore) || '';
        return '<div class="torre-sinergia">' + iconeEmoji('👥', '') +
            '<div><div class="torre-sinergia-nome">👥 Sinergia descoberta: ' + esc(run.sinergiaNome) + '</div>' +
            (lore ? '<div class="torre-sinergia-bonus"><i>' + esc(lore) + '</i></div>' : '') +
            (bonus ? '<div class="torre-sinergia-bonus">' + esc(bonus) + '</div>' : '') +
            '</div></div>';
    }
    // Sprite do inimigo anunciado (boss/animal da história).
    function spriteInimigo(id) {
        try {
            if (typeof STORY_ENEMIES !== 'undefined' && STORY_ENEMIES[id] && STORY_ENEMIES[id].sprite) return STORY_ENEMIES[id].sprite;
        } catch (e) {}
        try {
            if (typeof SPRITES_STORY !== 'undefined' && SPRITES_STORY[id]) return SPRITES_STORY[id];
        } catch (e) {}
        try {
            var bossKey = { saci: 'SACI', mapinguari: 'MAPINGUARI', iara: 'IARA', boitata: 'BOITATA',
                mula: 'MULA', corpo_seco: 'CORPOSECO', lobisomem: 'LOBISOMEM', cuca: 'CUCA',
                boto: 'BOTO', boi: 'BOI', jaci: 'JACI', guaraci: 'GUARACI', anhanga: 'ANHANGA' }[id];
            if (bossKey && typeof SPRITES !== 'undefined' && SPRITES[bossKey]) return SPRITES[bossKey];
        } catch (e) {}
        return '';
    }

    async function confirmarAbandono() {
        var msg = 'Abandonar a partida da torre? A run termina aqui, o recorde do andar alcançado fica registrado e as cartas/bônus da run são perdidos.';
        try {
            if (typeof uiConfirm === 'function') return await uiConfirm(msg, { titulo: 'Abandonar partida', ok: 'ABANDONAR', cancelar: 'Continuar' });
        } catch (e) {}
        return typeof confirm === 'function' ? confirm(msg) : false;
    }
    function renderTorreScreen() {
        var t = garantirTorre();
        if (!t) { aviso('🌳 TORRE', 'Crie ou carregue um save primeiro.', '🌳'); return; }
        vigiarConta();
        sincronizarRankingPendente();
        var entrada = { aviso: null }; try { entrada = estadoEntrada(); } catch (e) {}
        var tema = temaDaSemana(new Date());
        var run = t.run;
        var html = '<h1 class="torre-titulo">🌳 SAMAÚMA ANCESTRAL</h1>' +
            '<div class="torre-sub">Torre infinita · dupla ativo + reserva · equipamento do save não vale, nível e skills valem</div>';
        if (entrada.aviso) html += '<div class="torre-aviso">' + esc(entrada.aviso) + '</div>';
        html += '<div class="torre-card"><b>Recorde livre:</b> andar ' + t.recordeLivre +
            ' · <b>Semana (' + esc(tema.nome) + '):</b> andar ' + (t.recordeSemanal[tema.semanaId] || 0) + '/30' +
            ' · <b>🌱 Sementes:</b> ' + t.sementes +
            ' · <b>Sinergias:</b> ' + t.sinergiasDescobertas.length + '/' + SINERGIAS.length + '</div>';
        if (run) {
            var prox = inimigoDoAndar(run, run.andar);
            html += '<div class="torre-card"><b>Run em andamento</b> — ' +
                (run.modo === 'semanal' ? esc(run.tema.nome) : 'Torre livre') +
                ', andar ' + run.andar + ' (bloco ' + blocoDoAndar(run.andar) + ')<br>' +
                run.herois.map(function (h, i) {
                    return imgHeroi(h.className, 'torre-sprite-pq') + ' ' +
                        (i === run.ativoIdx ? '⚔️ ' : '🛡️ ') + esc(HEROIS[h.className].nome) + ' HP ' + h.hp + '/' + hpMaxDoHeroi(run, i);
                }).join(' · ') +
                badgeSinergiaRun(run) +
                'Próximo: <b>' + esc(nomeInimigo(prox.id)) + '</b> ' + elemLabel(prox.elemento) +
                ' · HP ' + prox.hp + ' · ATK ' + prox.atk + '<br>' +
                '<button class="torre-btn" id="torreContinuar">CONTINUAR SUBIDA</button>' +
                '<button class="torre-btn sec" id="torreAbandonar">ABANDONAR RUN</button></div>';
        }
        html += '<div class="torre-card"><h3>Nova subida</h3>' +
            '<button class="torre-btn' + (_sel.modo === 'livre' ? '' : ' sec') + '" data-modo="livre">🌳 TORRE LIVRE (infinita)</button>' +
            '<button class="torre-btn' + (_sel.modo === 'semanal' ? '' : ' sec') + '" data-modo="semanal">📅 TEMÁTICA DA SEMANA — ' + esc(tema.nome) + ' (marco 30)</button>' +
            '<div id="torreSelecao"></div></div>';
        html += '<div class="torre-card"><button class="torre-btn sec" id="torreSinergias">👥 SINERGIAS DESCOBERTAS</button>' +
            '<button class="torre-btn sec" id="torreRanking">🏆 RANKING (marcas no tronco)</button>' +
            '<button class="torre-btn sec" id="torreFechar">← VOLTAR A EVENTOS</button></div>';
        var ov = abrirOverlay(html, 'eventos');
        ov.querySelectorAll('[data-modo]').forEach(function (b) {
            b.onclick = function () { _sel.modo = b.getAttribute('data-modo'); _sel.dupla = []; renderTorreScreen(); };
        });
        renderSelecao(ov, tema, entrada);
        var bc = ov.querySelector('#torreContinuar');
        if (bc) bc.onclick = function () { renderPreAndar(); };
        var ba = ov.querySelector('#torreAbandonar');
        if (ba) ba.onclick = async function () {
            if (await confirmarAbandono()) { finalizarRun(false, true); renderTorreScreen(); }
        };
        ov.querySelector('#torreSinergias').onclick = renderSinergias;
        ov.querySelector('#torreRanking').onclick = renderRanking;
        ov.querySelector('#torreFechar').onclick = function () {
            fecharOverlay();
            try {
                if (typeof window.renderEventosHubScreen === 'function') window.renderEventosHubScreen();
                else if (typeof window.renderAldeiaScreen === 'function') window.renderAldeiaScreen();
            } catch (e) {}
        };
    }

    function renderSelecao(ov, tema, entrada) {
        var host = ov.querySelector('#torreSelecao');
        if (!host) return;
        var temaAtivo = _sel.modo === 'semanal' ? tema : null;
        var desbloqueados = heroisDesbloqueados();
        var html = '<p>Escolha <b>2 heróis</b> (o primeiro abre como ativo; a troca é definida no início de cada bloco ou quando o ativo cai).' +
            (temaAtivo ? ' Restrição da semana: <b>' + esc(temaAtivo.restricao.valor) + '</b>.' : '') + '</p><div class="torre-grid">';
        desbloqueados.forEach(function (className) {
            var h = HEROIS[className];
            var atende = heroiAtendeRestricao(className, temaAtivo, elementoDoSave());
            var sel = _sel.dupla.indexOf(className) !== -1;
            html += '<div class="torre-heroi' + (sel ? ' sel' : '') + (atende ? '' : ' bloq') + '" data-heroi="' + esc(className) + '">' +
                (sel ? '<div class="torre-papel">' + (_sel.dupla[0] === className ? '⚔️ ATIVO' : '🛡️ RESERVA') + '</div>' : '') +
                imgHeroi(className) +
                '<div class="torre-heroi-nome">' + esc(h.nome) + '</div>' +
                esc(h.classe) + ' · ' + elemLabel(h.elemento || elementoDoSave()) +
                '<br>Nv ' + nivelDoHeroi(className) + ' · HP ' + hpMaxBaseMotor(className) + '</div>';
        });
        html += '</div>';
        var v = validarDupla(_sel.dupla, temaAtivo, elementoDoSave());
        html += '<button class="torre-btn" id="torreComecar" ' + (v.ok && entrada.liberado ? '' : 'disabled') + '>🌱 COMEÇAR A SUBIDA</button>';
        if (!v.ok && _sel.dupla.length) html += '<span>' + esc(v.erro) + '</span>';
        host.innerHTML = html;
        host.querySelectorAll('[data-heroi]').forEach(function (card) {
            card.onclick = function () {
                var className = card.getAttribute('data-heroi');
                if (!heroiAtendeRestricao(className, temaAtivo, elementoDoSave())) return;
                var i = _sel.dupla.indexOf(className);
                if (i !== -1) _sel.dupla.splice(i, 1);
                else if (_sel.dupla.length < 2) _sel.dupla.push(className);
                renderTorreScreen();
            };
        });
        var btn = host.querySelector('#torreComecar');
        if (btn) btn.onclick = function () { comecarRun(_sel.modo, _sel.dupla.slice(), tema); };
    }

    function comecarRun(modo, dupla, tema) {
        var t = garantirTorre();
        if (t.run) { aviso('🌳 TORRE', 'Já há uma run em andamento. Continue ou abandone antes.', '🌳'); return; }
        var run = criarRun({
            modo: modo, dupla: dupla, tema: modo === 'semanal' ? tema : null,
            elementoDoSave: elementoDoSave(),
            heroisInfo: dupla.map(function (c) {
                return { nivel: nivelDoHeroi(c), hpMaxBase: hpMaxBaseMotor(c), ownerId: 'local' };
            })
        });
        t.run = run;
        descobrirSinergia(run);
        salvar();
        renderPreAndar();
    }
    function descobrirSinergia(run) {
        if (!run.sinergiaChave) return false;
        var t = garantirTorre();
        if (t.sinergiasDescobertas.indexOf(run.sinergiaChave) !== -1) return false;
        t.sinergiasDescobertas.push(run.sinergiaChave);
        var bonusDesc = descricaoEfeitoSinergia(run.sinergiaEfeito);
        aviso('👥 SINERGIA DESCOBERTA!', run.sinergiaNome + (run.sinergiaLore ? ' — ' + run.sinergiaLore : '') + (bonusDesc ? ' Bônus: ' + bonusDesc : ''), '👥');
        salvar(); checarConquistas();
        return true;
    }

    function renderPreAndar() {
        var t = garantirTorre();
        var run = t && t.run;
        if (!run) { renderTorreScreen(); return; }
        // Retoma escolha pendente (voltar/pausar no meio não pula
        // carta nem oferta).
        if (run.escolhaPendente && run.escolhaPendente.tipo === 'cartas' &&
            Array.isArray(run.escolhaPendente.opcoes) && run.escolhaPendente.opcoes.length) {
            var pendentes = run.escolhaPendente.opcoes.map(function (id) { return CARTA_POR_ID[id]; }).filter(Boolean);
            if (pendentes.length) { renderCartas(pendentes); return; }
        }
        if (run.estado === 'oferta') {
            var ofertaPendente = ofertaDoAndar(run, run.andar);
            if (ofertaPendente) { renderOferta(ofertaPendente); return; }
        }
        run.estado = 'pre-andar';
        salvar();
        var oferta = ofertaDoAndar(run, run.andar);
        if (oferta) { renderOferta(oferta); return; }
        var prox = inimigoDoAndar(run, run.andar);
        var bloco = blocoDoAndar(run.andar);
        var inicioBloco = ((run.andar - 1) % 5) === 0;
        var html = '<h1 class="torre-titulo">🌳 ANDAR ' + run.andar + '</h1>' +
            '<div class="torre-sub">Bloco ' + bloco + ' · ' + elemLabel(prox.elemento) +
            (run.modo === 'semanal' ? ' · ' + esc(run.tema.nome) + ' · marco no 30' : ' · torre livre') + '</div>' +
            '<div class="torre-card"><div class="torre-inimigo">' +
            (spriteInimigo(prox.id) ? '<img class="torre-sprite" src="' + esc(spriteInimigo(prox.id)) + '" alt="' + esc(nomeInimigo(prox.id)) + '" onerror="this.style.display=\'none\'">' : '') +
            '<div><b>Próximo inimigo:</b> ' + esc(nomeInimigo(prox.id)) +
            (prox.tipo === 'boss' ? ' 👑 BOSS' : prox.tipo === 'elite' ? ' ⭐ ELITE' : prox.tipo === 'anhanga' ? ' 🌑 ANHANGÁ' : '') +
            '<br>Elemento ' + elemLabel(prox.elemento) + ' · HP ' + prox.hp + ' · ATK ' + prox.atk +
            (run.colapso.length ? '<br>🌿 Colapso da Mata: ' + run.colapso.length + ' tile(s) fechado(s)' : '') +
            '</div></div></div>';
        html += '<div class="torre-card"><b>Sua dupla</b>' + badgeSinergiaRun(run) +
            '<div class="torre-dupla">' + run.herois.map(function (h, i) {
                return '<div class="torre-dupla-card">' + imgHeroi(h.className) +
                    '<div class="torre-heroi-nome">' + (i === run.ativoIdx ? '⚔️ ATIVO · ' : '🛡️ RESERVA · ') +
                    esc(HEROIS[h.className].nome) + '</div>Nv ' + h.nivel +
                    ' · HP ' + h.hp + '/' + hpMaxDoHeroi(run, i) + hpBarra(h.hp, hpMaxDoHeroi(run, i)) + '</div>';
            }).join('<div class="torre-vs">+</div>') + '</div>' +
            (inicioBloco && run.herois[0].hp > 0 && run.herois[1].hp > 0
                ? '<button class="torre-btn sec" id="torreTrocar">🔄 TROCAR QUEM ABRE O BLOCO</button>' : '') +
            '</div>';
        if (run.cartas.length) {
            html += '<div class="torre-card"><b>Cartas da run:</b><br>' + run.cartas.map(function (id) {
                var c = CARTA_POR_ID[id];
                return c ? '<span class="torre-badge" title="' + esc(c.desc) + '">' + iconeCarta(c, '') + '★'.repeat(c.raridade) + ' ' + esc(c.nome) + ' · ' + esc(c.desc) + '</span>' : '';
            }).join('') + '</div>';
        }
        html += '<div style="text-align:center"><button class="torre-btn" id="torreLutar" style="font-size:1.1rem">⚔️ ENTRAR NO ANDAR ' + run.andar + '</button>' +
            '<button class="torre-btn sec" id="torreVoltarHub">PAUSAR (run salva)</button></div>';
        var ov = abrirOverlay(html);
        var bt = ov.querySelector('#torreTrocar');
        if (bt) bt.onclick = function () { run.ativoIdx = 1 - run.ativoIdx; salvar(); renderPreAndar(); };
        ov.querySelector('#torreLutar').onclick = function () { iniciarBatalhaTorre(); };
        ov.querySelector('#torreVoltarHub').onclick = renderTorreScreen;
    }

    function renderOferta(oferta) {
        var t = garantirTorre(), run = t.run;
        run.estado = 'oferta'; salvar();
        var html = '<h1 class="torre-titulo">🌑 OFERTA DA SOMBRA</h1>' +
            '<div class="torre-card" style="text-align:center">' + iconeEmoji('🌑') +
            '<p>Anhangá observa da sombra do tronco:</p>' +
            '<h3>' + esc(oferta.nome) + '</h3><p>' + esc(oferta.desc) + '</p>' +
            '<button class="torre-btn" id="ofertaAceitar">ACEITAR</button>' +
            '<button class="torre-btn sec" id="ofertaRecusar">RECUSAR</button></div>';
        var ov = abrirOverlay(html);
        ov.querySelector('#ofertaAceitar').onclick = function () {
            aceitarOferta(run, oferta);
            t.stats.ofertasAceitas++;
            salvar(); checarConquistas(); renderPreAndar();
        };
        ov.querySelector('#ofertaRecusar').onclick = function () {
            run.ofertasRecusadas++;
            run.ofertaResolvidaNoAndar = run.andar;
            t.stats.ofertasRecusadas++;
            salvar(); checarConquistas(); renderPreAndar();
        };
    }

    function renderCartas(cartas) {
        var t = garantirTorre(), run = t.run;
        run.estado = 'cartas';
        run.escolhaPendente = { tipo: 'cartas', opcoes: cartas.map(function (c) { return c.id; }), quemEscolhe: 'local' };
        salvar();
        var html = '<h1 class="torre-titulo">🃏 BLOCO FECHADO!</h1>' +
            '<div class="torre-sub">Escolha 1 carta · cura de bloco já aplicada (+20%) · um tile virou mata fechada</div>' +
            badgeSinergiaRun(run) +
            '<div class="torre-cartas">' + cartas.map(function (c, i) {
                return '<div class="torre-carta r' + c.raridade + '" data-carta="' + i + '">' +
                    '<div class="torre-estrelas">' + '★'.repeat(c.raridade) + '</div>' +
                    iconeCarta(c) +
                    '<h3>' + esc(c.nome) + '</h3><p>' + esc(c.desc) + '</p>' +
                    '<small>' + (c.tipo === 'bencao' ? 'Bênção da dupla' : c.tipo === 'equip' ? 'Equipamento individual' : 'Cura') + '</small></div>';
            }).join('') + '</div>';
        var ov = abrirOverlay(html);
        ov.querySelectorAll('[data-carta]').forEach(function (card) {
            card.onclick = function () {
                var carta = cartas[Number(card.getAttribute('data-carta'))];
                if (carta.tipo === 'equip') renderEscolhaHeroiEquip(carta);
                else escolherCarta(carta, run.ativoIdx);
            };
        });
    }
    function renderEscolhaHeroiEquip(carta) {
        var run = garantirTorre().run;
        var html = '<h1 class="torre-titulo">🃏 ' + esc(carta.nome) + '</h1>' +
            '<div class="torre-sub">Quem fica com este equipamento?</div><div class="torre-cartas">' +
            run.herois.map(function (h, i) {
                return '<div class="torre-carta" data-heroi-idx="' + i + '">' + imgHeroi(h.className) +
                    '<h3>' + esc(HEROIS[h.className].nome) + '</h3>' +
                    '<p>HP ' + h.hp + '/' + hpMaxDoHeroi(run, i) + ' · +ATK de carta: ' + h.equip.atk + '</p></div>';
            }).join('') + '</div>';
        var ov = abrirOverlay(html);
        ov.querySelectorAll('[data-heroi-idx]').forEach(function (card) {
            card.onclick = function () { escolherCarta(carta, Number(card.getAttribute('data-heroi-idx'))); };
        });
    }
    function escolherCarta(carta, heroIdx) {
        var t = garantirTorre(), run = t.run;
        var r = aplicarCarta(run, carta, heroIdx);
        if (carta.raridade === 3) t.stats.carta3Estrelas = Math.max(1, t.stats.carta3Estrelas);
        run.escolhasSemBoa = carta.raridade >= 2 ? 0 : run.escolhasSemBoa + 1;
        run.escolhaPendente = null;
        if (r.convertida) aviso('🃏 CARTA', 'Teto atingido: virou cura de 6 nos dois.', '🃏');
        salvar(); checarConquistas();
        renderPreAndar();
    }

    function renderSinergias() {
        var t = garantirTorre();
        var html = '<h1 class="torre-titulo">👥 SINERGIAS</h1>' +
            '<div class="torre-sub">' + t.sinergiasDescobertas.length + '/' + SINERGIAS.length + ' descobertas · descubra usando duplas</div>' +
            '<div class="torre-silhuetas">' + SINERGIAS.map(function (s) {
                var chave = chavePar(s.a, s.b);
                if (t.sinergiasDescobertas.indexOf(chave) === -1) {
                    return '<div class="torre-silh">' + iconeEmoji('👥', 'torre-sprite-pq') + '<br>??? + ???</div>';
                }
                return '<div class="torre-silh desc">' + imgHeroi(s.a, 'torre-sprite-pq') + imgHeroi(s.b, 'torre-sprite-pq') +
                    '<br><b>' + esc(s.nome) + '</b><br>' +
                    esc(HEROIS[s.a].nome) + ' + ' + esc(HEROIS[s.b].nome) +
                    (s.lore ? '<div class="torre-sinergia-bonus"><i>' + esc(s.lore) + '</i></div>' : '') +
                    '<div class="torre-sinergia-bonus">' + esc(descricaoEfeitoSinergia(s.efeito)) + '</div></div>';
            }).join('') + '</div>' +
            '<button class="torre-btn sec" id="torreVoltarHub">← VOLTAR</button>';
        var ov = abrirOverlay(html);
        ov.querySelector('#torreVoltarHub').onclick = renderTorreScreen;
    }
    function refRanking(db, entrada, uid) {
        var c = caminhoRanking(entrada, uid);
        var ref = db.collection(c.colecao);
        if (c.docSemana) ref = ref.doc(c.docSemana).collection(c.sub);
        return uid ? ref.doc(uid) : ref;
    }
    async function uidRanking() {
        try {
            if (typeof window.nomeOnlineGarantirUid === 'function') return await window.nomeOnlineGarantirUid();
        } catch (e) {}
        try {
            var u = window.firebase && firebase.auth && firebase.auth().currentUser;
            return u ? u.uid : null;
        } catch (e) { return null; }
    }
    // Grava SÓ se melhorar o recorde no servidor (transação lê 1 doc).
    async function enviarRankingOnline(entrada) {
        var t = garantirTorre();
        if (!validarEntradaRanking(entrada)) return { ok: false, motivo: 'invalida' };
        var confirmado = typeof window.nomeOnlineConfirmado === 'function' && window.nomeOnlineConfirmado();
        if (!confirmado) {
            // Sem nome confirmado não entra no ranking online: guarda
            // pendente e tenta quando o nome confirmar.
            if (t && !t.rankingPendente.some(function (e) {
                return e.modo === entrada.modo && e.semanaId === entrada.semanaId && e.andar >= entrada.andar;
            })) {
                t.rankingPendente = t.rankingPendente.filter(function (e) {
                    return !(e.modo === entrada.modo && e.semanaId === entrada.semanaId);
                }).concat([entrada]);
                salvar();
            }
            if (typeof window.nomeOnlineTentarPendente === 'function') window.nomeOnlineTentarPendente(false);
            return { ok: false, motivo: 'nome-pendente' };
        }
        var uid = await uidRanking();
        var db = window.firebase && firebase.firestore ? firebase.firestore() : null;
        if (!uid || !db) return { ok: false, motivo: 'sem-servidor' };
        var nomeChave = typeof window.nomeOnlineChave === 'function'
            ? window.nomeOnlineChave(entrada.nome) : null;
        var ref = refRanking(db, entrada, uid);
        var melhorou = false;
        await db.runTransaction(async function (tx) {
            var doc = await tx.get(ref);
            if (doc.exists && (doc.data().andar || 0) >= entrada.andar) return;
            melhorou = true;
            var dados = dadosRankingServidor(entrada, uid, nomeChave);
            dados.em = firebase.firestore.FieldValue.serverTimestamp();
            tx.set(ref, dados);
        });
        if (t) {
            var chaveSync = entrada.modo + ':' + (entrada.semanaId || '');
            t.rankingSincronizado[chaveSync] = Math.max(t.rankingSincronizado[chaveSync] || 0, entrada.andar);
            t.rankingPendente = t.rankingPendente.filter(function (e) {
                return !(e.modo === entrada.modo && e.semanaId === entrada.semanaId && e.andar <= entrada.andar);
            });
            salvar();
        }
        return { ok: true, melhorou: melhorou };
    }
    async function lerRankingOnline(modo, semanaId, limite) {
        var db = window.firebase && firebase.firestore ? firebase.firestore() : null;
        if (!db) throw new Error('sem-servidor');
        await uidRanking(); // leitura exige autenticado nas regras
        var entrada = { modo: modo, semanaId: semanaId || null };
        var snap = await refRanking(db, entrada, null)
            .orderBy('andar', 'desc').limit(limite || RANKING_TOPO).get();
        var lista = [];
        snap.forEach(function (doc) {
            var d = doc.data() || {};
            lista.push({
                nome: d.nome, andar: d.andar, modo: d.modo, semanaId: d.semanaId || null,
                dupla: Array.isArray(d.dupla) ? d.dupla : [], uid: d.uid,
                emMs: d.em && d.em.toMillis ? d.em.toMillis() : (d.em || 0)
            });
        });
        return ordenarRanking(lista);
    }
    var _rankingCacheMem = {};
    async function rankingComCache(modo, semanaId) {
        var chave = modo + ':' + (semanaId || '');
        var agora = Date.now();
        if (_rankingCacheMem[chave] && agora - _rankingCacheMem[chave].em < 5 * 60 * 1000) {
            return { lista: _rankingCacheMem[chave].lista, fonte: 'cache' };
        }
        var lista = await lerRankingOnline(modo, semanaId, RANKING_TOPO);
        _rankingCacheMem[chave] = { em: agora, lista: lista };
        var t = garantirTorre();
        if (t) { t.rankingCache[chave] = { em: agora, lista: lista }; salvar(); }
        return { lista: lista, fonte: 'servidor' };
    }
    // Sincroniza recordes locais antigos/pendentes (1x por recorde).
    var _sincronizandoRanking = false;
    async function sincronizarRankingPendente() {
        if (_sincronizandoRanking) return;
        _sincronizandoRanking = true;
        try {
            var t = garantirTorre();
            if (!t) return;
            var nome = typeof window.nomeOnlineAtual === 'function' ? window.nomeOnlineAtual() : null;
            var candidatos = t.rankingPendente.slice();
            var melhorLocal = function (modo, semanaId) {
                return t.rankingLocal.filter(function (e) {
                    return e.modo === modo && (modo === 'livre' || e.semanaId === semanaId);
                }).sort(function (a, b) { return b.andar - a.andar; })[0];
            };
            var livre = melhorLocal('livre', null);
            if (livre && (t.rankingSincronizado['livre:'] || 0) < livre.andar) candidatos.push(livre);
            var tema = temaDaSemana(new Date());
            var sem = melhorLocal('semanal', tema.semanaId);
            if (sem && (t.rankingSincronizado['semanal:' + tema.semanaId] || 0) < sem.andar) candidatos.push(sem);
            for (var i = 0; i < candidatos.length; i++) {
                var e = Object.assign({}, candidatos[i], { nome: nome || candidatos[i].nome });
                try { await enviarRankingOnline(e); } catch (err) { /* fica pendente/local */ }
            }
            await verificarPremioSemanaAnterior();
        } finally { _sincronizandoRanking = false; }
    }
    // Reset semanal + premiação: semana nova começa vazia; os 3
    // primeiros da semana anterior recebem a skin de campeão da
    // dupla registrada (idempotente; marca local por semana).
    async function verificarPremioSemanaAnterior() {
        var t = garantirTorre();
        if (!t) return;
        var anterior = semanaAnteriorId(temaDaSemana(new Date()).semanaId);
        var jaVisto = t.premiosSemana[anterior];
        if (!anterior || (jaVisto && jaVisto.premiado)) return;
        // Recheca no máximo 1x/hora: recorde da semana anterior pode
        // sincronizar atrasado e mudar o top 3 depois da virada.
        if (jaVisto && Date.now() - (jaVisto.verificadoEm || 0) < 60 * 60 * 1000) return;
        var uid = await uidRanking();
        if (!uid) return;
        var lista;
        try { lista = await lerRankingOnline('semanal', anterior, 3); }
        catch (e) { return; } // sem regra/rede: tenta na próxima abertura
        t.premiosSemana[anterior] = { verificadoEm: Date.now(), premiado: false };
        for (var i = 0; i < lista.length; i++) {
            if (lista[i].uid === uid && posicaoPremiada(i + 1)) {
                t.premiosSemana[anterior] = { verificadoEm: Date.now(), premiado: true, posicao: i + 1 };
                t.stats.rankingSemana = Math.max(1, t.stats.rankingSemana);
                try {
                    if (typeof window.skinsRecompensarTorreRanking === 'function') {
                        window.skinsRecompensarTorreRanking(lista[i].dupla);
                    }
                } catch (e) {}
                aviso('🏆 CAMPEÃO DA SEMANA!', 'Você ficou em ' + (i + 1) + 'º no ranking semanal da torre. Skin Samaúma dos heróis da dupla desbloqueada na OCA.', '👑');
                break;
            }
        }
        salvar(); checarConquistas();
    }
    async function renderRanking() {
        var t = garantirTorre();
        var tema = temaDaSemana(new Date());
        var linha = function (e, i) {
            return '<div>' + (i + 1) + '. <b>' + esc(e.nome) + '</b> — andar ' + e.andar +
                ' (' + (e.dupla || []).map(function (c) { return esc(HEROIS[c] ? HEROIS[c].nome : c); }).join(' + ') + ')</div>';
        };
        var montar = function (semana, livre, nota) {
            return '<h1 class="torre-titulo">🏆 MARCAS NO TRONCO</h1>' +
                '<div class="torre-sub">Ranking online · semana vira segunda (reset) · 3 primeiros da semana ganham skin de campeão</div>' +
                (nota ? '<div class="torre-aviso">' + nota + '</div>' : '') +
                '<div class="torre-card"><h3>Semana — ' + esc(tema.nome) + '</h3>' +
                (semana.length ? semana.slice(0, 50).map(linha).join('') : 'Nenhuma marca ainda esta semana.') + '</div>' +
                '<div class="torre-card"><h3>Torre livre</h3>' +
                (livre.length ? livre.slice(0, 50).map(linha).join('') : 'Nenhuma marca ainda.') + '</div>' +
                '<button class="torre-btn sec" id="torreVoltarHub">← VOLTAR</button>';
        };
        var ov = abrirOverlay(montar([], [], 'Carregando ranking online…'));
        ov.querySelector('#torreVoltarHub').onclick = renderTorreScreen;
        sincronizarRankingPendente();
        try {
            var semana = await rankingComCache('semanal', tema.semanaId);
            var livre = await rankingComCache('livre', null);
            var nota = (semana.fonte === 'cache' || livre.fonte === 'cache')
                ? 'Mostrando o topo guardado há poucos minutos (economia de leituras).' : '';
            if (!document.body.contains(ov)) return;
            ov = abrirOverlay(montar(semana.lista, livre.lista, nota));
        } catch (e) {
            var semanaLocal = rankingDaSemana(t.rankingLocal, tema.semanaId);
            var livreLocal = t.rankingLocal.filter(function (x) { return x.modo === 'livre'; });
            if (!document.body.contains(ov)) return;
            ov = abrirOverlay(montar(semanaLocal, livreLocal,
                'Ranking online indisponível agora (sem conexão ou regra ainda não publicada). Mostrando suas marcas locais; seu recorde entra quando o servidor confirmar.'));
        }
        ov.querySelector('#torreVoltarHub').onclick = renderTorreScreen;
    }

    /* ============================================================
     * 5. BATALHA (motor da história, hooks mínimos)
     * ============================================================ */
    var _batalha = null; // {run, andar, enemyId, snapshot, escudo, turnos}
    function torreEmBatalha() { return !!_batalha; }

    async function iniciarBatalhaTorre() {
        var t = garantirTorre();
        var run = t && t.run;
        if (!run || _batalha) return;
        if (typeof initStoryBattle !== 'function' || typeof STORY_ENEMIES === 'undefined') {
            aviso('🌳 TORRE', 'Motor de batalha não carregado ainda.', '🌳');
            return;
        }
        // Ativo precisa estar vivo; se caiu e a reserva vive, ela abre.
        if (run.herois[run.ativoIdx].hp <= 0) {
            if (run.herois[1 - run.ativoIdx].hp > 0) run.ativoIdx = 1 - run.ativoIdx;
            else { finalizarRun(false, false); return; }
        }
        var andar = run.andar;
        var prox = inimigoDoAndar(run, andar);
        var enemy = STORY_ENEMIES[prox.id];
        if (!enemy) { aviso('🌳 TORRE', 'Inimigo não encontrado: ' + prox.id, '🌳'); return; }
        var p = progresso();
        var snapshot = {
            selectedHeroes: (p.selectedHeroes || []).slice(),
            currentChapter: p.currentChapter,
            dificuldade: (typeof storyCurrentDifficulty !== 'undefined') ? storyCurrentDifficulty : 'normal',
            applyHeroEquipment: window.applyHeroEquipment,
            enemyAtk: enemy.atk,
            enemyElemento: enemy.elemento,
            atkBossInput: null
        };
        var atkInput = document.getElementById('atk_BOSS_cfg');
        if (atkInput) snapshot.atkBossInput = atkInput.value;
        _batalha = {
            run: run, andar: andar, enemyId: prox.id, prox: prox, snapshot: snapshot,
            escudo: (run.mods.escudoEntrada || 0) + (run.sinergiaEfeito.escudo || 0) +
                (run.herois[run.ativoIdx].equip.escudo || 0),
            turnos: 0, encerrando: false
        };
        run.estado = 'batalha';
        registrarAndarAlcancado(run, andar);
        salvar();
        fecharOverlay();

        // Configura o motor como historia-eventos.js faz.
        p.selectedHeroes = [run.herois[run.ativoIdx].className];
        enemy.atk = prox.atk;
        enemy.elemento = prox.elemento;
        if (atkInput) atkInput.value = prox.atk;
        try { storyCurrentDifficulty = 'normal'; } catch (e) {}
        // Equipamento do save fora: no-op só durante o init.
        if (typeof window.applyHeroEquipment === 'function') window.applyHeroEquipment = function () {};
        try {
            storyCurrentPhase = {
                id: 'torre-' + andar, name: 'Samaúma Ancestral — Andar ' + andar,
                enemies: [prox.id], reward: { xp: 0, gold: 0 }, isBoss: prox.tipo !== 'comum'
            };
            storyCurrentEnemyIndex = 0;
            storyEnemiesRemaining = [prox.id];
            storyBattleActive = true;
            storyPendingDrops = [];
        } catch (e) { console.warn('[torre] estado do motor', e); }
        window._torreAtivo = true;
        try {
            await initStoryBattle();
        } finally {
            if (snapshot.applyHeroEquipment) window.applyHeroEquipment = snapshot.applyHeroEquipment;
        }
        posInitBatalha();
    }

    function posInitBatalha() {
        if (!_batalha) return;
        var run = _batalha.run, prox = _batalha.prox;
        try {
            if (typeof boss !== 'undefined' && boss) {
                boss.hp = prox.hp;
                boss.maxHp = prox.hp;
                boss.elemento = prox.elemento;
                // Andar nasce 1x1: forma 2x2 residual de outra batalha
                // não pode deixar o boss imune a empurrão na torre.
                // (Anhangá transforma de novo aos 50% de HP.)
                boss._forma2x2 = false; boss.size = 1; boss.sizeH = 1; boss.sizeV = 1;
                // v341: limpa token/aura 2x2 residual de batalha anterior
                var _tok = document.getElementById('tokenBoss');
                if (_tok) {
                    _tok.classList.remove('fx-anhanga-2x2');
                    _tok.style.width = ''; _tok.style.height = '';
                    var _aura = _tok.querySelector('.fx-anhanga-aura');
                    if (_aura) _aura.remove();
                }
            }
            aplicarStatsNoPlayer();
            aplicarTabuleiro();
            injetarUITorreBatalha();
            envolverApplyDmg();
            envolverStoryEnemyAI();
            if (typeof updateBossCard === 'function') updateBossCard();
            if (typeof updateHeroCard === 'function') updateHeroCard();
            if (typeof updateVisuals === 'function') updateVisuals();
            if (typeof addLog === 'function') {
                addLog('🌳 SAMAÚMA ANCESTRAL — Andar ' + _batalha.andar + ' · ' + nomeInimigo(prox.id) +
                    ' · HP ' + prox.hp + ' · ATK ' + prox.atk);
                if (run.sinergiaNome) addLog('👥 Sinergia descoberta: ' + run.sinergiaNome +
                    (descricaoEfeitoSinergia(run.sinergiaEfeito) ? ' — ' + descricaoEfeitoSinergia(run.sinergiaEfeito) : ''));
                if (_batalha.escudo > 0) addLog('🛡️ Escudo da torre: ' + _batalha.escudo);
            }
        } catch (e) { console.warn('[torre] posInit', e); }
    }
    function aplicarStatsNoPlayer() {
        var run = _batalha.run;
        var idx = run.ativoIdx;
        var h = run.herois[idx];
        if (typeof players === 'undefined' || !players[0]) return;
        var pl = players[0];
        pl.class = h.className;
        pl.maxHp = hpMaxDoHeroi(run, idx);
        pl.hp = Math.max(1, Math.min(pl.maxHp, h.hp));
        pl.dead = false;
        pl.bonusAtk = (h.equip.atk || 0) + (run.sinergiaEfeito.atk || 0);
        pl.levelBonusFormAtk = (pl.levelBonusFormAtk || 0) + (h.equip.formAtk || 0);
        pl.levelBonusPaAtk = (pl.levelBonusPaAtk || 0) + (h.equip.paAtk || 0);
        pl.equippedWeapon = null;
        pl.equippedAmulet = null;
        pl.healPerTurn = 0;
        var hd = HEROIS[h.className];
        pl.element = hd.elemento || elementoDoSave();
        try {
            if (typeof playerConfigs !== 'undefined' && playerConfigs[0]) playerConfigs[0].class = h.className;
        } catch (e) {}
    }
    function aplicarTabuleiro() {
        var run = _batalha.run;
        if (typeof grid === 'undefined' || !Array.isArray(grid)) return;
        // Bênção de tabuleiro do bloco: chuva/seca converte tiles.
        var bloco = blocoDoAndar(_batalha.andar);
        if (run.mods.tabuleiro && run.mods.tabuleiroAteBloco >= bloco &&
            (run.mods.tabuleiro === 'chuva' || run.mods.tabuleiro === 'seca')) {
            var el = run.mods.tabuleiro === 'chuva' ? 'AGUA' : 'FOGO';
            var rng = rngDe(run.seed + ':tabuleiro:' + _batalha.andar);
            for (var n = 0; n < 10; n++) {
                var idx = Math.floor(rng() * 64);
                if (run.colapso.indexOf(idx) === -1) grid[idx] = el;
            }
        }
        // Colapso: tile fechado vira mata (valor fora dos 4 elementos,
        // caminho não continua por ele) + overlay visual.
        run.colapso.forEach(function (idx) { grid[idx] = 'MATA'; });
        run.colapsoElemento.forEach(function (idx) { grid[idx] = elementoDoBloco(bloco); });
        pintarTilesTorre();
    }
    function pintarTilesTorre() {
        var run = _batalha ? _batalha.run : null;
        if (!run) return;
        var tiles = document.querySelectorAll('#grid .tile');
        run.colapso.forEach(function (idx) {
            var tile = tiles[idx];
            if (!tile || tile.querySelector('.torre-colapso')) return;
            tile.style.position = 'relative';
            var ov = document.createElement('div');
            ov.className = 'torre-colapso';
            ov.textContent = '🌿';
            ov.title = 'Colapso da Mata: tile fechado';
            tile.appendChild(ov);
        });
        if (typeof grid !== 'undefined' && Array.isArray(grid)) {
            tiles.forEach(function (tile, idx) {
                if (grid[idx] && grid[idx] !== 'MATA' && tile.className.indexOf('bg-') !== -1) {
                    tile.className = tile.className.replace(/bg-\w+/, 'bg-' + grid[idx]);
                }
            });
        }
    }
    function injetarUITorreBatalha() {
        var header = document.querySelector('.game-title');
        if (header && !header.querySelector('#torreBadge')) {
            var badge = document.createElement('span');
            badge.id = 'torreBadge';
            badge.className = 'evento-badge-jogo';
            badge.textContent = '🌳 ANDAR ' + _batalha.andar;
            header.appendChild(badge);
        }
        // Sinergia ativa no tabuleiro, como badge de carta: nome + bônus.
        if (header && !header.querySelector('#torreSinergiaBadge') && _batalha.run.sinergiaNome) {
            var sinBadge = document.createElement('span');
            sinBadge.id = 'torreSinergiaBadge';
            sinBadge.className = 'evento-badge-jogo torre-sinergia-badge';
            var bonusSin = descricaoEfeitoSinergia(_batalha.run.sinergiaEfeito);
            sinBadge.textContent = '👥 Sinergia: ' + _batalha.run.sinergiaNome + (bonusSin ? ' · ' + bonusSin : '');
            sinBadge.title = 'Sinergia da dupla: ' + _batalha.run.sinergiaNome + (bonusSin ? ' — ' + bonusSin : '');
            header.appendChild(sinBadge);
        }
        var acoes = document.querySelector('.game-header-actions');
        if (acoes && !acoes.querySelector('.torre-sair-btn')) {
            var btn = document.createElement('button');
            btn.className = 'coop-sair-btn torre-sair-btn';
            btn.textContent = '🚪 PAUSAR';
            btn.title = 'Sair da batalha mantendo a run salva neste andar';
            btn.onclick = function () { encerrarBatalhaTorre('pausa'); };
            acoes.insertBefore(btn, acoes.firstChild);
        }
        // Reforço explícito: sair/pausar não abandona; abandonar é
        // botão próprio, com confirmação, e encerra a run.
        if (acoes && !acoes.querySelector('.torre-abandonar-btn')) {
            var btnAb = document.createElement('button');
            btnAb.className = 'coop-sair-btn torre-abandonar-btn';
            btnAb.textContent = '🏳️ ABANDONAR PARTIDA';
            btnAb.title = 'Encerrar a run da torre neste andar';
            btnAb.onclick = async function () {
                if (_batalha && !_batalha.encerrando && await confirmarAbandono()) {
                    encerrarBatalhaTorre('abandono');
                }
            };
            acoes.insertBefore(btnAb, acoes.firstChild);
        }
    }
    function limparUITorreBatalha() {
        ['torreBadge', 'torreSinergiaBadge'].forEach(function (id) {
            var el = document.getElementById(id);
            if (el) el.remove();
        });
        document.querySelectorAll('.torre-sair-btn,.torre-abandonar-btn,.torre-colapso').forEach(function (el) { el.remove(); });
    }

    // Dano das cartas/sinergia + escudo: envolve o applyDmg JÁ instalado
    // pelo motor (pós-init). O finishStoryPhase do motor restaura o
    // applyDmg original, removendo este invólucro sozinho; no caminho
    // de pausa/abandono restauramos manualmente em restaurarSnapshot.
    function envolverApplyDmg() {
        var orig = window.applyDmg;
        if (typeof orig !== 'function' || orig._torre) return;
        _batalha.applyDmgAntes = orig;
        var wrapped = function (target, amount) {
            if (_batalha && amount > 0) {
                var run = _batalha.run;
                if (typeof boss !== 'undefined' && target === boss) {
                    var pct = (run.mods.danoPct || 0) + (run.sinergiaEfeito.danoPct || 0);
                    if (_batalha.prox.tipo !== 'comum') pct += (run.mods.danoBossPct || 0) + (run.sinergiaEfeito.danoBossPct || 0);
                    var pl = (typeof players !== 'undefined' && players[0]) ? players[0] : null;
                    var vantagem = pl && _batalha.prox.elemento && VENCE[pl.element] === _batalha.prox.elemento;
                    if (vantagem) pct += (run.mods.vantagemExtra || 0) + (run.sinergiaEfeito.vantagemExtra || 0);
                    if (pct > 0) amount = Math.max(1, Math.round(amount * (1 + pct)));
                } else if (typeof players !== 'undefined' && players.indexOf(target) !== -1 && _batalha.escudo > 0) {
                    var absorvido = Math.min(_batalha.escudo, amount);
                    _batalha.escudo -= absorvido;
                    amount -= absorvido;
                    if (typeof addLog === 'function') addLog('🛡️ Escudo da torre absorveu ' + absorvido + ' (resta ' + _batalha.escudo + ')');
                    if (amount <= 0) {
                        if (typeof updateHeroCard === 'function') updateHeroCard();
                        return;
                    }
                }
            }
            return orig.call(this, target, amount);
        };
        wrapped._torre = true;
        window.applyDmg = wrapped;
    }
    // Efeitos por turno no início do turno do jogador (após IA inimiga).
    function envolverStoryEnemyAI() {
        var orig = window.storyEnemyAI;
        if (typeof orig !== 'function' || orig._torre) return;
        _batalha.storyEnemyAIAntes = orig;
        var wrapped = async function () {
            var r = await orig.apply(this, arguments);
            if (_batalha && !window._endGameShowing) efeitosDeTurno();
            return r;
        };
        wrapped._torre = true;
        window.storyEnemyAI = wrapped;
    }
    function efeitosDeTurno() {
        var run = _batalha.run;
        _batalha.turnos++;
        var idx = run.ativoIdx, h = run.herois[idx];
        var pl = (typeof players !== 'undefined' && players[0]) ? players[0] : null;
        if (!pl || pl.dead) return;
        var cura = 0;
        if (run.mods.curaTurno > 0) cura += run.mods.curaTurno; // teto 1 (desenho)
        if (h.equip.cura3Turnos && _batalha.turnos % 3 === 0) cura += h.equip.cura3Turnos;
        if (h.equip.tileCura && typeof grid !== 'undefined' && grid[pl.y * 8 + pl.x] === pl.element) cura += h.equip.tileCura;
        if (cura > 0 && pl.hp < pl.maxHp) {
            pl.hp = Math.min(pl.maxHp, pl.hp + cura);
            if (typeof showHealEffect === 'function') showHealEffect(pl.x, pl.y, cura);
            if (typeof addLog === 'function') addLog('💚 Torre: +' + cura + ' HP');
        }
        // Vento do Saci: empurra o inimigo 1 tile (direção sorteada).
        var bloco = blocoDoAndar(_batalha.andar);
        if (run.mods.tabuleiro === 'vento' && run.mods.tabuleiroAteBloco >= bloco &&
            typeof boss !== 'undefined' && boss && !boss.dead &&
            !boss._forma2x2 && !(boss.size > 1)) { // v341: 2x2 imune a empurrão
            var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
            var d = dirs[Math.floor(Math.random() * 4)];
            var nx = boss.x + d[0], ny = boss.y + d[1];
            var livre = nx >= 0 && nx < 8 && ny >= 0 && ny < 8 &&
                run.colapso.indexOf(ny * 8 + nx) === -1 &&
                !(pl.x === nx && pl.y === ny);
            if (livre && typeof isOccupied === 'function' && !isOccupied(nx, ny, -1)) {
                boss.x = nx; boss.y = ny;
                if (typeof addLog === 'function') addLog('🌪️ Vento do Saci empurrou o inimigo!');
            } else if (livre) { boss.x = nx; boss.y = ny; }
        }
        aplicarTabuleiro(); // reafirma colapso se algum efeito flipou tile
        if (typeof updateVisuals === 'function') updateVisuals();
        if (typeof updateHeroCard === 'function') updateHeroCard();
    }

    function sincronizarHpDaBatalha() {
        if (!_batalha) return;
        var run = _batalha.run;
        if (typeof players !== 'undefined' && players[0]) {
            run.herois[run.ativoIdx].hp = Math.max(0, players[0].hp);
        }
    }
    function restaurarSnapshot() {
        if (!_batalha) return;
        var snap = _batalha.snapshot, p = progresso();
        if (p && snap.selectedHeroes.length) p.selectedHeroes = snap.selectedHeroes;
        if (p && snap.currentChapter) p.currentChapter = snap.currentChapter;
        try { storyCurrentDifficulty = snap.dificuldade; } catch (e) {}
        try {
            var enemy = STORY_ENEMIES[_batalha.enemyId];
            if (enemy) { enemy.atk = snap.enemyAtk; enemy.elemento = snap.enemyElemento; }
        } catch (e) {}
        var atkInput = document.getElementById('atk_BOSS_cfg');
        if (atkInput && snap.atkBossInput !== null) atkInput.value = snap.atkBossInput;
        if (_batalha.applyDmgAntes && window.applyDmg && window.applyDmg._torre) window.applyDmg = _batalha.applyDmgAntes;
        if (_batalha.storyEnemyAIAntes && window.storyEnemyAI && window.storyEnemyAI._torre) window.storyEnemyAI = _batalha.storyEnemyAIAntes;
        window._torreAtivo = false;
        limparUITorreBatalha();
    }
    function limparEstadoMotor() {
        try {
            storyBattleActive = false;
            storyCurrentPhase = null;
            storyCurrentEnemyIndex = 0;
            storyEnemiesRemaining = [];
            storyPendingDrops = [];
        } catch (e) {}
        window._storyMode = false;
        window._endGameShowing = false;
        try { if (typeof restoreBaseGameFunctions === 'function') restoreBaseGameFunctions(); } catch (e) {}
        try { if (typeof restoreBaseClassDB === 'function') restoreBaseClassDB(); } catch (e) {}
        var gs = document.getElementById('gameScreen');
        if (gs) { gs.classList.remove('active'); gs.style.display = 'none'; }
        try { if (typeof stopAllAudio === 'function') stopAllAudio(); } catch (e) {}
    }

    // resultado: 'vitoria' | 'derrota' | 'pausa' | 'abandono'
    function encerrarBatalhaTorre(resultado) {
        if (!_batalha || _batalha.encerrando) return;
        _batalha.encerrando = true;
        var run = _batalha.run, andar = _batalha.andar;
        sincronizarHpDaBatalha();
        var bossBonusUsado = _batalha.prox.tipo !== 'comum';
        restaurarSnapshot();
        limparEstadoMotor();
        _batalha = null;
        if (resultado === 'pausa') {
            run.estado = 'pre-andar';
            salvar();
            renderPreAndar();
            return;
        }
        if (resultado === 'abandono') {
            finalizarRun(false, true);
            return;
        }
        if (resultado === 'derrota') {
            run.herois.forEach(function (h) { if (h.hp < 0) h.hp = 0; });
            finalizarRun(false, false);
            return;
        }
        // Vitória do andar
        if (bossBonusUsado) run.bossBonusHpPct = 0;
        var t = garantirTorre();
        t.sementes += andar; // moeda própria, sem tocar ouro/XP
        registrarAndarAlcancado(run, andar);
        var fechouBloco = ehBoss(andar);
        var fechouMarco = run.modo === 'semanal' && andar === 30;
        run.andar = andar + 1;
        if (fechouMarco) {
            finalizarRun(true, false);
            return;
        }
        if (run.modo === 'livre' && andar === 100) recompensaAndar100(run);
        if (fechouBloco) {
            if (!run.quedaNoBloco) { run.blocosSemQueda++; t.stats.blocoSemQueda = Math.max(1, t.stats.blocoSemQueda); }
            run.quedaNoBloco = false;
            curaDeBloco(run);
            aplicarColapso(run, rngDe(run.seed + ':colapso:' + andar));
            t.sementes += 25;
            salvar(); checarConquistas();
            var rng = rngDe(run.seed + ':cartas:' + andar + ':' + run.cartas.length);
            renderCartas(sortearCartas(rng, blocoDoAndar(andar), run.escolhasSemBoa));
            return;
        }
        salvar(); checarConquistas();
        renderPreAndar();
    }
    function registrarAndarAlcancado(run, andar) {
        var t = garantirTorre();
        if (run.modo === 'livre') {
            t.recordeLivre = Math.max(t.recordeLivre, andar);
            t.stats.andarMaxLivre = Math.max(t.stats.andarMaxLivre, andar);
        } else {
            var atual = t.recordeSemanal[run.semanaId] || 0;
            t.recordeSemanal[run.semanaId] = Math.max(atual, andar);
            t.stats.andarMaxSemanal = Math.max(t.stats.andarMaxSemanal, andar);
        }
    }
    function recompensaAndar100(run) {
        var t = garantirTorre();
        t.stats.andar100 = 1;
        if (t.titulosTorre.indexOf('lenda_samauma') === -1) t.titulosTorre.push('lenda_samauma');
        try {
            if (typeof window.skinsRecompensarTorre === 'function') {
                window.skinsRecompensarTorre({
                    heroisUsados: run.herois.map(function (h) { return h.className; }),
                    tipo: 'marco', origem: 'torre-andar-100'
                });
            }
        } catch (e) {}
        aviso('🌳 ANDAR 100!', 'Marco lendário: título e skin Samaúma dos dois heróis.', '👑');
    }
    function finalizarRun(venceuMarco, abandonou) {
        var t = garantirTorre();
        var run = t && t.run;
        if (!run) return;
        var andarFinal = venceuMarco ? 30 : run.andar;
        var recordeAnterior = run.modo === 'livre' ? t.recordeLivre : (t.recordeSemanal[run.semanaId] || 0);
        registrarAndarAlcancado(run, andarFinal);
        // Ranking online (só grava se o recorde melhorar).
        var nome = (typeof window.nomeOnlineAtual === 'function' && window.nomeOnlineAtual()) ||
            (t.nomeUnico && t.nomeUnico.nome) ||
            (typeof STORY_CURRENT_SAVE_NAME !== 'undefined' && STORY_CURRENT_SAVE_NAME) || 'Jogador';
        var entrada = {
            nome: nome, andar: venceuMarco ? 30 : andarFinal, modo: run.modo,
            semanaId: run.semanaId, temaId: run.tema ? run.tema.id : null,
            dupla: run.herois.map(function (h) { return h.className; }),
            em: Date.now()
        };
        if (entrada.andar > 0) {
            t.rankingLocal = registrarRankingLocal(t.rankingLocal, entrada);
            if (run.modo === 'semanal') t.stats.rankingSemana = 1;
            // Econômico: só grava no servidor se o recorde melhorou
            // (ou se ainda não sincronizou este recorde).
            var chaveSync = entrada.modo + ':' + (entrada.semanaId || '');
            if (entrada.andar > recordeAnterior || (t.rankingSincronizado[chaveSync] || 0) < entrada.andar) {
                enviarRankingOnline(entrada).catch(function () { /* pendente/local */ });
            }
        }
        if (venceuMarco) {
            t.stats.marco30 = Math.max(1, t.stats.marco30);
            if (t.titulosTorre.indexOf('guardiao_samauma') === -1) t.titulosTorre.push('guardiao_samauma');
            var dupla = run.herois.map(function (h) { return h.className; });
            try {
                if (typeof window.skinsRecompensarTorreMarco === 'function') window.skinsRecompensarTorreMarco(dupla);
                // Skin de campeão NÃO é mais honorífica: só os 3
                // primeiros do ranking online da semana, na virada
                // (verificarPremioSemanaAnterior).
            } catch (e) {}
            aviso('🌳 MARCO 30 FECHADO!', 'Skin Samaúma dos dois heróis desbloqueada na OCA.', '👑');
        }
        t.run = null;
        salvar(); checarConquistas();
        var html = '<h1 class="torre-titulo">' + (venceuMarco ? '👑 MARCO 30 FECHADO!' : abandonou ? '🌳 SUBIDA ENCERRADA' : '💀 A DUPLA CAIU') + '</h1>' +
            '<div class="torre-card" style="text-align:center">' +
            run.herois.map(function (h) { return imgHeroi(h.className, 'torre-sprite-pq'); }).join('') +
            '<br>Andar alcançado: <b>' + entrada.andar + '</b>' + badgeSinergiaRun(run) +
            (venceuMarco ? '<br>Skin Samaúma dos dois heróis usados desbloqueada (equipe na OCA).' : '') +
            '<br>🌱 Sementes: ' + t.sementes + '</div>' +
            '<div style="text-align:center"><button class="torre-btn" id="torreFimHub">VOLTAR À TORRE</button></div>';
        var ov = abrirOverlay(html);
        ov.querySelector('#torreFimHub').onclick = renderTorreScreen;
    }
    // Reserva entra pela borda quando o ativo cai (ou revive por carta/oferta).
    function tentarSubstituicao() {
        if (!_batalha) return false;
        var run = _batalha.run;
        sincronizarHpDaBatalha();
        var outroIdx = 1 - run.ativoIdx;
        var outro = run.herois[outroIdx];
        var revivePct = 0;
        if (outro.hp <= 0) {
            if (run.mods.revive.length) revivePct = run.mods.revive.shift();
            else if (run.mods.reviveOferta > 0) { revivePct = run.mods.reviveOferta; run.mods.reviveOferta = 0; }
            else return false;
            outro.hp = Math.max(1, Math.round(hpMaxDoHeroi(run, outroIdx) * revivePct));
        }
        run.quedaNoBloco = true;
        run.ativoIdx = outroIdx;
        _batalha.escudo = (run.mods.escudoEntrada || 0) + (run.sinergiaEfeito.escudo || 0) + (outro.equip.escudo || 0);
        aplicarStatsNoPlayer();
        // Borda inferior: tile livre mais próximo de (3..4, 7).
        var pl = players[0];
        var candidatos = [];
        for (var y = 7; y >= 0; y--) for (var x = 0; x < 8; x++) candidatos.push([x, y]);
        candidatos.sort(function (a, b) {
            return (Math.abs(a[0] - 3.5) + (7 - a[1]) * 2) - (Math.abs(b[0] - 3.5) + (7 - b[1]) * 2);
        });
        for (var i = 0; i < candidatos.length; i++) {
            var cx = candidatos[i][0], cy = candidatos[i][1];
            if (run.colapso.indexOf(cy * 8 + cx) !== -1) continue;
            if (typeof boss !== 'undefined' && boss && !boss.dead && boss.x === cx && boss.y === cy) continue;
            pl.x = cx; pl.y = cy;
            break;
        }
        window._endGameShowing = false;
        try { arcadeBossTransition = false; } catch (e) {}
        try { bossAIIsRunning = false; } catch (e) {}
        try { isExecutingAction = false; } catch (e) {}
        try { gameActive = true; } catch (e) {}
        try { currentPlayerIdx = 0; } catch (e) {}
        // Sprite do token passa a ser o da reserva (skin via hooks dela).
        var img = document.getElementById('imgP0');
        if (img && typeof SPRITES !== 'undefined' && SPRITES[outro.className]) img.src = SPRITES[outro.className];
        if (typeof switchConfig === 'function') switchConfig(0);
        if (typeof updateVisuals === 'function') updateVisuals();
        if (typeof updateHeroCard === 'function') updateHeroCard();
        if (typeof updateAllSpriteDirections === 'function') updateAllSpriteDirections();
        if (typeof addLog === 'function') {
            addLog('🛡️ ' + HEROIS[outro.className].nome + ' entra pela borda da arena!' +
                (revivePct ? ' (revivido com ' + Math.round(revivePct * 100) + '%)' : ''));
        }
        if (run.mods.golpeSubstituir > 0 && typeof boss !== 'undefined' && boss && !boss.dead) {
            window.applyDmg(boss, run.mods.golpeSubstituir);
        }
        salvar();
        return true;
    }

    /* ============================================================
     * 6. HOOKS GLOBAIS (só agem com a torre em batalha)
     * ============================================================ */
    function envolver(nome, fabrica) {
        var orig = window[nome];
        if (typeof orig !== 'function' || orig._torreHook) return false;
        var wrapped = fabrica(orig);
        wrapped._torreHook = true;
        window[nome] = wrapped;
        return true;
    }
    function instalarHooks() {
        // Fim da fase: a torre não paga recompensa de história nem
        // polui completedPhases/estrelas; encerra pelo fluxo dela.
        envolver('finishStoryPhase', function (orig) {
            return function (victory) {
                if (_batalha) {
                    // Derrota: passivas de reviver (Abya/Negrinho) já
                    // tiveram chance na cadeia do handleStoryDefeat;
                    // só agora a reserva entra pela borda.
                    if (!victory && tentarSubstituicao()) return;
                    encerrarBatalhaTorre(victory ? 'vitoria' : 'derrota');
                    return;
                }
                return orig.apply(this, arguments);
            };
        });
        // Morte do inimigo: finalização com aura de purificação (a
        // mesma do modo história, showPurificacao), sem drops, sem
        // mensagem/diálogo de purificação e sem poluir o save.
        // Só depois da aura o fluxo continua: avança a fila (vazia ->
        // finishStoryPhase -> fluxo da torre: cartas/próximo andar).
        envolver('handleStoryBossDefeat', function (orig) {
            return async function () {
                if (_batalha) {
                    if (_batalha.purificando) return; // aura já rodando
                    _batalha.purificando = true;
                    var batalha = _batalha;
                    if (typeof addLog === 'function') addLog('💀 ' + nomeInimigo(batalha.enemyId) + ' foi derrotado!');
                    try {
                        if (typeof showPurificacao === 'function' &&
                            typeof boss !== 'undefined' && boss) {
                            window._storyPurificationShowing = true;
                            await showPurificacao(boss.type, boss.x, boss.y,
                                batalha.prox.tipo !== 'comum');
                        }
                    } catch (e) { /* aura é visual: nunca trava a run */ }
                    window._storyPurificationShowing = false;
                    // Se a batalha foi encerrada/pausada durante a aura
                    // (menu lateral), não avança fila de batalha morta.
                    if (_batalha !== batalha) return;
                    batalha.purificando = false;
                    if (typeof advanceStoryEnemy === 'function') await advanceStoryEnemy();
                    return;
                }
                return orig.apply(this, arguments);
            };
        });
        // Colapso: caminho do jogador não entra em tile fechado.
        envolver('handleSelect', function (orig) {
            return function (idx) {
                if (_batalha && _batalha.run.colapso.indexOf(idx) !== -1) {
                    if (typeof addLog === 'function') addLog('🌿 Colapso da Mata: tile fechado.');
                    return;
                }
                return orig.apply(this, arguments);
            };
        });
        // Aldeia: só limpeza se sair da batalha por outro caminho
        // (menu lateral). A entrada da torre fica em Eventos.
        envolver('renderAldeiaScreen', function (orig) {
            return function () {
                if (_batalha) {
                    var gs = document.getElementById('gameScreen');
                    if (!gs || gs.style.display === 'none') {
                        sincronizarHpDaBatalha();
                        restaurarSnapshot();
                        limparEstadoMotor();
                        if (_batalha.run) _batalha.run.estado = 'pre-andar';
                        _batalha = null;
                        salvar();
                    }
                }
                return orig.apply(this, arguments);
            };
        });
    }
    function removerEntradaAldeiaAntiga() {
        try {
            var cfg = window.ALDEIA_CONFIG;
            if (cfg && Array.isArray(cfg.locations)) cfg.locations = cfg.locations.filter(function (l) { return l.id !== 'torre'; });
            document.querySelectorAll('.torre-aldeia-btn').forEach(function (b) { b.remove(); });
        } catch (e) {}
    }
    function injetarCardEventos() {
        var grid = document.querySelector('#storyScreen .event-hub-grid');
        if (!grid || grid.querySelector('#torreEventoCard')) return;
        var hub = window.A_EVENTOS_HUB || {};
        var url = hub.sprites && hub.sprites.torre;
        var emoji = (hub.emojis && hub.emojis.torre) || '🌳';
        var p = null; try { p = progresso(); } catch (e) {}
        var dados = p && p.torre ? p.torre : null;
        var entrada = { aviso: null }; try { entrada = estadoEntrada(); } catch (e) {}
        var texto = 'Suba a samaúma em dupla: torre livre infinita e temática semanal com marco no andar 30.';
        if (dados && dados.run) texto = 'Run em andamento — andar ' + dados.run.andar + '. Continue a subida de onde parou.';
        else if (entrada.aviso) texto = entrada.aviso;
        else if (dados && dados.recordeLivre) texto = 'Recorde livre: andar ' + dados.recordeLivre + '. Torre livre infinita e temática semanal (marco 30).';
        var card = document.createElement('article');
        card.className = 'event-hub-card'; card.id = 'torreEventoCard';
        var icone = url ? '<img src="' + esc(url) + '" alt="Samaúma Ancestral" style="width:64px;height:64px;object-fit:contain;filter:drop-shadow(0 2px 6px rgba(0,0,0,.6));">' : '<span style="font-size:3rem;">' + emoji + '</span>';
        card.innerHTML = '<div class="event-hub-icon">' + icone + '</div><h2>SAMAÚMA ANCESTRAL</h2><p>' + esc(texto) + '</p>';
        var btn = document.createElement('button');
        btn.textContent = dados && dados.run ? 'CONTINUAR SUBIDA' : 'ABRIR TORRE';
        btn.onclick = renderTorreScreen;
        card.appendChild(btn); grid.appendChild(card);
    }
    // V290: entrada em Eventos à prova de ordem de carga. O hook
    // único na carga (v287-v289) falhava se outro script definisse/
    // sobrescrevesse renderEventosHubScreen depois do torre.js, ou
    // se o hub ainda não existisse quando o torre.js carregou.
    // Agora: (1) envolve CADA função do hub separadamente, sem
    // alias; (2) MutationObserver injeta o card sempre que a grade
    // de Eventos aparecer sem ele; (3) retry de instalação por
    // alguns segundos após a carga. Idempotente: nunca duplica.
    function envolverHub(nome) {
        var orig = window[nome];
        if (typeof orig !== 'function' || orig._torreHook) return false;
        var wrapper = function () {
            var r = orig.apply(this, arguments);
            try { injetarCardEventos(); } catch (e) {}
            // Hub pode remontar a grade num tick seguinte (patches).
            setTimeout(function () { try { injetarCardEventos(); } catch (e) {} }, 60);
            setTimeout(function () { try { injetarCardEventos(); } catch (e) {} }, 300);
            return r;
        };
        wrapper._torreHook = true;
        wrapper._torreOrig = orig;
        window[nome] = wrapper;
        return true;
    }
    var _observerEventos = null;
    function instalarEntradaEventos() {
        removerEntradaAldeiaAntiga();
        envolverHub('renderEventosHubScreen');
        envolverHub('renderEventoSemanalScreen');
        try { injetarCardEventos(); } catch (e) {}
        if (!_observerEventos && typeof MutationObserver !== 'undefined' && document.body) {
            var pendente = false;
            _observerEventos = new MutationObserver(function () {
                if (pendente) return;
                var grid = document.querySelector('#storyScreen .event-hub-grid');
                if (!grid || grid.querySelector('#torreEventoCard')) return;
                pendente = true;
                setTimeout(function () {
                    pendente = false;
                    // Outro script pode ter sobrescrito o hub depois
                    // de nós: reenvolve antes de injetar.
                    envolverHub('renderEventosHubScreen');
                    envolverHub('renderEventoSemanalScreen');
                    try { injetarCardEventos(); } catch (e) {}
                }, 30);
            });
            _observerEventos.observe(document.body, { childList: true, subtree: true });
        }
    }

    /* ============================================================
     * 7. API PÚBLICA + PORTA COOP
     * ============================================================ */
    window.renderTorreScreen = renderTorreScreen;
    window.torreFechar = fecharOverlay;
    // v360: percentual de dano das cartas/sinergia para a prévia
    // de dano ler o mesmo número que envolverApplyDmg aplica.
    window._torrePreviewDanoPct = function (elementoHeroi, elementoBoss) {
        if (!_batalha || !_batalha.run) return 0;
        var run = _batalha.run;
        var pct = (run.mods.danoPct || 0) + (run.sinergiaEfeito.danoPct || 0);
        if (_batalha.prox && _batalha.prox.tipo !== 'comum') {
            pct += (run.mods.danoBossPct || 0) + (run.sinergiaEfeito.danoBossPct || 0);
        }
        if (elementoBoss && VENCE[elementoHeroi] === elementoBoss) {
            pct += (run.mods.vantagemExtra || 0) + (run.sinergiaEfeito.vantagemExtra || 0);
        }
        return pct;
    };
    // Coop futuro: estado sincronizável da run (JSON puro). Cada herói
    // tem ownerId; escolhaPendente.quemEscolhe diz quem decide a carta.
    window.torreSerializarRun = function () {
        var t = garantirTorre();
        return t && t.run ? serializarRun(t.run) : null;
    };
    window.torreAplicarEstadoRemoto = function (estado) {
        if (!validarRun(estado)) return false;
        var t = garantirTorre();
        if (!t) return false;
        t.run = serializarRun(estado);
        salvar();
        return true;
    };
    window.torreDebug = function () {
        var t = garantirTorre();
        console.log('[torre]', t);
        return t;
    };

    instalarConquistas();
    instalarHooks();
    instalarEntradaEventos();
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', instalarEntradaEventos);
    }
    [300, 1000, 2500, 5000].forEach(function (ms) { setTimeout(instalarEntradaEventos, ms); });
    setTimeout(function () { vigiarConta(); checarConquistas(); }, 800);
    console.log('✅ [torre] Samaúma Ancestral v290 carregada (entrada em Eventos; solo; coop preparado no estado).');
})();
