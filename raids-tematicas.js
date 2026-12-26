/* =================================================================
 * raids-tematicas.js — V207 — Raids Temáticas de Anhangá
 * -----------------------------------------------------------------
 * • 12 raids por ano: uma por semana temática do calendário.
 * • V216: cada raid temática permite 5 tentativas por dia (a raid base
 *   continua com 1 tentativa semanal/mensal).
 * • Solo e coop usam o motor V5 existente (raid.js) sem alterá-lo.
 * • Bosses dos atos em skins 2x2. SPRITE NOVO configurável em
 *   `spriteUrl` (deixe '' para usar o emoji/partículas em CSS).
 *     -> edite aqui, ou chame window.raidTemaDefinirSprite(temaId, url).
 * • Skills temáticas: sobrescreve temporariamente SKILL_FX e os sons
 *   dos handlers usados pelo boss, e restaura ao sair da raid.
 * • V217: filtro atmosférico próprio por raid temática (mesmas camadas dos
 *   atos: fundo, tint, bordas, vinheta e partículas), restaurado ao sair.
 * • Recompensa única: window.encantosConceder(temaId) (arquivo seguinte).
 * • sw.js bumpado para entidades-v219; versão exibida lida do sw.js por versao-jogo.js.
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
          skills:[{sprite:'petala_pascoal',motion:'fall',sound:'boto_skill1'},{sprite:'ovo_pascoal',motion:'pulse',sound:'boto_skill2'}] },
        { id:'curupira',      boss:'Mapinguari',  titulo:'O Mapinguari da Mata',    emoji:'🍃', elemento:'TERRA',     base:'kurupi',      spriteUrl:'assets/img/OOwIHgB.gif', part1:'🍃', part2:'🔥', bossPart:'👹',
          skills:[{sprite:'folha_mata',motion:'pulse',sound:'purificacao'},{sprite:'brasa_mata',motion:'veil',sound:'purificacao'}] },
        { id:'namorados',     boss:'Cuca',        titulo:'A Cuca do Amor',          emoji:'💘', elemento:'AR',        base:'luison',      spriteUrl:'', part1:'💗', part2:'🧪', bossPart:'🧙',
          skills:[{sprite:'coracao_amor',motion:'pulse',sound:'asas'},{sprite:'pocao_amor',motion:'heal',sound:'asas'}] },
        { id:'sao_joao',      boss:'Boitata',     titulo:'O Boitatá de São João',   emoji:'🔥', elemento:'FOGO',      base:'teju_jagua',  spriteUrl:'', part1:'✨', part2:'🎆', bossPart:'🐍',
          skills:[{sprite:'fogo_joao',motion:'fall',sound:'chocalho'},{sprite:'faisca_joao',motion:'burst',sound:'chocalho'}] },
        { id:'folclore',      boss:'Corpo Seco',  titulo:'O Corpo Seco do Folclore',emoji:'👹', elemento:'AR',        base:'luison',      spriteUrl:'', part1:'🦴', part2:'🌫️', bossPart:'💀',
          skills:[{sprite:'osso_folclore',motion:'veil',sound:'purificacao'},{sprite:'nevoa_folclore',motion:'veil',sound:'purificacao'}] },
        { id:'independencia', boss:'Guaraci',     titulo:'Guaraci, o Sol Pátrio',   emoji:'🇧🇷', elemento:'FOGO',      base:'jasy_jatere', spriteUrl:'', part1:'🌟', part2:'🎺', bossPart:'☀️',
          skills:[{sprite:'raio_verde',motion:'burst',sound:'guaraci_skill1'},{sprite:'faixa_verde',motion:'sweep',sound:'guaraci_skill2'}] },
        { id:'criancas',      boss:'Boi',         titulo:'O Boi das Crianças',      emoji:'🎈', elemento:'TERRA',     base:'ao_ao',       spriteUrl:'', part1:'🫧', part2:'🎈', bossPart:'🐂',
          skills:[{sprite:'bolha_crianca',motion:'burst',sound:'chocalho'},{sprite:'confete_crianca',motion:'wave',sound:'chocalho'}] },
        { id:'saci',          boss:'Saci',        titulo:'O Saci Pererê',           emoji:'🌀', elemento:'AR',        base:'monai',       spriteUrl:'', part1:'🍂', part2:'🌀', bossPart:'🌀',
          skills:[{sprite:'redemoinho_saci',motion:'swirl',sound:'chocalho'},{sprite:'vento_saci',motion:'swirl',sound:'chocalho'}] },
        { id:'consciencia',   boss:'Jaci',        titulo:'Jaci, a Lua Ancestral',   emoji:'✨', elemento:'VARIÁVEL',   base:'jasy_jatere', spriteUrl:'', part1:'🌕', part2:'✨', bossPart:'🌙',
          skills:[{sprite:'anel_jaci',motion:'pulse',sound:'purificacao'},{sprite:'brilho_jaci',motion:'heal',sound:'purificacao'}] },
        { id:'natal',         boss:'Lobisomem',   titulo:'O Lobisomem de Natal',    emoji:'🎄', elemento:'AR',        base:'luison',      spriteUrl:'assets/img/8yfJYHW.gif', part1:'💡', part2:'⭐', bossPart:'🐺',
          skills:[{sprite:'luz_natal',motion:'fall',sound:'chocalho'},{sprite:'estrela_natal',motion:'burst',sound:'rosnado'}] },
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
    // 4. TELA DE SELEÇÃO — 12 cards temáticos nas DUAS telas de raid
    //    V332: os cards só eram anexados na tela antiga
    //    (raidAbrirTelaSelecao, pelo card RAID da aldeia) e no fim da
    //    grade — a de Natal era a 21ª. Quem entrava por Eventos >
    //    RAIDS caía no menu regional (raidSoloOpenMenu, Sete
    //    Provações), que nunca recebia card temático nenhum: a raid
    //    da semana simplesmente não aparecia. Agora as duas telas
    //    recebem os cards, e o da semana em cartaz vai para o TOPO
    //    da grade, com selo, em vez de enterrado no fim.
    // ═════════════════════════════════════════════════════════════
    function cardHTML(entry) {
        const gold = (typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS.gold) || 0;
        {
            const cfg = window.STORY_RAID_CONFIG['tema_' + entry.id];
            if (!cfg) return '';
            const ativo = temaAtivo(entry);
            const pode = ativo && gold >= (cfg.custoEntrada || 0);
            const tema = temaDoTema(entry);
            const cor = tema ? tema.cor : '#c9a227';
            const cor2 = tema ? tema.cor2 : '#ffffff';
            // ⭐ V216: 5 tentativas por dia (não mais 1 por semana).
            const limite = (typeof window.RAID_TEMA_LIMITE_DIARIO === 'number')
                ? window.RAID_TEMA_LIMITE_DIARIO : 5;
            const restantes = (typeof window.raidTemaTentativasRestantes === 'function')
                ? window.raidTemaTentativasRestantes('tema_' + entry.id) : limite;
            const usada = restantes <= 0;
            // v334: dois drops diferentes, nomeados no card para não
            // confundir — fragmento comum do boss base cai TODA
            // vitória (forja as armas daquela raid); o encanto é o
            // item ÚNICO do tema, uma vez só. Quem já conquistou vê
            // isso no card em vez de esperar o encanto cair de novo.
            const fragNome = (typeof raidGetMaterial === 'function'
                && raidGetMaterial(cfg.fragmentoComum)?.nome)
                || (typeof STORY_MATERIALS !== 'undefined'
                    && STORY_MATERIALS[cfg.fragmentoComum]?.name)
                || cfg.fragmentoComum || 'fragmento';
            const jaTemEncanto = typeof STORY_PROGRESS !== 'undefined'
                && Array.isArray(STORY_PROGRESS.encantosObtidos)
                && STORY_PROGRESS.encantosObtidos.includes(entry.id);
            const dropTexto = jaTemEncanto
                ? `🎁 Encanto de ${tema ? tema.nome : entry.id} já conquistado (único) · toda vitória: ouro, XP e ${fragNome} (fragmento p/ forjar)`
                : `🎁 1ª vitória: Encanto de ${tema ? tema.nome : entry.id} (único, consagra Ancestral) · toda vitória: ouro, XP e ${fragNome} (fragmento p/ forjar)`;
            return `
                <div class="raid-card raid-tema-card ${ativo ? 'unlocked raid-tema-em-cartaz' : 'locked'}" style="--raid-elem-color:${cor};--raid-tema-cor2:${cor2};">
                    <div class="raid-card-header">
                        <div class="raid-card-num">${ativo ? '⭐ EM CARTAZ · ' : ''}RAID TEMÁTICA · ${tema ? tema.icone : '✨'} ${tema ? tema.nome : entry.id}</div>
                        <div class="raid-card-elem">${cfg.elemento}</div>
                    </div>
                    <div class="raid-card-sprite">${window.raidIcon(cfg.id, 'large')}</div>
                    <div class="raid-card-name">${entry.boss}</div>
                    <div class="raid-card-title">${entry.titulo}</div>
                    <div class="raid-card-desc">${ativo ? 'Em cartaz de ' + janelaTexto(entry) + '. ' : 'Disponível de ' + janelaTexto(entry) + '. '}5 tentativas por dia · restam ${restantes}/${limite} hoje.</div>
                    <div class="raid-card-stats">
                        <div class="raid-stat"><span class="raid-stat-label">HP</span><span class="raid-stat-value">${cfg.hp}</span></div>
                        <div class="raid-stat"><span class="raid-stat-label">Custo</span><span class="raid-stat-value">💰 ${cfg.custoEntrada}</span></div>
                    </div>
                    <div class="raid-card-actions">
                        ${ativo && !usada ? `
                            <button class="raid-btn solo" ${pode ? '' : 'disabled'} onclick="window.raidAbrirModalEntrada('${cfg.id}','solo')">⚔️ SOLO</button>
                            <button class="raid-btn coop" ${pode ? '' : 'disabled'} onclick="window.raidAbrirModalEntrada('${cfg.id}','coop')">🎮 COOP</button>
                        ` : `<div class="raid-locked-msg">🔒 ${usada ? '5 tentativas de hoje usadas — volte amanhã' : 'Fora da semana do tema'}</div>`}
                        <div class="raid-card-desc">${dropTexto}</div>
                    </div>
                </div>`;
        }
    }

    // Anexa os cards temáticos à grade da tela de raid aberta:
    // o da semana em cartaz primeiro (topo), os fora de época no fim.
    // Idempotente: remove os anteriores antes de inserir, então pode
    // rodar de novo se a tela remontar (contador diário atualizado).
    function anexarCards() {
        const grid = document.querySelector('#storyScreen .raid-grid-selecao');
        if (!grid) return;
        grid.querySelectorAll('.raid-tema-card').forEach(el => el.remove());
        const ativos = RAIDES.filter(e => temaAtivo(e));
        const inativos = RAIDES.filter(e => !temaAtivo(e));
        if (ativos.length) grid.insertAdjacentHTML('afterbegin', ativos.map(cardHTML).join(''));
        if (inativos.length) grid.insertAdjacentHTML('beforeend', inativos.map(cardHTML).join(''));
    }

    function agendarAnexo() {
        // 0 cobre a montagem normal; 300 cobre remontagem por timer
        // de outra camada. Sem observer novo, sem processo repetindo.
        setTimeout(anexarCards, 0);
        setTimeout(anexarCards, 300);
    }

    // Envolve um abridor de tela de raid preservando TODAS as flags
    // que ele já carrega (lição do pingue-pongue de wrappers).
    function envolverAbridor(nome) {
        const orig = window[nome];
        if (typeof orig !== 'function' || orig._raidTemaCardsV332) return;
        const wrapped = function () {
            const r = orig.apply(this, arguments);
            agendarAnexo();
            return r;
        };
        try { Object.assign(wrapped, orig); } catch (e) {}
        wrapped._raidTemaCardsV332 = true;
        window[nome] = wrapped;
    }

    // As duas entradas de raid: tela antiga (aldeia) e menu regional
    // (Eventos > RAIDS). raidSoloSelect remonta o menu regional com o
    // painel de preparação, então também precisa reanexar.
    envolverAbridor('raidAbrirTelaSelecao');
    envolverAbridor('raidSoloOpenMenu');
    envolverAbridor('raidSoloSelect');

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

    // ═════════════════════════════════════════════════════════════
    // 5.1 FILTRO ATMOSFÉRICO POR TEMA (V217)
    // -----------------------------------------------------------------
    // Segue o mesmo padrão dos filtros dos atos (historia-atmosfera-herois.js):
    // fundo, tint, acúmulo nas bordas, vinheta e partículas no #board.
    // Nada aqui altera dano, turno, drops ou dificuldade — é só visual.
    // ═════════════════════════════════════════════════════════════
    const FILTROS = {
        carnaval: {
            bg: 'radial-gradient(ellipse at 50% 0%, rgba(255,95,162,.22), transparent 60%), radial-gradient(ellipse at 50% 100%, rgba(56,232,208,.18), transparent 60%)',
            tint: 'rgba(255,95,162,.20)', mix: 'overlay', vinheta: 'rgba(48,6,44,.70)',
            borda: 'radial-gradient(ellipse 90px 24px at 0% 100%, rgba(255,95,162,.65), transparent 72%), radial-gradient(ellipse 90px 24px at 100% 100%, rgba(56,232,208,.65), transparent 72%), radial-gradient(ellipse 70px 18px at 50% 0%, rgba(255,224,102,.55), transparent 72%)',
            particulas: [
                { cls:'rt-confete', n:26, min:5, max:10, dmin:4, dmax:8, motion:'fall', css:'background:linear-gradient(135deg,#ff5fa2 0 25%,#ffe066 25% 50%,#38e8d0 50% 75%,#8e5bd0 75%);border-radius:2px;box-shadow:0 0 4px rgba(255,255,255,.35);' },
                { cls:'rt-serpentina', n:10, min:7, max:13, dmin:6, dmax:11, motion:'fall', css:'border:2px solid rgba(255,224,102,.85);border-left-color:transparent;border-bottom-color:transparent;border-radius:50%;background:none;' },
            ],
        },
        mulher: {
            bg: 'radial-gradient(ellipse at 30% 20%, rgba(255,138,190,.20), transparent 60%), radial-gradient(ellipse at 70% 90%, rgba(90,200,240,.14), transparent 60%)',
            tint: 'rgba(255,138,190,.18)', mix: 'overlay', vinheta: 'rgba(60,10,45,.68)',
            borda: 'radial-gradient(ellipse 85px 22px at 0% 100%, rgba(255,138,190,.65), transparent 72%), radial-gradient(ellipse 85px 22px at 100% 100%, rgba(120,210,240,.55), transparent 72%), radial-gradient(ellipse 60px 16px at 50% 0%, rgba(255,220,235,.50), transparent 72%)',
            particulas: [
                { cls:'rt-petala-rosa', n:22, min:6, max:12, dmin:5, dmax:10, motion:'fall', css:'background:linear-gradient(135deg,#ffd1e8,#ff6fa5);border-radius:60% 10% 60% 10%;box-shadow:0 0 6px rgba(255,120,170,.6);' },
                { cls:'rt-brilho-rosa', n:12, min:3, max:7, dmin:4, dmax:8, motion:'float', css:'background:radial-gradient(circle,#fff 0%,rgba(255,120,180,.9) 50%,transparent 75%);border-radius:50%;' },
            ],
        },
        pascoa: {
            bg: 'radial-gradient(ellipse at 50% 100%, rgba(124,196,120,.22), transparent 60%), radial-gradient(ellipse at 20% 10%, rgba(255,190,215,.14), transparent 60%)',
            tint: 'rgba(150,215,150,.18)', mix: 'overlay', vinheta: 'rgba(25,60,35,.70)',
            borda: 'radial-gradient(ellipse 90px 20px at 0% 100%, rgba(140,205,120,.75), transparent 72%), radial-gradient(ellipse 90px 20px at 100% 100%, rgba(140,205,120,.75), transparent 72%), radial-gradient(ellipse 60px 16px at 50% 0%, rgba(255,205,225,.55), transparent 72%)',
            particulas: [
                { cls:'rt-petalas-pascoa', n:20, min:6, max:11, dmin:5, dmax:10, motion:'fall', css:'background:linear-gradient(135deg,#fff0f5,#f48fb1);border-radius:70% 10% 70% 10%;box-shadow:0 0 5px rgba(244,143,177,.6);' },
                { cls:'rt-ovo-pascoa', n:8, min:8, max:14, dmin:6, dmax:11, motion:'fall', css:'background:none;width:var(--p-size,10px);height:var(--p-size,10px);', before:'🥚' },
            ],
        },
        curupira: {
            bg: 'radial-gradient(ellipse at 50% 10%, rgba(80,130,60,.26), transparent 55%), radial-gradient(ellipse at 50% 100%, rgba(232,110,35,.14), transparent 60%)',
            tint: 'rgba(60,120,55,.24)', mix: 'overlay', vinheta: 'rgba(12,32,12,.78)',
            borda: 'radial-gradient(ellipse 100px 26px at 0% 100%, rgba(45,90,35,.85), transparent 72%), radial-gradient(ellipse 100px 26px at 100% 100%, rgba(45,90,35,.85), transparent 72%), radial-gradient(ellipse 70px 18px at 50% 0%, rgba(232,110,35,.45), transparent 72%)',
            particulas: [
                { cls:'rt-folha-mata', n:22, min:8, max:15, dmin:6, dmax:11, motion:'fall', css:'background:linear-gradient(135deg,#4a6b3a,#1a2f14);border-radius:60% 20% 70% 20%;box-shadow:0 0 4px rgba(0,0,0,.7);' },
                { cls:'rt-brasa-mata', n:14, min:3, max:7, dmin:4, dmax:8, motion:'rise', css:'background:radial-gradient(circle,#ffe066 0%,#e86835 45%,transparent 75%);border-radius:50%;box-shadow:0 0 8px rgba(232,104,53,.8);' },
                { cls:'rt-nevoa-mata', n:8, min:16, max:28, dmin:7, dmax:12, motion:'float', css:'background:radial-gradient(circle,rgba(80,110,70,.7),transparent 75%);border-radius:50%;filter:blur(5px);' },
            ],
        },
        namorados: {
            bg: 'radial-gradient(ellipse at 50% 20%, rgba(255,90,130,.20), transparent 60%), radial-gradient(ellipse at 50% 100%, rgba(255,180,200,.14), transparent 60%)',
            tint: 'rgba(255,90,130,.18)', mix: 'overlay', vinheta: 'rgba(70,8,35,.70)',
            borda: 'radial-gradient(ellipse 90px 24px at 0% 100%, rgba(255,105,145,.70), transparent 72%), radial-gradient(ellipse 90px 24px at 100% 100%, rgba(255,105,145,.70), transparent 72%), radial-gradient(ellipse 70px 18px at 50% 0%, rgba(255,200,215,.55), transparent 72%)',
            particulas: [
                { cls:'rt-coracao-amor', n:16, min:9, max:15, dmin:6, dmax:11, motion:'rise', css:'background:none;width:var(--p-size,10px);height:var(--p-size,10px);', before:'💗' },
                { cls:'rt-brilho-amor', n:16, min:3, max:6, dmin:4, dmax:8, motion:'twinkle', css:'background:radial-gradient(circle,#fff 0%,rgba(255,120,160,.9) 55%,transparent 75%);border-radius:50%;' },
            ],
        },
        sao_joao: {
            bg: 'radial-gradient(ellipse at 50% 100%, rgba(255,140,26,.26), transparent 60%), radial-gradient(ellipse at 50% 0%, rgba(255,224,102,.16), transparent 60%)',
            tint: 'rgba(255,140,26,.24)', mix: 'overlay', vinheta: 'rgba(60,18,4,.78)',
            borda: 'radial-gradient(ellipse 100px 26px at 0% 100%, rgba(255,110,25,.80), transparent 72%), radial-gradient(ellipse 100px 26px at 100% 100%, rgba(255,110,25,.80), transparent 72%), radial-gradient(ellipse 70px 18px at 50% 0%, rgba(255,224,102,.55), transparent 72%)',
            particulas: [
                { cls:'rt-faisca-joao', n:30, min:2, max:6, dmin:3, dmax:7, motion:'fall', css:'background:radial-gradient(circle,#fff8d0,#ff8c1a 50%,transparent 75%);border-radius:50%;box-shadow:0 0 7px rgba(255,140,26,.9);' },
                { cls:'rt-fogo-joao', n:10, min:8, max:14, dmin:4, dmax:8, motion:'rise', css:'background:none;width:var(--p-size,10px);height:var(--p-size,10px);', before:'🎆' },
            ],
        },
        folclore: {
            bg: 'radial-gradient(ellipse at 25% 70%, rgba(150,150,165,.20), transparent 45%), radial-gradient(ellipse at 75% 30%, rgba(90,90,110,.18), transparent 45%), linear-gradient(180deg,rgba(30,30,38,.14),rgba(12,12,18,.22))',
            tint: 'rgba(140,140,160,.22)', mix: 'overlay', vinheta: 'rgba(8,8,14,.85)',
            borda: 'radial-gradient(ellipse 110px 30px at 0% 100%, rgba(90,90,105,.85), transparent 72%), radial-gradient(ellipse 110px 30px at 100% 100%, rgba(90,90,105,.85), transparent 72%), radial-gradient(ellipse 80px 20px at 50% 0%, rgba(190,190,205,.45), transparent 72%)',
            particulas: [
                { cls:'rt-nevoa-folclore', n:14, min:20, max:34, dmin:7, dmax:13, motion:'float', css:'background:radial-gradient(circle,rgba(170,170,190,.65),transparent 75%);border-radius:50%;filter:blur(7px);' },
                { cls:'rt-espirito-folclore', n:12, min:5, max:10, dmin:4, dmax:9, motion:'twinkle', css:'background:radial-gradient(circle,#e8e8f5 0%,rgba(160,160,200,.8) 50%,transparent 75%);border-radius:50%;box-shadow:0 0 10px rgba(200,200,230,.8);' },
            ],
        },
        independencia: {
            bg: 'radial-gradient(ellipse at 50% 0%, rgba(255,223,0,.20), transparent 55%), radial-gradient(ellipse at 50% 100%, rgba(46,158,79,.22), transparent 60%)',
            tint: 'rgba(46,158,79,.20)', mix: 'overlay', vinheta: 'rgba(8,45,22,.72)',
            borda: 'radial-gradient(ellipse 100px 26px at 0% 100%, rgba(46,158,79,.80), transparent 72%), radial-gradient(ellipse 100px 26px at 100% 100%, rgba(255,223,0,.70), transparent 72%), radial-gradient(ellipse 70px 18px at 50% 0%, rgba(255,223,0,.55), transparent 72%)',
            particulas: [
                { cls:'rt-estrela-patria', n:20, min:5, max:10, dmin:5, dmax:9, motion:'fall', css:'background:radial-gradient(circle,#fff8c0 0%,#ffdf00 55%,transparent 75%);border-radius:50%;box-shadow:0 0 7px rgba(255,223,0,.85);' },
                { cls:'rt-faixa-verde', n:10, min:7, max:13, dmin:6, dmax:11, motion:'rise', css:'background:linear-gradient(90deg,#2e9e4f,#79d17e);border-radius:2px;box-shadow:0 0 5px rgba(46,158,79,.7);' },
            ],
        },
        criancas: {
            bg: 'radial-gradient(ellipse at 20% 20%, rgba(64,196,255,.18), transparent 55%), radial-gradient(ellipse at 80% 90%, rgba(255,112,67,.16), transparent 55%)',
            tint: 'rgba(255,180,90,.18)', mix: 'overlay', vinheta: 'rgba(20,35,60,.70)',
            borda: 'radial-gradient(ellipse 90px 24px at 0% 100%, rgba(64,196,255,.65), transparent 72%), radial-gradient(ellipse 90px 24px at 100% 100%, rgba(255,112,67,.65), transparent 72%), radial-gradient(ellipse 60px 16px at 50% 0%, rgba(255,224,102,.55), transparent 72%)',
            particulas: [
                { cls:'rt-bolha-crianca', n:20, min:6, max:13, dmin:6, dmax:11, motion:'rise', css:'background:radial-gradient(circle at 30% 30%,rgba(255,255,255,.9),rgba(64,196,255,.45) 60%,transparent 100%);border:1px solid rgba(200,240,255,.5);border-radius:50%;' },
                { cls:'rt-confete-crianca', n:16, min:5, max:10, dmin:4, dmax:9, motion:'fall', css:'background:linear-gradient(135deg,#ff7043 0 33%,#40c4ff 33% 66%,#ffe066 66%);border-radius:2px;' },
            ],
        },
        saci: {
            bg: 'radial-gradient(ellipse at 50% 100%, rgba(120,60,30,.24), transparent 60%), radial-gradient(ellipse at 50% 0%, rgba(211,47,47,.14), transparent 60%)',
            tint: 'rgba(180,90,40,.22)', mix: 'overlay', vinheta: 'rgba(45,12,8,.79)',
            borda: 'radial-gradient(ellipse 110px 30px at 0% 100%, rgba(110,55,25,.85), transparent 72%), radial-gradient(ellipse 110px 30px at 100% 100%, rgba(110,55,25,.85), transparent 72%), radial-gradient(ellipse 70px 18px at 50% 0%, rgba(211,47,47,.45), transparent 72%)',
            particulas: [
                { cls:'rt-folha-seca', n:22, min:7, max:14, dmin:5, dmax:10, motion:'spin', css:'background:linear-gradient(135deg,#b07040,#6a3a18);border-radius:60% 15% 60% 15%;box-shadow:0 0 4px rgba(0,0,0,.6);' },
                { cls:'rt-redemoinho-saci', n:8, min:12, max:20, dmin:6, dmax:12, motion:'spin', css:'background:none;width:var(--p-size,10px);height:var(--p-size,10px);', before:'🌀' },
            ],
        },
        consciencia: {
            bg: 'radial-gradient(ellipse at 50% 0%, rgba(180,160,255,.20), transparent 60%), radial-gradient(ellipse at 50% 100%, rgba(105,240,174,.14), transparent 60%)',
            tint: 'rgba(190,175,255,.20)', mix: 'overlay', vinheta: 'rgba(22,12,55,.76)',
            borda: 'radial-gradient(ellipse 100px 26px at 0% 100%, rgba(160,190,255,.65), transparent 72%), radial-gradient(ellipse 100px 26px at 100% 100%, rgba(105,240,174,.55), transparent 72%), radial-gradient(ellipse 70px 18px at 50% 0%, rgba(255,248,225,.55), transparent 72%)',
            particulas: [
                { cls:'rt-estrela-jaci', n:18, min:5, max:11, dmin:4, dmax:9, motion:'twinkle', css:'background:none;width:var(--p-size,10px);height:var(--p-size,10px);', before:'✨' },
                { cls:'rt-poeira-lunar', n:18, min:3, max:7, dmin:6, dmax:12, motion:'rise', css:'background:radial-gradient(circle,#fff 0%,rgba(200,210,255,.85) 50%,transparent 75%);border-radius:50%;box-shadow:0 0 8px rgba(200,210,255,.7);' },
            ],
        },
        natal: {
            bg: 'radial-gradient(ellipse at 50% 0%, rgba(230,245,255,.22), transparent 60%), radial-gradient(ellipse at 50% 100%, rgba(200,225,245,.16), transparent 60%)',
            tint: 'rgba(210,235,255,.16)', mix: 'overlay', vinheta: 'rgba(10,28,45,.70)',
            // Neve acumulada nos cantos e nas bordas laterais.
            borda: 'radial-gradient(ellipse 110px 28px at 0% 100%, rgba(255,255,255,.90), transparent 74%), radial-gradient(ellipse 110px 28px at 100% 100%, rgba(255,255,255,.90), transparent 74%), radial-gradient(ellipse 80px 20px at 50% 0%, rgba(235,248,255,.70), transparent 74%), radial-gradient(ellipse 34px 90px at 0% 50%, rgba(255,255,255,.55), transparent 78%), radial-gradient(ellipse 34px 90px at 100% 50%, rgba(255,255,255,.55), transparent 78%)',
            particulas: [
                { cls:'rt-neve', n:36, min:4, max:9, dmin:5, dmax:11, motion:'fall', css:'background:radial-gradient(circle,#fff 0%,rgba(225,242,255,.9) 60%,transparent 78%);border-radius:50%;box-shadow:0 0 6px rgba(255,255,255,.9);' },
                { cls:'rt-floco-neve', n:12, min:8, max:14, dmin:6, dmax:12, motion:'float', css:'background:none;width:var(--p-size,10px);height:var(--p-size,10px);opacity:.85;', before:'❄' },
            ],
        },
    };

    window.RAID_FILTROS_TEMATICOS = FILTROS;

    function gerarParticulasFiltro(f) {
        let html = '';
        (f.particulas || []).forEach(p => {
            for (let i = 0; i < p.n; i++) {
                const left = (Math.random() * 100).toFixed(2);
                const delay = (Math.random() * 7).toFixed(2);
                const dur = (p.dmin + Math.random() * (p.dmax - p.dmin)).toFixed(2);
                const size = (p.min + Math.random() * (p.max - p.min)).toFixed(1);
                const livre = p.motion === 'float' || p.motion === 'spin' || p.motion === 'twinkle';
                const top = livre ? `top:${(8 + Math.random() * 82).toFixed(1)}%;` : '';
                const drift = livre
                    ? `--drift-x:${(Math.random() * 70 - 35).toFixed(1)}px;--drift-y:${(Math.random() * 60 - 40).toFixed(1)}px;`
                    : '';
                html += `<div class="atm-particle ${p.cls}" style="left:${left}%;${top}${drift}animation-delay:-${delay}s;animation-duration:${dur}s;--p-size:${size}px;"></div>`;
            }
        });
        return html;
    }

    const CAMADAS_ATMOSFERA = ['board-atmosphere', 'board-tint', 'board-vignette', 'board-particles', 'board-raid-edge'];

    function removerCamadasAtmosfera(board) {
        if (!board) return;
        board.querySelectorAll(':scope > .board-atmosphere, :scope > .board-tint, :scope > .board-vignette, :scope > .board-particles, :scope > .board-raid-edge')
            .forEach(el => el.remove());
    }

    function capturarAtmosfera(board) {
        const html = Array.from(board.children)
            .filter(el => el.classList && CAMADAS_ATMOSFERA.some(c => el.classList.contains(c)))
            .map(el => el.outerHTML)
            .join('');
        return {
            html,
            classes: Array.from(board.classList).filter(c => c.startsWith('atm-')),
            hasAtm: board.classList.contains('has-atmosphere'),
        };
    }

    let filtroAtivo = null;

    function aplicarFiltro(raidId) {
        const entry = POR_ID[raidId];
        const cfg = entry ? FILTROS[entry.id] : null;
        const board = document.getElementById('board');
        if (!entry || !cfg || !board) return;

        if (filtroAtivo && filtroAtivo.id === raidId && board.querySelector(':scope > .rt-filtro-layer')) return;
        if (filtroAtivo && filtroAtivo.id !== raidId) restaurarFiltro();
        if (!filtroAtivo) filtroAtivo = { id: null, anterior: capturarAtmosfera(board) };

        // Substitui a atmosfera do ato pela do tema (o original volta ao sair).
        if (typeof window.clearBoardAtmosphere === 'function') window.clearBoardAtmosphere();
        removerCamadasAtmosfera(board);

        board.insertAdjacentHTML('beforeend', `
            <div class="board-atmosphere rt-filtro-layer" style="background:${cfg.bg}"></div>
            <div class="board-tint rt-filtro-layer" style="background:${cfg.tint};mix-blend-mode:${cfg.mix};opacity:1;"></div>
            <div class="board-raid-edge rt-filtro-layer" style="background-image:${cfg.borda};"></div>
            <div class="board-vignette rt-filtro-layer" style="background:radial-gradient(ellipse at center,transparent 30%,${cfg.vinheta} 100%);opacity:1;"></div>
            <div class="board-particles rt-filtro-layer rt-${entry.id}-pt">${gerarParticulasFiltro(cfg)}</div>
        `);

        // Mantém o grid abaixo das camadas, como nos atos.
        const grid = board.querySelector(':scope > .grid');
        if (grid && grid !== board.firstElementChild) board.insertBefore(grid, board.firstElementChild);
        board.classList.add('has-atmosphere');
        filtroAtivo.id = raidId;
    }

    function restaurarFiltro() {
        if (!filtroAtivo) return;
        const board = document.getElementById('board');
        if (board) {
            board.querySelectorAll(':scope > .rt-filtro-layer').forEach(el => el.remove());
            const anterior = filtroAtivo.anterior;
            if (anterior && anterior.html) {
                board.insertAdjacentHTML('beforeend', anterior.html);
                anterior.classes.forEach(c => board.classList.add(c));
                if (anterior.hasAtm) board.classList.add('has-atmosphere');
                else board.classList.remove('has-atmosphere');
            } else if (typeof window.applyBoardAtmosphere === 'function' && window._storyMode) {
                try {
                    const capitulo = (typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS.currentChapter) || 1;
                    window.applyBoardAtmosphere(capitulo);
                } catch (e) {}
            } else {
                removerCamadasAtmosfera(board);
                board.classList.remove('has-atmosphere');
            }
        }
        filtroAtivo = null;
    }

    window._raidTemaFiltroAplicar = aplicarFiltro;
    window._raidTemaFiltroRestaurar = restaurarFiltro;
    window._raidTemaFiltroAtivo = function () { return filtroAtivo ? filtroAtivo.id : null; };

    // Watchdog: cobre solo, coop, retomada e qualquer caminho de entrada,
    // inclusive os que chamam funções internas de raid.js diretamente.
    setInterval(() => {
        try {
            const raidId = window.raidAtual;
            if (raidId && POR_ID[raidId]) {
                aplicar(raidId);
                aplicarFiltro(raidId);
                // Vitória: o encanto é único por tema e creditado uma vez.
                const vitoria = window._raidFinalizando
                    && document.querySelector('#gameOverlay .victory-title:not(.defeat)');
                if (vitoria && typeof window.encantosConceder === 'function') {
                    window.encantosConceder(POR_ID[raidId].id);
                }
            } else if (!raidId && (aplicado || filtroAtivo)) {
                restaurar();
                restaurarFiltro();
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

    const MOVIMENTO_FILTRO = {
        fall: 'rtQFall', rise: 'rtQRise', float: 'rtQFloat', spin: 'rtQSpin', twinkle: 'rtQTwinkle',
    };

    const cssFiltros = `
        /* V217 — camada de acúmulo nas bordas (neve no Natal, etc.) */
        #board > .board-raid-edge{position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;border-radius:6px;overflow:hidden;z-index:2;background-repeat:no-repeat;}
        @keyframes rtQFall{0%{top:-30px;transform:translateX(0) rotate(0deg);opacity:0}10%{opacity:.95}50%{transform:translateX(18px) rotate(180deg);opacity:.9}100%{top:calc(100% + 30px);transform:translateX(-12px) rotate(360deg);opacity:0}}
        @keyframes rtQRise{0%{bottom:-30px;transform:translateX(0) scale(.6);opacity:0}18%{opacity:.95}60%{transform:translateX(14px) scale(1.1);opacity:.85}100%{bottom:calc(100% + 30px);transform:translateX(-8px) scale(.8);opacity:0}}
        @keyframes rtQFloat{0%{opacity:0;transform:translate(0,0) scale(.6)}20%{opacity:.9}50%{transform:translate(var(--drift-x,20px),var(--drift-y,-20px)) scale(1.15)}80%{opacity:.65}100%{opacity:0;transform:translate(calc(var(--drift-x,20px) * -1),calc(var(--drift-y,-20px) * .6)) scale(.7)}}
        @keyframes rtQSpin{0%{opacity:0;transform:rotate(0deg) scale(.7)}15%{opacity:1}85%{opacity:.9}100%{opacity:0;transform:rotate(720deg) scale(1)}}
        @keyframes rtQTwinkle{0%,100%{opacity:.15;transform:scale(.6)}50%{opacity:1;transform:scale(1.3)}}
        ${Object.entries(FILTROS).map(([id, f]) => (f.particulas || []).map(p => `
        #board > .board-particles.rt-${id}-pt .${p.cls}{${p.css}animation-name:${MOVIMENTO_FILTRO[p.motion] || 'rtQFloat'};animation-timing-function:linear;animation-iteration-count:infinite;}
        ${p.before ? `#board > .board-particles.rt-${id}-pt .${p.cls}::before{content:'${p.before}';display:block;text-align:center;font-size:calc(var(--p-size,10px) * 1.4);line-height:1;}` : ''}
        `).join('\n')).join('\n')}
        @media(prefers-reduced-motion:reduce){#board > .rt-filtro-layer .atm-particle{animation-duration:.01ms!important;animation-iteration-count:1!important}}
    `;

    const CSS = `
    <style id="raidsTematicasCSS">
        .raid-tema-card{border-color:var(--raid-elem-color)!important;box-shadow:inset 0 0 22px color-mix(in srgb,var(--raid-elem-color) 22%,transparent);}
        .raid-tema-em-cartaz{box-shadow:0 0 0 2px var(--raid-elem-color),0 0 26px color-mix(in srgb,var(--raid-elem-color) 55%,transparent),inset 0 0 22px color-mix(in srgb,var(--raid-elem-color) 22%,transparent)!important;}
        .raid-tema-card .raid-card-sprite{filter:drop-shadow(0 0 12px var(--raid-elem-color));}
        .raid-tema-card .raid-card-desc{color:#d9c9a4;}
        @keyframes rtParticle{0%{transform:translateY(8px) scale(.55) rotate(-25deg);opacity:0}45%{transform:translateY(-4px) scale(1.2) rotate(15deg);opacity:1}100%{transform:translateY(-16px) scale(.8) rotate(70deg);opacity:0}}
        @keyframes rtBossFloat{from{transform:translateY(4px) rotate(-4deg);opacity:.55}to{transform:translateY(-6px) rotate(4deg);opacity:1}}
        @media(prefers-reduced-motion:reduce){#board .fx-id::before,#board .fx-id::after,#board .raid-boss-token::after{animation-duration:.01ms!important;animation-iteration-count:1!important}}
        ${cssParticulas}
        ${cssFiltros}
    </style>`;

    function injetarCSS() {
        if (!document.getElementById('raidsTematicasCSS')) document.head.insertAdjacentHTML('beforeend', CSS);
    }
    injetarCSS();

    console.log('✅ [V217] ' + RAIDES.length + ' raids temáticas instaladas (solo/coop, skins 2x2, skills próprias e filtro atmosférico próprio).');
})();
