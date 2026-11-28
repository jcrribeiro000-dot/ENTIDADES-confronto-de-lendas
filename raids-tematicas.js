/* =================================================================
 * raids-tematicas.js — V207 — Raids Temáticas de Anhangá
 * -----------------------------------------------------------------
 * • 12 raids por ano: uma por semana temática do calendário.
 * • Solo e coop usam o motor V5 existente (raid.js) sem alterá-lo.
 * • Bosses dos atos em skins 2x2. SPRITE NOVO configurável em
 *   `spriteUrl` (deixe '' para usar o emoji/partículas em CSS).
 *     -> edite aqui, ou chame window.raidTemaDefinirSprite(temaId, url).
 * • Skills temáticas: sobrescreve temporariamente SKILL_FX e os sons
 *   dos handlers usados pelo boss, e restaura ao sair da raid.
 * • Recompensa única: window.encantosConceder(temaId) (arquivo seguinte).
 * • sw.js bumpado para entidades-v215; versão exibida lida do sw.js por versao-jogo.js.
 * ================================================================= */
(function () {
    'use strict';
    if (window._raidsTematicasV207) return;
    window._raidsTematicasV207 = true;

    // ═════════════════════════════════════════════════════════════
    // 1. CATÁLOGO — 12 temas × 12 bosses dos atos
    //    base = config de raid existente (handlers já implementados)
    // ═════════════════════════════════════════════════════════════
    const RAIDES = [
        { id:'carnaval',      boss:'Mula',        titulo:'A Mula dos Confetes',      emoji:'🎭', elemento:'FOGO',      base:'teju_jagua',  spriteUrl:'', part1:'🎊', part2:'🎈', bossPart:'🎭',
          skills:[{sprite:'confete_carnaval',motion:'fall',sound:'chocalho'},{sprite:'balao_carnaval',motion:'burst',sound:'chocalho'}] },
        { id:'mulher',        boss:'Iara',        titulo:'A Iara das Águas',        emoji:'🌸', elemento:'AGUA',      base:'mboi_tui',    spriteUrl:'', part1:'🌸', part2:'💧', bossPart:'🧜',
          skills:[{sprite:'petala_iara',motion:'wave',sound:'asas'},{sprite:'jato_iara',motion:'sweep',sound:'splash'}] },
        { id:'pascoa',        boss:'Boto',        titulo:'O Boto da Páscoa',        emoji:'🐬', elemento:'AGUA',      base:'monai',       spriteUrl:'', part1:'🌷', part2:'🥚', bossPart:'🐬',
          skills:[{sprite:'petala_pascoal',motion:'fall',sound:'win'},{sprite:'ovo_pascoal',motion:'pulse',sound:'win'}] },
        { id:'curupira',      boss:'Mapinguari',  titulo:'O Mapinguari da Mata',    emoji:'🍃', elemento:'TERRA',     base:'kurupi',      spriteUrl:'https://i.imgur.com/OOwIHgB.gif', part1:'🍃', part2:'🔥', bossPart:'👹',
          skills:[{sprite:'folha_mata',motion:'pulse',sound:'purificacao'},{sprite:'brasa_mata',motion:'veil',sound:'purificacao'}] },
        { id:'namorados',     boss:'Cuca',        titulo:'A Cuca do Amor',          emoji:'💘', elemento:'AR',        base:'luison',      spriteUrl:'', part1:'💗', part2:'🧪', bossPart:'🧙',
          skills:[{sprite:'coracao_amor',motion:'pulse',sound:'asas'},{sprite:'pocao_amor',motion:'heal',sound:'asas'}] },
        { id:'sao_joao',      boss:'Boitata',     titulo:'O Boitatá de São João',   emoji:'🔥', elemento:'FOGO',      base:'teju_jagua',  spriteUrl:'', part1:'✨', part2:'🎆', bossPart:'🐍',
          skills:[{sprite:'fogo_joao',motion:'fall',sound:'chocalho'},{sprite:'faisca_joao',motion:'burst',sound:'chocalho'}] },
        { id:'folclore',      boss:'Corpo Seco',  titulo:'O Corpo Seco do Folclore',emoji:'👹', elemento:'AR',        base:'luison',      spriteUrl:'', part1:'🦴', part2:'🌫️', bossPart:'💀',
          skills:[{sprite:'osso_folclore',motion:'veil',sound:'purificacao'},{sprite:'nevoa_folclore',motion:'veil',sound:'purificacao'}] },
        { id:'independencia', boss:'Guaraci',     titulo:'Guaraci, o Sol Pátrio',   emoji:'🇧🇷', elemento:'FOGO',      base:'jasy_jatere', spriteUrl:'', part1:'🌟', part2:'🎺', bossPart:'☀️',
          skills:[{sprite:'raio_verde',motion:'burst',sound:'win'},{sprite:'faixa_verde',motion:'sweep',sound:'win'}] },
        { id:'criancas',      boss:'Boi',         titulo:'O Boi das Crianças',      emoji:'🎈', elemento:'TERRA',     base:'ao_ao',       spriteUrl:'', part1:'🫧', part2:'🎈', bossPart:'🐂',
          skills:[{sprite:'bolha_crianca',motion:'burst',sound:'chocalho'},{sprite:'confete_crianca',motion:'wave',sound:'chocalho'}] },
        { id:'saci',          boss:'Saci',        titulo:'O Saci Pererê',           emoji:'🌀', elemento:'AR',        base:'monai',       spriteUrl:'', part1:'🍂', part2:'🌀', bossPart:'🌀',
          skills:[{sprite:'redemoinho_saci',motion:'swirl',sound:'chocalho'},{sprite:'vento_saci',motion:'swirl',sound:'chocalho'}] },
        { id:'consciencia',   boss:'Jaci',        titulo:'Jaci, a Lua Ancestral',   emoji:'✨', elemento:'VARIÁVEL',   base:'jasy_jatere', spriteUrl:'', part1:'🌕', part2:'✨', bossPart:'🌙',
          skills:[{sprite:'anel_jaci',motion:'pulse',sound:'purificacao'},{sprite:'brilho_jaci',motion:'heal',sound:'purificacao'}] },
        { id:'natal',         boss:'Lobisomem',   titulo:'O Lobisomem de Natal',    emoji:'🎄', elemento:'AR',        base:'luison',      spriteUrl:'', part1:'💡', part2:'⭐', bossPart:'🐺',
          skills:[{sprite:'luz_natal',motion:'fall',sound:'win'},{sprite:'estrela_natal',motion:'burst',sound:'win'}] },
    ];

    window.RAIDS_TEMATICAS = RAIDES;
    window.raidTemaDefinirSprite = function (temaId, url) {
        const entry = RAIDES.find(e => e.id === temaId);
        if (!entry) return false;
        entry.spriteUrl = String(url || '').trim();
        const id = 'tema_' + entry.id;
        if (window.RAID_SPRITES) window.RAID_SPRITES[id] = entry.spriteUrl;
        return true;
    };

    const POR_ID = {};
    RAIDES.forEach(e => { POR_ID['tema_' + e.id] = e; });

    // ═════════════════════════════════════════════════════════════
    // 2. REGISTRO DAS CONFIGS NO MOTOR DE RAID
    // ═════════════════════════════════════════════════════════════
    function instalarConfigs() {
        if (!window.STORY_RAID_CONFIG || !window.RAID_SPRITES || !window.RAID_EMOJIS) return;
        RAIDES.forEach(entry => {
            const base = window.STORY_RAID_CONFIG[entry.base];
            if (!base) return;
            const id = 'tema_' + entry.id;
            window.STORY_RAID_CONFIG[id] = {
                ...base,
                id,
                nome: entry.boss,
                titulo: entry.titulo,
                descricao: `${entry.titulo}. Um boss dos atos reencenado no tabuleiro 2×2.`,
                elemento: entry.elemento,
                hp: Math.round((base.hp || 100) * 1.15),
                atk: base.atk || 4,
                size: 2,
                desbloqueiaComAto: 1,
                skills: JSON.parse(JSON.stringify(base.skills || [])),
                temaId: entry.id,
                spriteUrl: entry.spriteUrl,
                recompensaUnica: 'encanto_' + entry.id,
            };
            window.RAID_SPRITES[id] = entry.spriteUrl || '';
            window.RAID_EMOJIS[id] = entry.emoji || '👹';
        });
    }
    instalarConfigs();

    function cfgTema(raidId) {
        const entry = POR_ID[raidId];
        return entry ? (window.STORY_RAID_CONFIG[raidId] || null) : null;
    }

    // Nome legível do tema (carnaval, natal, ...).
    function temaDoTema(entry) {
        return (typeof window.getTemaById === 'function') ? window.getTemaById(entry.id) : null;
    }

    function temaAtivo(entry, data) {
        const d = data instanceof Date ? data : new Date();
        const tema = temaDoTema(entry);
        if (!tema || typeof window.getJanelaTema !== 'function') return false;
        const janela = window.getJanelaTema(tema, d.getFullYear());
        return d >= janela.inicio && d <= janela.fim;
    }
    window.raidTemaAtivo = function (temaId, data) {
        const entry = RAIDES.find(e => e.id === temaId);
        return entry ? temaAtivo(entry, data) : false;
    };

    function janelaTexto(entry) {
        const tema = temaDoTema(entry);
        if (!tema || typeof window.getJanelaTema !== 'function') return '';
        const j = window.getJanelaTema(tema, new Date().getFullYear());
        const fmt = d => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
        return `${fmt(j.inicio)} a ${fmt(j.fim)}`;
    }

    // ═════════════════════════════════════════════════════════════
    // 3. GATING — a raid só existe na semana do seu tema
    // ═════════════════════════════════════════════════════════════
    const _origValidar = window.validarRaidMensal;
    window.validarRaidMensal = function (raidId) {
        const entry = POR_ID[raidId];
        if (entry && !temaAtivo(entry)) {
            if (typeof uiAviso === 'function') {
                const tema = temaDoTema(entry);
                uiAviso(`⏳ ${entry.boss} só aparece na semana de ${tema ? tema.nome : entry.id} (${janelaTexto(entry)}).`);
            }
            return false;
        }
        return typeof _origValidar === 'function' ? _origValidar.apply(this, arguments) : true;
    };

    const _origModal = window.raidAbrirModalEntrada;
    window.raidAbrirModalEntrada = function (raidId, tipo) {
        const entry = POR_ID[raidId];
        if (entry && !temaAtivo(entry)) {
            if (typeof uiAviso === 'function') {
                uiAviso(`⏳ ${entry.boss} só aparece na semana de ${temaDoTema(entry)?.nome || entry.id}.`);
            }
            return;
        }
        return typeof _origModal === 'function' ? _origModal.apply(this, arguments) : undefined;
    };

    // ═════════════════════════════════════════════════════════════
    // 4. TELA DE SELEÇÃO — 12 cards temáticos anexados aos 9 base
    // ═════════════════════════════════════════════════════════════
    function cardsHTML() {
        const gold = (typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS.gold) || 0;
        return RAIDES.map(entry => {
            const cfg = window.STORY_RAID_CONFIG['tema_' + entry.id];
            if (!cfg) return '';
            const ativo = temaAtivo(entry);
            const pode = ativo && gold >= (cfg.custoEntrada || 0);
            const tema = temaDoTema(entry);
            const cor = tema ? tema.cor : '#c9a227';
            const cor2 = tema ? tema.cor2 : '#ffffff';
            const tentativa = (typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS.raidAttempts?.['tema_' + entry.id]?.week) || '';
            const agora = new Date();
            const monday = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
            monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
            const weekKey = `${monday.getFullYear()}-${String(monday.getMonth()+1).padStart(2,'0')}-${String(monday.getDate()).padStart(2,'0')}`;
            const usada = tentativa === weekKey;
            return `
                <div class="raid-card raid-tema-card ${ativo ? 'unlocked' : 'locked'}" style="--raid-elem-color:${cor};--raid-tema-cor2:${cor2};">
                    <div class="raid-card-header">
                        <div class="raid-card-num">RAID TEMÁTICA · ${tema ? tema.icone : '✨'} ${tema ? tema.nome : entry.id}</div>
                        <div class="raid-card-elem">${cfg.elemento}</div>
                    </div>
                    <div class="raid-card-sprite">${window.raidIcon(cfg.id, 'large')}</div>
                    <div class="raid-card-name">${entry.boss}</div>
                    <div class="raid-card-title">${entry.titulo}</div>
                    <div class="raid-card-desc">${ativo ? 'Em cartaz nesta semana.' : 'Disponível de ' + janelaTexto(entry) + '.'}</div>
                    <div class="raid-card-stats">
                        <div class="raid-stat"><span class="raid-stat-label">HP</span><span class="raid-stat-value">${cfg.hp}</span></div>
                        <div class="raid-stat"><span class="raid-stat-label">Custo</span><span class="raid-stat-value">💰 ${cfg.custoEntrada}</span></div>
                    </div>
                    <div class="raid-card-actions">
                        ${ativo && !usada ? `
                            <button class="raid-btn solo" ${pode ? '' : 'disabled'} onclick="window.raidAbrirModalEntrada('${cfg.id}','solo')">⚔️ SOLO</button>
                            <button class="raid-btn coop" ${pode ? '' : 'disabled'} onclick="window.raidAbrirModalEntrada('${cfg.id}','coop')">🎮 COOP</button>
                        ` : `<div class="raid-locked-msg">🔒 ${usada ? 'Tentativa da semana usada' : 'Fora da semana do tema'}</div>`}
                        <div class="raid-card-desc">🎁 Encanto de ${tema ? tema.nome : entry.id} (item único)</div>
                    </div>
                </div>`;
        }).join('');
    }

    const _origSelecao = window.raidAbrirTelaSelecao;
    window.raidAbrirTelaSelecao = function () {
        const r = typeof _origSelecao === 'function' ? _origSelecao.apply(this, arguments) : undefined;
        setTimeout(() => {
            const grid = document.querySelector('#storyScreen .raid-grid-selecao');
            if (grid && !grid.querySelector('.raid-tema-card')) {
                grid.insertAdjacentHTML('beforeend', cardsHTML());
            }
        }, 0);
        return r;
    };

    // ═════════════════════════════════════════════════════════════
    // 5. SKINS 2x2 + SKILLS TEMÁTICAS (aplicar / restaurar)
    // ═════════════════════════════════════════════════════════════
    let aplicado = null;

    function restaurar() {
        if (!aplicado) return;
        Object.entries(aplicado.fx).forEach(([handler, fx]) => {
            if (window.SKILL_FX) window.SKILL_FX[handler] = fx;
        });
        Object.entries(aplicado.sons).forEach(([handler, som]) => {
            if (window.RAID_SKILL_SOUNDS) window.RAID_SKILL_SOUNDS[handler] = som;
        });
        const board = document.getElementById('board');
        if (board) {
            delete board.dataset.raidTema;
            board.style.removeProperty('--raid-tema-cor');
            board.style.removeProperty('--raid-tema-cor2');
        }
        aplicado = null;
    }

    function aplicar(raidId) {
        const entry = POR_ID[raidId];
        const cfg = window.STORY_RAID_CONFIG[raidId];
        if (!entry || !cfg || (aplicado && aplicado.id === raidId)) return;
        restaurar();

        const tema = temaDoTema(entry) || {};
        const estado = { id: raidId, fx: {}, sons: {} };
        const skills = cfg.skills || [];

        skills.forEach((skill, i) => {
            const handler = skill.handler || skill.id;
            if (!handler) return;
            const fxOriginal = (window.SKILL_FX && window.SKILL_FX[handler])
                ? { ...window.SKILL_FX[handler] }
                : { sprite:'impact', motion:'pulse', sound:'', lead:0, stagger:25, duration:520, maxTiles:16, accent:'', playSound:true };
            estado.fx[handler] = window.SKILL_FX ? window.SKILL_FX[handler] : null;
            estado.sons[handler] = window.RAID_SKILL_SOUNDS ? window.RAID_SKILL_SOUNDS[handler] : undefined;

            const temaFx = entry.skills[i] || entry.skills[0] || {};
            window.SKILL_FX[handler] = Object.assign({}, fxOriginal, {
                sprite: temaFx.sprite || fxOriginal.sprite,
                motion: temaFx.motion || fxOriginal.motion,
                sound: temaFx.sound || tema.som || '',
                duration: temaFx.duration || fxOriginal.duration,
                stagger: temaFx.stagger || fxOriginal.stagger,
                maxTiles: temaFx.maxTiles || fxOriginal.maxTiles,
                accent: temaFx.accent || '',
                tint: temaFx.tint || corDoElemento(entry.elemento),
            });
            if (window.RAID_SKILL_SOUNDS) {
                window.RAID_SKILL_SOUNDS[handler] = temaFx.sound || tema.som || 'skill1';
            }
        });

        const board = document.getElementById('board');
        if (board) {
            board.dataset.raidTema = raidId;
            board.style.setProperty('--raid-tema-cor', tema.cor || '#ffffff');
            board.style.setProperty('--raid-tema-cor2', tema.cor2 || '#ffffff');
        }
        aplicado = estado;
    }

    function corDoElemento(el) {
        return ({ FOGO:'#ff7a4d', AGUA:'#5ac8fa', TERRA:'#79d17e', AR:'#ffe082', 'VARIÁVEL':'#d9b3ff' })[el] || '#ffffff';
    }

    // Debug/teste: permite aplicar e restaurar o tema sem depender do watchdog.
    window._raidTemaAplicar = aplicar;
    window._raidTemaRestaurar = restaurar;

    // Watchdog: cobre solo, coop, retomada e qualquer caminho de entrada,
    // inclusive os que chamam funções internas de raid.js diretamente.
    setInterval(() => {
        try {
            const raidId = window.raidAtual;
            if (raidId && POR_ID[raidId]) {
                aplicar(raidId);
                // Vitória: o encanto é único por tema e creditado uma vez.
                const vitoria = window._raidFinalizando
                    && document.querySelector('#gameOverlay .victory-title:not(.defeat)');
                if (vitoria && typeof window.encantosConceder === 'function') {
                    window.encantosConceder(POR_ID[raidId].id);
                }
            } else if (!raidId && aplicado) {
                restaurar();
            }
        } catch (e) {}
    }, 180);

    // ═════════════════════════════════════════════════════════════
    // 6. CSS DAS SKINS / PARTÍCULAS TEMÁTICAS
    // ═════════════════════════════════════════════════════════════
    const cssParticulas = RAIDES.map(e => {
        const id = 'tema_' + e.id;
        return `
        #board[data-raid-tema="${id}"] .raid-boss-token{box-shadow:0 0 22px var(--raid-tema-cor), inset 0 0 18px var(--raid-tema-cor2);}
        #board[data-raid-tema="${id}"] .raid-boss-token::after{
            content:'${e.bossPart} ${e.bossPart}';position:absolute;inset:-8px;pointer-events:none;
            font-size:16px;letter-spacing:6px;opacity:.85;animation:rtBossFloat 1.4s ease-in-out infinite alternate;
        }
        #board[data-raid-tema="${id}"] .fx-id::before{
            content:'${e.part1}';position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
            font-size:22px;color:var(--raid-tema-cor);text-shadow:0 0 10px var(--raid-tema-cor2);
            animation:rtParticle 620ms ease-out both;
        }
        #board[data-raid-tema="${id}"] .fx-id::after{
            content:'${e.part2}';position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
            font-size:14px;opacity:.9;animation:rtParticle 620ms 90ms ease-out both;
        }`;
    }).join('\n');

    const CSS = `
    <style id="raidsTematicasCSS">
        .raid-tema-card{border-color:var(--raid-elem-color)!important;box-shadow:inset 0 0 22px color-mix(in srgb,var(--raid-elem-color) 22%,transparent);}
        .raid-tema-card .raid-card-sprite{filter:drop-shadow(0 0 12px var(--raid-elem-color));}
        .raid-tema-card .raid-card-desc{color:#d9c9a4;}
        @keyframes rtParticle{0%{transform:translateY(8px) scale(.55) rotate(-25deg);opacity:0}45%{transform:translateY(-4px) scale(1.2) rotate(15deg);opacity:1}100%{transform:translateY(-16px) scale(.8) rotate(70deg);opacity:0}}
        @keyframes rtBossFloat{from{transform:translateY(4px) rotate(-4deg);opacity:.55}to{transform:translateY(-6px) rotate(4deg);opacity:1}}
        @media(prefers-reduced-motion:reduce){#board .fx-id::before,#board .fx-id::after,#board .raid-boss-token::after{animation-duration:.01ms!important;animation-iteration-count:1!important}}
        ${cssParticulas}
    </style>`;

    function injetarCSS() {
        if (!document.getElementById('raidsTematicasCSS')) document.head.insertAdjacentHTML('beforeend', CSS);
    }
    injetarCSS();

    console.log('✅ [V207] ' + RAIDES.length + ' raids temáticas instaladas (solo/coop, skins 2x2, skills próprias).');
})();
