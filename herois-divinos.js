/* =================================================================
 * herois-divinos.js — V227 — Selo Divino dos Primordiais
 * -----------------------------------------------------------------
 * • Tupã / Sumé / Caipora CONTINUAM 1★: rarity, starsNeeded e a
 *   tabela de desbloqueio não são tocados. O selo é um estado
 *   paralelo em STORY_PROGRESS.heroesDivinos.
 * • Liberação por estrelas acumuladas (300 / 400 / 500), SEM gasto
 *   e SEM toggle. As estrelas nunca são subtraídas.
 * • Bônus: +3HP/+2ATK (Tupã), +2HP/+3ATK (Sumé), +2HP/+3ATK (Caipora).
 * • Liderança: cada deus dá +5HP/+5ATK a TODOS os heróis da sua classe
 *   (Tupã→Guerreiros, Sumé→Magos, Caipora→Arqueiros), inclusive a si.
 * • Passivas:
 *     Tupã   — empurrar o boss clicando nele quando adjacente: 5 de dano.
 *     Sumé   — no início do turno, sobre tile do seu elemento: cura 5.
 *     Caipora — 30% de chance de um SEGUNDO ataque base (dano separado).
 * • Aura "Ar Divino" por cima do sprite (CSS transform/opacity; sem
 *   canvas, sem blur, sem setInterval/setTimeout novos).
 * • Nada de economia, drop, dificuldade, recompensa ou visual-stats-10x.
 *   Os números 5 passados ao motor aparecem como 50 no visual 10x.
 * ================================================================= */
