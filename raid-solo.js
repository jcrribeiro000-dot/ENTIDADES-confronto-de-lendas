(function installRegionalRaids() {
    'use strict';

    if (window._regionalRaidsInstalled) return;
    window._regionalRaidsInstalled = true;

    const DIFFICULTIES = {
        normal: { label: 'Normal', hp: 1, damage: 1, cost: 1, reward: 1, drop: 0.08 },
        dificil: { label: 'Difícil', hp: 1.45, damage: 1.35, cost: 1.5, reward: 1.5, drop: 0.12 },
        pesadelo: { label: 'Pesadelo', hp: 1.9, damage: 1.75, cost: 2, reward: 2, drop: 0.18 },
    };

    const RAID_DATA = [
        {
            id: 'cobra_norato', rank: 1, name: 'Cobra Norato', region: 'Amazônia',
            title: 'O Rio que Anda', element: 'AGUA', emoji: '🐍', hp: 90, atk: 3,
            entry: 5000, gold: 7000, xp: 1500,
            lore: 'Nas noites em que o rio parece correr contra a corrente, uma cobra imensa rompe a superfície. Anhangá distorceu as correntezas e a fez atacar qualquer embarcação. Os heróis precisam conter a enchente e libertar a passagem — não destruir o rio.',
            adaptation: 'Releitura do jogo inspirada na tradição amazônica de Honorato/Cobra Norato.',
            skills: [
                ['bico_arco_iris', 'Correnteza que Abraça', 'Marca uma área 3×3 sob o herói; saia antes da próxima ação do chefe.', 'telegraph'],
                ['inundacao', 'Redemoinho das Duas Margens', 'Atinge imediatamente duas colunas da arena e transforma os tiles de fogo nelas.', 'instant'],
            ],
            assetSkills: ['norato_correnteza', 'norato_redemoinho'],
        },
        {
            id: 'cabeca_cuia', rank: 2, name: 'Cabeça de Cuia', region: 'Cerrado',
            title: 'Fogo sob a Terra', element: 'TERRA', emoji: '🏺', hp: 115, atk: 4,
            entry: 8000, gold: 12000, xp: 2500,
            lore: 'Do leito do Parnaíba ergue-se uma cabeça enorme, marcada por uma maldição antiga. O fogo que a move dorme nas pedras quentes sob a terra e desperta quando o rio é ferido.',
            adaptation: 'Associada especialmente ao Piauí e ao rio Parnaíba; a ligação ao Cerrado é uma adaptação geográfica do jogo.',
            skills: [
                ['sete_cabecas', 'Fenda de Brasa', 'Abre duas linhas e duas colunas de fogo imediatamente; o dano é reduzido pela grande cobertura.', 'instant'],
                ['ima_almas', 'Turbilhão do Parnaíba', 'Marca a área ao redor do chefe; só quem permanecer nela é atingido e puxado.', 'telegraph'],
            ],
            assetSkills: ['cuia_fenda', 'cuia_turbilhao'],
        },
        {
            id: 'besta_fera', rank: 3, name: 'Besta-Fera', region: 'Caatinga',
            title: 'O Sertão que Engole', element: 'FOGO', emoji: '🐗', hp: 140, atk: 4,
            entry: 11000, gold: 17000, xp: 3500,
            lore: 'No sertão sem lua, passos pesados aparecem antes da criatura. A Besta-Fera é um presságio que tomou corpo: fome, medo e calor reunidos numa forma que atravessa a poeira sem deixar pegadas.',
            adaptation: 'A Besta-Fera tem versões regionais distintas; esta é uma interpretação fantástica do jogo para o sertão.',
            skills: [
                ['investida_diagonal', 'Investida da Fome', 'O chefe avança imediatamente por uma rota diagonal que atravessa a arena.', 'instant'],
                ['la_energizada', 'Varredura do Sertão', 'Marca os pontos dos projéteis diagonais; saia das casas antes do próximo turno do chefe.', 'telegraph'],
            ],
            assetSkills: ['besta_investida', 'besta_varredura'],
        },
        {
            id: 'pombero', rank: 4, name: 'Pombero', region: 'Mata Atlântica',
            title: 'A Mata que Escuta', element: 'AR', emoji: '🌿', hp: 165, atk: 5,
            entry: 14000, gold: 22000, xp: 4500,
            lore: 'Um assobio responde de dentro da mata, mas nunca vem do lugar esperado. Pombero conhece cada trilha e protege os animais; a corrupção transformou seu aviso em perseguição.',
            adaptation: 'Pombero pertence a tradições guarani de diversos territórios sul-americanos; sua presença aqui é uma adaptação narrativa.',
            skills: [
                ['raizes_estranguladoras', 'Raízes que Encontram', 'Marca o tile do herói; mover-se evita ser preso pelas raízes.', 'telegraph'],
                ['chamado_mata', 'Chamado da Mata', 'O assobio corta imediatamente duas colunas; o guardião também invoca um Caburé (até 2), que causa 30/40/50 de dano conforme a dificuldade e some depois de atacar.', 'instant'],
            ],
            assetSkills: ['pombero_raizes', 'pombero_assobio'],
        },
        {
            id: 'minhocao_pantanal', rank: 5, name: 'Minhocão do Pantanal', region: 'Pantanal',
            title: 'O Fundo que se Move', element: 'AGUA', emoji: '🐉', hp: 190, atk: 5,
            entry: 17000, gold: 27000, xp: 5500,
            lore: 'Algo comprido demais para caber no rio desloca o fundo inteiro. O Minhocão rompe barrancos, afunda troncos e faz a água subir onde antes havia campo.',
            adaptation: 'Adaptação pantaneira inspirada em relatos históricos do Minhocão.',
            skills: [
                ['voo_rasante', 'O Fundo se Ergue', 'Marca o pouso 2×2 antes de o chefe irromper naquela posição.', 'telegraph'],
                ['sopro_tempestade', 'Cheia de Margem a Margem', 'A cheia atinge imediatamente duas linhas da arena e revolta esses tiles.', 'instant'],
            ],
            assetSkills: ['minhocao_fundo', 'minhocao_cheia'],
        },
        {
            id: 'minuano', rank: 6, name: 'Minuano', region: 'Pampas',
            title: 'O Vento que Não Dorme', element: 'AR', emoji: '🌬️', hp: 215, atk: 6,
            entry: 20000, gold: 32000, xp: 6500,
            lore: 'O vento frio que desce sobre os campos ganha forma quando uma frente de Anhangá aprisiona o horizonte. A vitória dissipa a tempestade e devolve o céu ao campo.',
            adaptation: 'Personificação fantástica de um vento regional, criada para a Raid.',
            skills: [
                ['salto_solar', 'Frente de Duas Lâminas', 'O pouso 2×2 do salto é marcado antes da queda.', 'telegraph'],
                ['clarao_cegante', 'Geada em Faixa', 'Duas diagonais de vento gelado cruzam a arena imediatamente.', 'instant'],
            ],
            assetSkills: ['minuano_frente', 'minuano_geada'],
        },
        {
            id: 'guajara', rank: 7, name: 'Guajará', region: 'Costa e mangue',
            title: 'A Maré sem Rosto', element: 'AGUA', emoji: '🦀', hp: 245, atk: 6,
            entry: 23000, gold: 38000, xp: 8000,
            lore: 'No encontro entre rio e mar, uma sombra cresce sob as raízes do mangue. Braços de água puxam barcos, raízes prendem os caminhos e o sal invade a terra doce.',
            adaptation: 'Interpretação de jogo inspirada no imaginário costeiro amazônico; os poderes são criações para esta Raid.',
            skills: [
                ['colheita_sombria', 'Voragem do Mangue', 'A maré marca uma área 3×3 no tile atual do herói; saia para escapar.', 'telegraph'],
                ['legado_filhos', 'Guardiões das Raízes', 'Duas linhas e duas colunas de água e raízes golpeiam imediatamente.', 'instant'],
            ],
            assetSkills: ['guajara_mare', 'guajara_voragem'],
        },
    ];

    const SKILL_SOURCES = {
        sete_cabecas: 'teju_jagua',
        ima_almas: 'teju_jagua',
        bico_arco_iris: 'mboi_tui',
        inundacao: 'mboi_tui',
        voo_rasante: 'monai',
        sopro_tempestade: 'monai',
        salto_solar: 'jasy_jatere',
        clarao_cegante: 'jasy_jatere',
        raizes_estranguladoras: 'kurupi',
        chamado_mata: 'kurupi',
        investida_diagonal: 'ao_ao',
        la_energizada: 'ao_ao',
        colheita_sombria: 'luison',
        legado_filhos: 'luison',
    };

    function safe(value) {
        return String(value ?? '').replace(/[&<>"']/g, char => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
        })[char]);
    }

    // Dano base das skills que antes causavam 1 fixo.
    // v362: a dificuldade soma +0/+1/+2 internos (+10/+20 exibidos)
    // => 2/3/4 e 4/5/6 internos (20/30/40 e 40/50/60 exibidos).
    const DANO_BASE_RAID = {
        sete_cabecas: 2, ima_almas: 2, inundacao: 2,
        raizes_estranguladoras: 2, la_energizada: 2,
        colheita_sombria: 2, legado_filhos: 2,
        chamado_mata: 4,
    };

    function cloneSkill(id, name, text, element, timing) {
        const sourceConfig = window.STORY_RAID_CONFIG[SKILL_SOURCES[id]];
        const source = sourceConfig?.skills?.find(skill => skill.id === id);
        if (!source) throw new Error(`A habilidade Raid existente "${id}" não foi encontrada.`);
        return {
            ...source,
            nome: name,
            descricao: text,
            elementoPerigo: element,
            _raidTelegraph: timing === 'telegraph',
            danoBase: DANO_BASE_RAID[id],
        };
    }

    function installConfigsAndAssets() {
        if (!window.STORY_RAID_CONFIG || !window.RAID_SPRITES || !window.RAID_EMOJIS) {
            throw new Error('O motor Raid V5 precisa ser carregado antes dos encontros regionais.');
        }

        RAID_DATA.forEach(raid => {
            const asset = window.A_RAID_ASSETS?.bosses?.[raid.id] || {};
            window.RAID_SPRITES[raid.id] = asset.sprite || '';
            window.RAID_EMOJIS[raid.id] = asset.emoji || raid.emoji;
            window.STORY_RAID_CONFIG[raid.id] = {
                id: raid.id,
                nome: raid.name,
                titulo: raid.title,
                elemento: raid.element,
                descricao: raid.lore,
                hp: raid.hp,
                atk: raid.atk,
                size: 2,
                custoEntrada: raid.entry,
                recompensaOuro: raid.gold,
                recompensaXP: raid.xp,
                desbloqueiaComAto: 1,
                skills: raid.skills.map(([id, name, text, timing]) =>
                    cloneSkill(id, name, text, raid.element, timing)
                ),
            };
        });

        const skillHandler = {
            sete_cabecas: 'raid_teju_sete_cabecas',
            ima_almas: 'raid_teju_ima_almas',
            bico_arco_iris: 'raid_mboi_bico_arco_iris',
            inundacao: 'raid_mboi_inundacao',
            voo_rasante: 'raid_monai_voo_rasante',
            sopro_tempestade: 'raid_monai_sopro_tempestade',
            salto_solar: 'raid_jasy_salto_solar',
            clarao_cegante: 'raid_jasy_clarao_cegante',
            raizes_estranguladoras: 'raid_kurupi_raizes_estranguladoras',
            chamado_mata: 'raid_kurupi_chamado_mata',
            investida_diagonal: 'raid_aoao_investida_diagonal',
            la_energizada: 'raid_aoao_la_energizada',
            colheita_sombria: 'raid_luison_colheita_sombria',
            legado_filhos: 'raid_luison_legado_filhos',
        };
        RAID_DATA.forEach(raid => {
            raid.skills.forEach(([id], index) => {
                const asset = window.A_RAID_ASSETS?.skills?.[raid.assetSkills[index]] || {};
                const handler = skillHandler[id];
                if (handler && asset.sound) window.RAID_SKILL_SOUNDS[handler] = asset.sound;
            });
        });
    }

    function weekKey() {
        const date = new Date();
        const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
        return `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;
    }

    function unlockedHeroes() {
        const source = STORY_PROGRESS.unlockedHeroesStory || STORY_PROGRESS.selectedHeroes || [];
        return [...new Set(source)].filter(heroClass => STORY_HERO_CLASSES[heroClass]);
    }

    function selectedHero() {
        const selected = STORY_PROGRESS.selectedHeroes?.[0];
        return selected && unlockedHeroes().includes(selected) ? selected : null;
    }

    function costFor(raid, difficulty) {
        return Math.round(raid.entry * DIFFICULTIES[difficulty].cost);
    }

    function installRegionalStyles() {
        if (document.getElementById('regionalRaidStyle')) return;
        const style = document.createElement('style');
        style.id = 'regionalRaidStyle';
        style.textContent = `
            .raid-selecao-container {
                box-sizing: border-box;
                width: min(1200px, calc(100% - 24px));
                max-width: 1200px;
                margin: 24px auto;
                padding: 24px;
                background: linear-gradient(180deg, rgba(42,31,16,.97), rgba(20,14,8,.98));
                border: 2px solid #6a5024;
                border-radius: 12px;
                box-shadow: 0 12px 40px rgba(0,0,0,.7), 0 0 24px rgba(201,162,39,.12);
            }
            .raid-selecao-container > .story-header { margin-bottom: 22px; }
            .raid-selecao-container .story-subtitle { color: #c8b787; }
            .raid-preparation-panel {
                box-sizing: border-box;
                width: 100%;
                max-width: 900px;
                margin: 20px auto;
                padding: 0 22px 22px;
            }
            .raid-preparation-panel > .story-title { padding: 20px 12px 4px; text-align: center; }
            .raid-preparation-panel > p { color: #c8b787; text-align: center; line-height: 1.5; }
            .raid-preparation-panel .raid-modal-stats {
                grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
                padding: 12px 0;
                border-bottom: 0;
            }
            .raid-preparation-panel .raid-modal-stat {
                color: #e8dcc4;
                border: 1px solid rgba(230,126,34,.22);
            }
            .raid-preparation-panel select {
                box-sizing: border-box;
                width: 100%;
                margin-top: 8px;
                padding: 9px 10px;
                color: #fff5dc;
                background: #1a1208;
                border: 1px solid #8a6a2e;
                border-radius: 5px;
                font: 700 .9rem 'Cinzel', serif;
            }
            .raid-selected-hero {
                width: fit-content;
                margin: 8px auto 16px;
                padding: 10px 18px;
                color: #fff5dc;
                background: rgba(107,163,92,.12);
                border: 1px solid rgba(138,192,112,.55);
                border-radius: 6px;
                font: 700 .95rem 'Cinzel', serif;
                text-align: center;
            }
            #regionalRaidPrice {
                color: #e8b923;
                font: 700 .95rem 'Cinzel', serif;
                text-align: center;
            }
            .raid-preparation-panel .raid-modal-btn {
                display: block;
                width: min(100%, 420px);
                margin: 14px auto 0;
                transition: transform .2s, box-shadow .2s, filter .2s;
            }
            .raid-preparation-panel .raid-modal-btn:hover:not(:disabled) {
                filter: brightness(1.15);
                transform: translateY(-2px);
                box-shadow: 0 6px 20px rgba(0,0,0,.6), 0 0 25px rgba(230,126,34,.45);
            }
            .raid-preparation-panel .raid-modal-btn:disabled {
                color: #8a7a52;
                background: #2a1f10;
                border-color: #514127;
                cursor: not-allowed;
                opacity: .7;
            }
            .event-hub-container {
                box-sizing: border-box;
                width: min(1050px, calc(100% - 24px));
                margin: 24px auto;
                padding: 28px;
                background: linear-gradient(180deg, rgba(42,31,16,.88), rgba(20,14,8,.92));
                border: 2px solid #6a5024;
                border-radius: 12px;
                box-shadow: 0 12px 40px rgba(0,0,0,.7), 0 0 24px rgba(201,162,39,.12);
            }
            .event-hub-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
                gap: 18px;
                margin: 24px 0;
            }
            .event-hub-card {
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 12px;
                min-height: 250px;
                padding: 22px 18px;
                text-align: center;
                color: #e8dcc4;
                background: linear-gradient(180deg, rgba(232,185,35,.1), transparent 45%), #1a1208;
                border: 1px solid #6a5024;
                border-radius: 9px;
            }
            .event-hub-icon { font-size: 3rem; }
            .event-hub-card h2 {
                margin: 0;
                color: #f0c75e;
                font: 700 1rem 'Cinzel Decorative', serif;
            }
            .event-hub-card p { margin: 0; color: #c8b787; line-height: 1.5; }
            .event-hub-card button {
                margin-top: auto;
                padding: 10px 18px;
                color: #fff5dc;
                background: linear-gradient(135deg, #8a6a2e, #4a3418);
                border: 1px solid #e8b923;
                border-radius: 5px;
                cursor: pointer;
                font: 700 .8rem 'Cinzel', serif;
                letter-spacing: 1px;
            }
            .event-hub-card button:hover { filter: brightness(1.15); }
            .raid-preparation-overlay {
                position: fixed;
                inset: 0;
                z-index: 10000;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 18px;
                overflow-y: auto;
                background: rgba(0,0,0,.82);
                backdrop-filter: blur(4px);
            }
            .raid-preparation-overlay .raid-preparation-panel {
                width: min(760px, 100%);
                max-height: calc(100vh - 36px);
                margin: auto;
                padding: 18px 22px 24px;
                overflow-y: auto;
                background: linear-gradient(180deg, #2a1f10, #100b06);
                border: 2px solid #c9a227;
                border-radius: 12px;
                box-shadow: 0 0 45px rgba(0,0,0,.85), 0 0 25px rgba(201,162,39,.2);
            }
            .raid-preparation-close {
                display: block;
                margin: 0 0 8px auto;
                padding: 7px 12px;
                color: #e8dcc4;
                background: #2a1f10;
                border: 1px solid #8a6a2e;
                border-radius: 4px;
                cursor: pointer;
                font: 700 .8rem 'Cinzel', serif;
            }
            #storyScreen.event-hub-destination .nacao-tabs-nav { display: none !important; }
            .raid-portal {
                box-sizing: border-box;
                width: min(900px, calc(100% - 24px));
                margin: 0 auto 22px;
                padding: 16px 20px;
                text-align: center;
                background: linear-gradient(180deg, rgba(230,126,34,.14), transparent 70%), rgba(26,18,8,.94);
                border: 2px solid #8a6a2e;
                border-radius: 10px;
                box-shadow: 0 6px 20px rgba(0,0,0,.45);
            }
            .raid-portal h2 {
                margin: 0 0 5px;
                color: #f0c75e;
                font: 700 1rem 'Cinzel Decorative', serif;
                letter-spacing: 1.5px;
            }
            .raid-portal p {
                margin: 0 0 12px;
                color: #c8b787;
                font: italic .95rem 'EB Garamond', serif;
            }
            .raid-portal-button {
                padding: 10px 22px;
                color: #fff5dc;
                background: linear-gradient(180deg, rgba(232,185,35,.25), transparent 45%), linear-gradient(135deg, #8a6a2e, #4a3418);
                border: 2px solid #e8b923;
                border-radius: 6px;
                cursor: pointer;
                font: 700 .85rem 'Cinzel', serif;
                letter-spacing: 1px;
                transition: transform .2s, box-shadow .2s, filter .2s;
            }
            .raid-portal-button:hover {
                filter: brightness(1.15);
                transform: translateY(-2px);
                box-shadow: 0 6px 18px rgba(0,0,0,.5), 0 0 20px rgba(232,185,35,.4);
            }
            @media (max-width: 600px) {
                .raid-selecao-container { width: calc(100% - 12px); margin: 6px auto; padding: 14px; }
                .raid-preparation-panel { padding: 0 12px 16px; }
                .raid-portal { width: calc(100% - 12px); padding: 14px 10px; }
                .event-hub-container { width: calc(100% - 12px); margin: 6px auto; padding: 18px 12px; }
                .raid-preparation-overlay { padding: 8px; }
                .raid-preparation-overlay .raid-preparation-panel { max-height: calc(100vh - 16px); padding: 12px; }
            }
        `;
        document.head.appendChild(style);
    }

    function renderMenu(selectedId) {
        const screen = document.getElementById('storyScreen');
        if (!screen) return;
        const selected = RAID_DATA.find(raid => raid.id === selectedId);
        const heroClass = selectedHero();
        const currentWeek = weekKey();
        const gold = STORY_PROGRESS.gold || 0;
        const cards = RAID_DATA.map(raid => {
            const attempt = STORY_PROGRESS.raidAttempts?.[raid.id];
            const used = attempt?.week === currentWeek;
            const asset = window.A_RAID_ASSETS?.bosses?.[raid.id] || {};
            const icon = window.raidIcon(raid.id, 'large');
            return `
                <article class="raid-card ${used ? 'used' : 'unlocked'}">
                    <div class="raid-card-header"><div class="raid-card-num">RAID ${String(raid.rank).padStart(2, '0')} · ${safe(raid.region)}</div><div class="raid-card-elem">${safe(raid.element)}</div></div>
                    <div class="raid-card-sprite">${icon || safe(asset.emoji || raid.emoji)}</div>
                    <div class="raid-card-name">${safe(raid.name)}</div>
                    <div class="raid-card-title">${safe(raid.title)}</div>
                    <div class="raid-card-desc">${safe(raid.lore)}</div>
                    <div class="raid-card-desc">${safe(raid.adaptation)}</div>
                    ${used ? `<div class="raid-locked-msg">Tentativa da semana usada · ${safe(DIFFICULTIES[attempt.difficulty]?.label || attempt.difficulty)}</div>` : `<button class="raid-btn solo" onclick="window.raidSoloSelect('${raid.id}')">⚔️ PREPARAR RAID</button>`}
                </article>`;
        }).join('');

        let preparation = '';
        if (selected) {
            const attemptUsed = STORY_PROGRESS.raidAttempts?.[selected.id]?.week === currentWeek;
            const heroName = heroClass
                ? STORY_HERO_CLASSES[heroClass].displayName || heroClass
                : '';
            preparation = `
                <div class="raid-preparation-overlay" onclick="window.raidSoloClosePreparation()">
                <section class="raid-modal-panel raid-preparation-panel" role="dialog" aria-modal="true" aria-label="Preparação da Raid" onclick="event.stopPropagation()">
                    <button class="raid-preparation-close" onclick="window.raidSoloClosePreparation()">✕ FECHAR</button>
                    <h2 class="story-title">${safe(selected.name)} — Preparação</h2>
                    <p>${safe(selected.lore)}</p><p><i>${safe(selected.adaptation)}</i></p>
                    <div class="raid-modal-stats">
                        ${selected.skills.map(([id, name, text, timing]) => `<div class="raid-modal-stat"><b>${safe(name)}</b><br><small>${timing === 'telegraph' ? 'TELEGRAFADA · área escapável' : 'IMEDIATA · ataque tradicional'}</small><br>${safe(text)}</div>`).join('')}
                    </div>
                    ${heroClass ? `
                        <div class="raid-selected-hero">🛡️ Herói selecionado na Oca: ${safe(heroName)}</div>
                        <div class="raid-modal-stats">
                            <label class="raid-modal-stat">Dificuldade<select id="regionalRaidDifficulty">${Object.entries(DIFFICULTIES).map(([id, data]) => `<option value="${id}">${data.label}</option>`).join('')}</select></label>
                        </div>
                        <p id="regionalRaidPrice"></p>
                        <button class="raid-modal-btn confirmar" ${attemptUsed ? 'disabled' : ''} onclick="window.raidSoloStart('${selected.id}')">⚔️ INICIAR ENCONTRO</button>
                        <button class="raid-modal-btn confirmar" ${attemptUsed ? 'disabled' : ''} onclick="window.raidSoloStartCoop('${selected.id}')">🎮 CRIAR SALA COOP</button>
                    ` : '<p>Selecione um herói desbloqueado na Oca antes de iniciar uma Raid.</p>'}
                </section>
                </div>`;
        }

        screen.innerHTML = `
            <div class="story-container raid-selecao-container">
                <div class="story-header">
                    <h1 class="story-title">🌎 AS SETE PROVAÇÕES</h1>
                    <p class="story-subtitle">O combate usa o tabuleiro e as ações já existentes. Habilidades marcam o perigo com um turno de antecedência para você poder escapar.</p>
                    <p>Uma tentativa semanal por Raid, compartilhada entre dificuldades. Ouro: <b>${gold.toLocaleString('pt-BR')}</b></p>
                </div>
                <div class="raid-grid-selecao">${cards}</div>
                <div class="story-footer"><button class="story-back-btn" onclick="window.renderEventosHubScreen()">← VOLTAR A EVENTOS</button></div>
            </div>
            ${preparation}`;
        screen.classList.add('active');
        screen.style.display = 'flex';

        const difficulty = document.getElementById('regionalRaidDifficulty');
        if (difficulty && selected) {
            const updatePrice = () => {
                const scale = DIFFICULTIES[difficulty.value];
                document.getElementById('regionalRaidPrice').textContent =
                    `Entrada: ${costFor(selected, difficulty.value).toLocaleString('pt-BR')} ouro · ` +
                    `Vitória: ${Math.round(selected.gold * scale.reward).toLocaleString('pt-BR')} ouro + ` +
                    `${Math.round(selected.xp * scale.reward).toLocaleString('pt-BR')} XP`;
            };
            difficulty.addEventListener('change', updatePrice);
            updatePrice();
        }
    }

    function startRaid(raidId) {
        const difficulty = document.getElementById('regionalRaidDifficulty')?.value;
        if (!difficulty || !selectedHero()) return;
        window._regionalRaidContext = true;
        window._regionalRaidRound = 0;
        window.raidIniciarSoloViaCoop(raidId, {
            difficulty,
        });
    }

    function startRaidCoop(raidId) {
        const difficulty = document.getElementById('regionalRaidDifficulty')?.value;
        const raid = RAID_DATA.find(item => item.id === raidId);
        if (!difficulty || !selectedHero() || !raid) return;
        if (typeof window.coopCriarSala !== 'function') {
            uiAviso('O modo cooperativo ainda não está disponível.');
            return;
        }
        window._regionalRaidContext = true;
        window._regionalRaidRound = 0;
        window.coopCriarSala(0, `Regional: ${raid.name}`, {
            type: 'raid-regional',
            raidId,
            difficulty,
            title: `${raid.name} — ${raid.title}`,
        });
    }

    function injectPortal() {
        const container = document.querySelector('#storyScreen .story-container');
        if (!container) return;
        let portal = container.querySelector('#regionalRaidPortal');
        if (!portal) {
            portal = document.createElement('section');
            portal.id = 'regionalRaidPortal';
            portal.className = 'raid-portal';
            portal.innerHTML = `
                <h2>⚔️ AS SETE PROVAÇÕES</h2>
                <p>Enfrente os sete guardiões regionais usando o combate Raid já existente.</p>
                <button class="raid-portal-button" onclick="window.raidSoloOpenMenu()">🌎 VER AS RAIDS</button>`;
        }
        const tabs = container.querySelector('.nacao-tabs-nav');
        const header = container.querySelector('.story-header');
        const anchor = tabs || header;
        if (anchor) anchor.insertAdjacentElement('afterend', portal);
        else container.prepend(portal);
    }

    function wrapEventScreen() {
        const original = window.renderEventoSemanalScreen;
        if (typeof original !== 'function' || original._regionalRaidsWrapped) return;
        const wrapped = function() {
            const result = original.apply(this, arguments);
            return result;
        };
        wrapped._regionalRaidsWrapped = true;
        window.renderEventoSemanalScreen = wrapped;
    }

    function renderEventsHub() {
        const screen = document.getElementById('storyScreen');
        if (!screen) return;
        window._eventHubRoute = 'hub';
        screen.classList.remove('event-hub-destination');

        // ⭐ Personalização via assets.js (A_EVENTOS_HUB)
        const hubCfg = window.A_EVENTOS_HUB || {};
        const hs = hubCfg.sprites || {}, he = hubCfg.emojis || {};
        const hubIcon = (key) => {
            const url = hs[key];
            if (url && String(url).trim() !== '') {
                // ⚠️ As aspas do style do <span> precisam de escape REAL (\\"),
                // senão fecham o atributo onerror e o emoji vaza como texto.
                const fallback = `<span style="font-size:3rem;">${he[key] || '?'}</span>`;
                const fallbackAttr = fallback.replace(/"/g, '&quot;');
                return `<img src="${url}" alt="${key}" style="width:64px;height:64px;object-fit:contain;filter:drop-shadow(0 2px 6px rgba(0,0,0,.6));" onerror="this.outerHTML='${fallbackAttr}'">`;
            }
            return `<span style="font-size:3rem;">${he[key] || '?'}</span>`;
        };

        // Fundo da tela (wide/mobile como nas outras sub-telas)
        // Prioridade: A_EVENTOS_HUB.background → INTERFACE_BACKGROUNDS.eventos → SPRITES_STORY.aldeia_eventos
        const bgCfg = hubCfg.background || {};
        const ifaceCfg = window.INTERFACE_BACKGROUNDS?.eventos || {};
        const cenarioFallback = (typeof SPRITES_STORY !== 'undefined' && SPRITES_STORY?.aldeia_eventos) || '';
        const isMob = window.matchMedia('(max-width: 700px)').matches || window.matchMedia('(orientation: portrait)').matches;
        const wideUrl = bgCfg.wide || ifaceCfg.wide || cenarioFallback || '';
        const mobileUrl = bgCfg.mobile || ifaceCfg.mobile || cenarioFallback || '';
        let bgUrl = isMob ? (mobileUrl || wideUrl) : (wideUrl || mobileUrl);
        screen.style.backgroundImage = '';
        screen.style.backgroundSize = '';
        screen.style.backgroundPosition = '';
        screen.style.backgroundRepeat = '';
        screen.style.backgroundColor = '';
        if (bgUrl && String(bgUrl).trim() !== '') {
            screen.style.backgroundImage = `linear-gradient(rgba(10,6,2,0.60), rgba(10,6,2,0.60)), url('${bgUrl}')`;
            screen.style.backgroundSize = 'cover, cover';
            screen.style.backgroundPosition = 'center, center';
            screen.style.backgroundRepeat = 'no-repeat, no-repeat';
            screen.style.backgroundColor = '#1a1208';
        }

        screen.innerHTML = `
            <div class="story-container event-hub-container">
                <div class="story-header">
                    <h1 class="story-title">🎉 EVENTOS</h1>
                    <p class="story-subtitle">Escolha um desafio para continuar sua jornada.</p>
                </div>
                <div class="event-hub-grid">
                    <article class="event-hub-card">
                        <div class="event-hub-icon">${hubIcon('nacoes')}</div>
                        <h2>SETE NAÇÕES</h2>
                        <p>Enfrente os panteões, avance pelas fases e reúna os fragmentos ancestrais.</p>
                        <button onclick="window.renderEventosHubDestination('nacoes')">ABRIR EVENTO</button>
                    </article>
                    <article class="event-hub-card">
                        <div class="event-hub-icon">${hubIcon('selados')}</div>
                        <h2>SETE SELADOS</h2>
                        <p>Enfrente o evento semanal, seus chefes e as provações do Pesadelo.</p>
                        <button onclick="window.renderEventosHubDestination('selados')">ABRIR EVENTO</button>
                    </article>
                    <article class="event-hub-card">
                        <div class="event-hub-icon">${hubIcon('raids')}</div>
                        <h2>RAIDS</h2>
                        <p>Prepare seu herói para enfrentar os guardiões regionais, sozinho ou em coop.</p>
                        <button onclick="window.raidSoloOpenMenu()">PREPARAR RAID</button>
                    </article>
                </div>
                <div class="story-footer"><button class="story-back-btn" onclick="renderAldeiaScreen()">← VOLTAR À ALDEIA</button></div>
            </div>`;
        screen.classList.add('active');
        screen.style.display = 'flex';

        // Reaplica o fundo depois que o innerHTML é montado
        // (alguns patches limpam o style da #storyScreen)
        if (bgUrl && String(bgUrl).trim() !== '') {
            const aplicar = () => {
                const s = document.getElementById('storyScreen');
                if (!s || !s.classList.contains('active')) return;
                if (!s.querySelector('.event-hub-container')) return;
                s.style.backgroundImage = `linear-gradient(rgba(10,6,2,0.60), rgba(10,6,2,0.60)), url('${bgUrl}')`;
                s.style.backgroundSize = 'cover, cover';
                s.style.backgroundPosition = 'center, center';
                s.style.backgroundRepeat = 'no-repeat, no-repeat';
                s.style.backgroundColor = '#1a1208';
            };
            setTimeout(aplicar, 0);
            setTimeout(aplicar, 120);
            setTimeout(aplicar, 400);
        }
    }

    function renderHubDestination(destination) {
        const screen = document.getElementById('storyScreen');
        if (!screen) return;
        window._eventHubRoute = destination;
        screen.classList.add('event-hub-destination');
        if (destination === 'nacoes') {
            if (typeof window.renderSeteNacoesScreen !== 'function') {
                throw new Error('A tela das Sete Nações não está disponível.');
            }
            window.renderSeteNacoesScreen();
            screen.classList.add('event-hub-destination');
            return;
        }
        if (destination === 'selados') {
            if (typeof window.renderSeteSeladosScreen !== 'function') {
                throw new Error('A tela dos Sete Selados não está disponível.');
            }
            window.renderSeteSeladosScreen();
            screen.classList.add('event-hub-destination');
            const backButton = screen.querySelector('.story-footer .story-back-btn');
            if (backButton) {
                backButton.textContent = '← VOLTAR A EVENTOS';
                backButton.setAttribute('onclick', 'window.renderEventosHubScreen()');
            }
        }
    }

    function closeRaidPreparation() {
        const overlay = document.querySelector('#storyScreen .raid-preparation-overlay');
        if (overlay) overlay.remove();
    }

    function registerRaidGear() {
        if (typeof STORY_WEAPONS === 'undefined' || typeof STORY_AMULETS === 'undefined') return;
        if (typeof STORY_MATERIALS !== 'undefined') {
            STORY_MATERIALS.essencia_sombria = STORY_MATERIALS.essencia_sombria || {
                id: 'essencia_sombria', name: 'Essência Sombria (Sete Selados)', emoji: '🌑',
            };
            STORY_MATERIALS.essencia_ancestral = STORY_MATERIALS.essencia_ancestral || {
                id: 'essencia_ancestral', name: 'Essência Ancestral (Sete Nações)', emoji: '🌎',
            };
        }
        const weaponTypes = {
            tacape: { name: 'Tacape', emoji: '🪓' },
            flecha: { name: 'Flecha', emoji: '🏹' },
            cajado: { name: 'Cajado', emoji: '🪄' },
        };
        RAID_DATA.forEach(raid => {
            Object.entries(weaponTypes).forEach(([type, data]) => {
                const id = `raid_${raid.id}_${type}`;
                STORY_WEAPONS[id] = {
                    id, nome: `${data.name} de ${raid.name}`, tipo: type, ato: 1,
                    atkBonus: 3 + raid.rank, custoOuro: 0, emoji: data.emoji,
                    sprite: window.A_RAID_ASSETS?.weapons?.[id] || '',
                    raidOnly: true, raidId: raid.id, elemento: raid.element,
                    elementoBonus: 2 + Math.ceil(raid.rank / 2),
                    receita: { raid_drop_unavailable: 1 },
                };
            });
            const id = `raid_${raid.id}_amuleto`;
            STORY_AMULETS[id] = {
                id, nome: `Amuleto de ${raid.name}`, ato: 1, custoOuro: 0,
                emoji: '🔮', sprite: window.A_RAID_ASSETS?.amulets?.[id] || '',
                raidOnly: true, raidId: raid.id,
                efeito: {
                    atkBonus: Math.ceil(raid.rank / 3),
                    hpBonus: raid.rank + 3,
                    healPerTurn: Math.floor((raid.rank + 1) / 2),
                    elementOverride: raid.element,
                },
                receita: { raid_drop_unavailable: 1 },
            };
        });
        if (typeof isWeaponAvailable === 'function') {
            const original = isWeaponAvailable;
            window.isWeaponAvailable = id =>
                STORY_WEAPONS[id]?.raidOnly
                    ? (STORY_PROGRESS.craftedWeapons || []).includes(id)
                    : original(id);
        }
        if (typeof isAmuletAvailable === 'function') {
            const original = isAmuletAvailable;
            window.isAmuletAvailable = id =>
                STORY_AMULETS[id]?.raidOnly
                    ? (STORY_PROGRESS.craftedAmulets || []).includes(id)
                    : original(id);
        }
    }

    function installRaidUpgradeCosts() {
        const original = window.getUpgradeCost;
        if (typeof original !== 'function' || original._regionalRaidCosts) return;

        const wrapped = function(uid) {
            const baseId = typeof window.getBaseId === 'function'
                ? window.getBaseId(uid)
                : String(uid || '').split('#')[0];
            const weapon = typeof window.getWeaponById === 'function'
                ? window.getWeaponById(uid) : null;
            const amulet = !weapon && typeof window.getAmuletById === 'function'
                ? window.getAmuletById(uid) : null;
            const item = weapon || amulet;

            if (!item?.raidOnly || !String(baseId || '').startsWith('raid_')) {
                return original.apply(this, arguments);
            }

            const tierAlvo = item.tier + 1;
            if (tierAlvo > (window.TIER_MAX || 2)) return null;
            const qtd = tierAlvo === 1 ? 500 : 5000;
            return {
                tipo: 'material',
                receita: {
                    essencia_sombria: qtd,
                    essencia_ancestral: qtd,
                },
                ouro: 0,
                tierAlvo,
                item,
            };
        };
        wrapped._regionalRaidCosts = true;
        window.getUpgradeCost = wrapped;
    }

    function installAmuletTurnHealing() {
        const original = window.switchConfig;
        if (typeof original !== 'function' || original._regionalAmuletHealing) return;

        const wrapped = function(idx) {
            const result = original.apply(this, arguments);
            // História/evento são tratados pelo hook principal em historia-sistemas.js;
            // este wrapper fica apenas como fallback para raids regionais solo.
            if (!window._raidMode) return result;
            if (window._pvpMode || window._coopMode) return result;

            const player = typeof players !== 'undefined' ? players[idx] : null;
            if (!player || player.dead) return result;

            const equipment = typeof window.getHeroEquipment === 'function'
                ? window.getHeroEquipment(player.class) : null;
            const amulet = player.equippedAmulet
                || (equipment?.amuleto && typeof window.getAmuletById === 'function'
                    ? window.getAmuletById(equipment.amuleto) : null);
            const heal = Number(amulet?.efeito?.healPerTurn) || 0;
            if (heal <= 0 || player.hp >= player.maxHp) return result;

            const turn = window._raidMode
                ? `raid:${window._regionalRaidRound || 0}`
                : `battle:${typeof RANKING !== 'undefined' ? RANKING.turns : 0}`;
            const turnKey = `${turn}:${idx}`;
            if (player._lastAmuletHealTurn === turnKey) return result;
            player._lastAmuletHealTurn = turnKey;

            const tier = Number(amulet?.tier)
                || (typeof window.getTierFromUid === 'function'
                    ? window.getTierFromUid(amulet?.uid || amulet?.id || equipment?.amuleto) : 0)
                || 0;
            const chance = [0.50, 0.60, 0.80][Math.max(0, Math.min(2, tier))];
            if (Math.random() >= chance) return result;

            const restored = Math.min(heal, player.maxHp - player.hp);
            player.hp += restored;
            if (typeof showHealEffect === 'function') {
                showHealEffect(player.x, player.y, restored);
            }
            if (typeof updateHeroCard === 'function') updateHeroCard();
            if (typeof addLog === 'function') {
                addLog(`💚 ${window.escapeHtmlEntidades(player.name)} recuperou ${restored} HP (${amulet?.nome || 'Amuleto'}).`);
            }
            return result;
        };
        wrapped._regionalAmuletHealing = true;
        window.switchConfig = wrapped;
    }

    function installRaidRoundTracking() {
        const original = window.raidAposTurnoSolo;
        if (typeof original !== 'function' || original._regionalRaidRoundTracking) return;

        const wrapped = async function() {
            const inCoop = (typeof coopRole !== 'undefined' && !!coopRole)
                || (typeof raidRole !== 'undefined' && !!raidRole);
            if (window._raidMode && !inCoop && Array.isArray(players)) {
                const hasNextHero = players.some((player, index) =>
                    index > currentPlayerIdx && !player.dead
                );
                if (!hasNextHero) {
                    window._regionalRaidRound = (window._regionalRaidRound || 0) + 1;
                }
            }
            return original.apply(this, arguments);
        };
        wrapped._regionalRaidRoundTracking = true;
        window.raidAposTurnoSolo = wrapped;
    }

    function grantRaidEquipment(config) {
        const difficultyId = STORY_PROGRESS.raidAttempts?.[config.id]?.difficulty || 'normal';
        const difficulty = DIFFICULTIES[difficultyId];
        if (!difficulty || Math.random() >= difficulty.drop) return null;

        const ownedWeapons = STORY_PROGRESS.craftedWeapons || [];
        const ownedAmulets = STORY_PROGRESS.craftedAmulets || [];
        const candidates = [
            ...['tacape', 'flecha', 'cajado']
                .map(type => `raid_${config.id}_${type}`)
                .filter(id => !ownedWeapons.includes(id)),
        ];
        const amuletId = `raid_${config.id}_amuleto`;
        if (!ownedAmulets.includes(amuletId)) candidates.push(amuletId);
        if (!candidates.length) return null;

        const id = candidates[Math.floor(Math.random() * candidates.length)];
        const isAmulet = id === amuletId;
        const owned = isAmulet ? STORY_PROGRESS.craftedAmulets : STORY_PROGRESS.craftedWeapons;
        if (!Array.isArray(owned)) {
            if (isAmulet) STORY_PROGRESS.craftedAmulets = [];
            else STORY_PROGRESS.craftedWeapons = [];
        }
        (isAmulet ? STORY_PROGRESS.craftedAmulets : STORY_PROGRESS.craftedWeapons).push(id);
        saveStoryProgress();

        const item = isAmulet ? STORY_AMULETS[id] : STORY_WEAPONS[id];
        return {
            nome: item.nome,
            emoji: item.emoji || '✨',
            sprite: item.sprite || '',
        };
    }

    window.raidSoloOpenMenu = () => renderMenu();
    window.raidSoloSelect = id => renderMenu(id);
    window.raidSoloClosePreparation = closeRaidPreparation;
    window.raidSoloStart = startRaid;
    window.raidSoloStartCoop = startRaidCoop;
    window.onRegionalRaidVictory = grantRaidEquipment;
    window.RAID_SOLO_CONFIG = RAID_DATA;
    window.RAID_SOLO_DIFFICULTIES = DIFFICULTIES;

    installConfigsAndAssets();
    installRegionalStyles();
    registerRaidGear();
    installRaidUpgradeCosts();
    installAmuletTurnHealing();
    installRaidRoundTracking();
    wrapEventScreen();
    window.renderSeteSeladosScreen = window.renderEventoSemanalScreen;
    window.renderEventosHubScreen = renderEventsHub;
    window.renderEventosHubDestination = renderHubDestination;
    window.renderEventoSemanalScreen = renderEventsHub;
    console.info('[Raid Regional] Sete encontros adaptados ao motor Raid V5.');
})();