(function heroisDivinosV227() {
    'use strict';

    if (window._heroisDivinosV227) return;
    window._heroisDivinosV227 = true;

    const SELOS = {
        Tupa:    { nome: 'Tupã',    estrelas: 300, hp: 3, atk: 2, glifo: '⚡', passiva: 'Trovão Divino',   papel: 'Guerreiro', liderHp: 5, liderAtk: 5 },
        Sume:    { nome: 'Sumé',    estrelas: 400, hp: 2, atk: 3, glifo: '✦', passiva: 'Bênção Elemental', papel: 'Mago',      liderHp: 5, liderAtk: 5 },
        Caipora: { nome: 'Caipora', estrelas: 500, hp: 2, atk: 3, glifo: '🏹', passiva: 'Flecha Dupla',     papel: 'Arqueiro',  liderHp: 5, liderAtk: 5 }
    };
    const CLASSES = Object.keys(SELOS);

    // Texto curto do "informativo" da OCA / painel "?". Os números enviados
    // ao motor continuam sendo 5; o visual ×10 mostra 50.
    const PASSIVA_EFEITO = {
        Tupa:    'Empurra o boss adjacente e causa 5 de dano base.',
        Sume:    'Cura 5 no início do turno sobre o tile do elemento.',
        Caipora: '30% de chance de um segundo ataque com o dano base.'
    };

    // ─────────────────────────────────────────────────────────────
    // 1. ESTADO / SAVE
    // ─────────────────────────────────────────────────────────────
    function progresso() {
        return (typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS) ? STORY_PROGRESS : null;
    }

    function totalEstrelas() {
        try {
            if (typeof window.getTotalStars === 'function') return Number(window.getTotalStars()) || 0;
        } catch (e) {}
        // fallback: soma as três dificuldades, sem mexer no total oficial
        let total = 0;
        try {
            const p = progresso();
            const prog = p && p.difficultyProgress ? p.difficultyProgress : null;
            if (prog) {
                ['normal', 'dificil', 'pesadelo'].forEach(d => {
                    const stars = prog[d] && prog[d].stars;
                    if (stars) Object.values(stars).forEach(s => { total += Number(s) || 0; });
                });
            }
        } catch (e) {}
        return total;
    }

    function aviso(titulo, texto, icone) {
        try {
            if (typeof showToast === 'function') showToast(titulo, texto, icone || '✦');
        } catch (e) {}
    }

    function avisarDesbloqueio(classe) {
        const cfg = SELOS[classe];
        if (!cfg) return;
        aviso('✦ SELO DIVINO', cfg.nome + ' despertou! ' + cfg.passiva + '.', cfg.glifo);
    }

    // A sincronização silenciosa da instalação não pode "comer" o aviso:
    // guardamos o que foi liberado e mostramos uma vez no load.
    let desbloqueiosPendentes = [];

    function avisarPendentes() {
        if (!desbloqueiosPendentes.length) return;
        const lista = desbloqueiosPendentes.slice();
        desbloqueiosPendentes = [];
        lista.forEach(avisarDesbloqueio);
    }

    function salvar() {
        try {
            if (typeof saveStoryProgress === 'function') saveStoryProgress();
        } catch (e) {}
    }

    function sincronizar(avisar) {
        const p = progresso();
        if (!p) return false;
        if (!p.heroesDivinos || typeof p.heroesDivinos !== 'object' || Array.isArray(p.heroesDivinos)) {
            p.heroesDivinos = {};
        }
        const total = totalEstrelas();
        let mudou = false;
        CLASSES.forEach(classe => {
            const devido = total >= SELOS[classe].estrelas;
            const atual = p.heroesDivinos[classe] === true;
            if (devido && !atual) {
                p.heroesDivinos[classe] = true;
                mudou = true;
                if (avisar) {
                    avisarDesbloqueio(classe);
                } else if (desbloqueiosPendentes.indexOf(classe) === -1) {
                    desbloqueiosPendentes.push(classe);
                }
            } else if (!devido && atual) {
                p.heroesDivinos[classe] = false;
                mudou = true;
            }
        });
        if (mudou) salvar();
        return mudou;
    }

    window.seloDivinoAtivo = function (classe) {
        const p = progresso();
        if (!p || !p.heroesDivinos) return false;
        return p.heroesDivinos[classe] === true;
    };

    window.seloDivinoInfo = function (classe) {
        const cfg = SELOS[classe];
        if (!cfg) return null;
        return {
            classe: classe,
            nome: cfg.nome,
            estrelas: cfg.estrelas,
            hp: cfg.hp,
            atk: cfg.atk,
            papel: cfg.papel,
            liderancaHp: cfg.liderHp,
            liderancaAtk: cfg.liderAtk,
            glifo: cfg.glifo,
            passiva: cfg.passiva,
            ativo: window.seloDivinoAtivo(classe),
            totalEstrelas: totalEstrelas()
        };
    };

    window.seloDivinoDebug = function () {
        let versao = null;
        try { versao = typeof window.getVersaoJogo === 'function' ? window.getVersaoJogo() : (window.VERSAO_JOGO || null); }
        catch (e) { versao = null; }
        return {
            versao: versao,
            totalEstrelas: totalEstrelas(),
            herois: CLASSES.map(c => window.seloDivinoInfo(c)),
            lideranca: CLASSES.map(c => {
                const cfg = SELOS[c];
                return {
                    classe: c, papel: cfg.papel, hp: cfg.liderHp, atk: cfg.liderAtk,
                    ativo: window.seloDivinoAtivo(c)
                };
            }),
            rarity: CLASSES.map(c => {
                try { return window.getHeroRarity ? window.getHeroRarity(c) : null; }
                catch (e) { return null; }
            })
        };
    };

    // ─────────────────────────────────────────────────────────────
    // 2. STATUS — bônus próprio do selo + bônus de liderança da classe.
    //    Aplicados por player, fora do provider de nível (coop/pvp
    //    zeram esse provider durante rebuilds).
    // ─────────────────────────────────────────────────────────────
    function papelDoHeroi(classe) {
        try {
            if (typeof STORY_HERO_CLASSES !== 'undefined' && STORY_HERO_CLASSES[classe]) {
                const papel = STORY_HERO_CLASSES[classe].role;
                if (papel) return papel;
            }
        } catch (e) {}
        try {
            if (typeof CLASS_DB !== 'undefined' && CLASS_DB[classe] && CLASS_DB[classe].role) {
                return CLASS_DB[classe].role;
            }
        } catch (e) {}
        return SELOS[classe] ? SELOS[classe].papel : null;
    }

    function bonusLideranca(p) {
        const papel = papelDoHeroi(p && p.class);
        if (!papel) return { hp: 0, atk: 0, fontes: [] };
        const out = { hp: 0, atk: 0, fontes: [] };
        CLASSES.forEach(classe => {
            const cfg = SELOS[classe];
            if (cfg.papel === papel && window.seloDivinoAtivo(classe)) {
                out.hp += cfg.liderHp;
                out.atk += cfg.liderAtk;
                out.fontes.push(cfg.nome);
            }
        });
        return out;
    }

    function garantirStats(p) {
        if (!p || !p.class) return;
        const cfg = SELOS[p.class];
        const proprioAtivo = !!(cfg && window.seloDivinoAtivo(p.class));
        const lider = bonusLideranca(p);
        const hpTotal = (proprioAtivo ? cfg.hp : 0) + lider.hp;
        const atkTotal = (proprioAtivo ? cfg.atk : 0) + lider.atk;
        if (hpTotal === 0 && atkTotal === 0) return;

        if (p._seloDivinoHpAplicado !== hpTotal) {
            const delta = hpTotal - (p._seloDivinoHpAplicado || 0);
            p.maxHp = Math.max(1, (Number(p.maxHp) || 0) + delta);
            p.hp = Math.max(0, Math.min(p.maxHp, (Number(p.hp) || 0) + Math.max(0, delta)));
            p._seloDivinoHpAplicado = hpTotal;
        }
        if (p._seloDivinoAtkAplicado !== atkTotal) {
            const delta = atkTotal - (p._seloDivinoAtkAplicado || 0);
            p.bonusAtk = (Number(p.bonusAtk) || 0) + delta;
            p._seloDivinoAtkAplicado = atkTotal;
        }
    }

    function aplicarStatsTodos() {
        try {
            if (typeof players === 'undefined' || !Array.isArray(players)) return;
            players.forEach(garantirStats);
        } catch (e) {}
    }

    // ─────────────────────────────────────────────────────────────
    // 3. SUMÉ — cura no início do turno, sobre tile do elemento.
    //    Chama showHealEffect com 5 (o visual 10x mostra 50).
    // ─────────────────────────────────────────────────────────────
    function curaSumeNoTurno(p) {
        if (!p || p.class !== 'Sume' || p.dead || !window.seloDivinoAtivo('Sume')) return;
        if (!p.maxHp || p.hp >= p.maxHp) return;

        let gridAtual = null;
        try { gridAtual = (typeof grid !== 'undefined') ? grid : null; } catch (e) {}
        if (!gridAtual || !Array.isArray(gridAtual)) return;

        let elemento = p.element;
        if (!elemento) {
            try {
                if (typeof getHeroStoryElement === 'function') elemento = getHeroStoryElement(p.class);
                else if (typeof getSaveElement === 'function') elemento = getSaveElement();
            } catch (e) {}
        }
        if (!elemento) return;
        if (gridAtual[p.y * 8 + p.x] !== elemento) return;

        let turno = 0;
        try { turno = (typeof RANKING !== 'undefined' && RANKING) ? (RANKING.turns || 0) : 0; } catch (e) {}
        const chave = turno + ':' + (p.id || 0);
        if (p._seloDivinoHealTurno === chave) return;
        p._seloDivinoHealTurno = chave;

        const restaurado = Math.min(5, p.maxHp - p.hp);
        if (restaurado <= 0) return;
        p.hp += restaurado;
        try { if (typeof showHealEffect === 'function') showHealEffect(p.x, p.y, restaurado); } catch (e) {}
        try { if (typeof updateHeroCard === 'function') updateHeroCard(); } catch (e) {}
        try {
            if (typeof addLog === 'function') addLog(`✦ ${p.name} recuperou ${restaurado} HP (Bênção Elemental).`);
        } catch (e) {}
    }

    // ─────────────────────────────────────────────────────────────
    // 4. CAIPORA — segundo ataque base (30%). Chamado pelos quatro
    //    espelhos de ataque já existentes, com trava de reentrância.
    // ─────────────────────────────────────────────────────────────
    let ataqueExtraEmCurso = false;
    window.seloDivinoAtaqueExtra = function (active, alvo, dano, funcaoDano) {
        if (ataqueExtraEmCurso) return false;
        if (!active || active.class !== 'Caipora' || !window.seloDivinoAtivo('Caipora')) return false;
        if (!alvo || alvo.dead) return false;
        if (typeof funcaoDano !== 'function') return false;
        if (Math.random() >= 0.30) return false;

        ataqueExtraEmCurso = true;
        try {
            funcaoDano(alvo, dano);
            try { if (typeof spawnSwordEffect === 'function') spawnSwordEffect(alvo.x, alvo.y); } catch (e) {}
            try {
                if (typeof addLog === 'function') addLog(`🏹 ${active.name} disparou uma flecha extra (Flecha Dupla)!`);
            } catch (e) {}
            return true;
        } finally {
            ataqueExtraEmCurso = false;
        }
    };

    // ─────────────────────────────────────────────────────────────
    // 5. TUPÃ — dano do empurrão. Chamado pelo _empurrarBoss depois
    //    de mover o boss (o clique e o cooldown continuam os de hoje).
    // ─────────────────────────────────────────────────────────────
    window.seloDivinoAposEmpurrao = function (p) {
        if (!p || p.class !== 'Tupa' || !window.seloDivinoAtivo('Tupa')) return false;
        let b = null;
        try { b = (typeof boss !== 'undefined') ? boss : null; } catch (e) {}
        if (!b || b.dead) return false;
        try {
            if (typeof applyDmg === 'function') applyDmg(b, 5);
        } catch (e) { return false; }
        try {
            if (typeof addLog === 'function') addLog(`⚡ ${p.name} golpeou ${b.nome || 'o boss'} com o Trovão Divino (-5 HP).`);
        } catch (e) {}
        return true;
    };

    window.seloDivinoPodeEmpurrar = function (p) {
        return !!(p && p.class === 'Tupa' && window.seloDivinoAtivo('Tupa'));
    };

    // ─────────────────────────────────────────────────────────────
    // 6. AURA "AR DIVINO" — CSS leve, sem blur/canvas/timers.
    // ─────────────────────────────────────────────────────────────
    function instalarCSS() {
        if (document.getElementById('seloDivinoCSS')) return;
        const style = document.createElement('style');
        style.id = 'seloDivinoCSS';
        style.textContent = `
            /* ⚠️ O sprite é <img>: pseudo-elementos e filhos NÃO renderizam
             * nele. A aura vai no CONTÊNER (card da OCA / token do tabuleiro),
             * que é um <div>. */
            .selo-divino-card, .selo-divino-token { position: relative !important; }
            .selo-divino-card::before, .selo-divino-token::before {
                content: '';
                position: absolute;
                left: 50%; top: 2px;
                width: 46px; height: 14px;
                margin-left: -23px;
                border: 2px solid rgba(255,231,150,.92);
                border-bottom-color: rgba(255,231,150,.25);
                border-radius: 50%;
                box-shadow: 0 0 12px rgba(255,214,102,.75), inset 0 0 8px rgba(255,255,255,.35);
                transform: rotateX(58deg);
                opacity: .95;
                pointer-events: none;
                z-index: 6;
                animation: seloDivinoAnel 3.6s linear infinite;
            }
            .selo-divino-token::before { top: -6px; }
            .selo-divino-card::after, .selo-divino-token::after {
                content: attr(data-selo-glifo);
                position: absolute;
                left: 50%; top: -13px;
                transform: translateX(-50%);
                font-family: 'Cinzel', serif;
                font-size: 15px;
                line-height: 1;
                color: #fff4cf;
                text-shadow: 0 0 8px rgba(255,220,110,.95), 0 0 18px rgba(255,190,70,.6);
                pointer-events: none;
                z-index: 7;
                animation: seloDivinoFlutuar 2.8s ease-in-out infinite;
            }
            .selo-divino-token::after { top: -20px; }
            .selo-divino--tupa::after    { color: #ffe9a8; }
            .selo-divino--sume::after    { color: #f6fbff; }
            .selo-divino--caipora::after { color: #d9ffd0; }
            .selo-divino-badge {
                position: absolute;
                right: -6px; top: -6px;
                z-index: 8;
                padding: 2px 6px;
                font-family: 'Cinzel', serif;
                font-size: .68rem;
                font-weight: 800;
                letter-spacing: .06em;
                color: #2a1f10;
                background: linear-gradient(180deg, #fff0b8, #e8b923 60%, #c9a227);
                border: 1px solid #7a5f1a;
                border-radius: 999px;
                box-shadow: 0 0 8px rgba(232,185,35,.65);
                pointer-events: none;
            }
            .selo-divino-stats {
                margin-top: 5px;
                color: #ffe9a8;
                font-family: 'Cinzel', serif;
                font-size: .72rem;
                font-weight: 700;
                text-shadow: 0 0 6px rgba(255,214,102,.45);
            }
            .selo-divino-passiva {
                margin-top: 3px;
                color: #e8d9a8;
                font-family: 'EB Garamond', Georgia, serif;
                font-size: .68rem;
                line-height: 1.25;
                text-shadow: 0 0 5px rgba(255,214,102,.3);
            }
            .selo-divino-detalhe-passiva .hero-details-pa-name { color: #ffe9a8; }
            @keyframes seloDivinoAnel {
                0%   { transform: rotateX(58deg) rotate(0deg); opacity: .75; }
                50%  { transform: rotateX(58deg) rotate(180deg); opacity: 1; }
                100% { transform: rotateX(58deg) rotate(360deg); opacity: .75; }
            }
            @keyframes seloDivinoFlutuar {
                0%, 100% { transform: translate(-50%, 0); opacity: .85; }
                50%      { transform: translate(-50%, -5px); opacity: 1; }
            }
            @media (prefers-reduced-motion: reduce) {
                .selo-divino-card::before, .selo-divino-card::after,
                .selo-divino-token::before, .selo-divino-token::after { animation: none !important; }
            }
        `;
        document.head.appendChild(style);
    }

    function marcarAura(container, classe, comBadge, variante) {
        if (!container || !classe || !SELOS[classe] || !window.seloDivinoAtivo(classe)) return;
        container.classList.add(variante === 'token' ? 'selo-divino-token' : 'selo-divino-card');
        container.classList.add('selo-divino--' + classe.toLowerCase());
        container.setAttribute('data-selo-glifo', SELOS[classe].glifo);
        if (comBadge && !container.querySelector('.selo-divino-badge')) {
            const badge = document.createElement('span');
            badge.className = 'selo-divino-badge';
            badge.textContent = 'DIVINO';
            container.appendChild(badge);
        }
    }

    // ⚠️ imgP/h Status sprites são <img>. A aura tem de ir no PAI (<div>).
    function aplicarAuraTabuleiro() {
        try {
            if (typeof players === 'undefined' || !Array.isArray(players)) return;
            players.forEach(p => {
                if (!p || !window.seloDivinoAtivo(p.class)) return;
                const img = document.getElementById('imgP' + p.id);
                if (img && img.parentElement) marcarAura(img.parentElement, p.class, true, 'token');
            });
            document.querySelectorAll('.hero-status-sprite').forEach((img, i) => {
                if (players[i] && img.parentElement) marcarAura(img.parentElement, players[i].class, false, 'token');
            });
        } catch (e) {}
    }

    function textoPassiva(classe) {
        const cfg = SELOS[classe];
        return cfg ? `${cfg.glifo} ${cfg.passiva} — ${PASSIVA_EFEITO[classe] || ''}` : '';
    }

    function atualizarTextoCard(card, classe) {
        try {
            if (!card || !SELOS[classe] || !window.seloDivinoAtivo(classe)) return;
            const cfg = SELOS[classe];
            const lider = bonusLideranca({ class: classe });
            if (!card.querySelector('.selo-divino-stats')) {
                const info = document.createElement('div');
                info.className = 'selo-divino-stats';
                // O visual ×10 multiplica cada número: +5 de liderança vira +50.
                info.textContent = `✦ DIVINO +${cfg.hp} HP / +${cfg.atk} ATK · LÍDER +${lider.hp} HP / +${lider.atk} ATK`;
                card.appendChild(info);
            }
            if (!card.querySelector('.selo-divino-passiva')) {
                const passiva = document.createElement('div');
                passiva.className = 'selo-divino-passiva';
                passiva.textContent = textoPassiva(classe);
                card.appendChild(passiva);
            }
        } catch (e) {}
    }

    function aplicarAuraOca() {
        try {
            document.querySelectorAll('.story-hero-card').forEach(card => {
                if (card.classList.contains('locked')) return;
                const attr = card.getAttribute('onclick') || '';
                const m = attr.match(/toggleHeroSelection\('((?:\\'|[^'])*)'\)/);
                if (!m) return;
                const classe = m[1].replace(/\\'/g, "'");
                marcarAura(card, classe, true, 'card');
                atualizarTextoCard(card, classe);
            });
        } catch (e) {}
    }

    function injetarPassivaDetalhes(classe) {
        try {
            if (!classe || !SELOS[classe] || !window.seloDivinoAtivo(classe)) return;
            const panel = document.querySelector('.hero-details-panel');
            if (!panel || panel.querySelector('.selo-divino-detalhe-passiva')) return;

            const secao = document.createElement('div');
            secao.className = 'hero-details-section selo-divino-detalhe-passiva';

            const titulo = document.createElement('div');
            titulo.className = 'hero-details-section-title';
            titulo.textContent = '✦ SELO DIVINO — PASSIVA';

            const nome = document.createElement('div');
            nome.className = 'hero-details-pa-name';
            nome.textContent = SELOS[classe].glifo + ' ' + SELOS[classe].passiva;

            const desc = document.createElement('div');
            desc.className = 'hero-details-pa-desc';
            desc.textContent = PASSIVA_EFEITO[classe] || '';

            secao.appendChild(titulo);
            secao.appendChild(nome);
            secao.appendChild(desc);

            const notas = panel.querySelector('.hero-details-notes');
            if (notas && notas.parentNode) notas.parentNode.insertBefore(secao, notas);
            else panel.appendChild(secao);
        } catch (e) {}
    }

    function aplicarAuraDetalhes(classe) {
        try {
            const alvo = classe || window._seloDivinoHeroAtual;
            const el = document.querySelector('.hero-details-sprite');
            if (alvo && el && el.parentElement) marcarAura(el.parentElement, alvo, false, 'token');
            if (alvo) injetarPassivaDetalhes(alvo);
        } catch (e) {}
    }

    // Depois de garantir os stats, o HUD precisa ser redesenhado: o
    // initGame/original renderiza o card ANTES de aplicarmos o selo.
    function atualizarHud() {
        try {
            if (typeof window.updateHeroCard === 'function') window.updateHeroCard();
        } catch (e) {}
    }

    function instalarHookAura(nome, fn) {
        const orig = window[nome];
        if (typeof orig !== 'function' || orig._seloDivinoHookV227) return;
        const wrapper = function () {
            const r = orig.apply(this, arguments);
            fn.apply(null, arguments);
            return r;
        };
        wrapper._seloDivinoHookV227 = true;
        window[nome] = wrapper;
    }

    function instalarAuras() {
        instalarCSS();
        instalarHookAura('renderOcaScreenFiltered', aplicarAuraOca);
        instalarHookAura('updateHeroCard', aplicarAuraTabuleiro);
        instalarHookAura('updateAllSpriteDirections', aplicarAuraTabuleiro);
        instalarHookAura('openHeroDetails', function (classe) {
            window._seloDivinoHeroAtual = classe;
            aplicarAuraDetalhes(classe);
        });
    }

    // ─────────────────────────────────────────────────────────────
    // 7. HOOKS DE AÇÃO — cobre História, Evento, Raid, Coop e PVP.
    //    Um único ponto por turno para stats e cura da Sumé.
    // ─────────────────────────────────────────────────────────────
    function instalarHookAcao(nome, obterAtivo) {
        const orig = window[nome];
        if (typeof orig !== 'function' || orig._seloDivinoHookV227) return;
        const wrapper = async function () {
            try {
                avisarPendentes();
                sincronizar(true);
                aplicarStatsTodos();
                let ativo = null;
                try { ativo = obterAtivo.apply(this, arguments); } catch (e) {}
                if (!ativo && typeof players !== 'undefined' && Array.isArray(players)) {
                    try { ativo = players[currentPlayerIdx]; } catch (e) {}
                }
                curaSumeNoTurno(ativo);
            } catch (e) {}
            return orig.apply(this, arguments);
        };
        wrapper._seloDivinoHookV227 = true;
        window[nome] = wrapper;
    }

    function instalarHooksAcao() {
        instalarHookAcao('executeAction', function () {
            if (typeof players === 'undefined' || !Array.isArray(players)) return null;
            return players[currentPlayerIdx];
        });
        instalarHookAcao('coopExecutarAcaoManual', function (active) { return active; });
        instalarHookAcao('pvpExecutarAcaoManual', function (active) { return active; });
        instalarHookAcao('raidExecutarAcao', function (active) { return active; });
    }

    // rebuilding online usa snapshot que JÁ contém maxHp/bonusAtk com o
    // bônus aplicado (mesma correção existente para nível/equipamento/título
    // em coop.js). Sem isso, o rebuild somaria o bônus uma segunda vez.
    function rebuildComEstado(nome) {
        try {
            if (nome === 'pvpRebuildPlayers') {
                const rd = (typeof pvpRoomData !== 'undefined') ? pvpRoomData : null;
                return !!(rd && rd.estadoJogo && Array.isArray(rd.estadoJogo.players) && rd.estadoJogo.players.length);
            }
            if (nome === 'coopRebuildPlayers') {
                const rd = (typeof coopRoomData !== 'undefined') ? coopRoomData : null;
                return !!(rd && rd.estadoJogo && Array.isArray(rd.estadoJogo.players) && rd.estadoJogo.players.length);
            }
        } catch (e) {}
        return false;
    }

    function instalarHooksCarga() {
        const nomes = ['initGame', 'initStoryBattle', 'eventoIniciarBatalha', 'applyHeroLevelBonus',
            'pvpRebuildPlayers', 'coopRebuildPlayers', 'loadStoryProgressByName', 'checkHeroUnlocks'];
        nomes.forEach(nome => {
            const orig = window[nome];
            if (typeof orig !== 'function' || orig._seloDivinoHookV227) return;
            const wrapper = function () {
                const preservar = rebuildComEstado(nome);
                const flags = {};
                if (preservar) {
                    try {
                        if (typeof players !== 'undefined' && Array.isArray(players)) {
                            players.forEach(p => {
                                if (p && p.id != null) flags[p.id] = {
                                    hp: p._seloDivinoHpAplicado || 0,
                                    atk: p._seloDivinoAtkAplicado || 0,
                                };
                            });
                        }
                    } catch (e) {}
                }
                const r = orig.apply(this, arguments);
                try {
                    sincronizar(false);
                    if (preservar) {
                        try {
                            if (typeof players !== 'undefined' && Array.isArray(players)) {
                                players.forEach(p => {
                                    const f = (p && p.id != null) ? flags[p.id] : null;
                                    if (f) {
                                        p._seloDivinoHpAplicado = f.hp;
                                        p._seloDivinoAtkAplicado = f.atk;
                                    }
                                });
                            }
                        } catch (e) {}
                    }
                    aplicarStatsTodos();
                    atualizarHud();
                    aplicarAuraTabuleiro();
                    aplicarAuraOca();
                } catch (e) {}
                return r;
            };
            wrapper._seloDivinoHookV227 = true;
            window[nome] = wrapper;
        });
    }

    // ─────────────────────────────────────────────────────────────
    // 8. INSTALAÇÃO
    // ─────────────────────────────────────────────────────────────
    sincronizar(false);
    instalarAuras();
    instalarHooksAcao();
    instalarHooksCarga();

    window.addEventListener('load', function () {
        try {
            avisarPendentes();
            sincronizar(true);
            aplicarStatsTodos();
            atualizarHud();
            aplicarAuraTabuleiro();
            aplicarAuraOca();
        } catch (e) {}
    });

    console.log('✅ [V227] Selo Divino instalado: Tupã 300★, Sumé 400★, Caipora 500★ (sem gasto, sem toggle, 1★ preservado).');
})();
