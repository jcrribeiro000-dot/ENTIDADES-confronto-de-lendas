// =================================================================
// identidade-visual.js — V367 (card da Oca organizado: amostra aprovada)
// V367: selo DIVINO inteiro na linha de topo, status em duas
// linhas, nível em selo, rodapé dividido stat11/Jackpot x Skin
// e badge de expedição no fluxo. Só CSS do card; grade e
// fluidez do V299 preservadas, nenhum observer/timer novo.
// -----------------------------------------------------------------
// identidade-visual.js — V299 (Oca celular: 2 fileiras cabendo na tela, sem rolagem lateral)
// -----------------------------------------------------------------
// V299 (correção do relato do Jonatan na Oca do celular): a grade
// de heróis tinha 2 fileiras, mas a segunda cortava e pedia
// rolagem lateral. Causa: repeat(2,1fr) sem minmax(0,...) deixa a
// coluna crescer pelo conteúdo mínimo do card (placa do nome,
// badge, botões), e os respiros de tela/painel comem a largura.
// Correção SÓ de CSS responsivo até 700px: colunas minmax(0,1fr),
// card/conteúdo com min-width:0 e max-width:100%, respiros menores.
// Wide intocado: segue 4 fileiras como aprovado. Reverter = bk/.
// -----------------------------------------------------------------
// V298 (correção do v297 a partir dos prints das Sete Nações):
// a treliça de cipó fica SÓ no painel externo/fundo da tela, onde
// ficou ótima. Todo card/caixa interno com texto vira placa SÓLIDA
// de madeira/casca, igual à placa do título "AS SETE NAÇÕES", para
// a letra não embaralhar com a trama. Cards de herói seguem
// tabuleta de casca. Reverter = bk/ do v297.
// -----------------------------------------------------------------
// SOMENTE visual: CSS, fundos e decoração do DOM já montado.
// Não altera mecânica, save, modos, elementos nem nomes da raiz
// (elemento ÁGUA continua ÁGUA em código e em tela).
// Não toca lógica de combate/coop/PvP/raid/torre: observa as telas
// reais e aplica a identidade aprovada:
//   • Hub de Eventos: moldura de madeira, cards altos com arte
//     própria e selo circular, botão-tábua
//   • Cada evento (Selados, Nações, Raids), atos e torre: painel
//     de madeira entalhada, cards de tábua com canto de folha
//   • Coop: clareira da fogueira | PvP: arena de totens
//   • Vitória: fundo do contexto (ato/evento/coop/PvP/torre),
//     placa de madeira, recompensa como oferenda, botão verde
//   • Derrota: vermelha, brasa, placa rachada
//   • Samaúma só na torre
// Telas finais cobertas (todos os construtores):
//   story-result (ato/coop), victory-panel (evento/raid/PvP/arcade),
//   nacaoVictoryOverlay (Nações), torreOverlay (fim de run)
// =================================================================
(function identidadeVisualV299() {
    if (window._identidadeVisualV299) return;
    window._identidadeVisualV299 = true;

    var CFG = window.A_IDENTIDADE || {};
    var IMG = 'assets/img/';
    var nacaoBg = (window.A_NACAO_BACKGROUNDS && window.A_NACAO_BACKGROUNDS.evento) || {};
    var arte = {
        // v297: fundo de cada evento, nada de arte genérica
        nacoes: CFG.arteNacoes || nacaoBg.desktop || IMG + 'T1TsRdi.webp',
        selados: CFG.arteSelados || IMG + 'fundo-selados.webp',
        seladosMobile: CFG.fundoSeladosMobile || IMG + 'fundo-selados-mobile.webp',
        raids: CFG.arteRaids || IMG + 'fundo-raids.webp',
        raidsMobile: CFG.fundoRaidsMobile || IMG + 'fundo-raids-mobile.webp',
        madeira: CFG.texturaMadeira || IMG + 'textura-madeira.webp',
        coop: CFG.fundoCoop || IMG + 'fundo-coop-clareira.webp',
        pvp: CFG.fundoPvp || IMG + 'fundo-pvp-arena.webp',
        vitoriaMata: CFG.fundoVitoriaMata || IMG + 'fundo-vitoria-mata.webp',
        vitoriaEvento: CFG.fundoVitoriaEvento || IMG + 'fundo-vitoria-evento.webp',
        derrota: CFG.fundoDerrota || IMG + 'fundo-derrota-vermelha.webp',
        torre: (window.A_TORRE && window.A_TORRE.background &&
            (window.A_TORRE.background.wide || window.A_TORRE.background.mobile)) ||
            IMG + 'fundo-torre-samauma.webp'
    };
    var modoLeve = function () {
        return document.documentElement.classList.contains('modo-leve') ||
            (typeof window.modoLeveAtivo === 'function' && window.modoLeveAtivo());
    };

    // ---------------------------------------------------------------
    // CSS — identidade das amostras: madeira, tábua, selo, oferenda
    // ---------------------------------------------------------------
    var css = [
    ':root{--idv-madeira:url("' + arte.madeira + '")}',
    // ===== base madeira =====
    '.idv-placa{background:linear-gradient(180deg,rgba(255,238,200,.14),transparent 40%),linear-gradient(180deg,#6b4a24,#4a3013 55%,#33200c),var(--idv-madeira);background-size:auto,auto,110px auto;border:3px solid #2c1c08;outline:2px solid rgba(217,169,46,.55);outline-offset:-7px;border-radius:6px;box-shadow:0 10px 30px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,235,190,.25)}',
    // ===== HUB DE EVENTOS =====
    '#storyScreen .event-hub-container{width:min(1180px,calc(100% - 16px))!important;margin:14px auto!important;padding:26px 26px 20px!important;background:linear-gradient(180deg,rgba(46,30,14,.94),rgba(24,15,7,.97)),var(--idv-madeira)!important;background-size:auto,150px auto!important;border:4px solid #2c1c08!important;outline:2px solid rgba(217,169,46,.5);outline-offset:-9px;border-radius:10px!important;box-shadow:0 24px 70px rgba(0,0,0,.9),inset 0 0 90px rgba(0,0,0,.65)!important}',
    '#storyScreen .event-hub-container .story-header{text-align:center;margin-bottom:6px}',
    '#storyScreen .event-hub-container .story-title{display:inline-block;padding:12px 44px;font-size:2.1rem!important;color:#f7e3b0!important;letter-spacing:5px!important;background:linear-gradient(180deg,rgba(255,238,200,.16),transparent 40%),linear-gradient(180deg,#6b4a24,#452b10 60%,#2e1c08),var(--idv-madeira);background-size:auto,auto,110px auto;border:3px solid #241605;outline:2px solid rgba(217,169,46,.6);outline-offset:-7px;border-radius:6px;box-shadow:0 8px 24px rgba(0,0,0,.7);text-shadow:0 2px 0 rgba(0,0,0,.7),0 0 22px rgba(232,185,35,.35)!important}',
    '#storyScreen .event-hub-container .story-subtitle{color:#e6d3a3!important;font-style:italic;margin-top:12px!important}',
    '#storyScreen .event-hub-grid{grid-template-columns:repeat(4,1fr)!important;gap:16px!important;margin:20px 0 8px!important}',
    '@media(max-width:900px){#storyScreen .event-hub-grid{grid-template-columns:repeat(2,1fr)!important}}',
    '@media(max-width:520px){#storyScreen .event-hub-grid{grid-template-columns:1fr!important}#storyScreen .event-hub-container{padding:18px 14px!important}#storyScreen .event-hub-container .story-title{font-size:1.5rem!important;padding:10px 22px}}',
    '#storyScreen .event-hub-card{position:relative;padding:0 0 16px!important;min-height:430px!important;gap:10px!important;overflow:hidden;background:linear-gradient(180deg,#3a2812,#211507 70%)!important;border:3px solid #2c1c08!important;outline:1px solid rgba(217,169,46,.45);outline-offset:-6px;border-radius:8px 8px 26px 8px!important;box-shadow:0 14px 34px rgba(0,0,0,.8),inset 0 0 40px rgba(0,0,0,.5)!important;transition:transform .25s,box-shadow .25s}',
    '#storyScreen .event-hub-card:hover{transform:translateY(-5px);box-shadow:0 22px 44px rgba(0,0,0,.9),0 0 34px rgba(217,169,46,.35)!important}',
    '.idv-card-arte{width:100%;height:225px;background-size:cover;background-position:center;position:relative;flex:none}',
    '.idv-card-arte::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,rgba(20,12,4,.92))}',
    '#storyScreen .event-hub-card .event-hub-icon{position:relative;z-index:2;margin-top:-46px;width:86px;height:86px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7a5626,#3a2812 70%);border:3px solid #d9a92e;box-shadow:0 6px 18px rgba(0,0,0,.8),inset 0 0 18px rgba(0,0,0,.6)}',
    '#storyScreen .event-hub-card .event-hub-icon img{width:62px!important;height:62px!important}',
    '#storyScreen .event-hub-card h2{font-size:1.15rem!important;letter-spacing:2px;color:#f3dfae!important;text-shadow:0 2px 0 rgba(0,0,0,.7);padding:0 10px}',
    '#storyScreen .event-hub-card p{color:#d8c493!important;padding:0 16px;font-size:.92rem}',
    '#storyScreen .event-hub-card button{margin:auto 16px 0!important;width:calc(100% - 32px);padding:13px 10px!important;font-size:.9rem!important;letter-spacing:2px;color:#fff3d6!important;background:linear-gradient(180deg,rgba(255,238,200,.18),transparent 40%),linear-gradient(180deg,#7a5626,#4a3013 60%,#33200c),var(--idv-madeira)!important;background-size:auto,auto,90px auto!important;border:2px solid #d9a92e!important;border-radius:5px!important;box-shadow:0 4px 0 #1e1204,0 10px 20px rgba(0,0,0,.6)!important;cursor:pointer}',
    '#storyScreen .event-hub-card button:active{transform:translateY(3px);box-shadow:0 1px 0 #1e1204!important}',
    // ===== TELAS DE CADA EVENTO / ATOS / RAID (story-container) =====
    '#storyScreen .story-container:not(.event-hub-container){background:linear-gradient(180deg,rgba(42,28,13,.93),rgba(22,14,6,.96)),var(--idv-madeira)!important;background-size:auto,150px auto!important;border:4px solid #2c1c08!important;outline:2px solid rgba(217,169,46,.45);outline-offset:-9px;border-radius:10px!important;box-shadow:0 24px 70px rgba(0,0,0,.9),inset 0 0 90px rgba(0,0,0,.6)!important}',
    '#storyScreen .story-container:not(.event-hub-container) .story-title{display:inline-block;padding:10px 36px;color:#f7e3b0!important;background:linear-gradient(180deg,rgba(255,238,200,.15),transparent 40%),linear-gradient(180deg,#6b4a24,#452b10 60%,#2e1c08),var(--idv-madeira);background-size:auto,auto,110px auto;border:3px solid #241605;outline:2px solid rgba(217,169,46,.55);outline-offset:-7px;border-radius:6px;box-shadow:0 8px 24px rgba(0,0,0,.7);text-shadow:0 2px 0 rgba(0,0,0,.7)!important}',
    '#storyScreen .story-header{text-align:center}',
    // cards de cada tela: tábua com canto de folha
    '#storyScreen .evento-card,#storyScreen .nacao-card,#storyScreen .raid-card,#storyScreen .story-chapter-card,#storyScreen .story-phase-card,#storyScreen .torre-card,#storyScreen .torre-dupla-card{background:linear-gradient(180deg,rgba(232,185,35,.08),transparent 35%),linear-gradient(180deg,#3d2a13,#201405 75%),var(--idv-madeira)!important;background-size:auto,auto,120px auto!important;border:3px solid #2c1c08!important;outline:1px solid rgba(217,169,46,.4);outline-offset:-6px;border-radius:8px 8px 24px 8px!important;box-shadow:0 12px 30px rgba(0,0,0,.75),inset 0 0 36px rgba(0,0,0,.5)!important}',
    '#storyScreen .evento-card-sprite,#storyScreen .nacao-card-sprite,#storyScreen .raid-card-sprite,#storyScreen .story-chapter-cover,#storyScreen .story-phase-bg{background:radial-gradient(ellipse at 50% 65%,rgba(217,169,46,.28),transparent 65%),linear-gradient(180deg,rgba(10,20,8,.55),rgba(10,6,2,.85))!important;border-bottom:2px solid rgba(217,169,46,.45)!important;padding:18px 8px!important}',
    '#storyScreen .evento-lore-box,#storyScreen .nacao-lore-box,#storyScreen .evento-pesadelo-banner,#storyScreen .nacao-pesadelo-banner,#storyScreen .evento-progresso-fragmentos,#storyScreen .nacao-progresso-fragmentos{background:linear-gradient(180deg,rgba(58,40,18,.92),rgba(30,19,8,.95)),var(--idv-madeira)!important;background-size:auto,120px auto!important;border:2px solid #6a4a22!important;border-radius:8px 8px 20px 8px!important;box-shadow:inset 0 0 30px rgba(0,0,0,.55)}',
    '#storyScreen .evento-card-btn,#storyScreen .nacao-card-btn,#storyScreen .evento-pesadelo-btn,#storyScreen .nacao-pesadelo-btn,#storyScreen .raid-card-actions button,#storyScreen .story-back-btn,#storyScreen .torre-btn{background:linear-gradient(180deg,rgba(255,238,200,.16),transparent 40%),linear-gradient(180deg,#7a5626,#4a3013 60%,#33200c),var(--idv-madeira)!important;background-size:auto,auto,90px auto!important;border:2px solid #d9a92e!important;border-radius:5px!important;color:#fff3d6!important;box-shadow:0 4px 0 #1e1204,0 10px 20px rgba(0,0,0,.55)!important;letter-spacing:1.5px}',
    '#storyScreen .evento-card-btn:active,#storyScreen .nacao-card-btn:active,#storyScreen .story-back-btn:active{transform:translateY(3px);box-shadow:0 1px 0 #1e1204!important}',
    '#storyScreen .nacao-tab-btn{background:linear-gradient(180deg,#4a3013,#2c1c08)!important;border:2px solid #6a4a22!important;color:#d8c493!important;border-radius:6px 6px 0 0!important}',
    '#storyScreen .nacao-tab-btn.active{background:linear-gradient(180deg,#7a5626,#4a3013),var(--idv-madeira)!important;background-size:auto,90px auto!important;border-color:#d9a92e!important;color:#fff3d6!important}',
    // ===== COOP / PVP (painéis) =====
    '.coop-painel-overlay.idv-coop{background:linear-gradient(rgba(14,9,3,.55),rgba(10,6,2,.82)),url("' + arte.coop + '") center/cover no-repeat!important}',
    '.coop-painel-overlay.idv-pvp{background:linear-gradient(rgba(20,8,3,.5),rgba(12,4,2,.85)),url("' + arte.pvp + '") center/cover no-repeat!important}',
    '.coop-painel-overlay{position:fixed;inset:0;z-index:20000;display:flex;align-items:flex-start;justify-content:center;padding:20px;overflow-y:auto}',
    '.coop-painel-overlay .coop-painel-container{max-width:860px;width:100%;margin:auto;padding-bottom:18px}',
    '.coop-painel-overlay .coop-painel-header{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:20px 24px;border-bottom:2px solid rgba(217,169,46,.45)}',
    '.coop-painel-overlay .coop-painel-subtitle,.coop-painel-overlay .coop-painel-section{padding:14px 24px}',
    '.coop-painel-overlay .coop-card{padding:16px 18px;margin-bottom:12px}',
    '.coop-painel-overlay .coop-painel-container{background:linear-gradient(180deg,rgba(44,29,13,.94),rgba(23,15,7,.97)),var(--idv-madeira)!important;background-size:auto,150px auto!important;border:4px solid #2c1c08!important;outline:2px solid rgba(217,169,46,.5);outline-offset:-9px;border-radius:10px!important;box-shadow:0 24px 70px rgba(0,0,0,.92),inset 0 0 80px rgba(0,0,0,.6)!important}',
    '.coop-painel-overlay .coop-painel-header h2{color:#f7e3b0!important;letter-spacing:3px;text-shadow:0 2px 0 rgba(0,0,0,.7),0 0 20px rgba(255,170,60,.4)}',
    '.coop-painel-overlay .coop-card{background:linear-gradient(180deg,#3d2a13,#201405),var(--idv-madeira)!important;background-size:auto,120px auto!important;border:2px solid #6a4a22!important;border-radius:8px 8px 20px 8px!important;box-shadow:0 10px 26px rgba(0,0,0,.7)}',
    '.coop-painel-overlay .coop-btn-coop,.coop-painel-overlay .coop-painel-close{background:linear-gradient(180deg,rgba(255,238,200,.16),transparent 40%),linear-gradient(180deg,#7a5626,#4a3013 60%,#33200c),var(--idv-madeira)!important;background-size:auto,auto,90px auto!important;border:2px solid #d9a92e!important;color:#fff3d6!important;border-radius:5px!important;box-shadow:0 4px 0 #1e1204}',
    // ===== VITÓRIA / DERROTA — todos os construtores =====
    '.story-result-overlay,#gameOverlay.active,#nacaoVictoryOverlay{background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important}',
    '.story-result-panel,.victory-panel{border:4px solid #2c1c08!important;outline:2px solid rgba(217,169,46,.6);outline-offset:-9px;border-radius:10px 10px 30px 10px!important;background:linear-gradient(180deg,rgba(52,36,16,.92),rgba(26,17,8,.96)),var(--idv-madeira)!important;background-size:auto,150px auto!important;box-shadow:0 28px 80px rgba(0,0,0,.95),0 0 90px rgba(232,185,35,.3),inset 0 0 80px rgba(0,0,0,.6)!important;overflow:hidden}',
    '.story-result-panel.defeat,.victory-panel.defeat{outline-color:rgba(220,60,40,.65);background:linear-gradient(180deg,rgba(74,20,14,.93),rgba(34,8,6,.97)),var(--idv-madeira)!important;background-size:auto,150px auto!important;box-shadow:0 28px 80px rgba(0,0,0,.95),0 0 90px rgba(220,50,30,.4),inset 0 0 90px rgba(0,0,0,.7)!important}',
    '.story-result-scroll-top,.victory-scroll-top{background:linear-gradient(180deg,rgba(255,238,200,.2),transparent 40%),linear-gradient(180deg,#7a5626,#4f3514 60%,#33200c),var(--idv-madeira)!important;background-size:auto,auto,110px auto!important;border-bottom:3px solid #d9a92e!important;padding:22px 26px!important}',
    '.story-result-scroll-top.defeat,.victory-panel.defeat .victory-scroll-top{background:linear-gradient(180deg,rgba(255,150,110,.16),transparent 40%),linear-gradient(180deg,#5c1d12,#3a1009 60%,#240a05),var(--idv-madeira)!important;background-size:auto,auto,110px auto!important;border-bottom-color:#e04a2e!important}',
    '.story-result-title,.victory-title{color:#fff0c4!important;font-size:1.9rem!important;letter-spacing:3px;text-shadow:0 2px 0 rgba(0,0,0,.75),0 0 24px rgba(255,205,80,.65)!important}',
    '.story-result-title.defeat,.victory-title.defeat{color:#ffc4ae!important;text-shadow:0 2px 0 rgba(0,0,0,.8),0 0 26px rgba(255,60,35,.8)!important}',
    '.victory-boss-image-wrap{width:210px!important;height:210px!important}',
    '.victory-boss-image{width:185px!important;height:185px!important;filter:drop-shadow(0 0 26px rgba(232,185,35,.75))!important}',
    '.victory-panel.defeat .victory-boss-image{filter:drop-shadow(0 0 26px rgba(255,70,40,.7)) grayscale(.45)!important}',
    '.victory-boss-halo{background:radial-gradient(circle,rgba(255,240,190,.75) 0%,rgba(232,185,35,.45) 32%,rgba(232,185,35,.12) 60%,transparent 78%)!important}',
    // recompensa como oferenda: tiles de tábua
    '.victory-stats,.story-result-drops-grid{background:transparent!important;border:none!important}',
    '.victory-stat,.story-result-drop{background:linear-gradient(180deg,rgba(255,238,200,.12),transparent 40%),linear-gradient(180deg,#4f3514,#2c1c08),var(--idv-madeira)!important;background-size:auto,auto,90px auto!important;border:2px solid #d9a92e!important;border-radius:8px 8px 18px 8px!important;padding:14px 16px!important;box-shadow:0 10px 24px rgba(0,0,0,.7),inset 0 0 24px rgba(0,0,0,.5)}',
    '.victory-lore,.story-result-subtitle{color:#ecd9ab!important}',
    '.victory-btn,.story-result-btn{padding:15px 28px!important;border-radius:6px!important;letter-spacing:2px!important;background:linear-gradient(180deg,rgba(255,238,200,.16),transparent 40%),linear-gradient(180deg,#7a5626,#4a3013 60%,#33200c),var(--idv-madeira)!important;background-size:auto,auto,90px auto!important;border:2px solid #d9a92e!important;color:#fff3d6!important;box-shadow:0 5px 0 #1e1204,0 12px 24px rgba(0,0,0,.65)!important}',
    '.victory-btn:not(.secondary):not(.danger),.story-result-btn.primary{background:linear-gradient(180deg,rgba(220,255,200,.2),transparent 40%),linear-gradient(180deg,#3f7a34,#26521f 60%,#17350f)!important;border-color:#9ed67e!important;box-shadow:0 5px 0 #0d2008,0 12px 26px rgba(0,0,0,.65),0 0 26px rgba(120,200,90,.35)!important}',
    '.victory-panel.defeat .victory-btn,.story-result-panel.defeat .story-result-btn.primary{background:linear-gradient(180deg,rgba(255,190,160,.18),transparent 40%),linear-gradient(180deg,#8a2c1a,#571a0e 60%,#380f07)!important;border-color:#ff8a66!important;box-shadow:0 5px 0 #200603,0 12px 26px rgba(0,0,0,.7),0 0 26px rgba(255,70,40,.4)!important}',
    '.victory-btn:active,.story-result-btn:active{transform:translateY(3px);box-shadow:0 2px 0 #1e1204!important}',
    // Nações: painel inline -> madeira/oferenda
    '#nacaoVictoryOverlay>div{background:linear-gradient(180deg,rgba(52,36,16,.94),rgba(26,17,8,.97)),var(--idv-madeira)!important;background-size:auto,150px auto!important;border:4px solid #2c1c08!important;outline:2px solid rgba(217,169,46,.6);outline-offset:-9px;border-radius:10px 10px 30px 10px!important;box-shadow:0 28px 80px rgba(0,0,0,.95),0 0 90px rgba(232,185,35,.3)!important}',
    '#nacaoVictoryOverlay button{background:linear-gradient(180deg,rgba(220,255,200,.2),transparent 40%),linear-gradient(180deg,#3f7a34,#26521f 60%,#17350f)!important;border:2px solid #9ed67e!important;color:#f2ffe8!important;border-radius:6px!important;box-shadow:0 5px 0 #0d2008!important;letter-spacing:1.5px}',
    // Torre: samaúma é dela; fim de run na mesma placa
    '#torreOverlay .torre-titulo{display:inline-block;padding:12px 38px;color:#f7e3b0!important;background:linear-gradient(180deg,rgba(255,238,200,.15),transparent 40%),linear-gradient(180deg,#6b4a24,#452b10 60%,#2e1c08),var(--idv-madeira);background-size:auto,auto,110px auto;border:3px solid #241605;outline:2px solid rgba(217,169,46,.55);outline-offset:-7px;border-radius:6px;box-shadow:0 8px 24px rgba(0,0,0,.7)}',
    '#torreOverlay .torre-card{background:linear-gradient(180deg,rgba(52,36,16,.93),rgba(26,17,8,.96)),var(--idv-madeira)!important;background-size:auto,140px auto!important;border:3px solid #2c1c08!important;outline:1px solid rgba(217,169,46,.5);outline-offset:-6px;border-radius:8px 8px 24px 8px!important;box-shadow:0 14px 36px rgba(0,0,0,.85)}',
    '#torreOverlay .torre-btn{background:linear-gradient(180deg,rgba(255,238,200,.16),transparent 40%),linear-gradient(180deg,#7a5626,#4a3013 60%,#33200c),var(--idv-madeira)!important;background-size:auto,auto,90px auto!important;border:2px solid #d9a92e!important;color:#fff3d6!important;border-radius:5px!important;box-shadow:0 4px 0 #1e1204}',
// ===== V297 TRELIÇA DE CIPÓ (cesto indígena, sem vidro) =====
    // Trama diagonal cruzada + véu escuro translúcido: o fundo da
    // tela aparece por trás, a identidade fica, nada de blur/vidro.
    ':root{--idv-trelaca:repeating-linear-gradient(45deg,rgba(146,104,48,.5) 0 3px,transparent 3px 15px),repeating-linear-gradient(-45deg,rgba(104,72,32,.5) 0 3px,transparent 3px 15px),repeating-linear-gradient(0deg,rgba(217,169,46,.14) 0 1px,transparent 1px 15px)}',
    // painel EXTERNO apenas: hub, cada evento/atos/Oca, coop/PvP, vitória/derrota, Nações (torre: wrap, abaixo)
    '#storyScreen .event-hub-container,#storyScreen .story-container:not(.event-hub-container),.coop-painel-overlay .coop-painel-container,.story-result-panel,.victory-panel,#nacaoVictoryOverlay>div{background:var(--idv-trelaca),linear-gradient(180deg,rgba(38,26,12,.66),rgba(20,13,6,.74))!important;background-size:auto,auto,auto,auto!important}',
    // derrota: treliça em brasa, fundo vermelho aparecendo
    '.story-result-panel.defeat,.victory-panel.defeat{background:repeating-linear-gradient(45deg,rgba(190,74,44,.45) 0 3px,transparent 3px 15px),repeating-linear-gradient(-45deg,rgba(140,44,26,.45) 0 3px,transparent 3px 15px),linear-gradient(180deg,rgba(66,18,12,.7),rgba(30,8,6,.78))!important}',
    // ===== V298 CARD INTERNO SÓLIDO (placa do título) =====
    // Auditoria: hub, cada evento (Selados/Nações/Raids), atos,
    // Oca, coop, PvP, torre, vitória e derrota. Treliça NUNCA
    // dentro de card/caixa com texto: fundo opaco de madeira/
    // casca igual à placa "AS SETE NAÇÕES" do print aprovado.
    ':root{--idv-placa-solida:linear-gradient(180deg,rgba(255,238,200,.14),transparent 40%),linear-gradient(180deg,#5d3f1c,#3d2810 55%,#261806),var(--idv-madeira)}',
    '#storyScreen .event-hub-card,#storyScreen .evento-card,#storyScreen .nacao-card,#storyScreen .raid-card,#storyScreen .story-chapter-card,#storyScreen .story-phase-card,#storyScreen .evento-fase-card,#storyScreen .nacao-fase-card,#storyScreen .evento-shop-card,#storyScreen .nacao-shop-card,#storyScreen .raid-forja-card,.coop-painel-overlay .coop-card{background:var(--idv-placa-solida)!important;background-size:auto,auto,120px auto!important;border:3px solid #241605!important;outline:1px solid rgba(217,169,46,.5);outline-offset:-6px;box-shadow:0 12px 30px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,235,190,.22),inset 0 -16px 30px rgba(0,0,0,.5)!important}',
    // caixas de texto/lore/progresso/banner e oferenda: sólidas
    '#storyScreen .evento-lore-box,#storyScreen .nacao-lore-box,#storyScreen .evento-pesadelo-banner,#storyScreen .nacao-pesadelo-banner,#storyScreen .evento-progresso-fragmentos,#storyScreen .nacao-progresso-fragmentos,.victory-stat,.story-result-drop{background:var(--idv-placa-solida)!important;background-size:auto,auto,110px auto!important;border:2px solid #241605!important;outline:1px solid rgba(217,169,46,.45);outline-offset:-5px;box-shadow:0 10px 24px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,235,190,.2)!important}',
    // derrota: oferenda/stat em placa sólida de brasa (sem trama)
    '.victory-panel.defeat .victory-stat,.story-result-panel.defeat .story-result-drop{background:linear-gradient(180deg,rgba(255,170,130,.14),transparent 40%),linear-gradient(180deg,#5c1d12,#381008 60%,#220a05),var(--idv-madeira)!important;background-size:auto,auto,110px auto!important;outline-color:rgba(224,74,46,.55)}',
    // torre: treliça sobe para o painel externo (wrap); cards,
    // dupla, herói, silhueta, sinergia, aviso e badge sólidos.
    // torre-carta mantém raridade, já opaca.
    '#torreOverlay .torre-wrap{background:var(--idv-trelaca),linear-gradient(180deg,rgba(24,34,18,.62),rgba(12,20,10,.72));border:4px solid #2c1c08;outline:2px solid rgba(217,169,46,.45);outline-offset:-9px;border-radius:10px;box-shadow:0 24px 70px rgba(0,0,0,.85),inset 0 0 90px rgba(0,0,0,.55);margin-top:14px;margin-bottom:14px}',
    '#torreOverlay .torre-card,#torreOverlay .torre-dupla-card,#torreOverlay .torre-heroi,#torreOverlay .torre-silh,#torreOverlay .torre-sinergia,#torreOverlay .torre-aviso,#torreOverlay .torre-badge{background:var(--idv-placa-solida)!important;background-size:auto,auto,120px auto!important;border:3px solid #241605!important;outline:1px solid rgba(217,169,46,.45);outline-offset:-6px;box-shadow:0 12px 30px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,235,190,.2)!important}',
    '#torreOverlay .torre-heroi.sel{outline:3px solid #f3c94e;outline-offset:-6px}',
    '#torreOverlay .torre-silh{border-style:dashed!important}',
    // texto solto sobre a treliça do painel externo (subtítulo,
    // lore da vitória/derrota, coop): placa sólida atrás da letra
    '#storyScreen .story-subtitle,.coop-painel-overlay .coop-painel-subtitle,.victory-lore,.story-result-subtitle{background:var(--idv-placa-solida);background-size:auto,auto,110px auto;border:2px solid #241605;outline:1px solid rgba(217,169,46,.4);outline-offset:-5px;border-radius:6px 6px 16px 6px;padding:10px 18px!important;box-shadow:0 8px 22px rgba(0,0,0,.7);text-shadow:0 1px 2px rgba(0,0,0,.9)}',
    '#storyScreen .evento-banner,#storyScreen .raid-banner,.coop-banner{background:var(--idv-placa-solida)!important;background-size:auto,auto,110px auto!important}',
    '#torreOverlay .torre-sub{background:var(--idv-placa-solida);background-size:auto,auto,110px auto;border:2px solid #241605;outline:1px solid rgba(217,169,46,.4);outline-offset:-5px;border-radius:6px 6px 16px 6px;padding:10px 18px;box-shadow:0 8px 22px rgba(0,0,0,.7)}',
    '.coop-painel-overlay .coop-painel-section-title{text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 12px rgba(0,0,0,.8)}',
    '.victory-panel.defeat .victory-lore,.story-result-panel.defeat .story-result-subtitle{background:linear-gradient(180deg,rgba(255,170,130,.12),transparent 40%),linear-gradient(180deg,#5c1d12,#381008 60%,#220a05),var(--idv-madeira);background-size:auto,auto,110px auto;outline-color:rgba(224,74,46,.5)}',
    // ===== V297 CARDS DE HERÓI: TABULETA DE CASCA =====
    // Oca, seleção de evento, ritual e dupla da torre: sulcos
    // verticais de casca sobre a madeira, borda grossa, canto de
    // folha, nome em placa. Selecionado/bloqueado preservados.
    '.story-hero-card,.ritual-card{background:repeating-linear-gradient(90deg,rgba(0,0,0,.38) 0 2px,transparent 2px 9px,rgba(255,220,160,.09) 9px 11px,transparent 11px 18px),repeating-linear-gradient(87deg,rgba(0,0,0,.22) 0 3px,transparent 3px 26px),linear-gradient(180deg,rgba(122,86,38,.92),rgba(74,48,19,.95) 55%,rgba(46,29,11,.97)),var(--idv-madeira)!important;background-size:auto,auto,auto,130px auto!important;border:4px solid #241605!important;outline:2px solid rgba(217,169,46,.5);outline-offset:-8px;border-radius:10px 10px 30px 10px!important;box-shadow:0 14px 34px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,235,190,.28),inset 0 -18px 34px rgba(0,0,0,.55)!important}',
    '.story-hero-card:hover:not(.locked),.ritual-card:hover{transform:translateY(-4px);outline-color:rgba(232,185,35,.9);box-shadow:0 20px 42px rgba(0,0,0,.9),0 0 30px rgba(217,169,46,.35),inset 0 -18px 34px rgba(0,0,0,.55)!important}',
    '.story-hero-card.selected{outline:3px solid #e8b923;outline-offset:-8px;box-shadow:0 0 0 2px #241605,0 0 34px rgba(232,185,35,.65),0 16px 38px rgba(0,0,0,.9),inset 0 -18px 34px rgba(0,0,0,.5)!important}',
    '.story-hero-card.locked{filter:grayscale(.55) brightness(.72)}',
    '.story-hero-card .story-hero-sprite,.ritual-card .ritual-hero-sprite,.ritual-card .stat11-hero-sprite{background:radial-gradient(ellipse at 50% 68%,rgba(255,226,150,.32),transparent 68%);border-radius:50%;filter:drop-shadow(0 8px 10px rgba(0,0,0,.75))}',
    '.story-hero-card .story-hero-name,.ritual-card .ritual-card-name{display:inline-block;padding:5px 18px;color:#f7e3b0!important;background:linear-gradient(180deg,rgba(255,238,200,.18),transparent 40%),linear-gradient(180deg,#6b4a24,#3a2812 65%,#241605),var(--idv-madeira);background-size:auto,auto,90px auto;border:2px solid #1c1104;outline:1px solid rgba(217,169,46,.65);outline-offset:-5px;border-radius:5px 5px 14px 5px;text-shadow:0 2px 0 rgba(0,0,0,.8);box-shadow:0 5px 14px rgba(0,0,0,.7)}',
    '.story-hero-card .story-hero-level,.story-hero-card .story-hero-xp,.story-hero-card .story-hero-element{text-shadow:0 1px 3px rgba(0,0,0,.95)}',
    // badge do stat lv11 na Oca: placa pequena, espaço p/ 2 stats
    '.stat11-oca-badge{display:inline-block;margin-top:8px;padding:4px 12px;background:linear-gradient(180deg,rgba(58,40,18,.95),rgba(30,19,8,.97)),var(--idv-madeira);background-size:auto,80px auto;border:2px solid rgba(217,169,46,.75);border-radius:5px 5px 12px 5px;color:#f3dfae;font-size:.82rem;font-weight:700;text-shadow:0 1px 2px rgba(0,0,0,.9);box-shadow:0 4px 12px rgba(0,0,0,.65)}',
    // ===== V299 OCA CELULAR: 2 FILEIRAS SEM ROLAGEM LATERAL =====
    // Só até 700px. Wide (>700px) intocado: 4 fileiras aprovadas.
    // minmax(0,1fr) impede a coluna de crescer pelo conteúdo;
    // min-width:0/max-width:100% em card e filhos impede placa do
    // nome, badge do jackpot e botões de estourar a fileira.
    '@media(max-width:700px){#storyScreen{padding:10px 8px!important;overflow-x:hidden!important}#storyScreen .story-container{width:100%!important;max-width:100%!important;padding:14px 10px!important;box-sizing:border-box!important}#storyScreen .story-heroes-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important}#storyScreen .story-hero-card{min-width:0!important;max-width:100%!important;box-sizing:border-box!important;padding:14px 8px 46px!important;overflow:hidden!important;overflow-wrap:anywhere}#storyScreen .story-hero-card .story-hero-sprite{width:min(76px,72%)!important;height:auto!important;max-width:100%!important}#storyScreen .story-hero-card .story-hero-name{max-width:100%!important;box-sizing:border-box!important;padding:5px 8px!important;font-size:.92rem!important;letter-spacing:.5px!important;overflow-wrap:anywhere}#storyScreen .story-hero-card .story-hero-element,#storyScreen .story-hero-card .story-hero-level,#storyScreen .story-hero-card .story-hero-xp,#storyScreen .story-hero-card .story-hero-lock-info{max-width:100%!important;font-size:.78rem!important;letter-spacing:.3px!important;overflow-wrap:anywhere}#storyScreen .story-hero-card .stat11-oca-badge{max-width:100%!important;box-sizing:border-box!important;white-space:normal!important;padding:4px 8px!important;font-size:.74rem!important}#storyScreen .story-hero-card button{max-width:calc(100% - 12px)!important;box-sizing:border-box!important}}',
    '@media(max-width:360px){#storyScreen .story-heroes-grid{gap:8px!important}#storyScreen .story-hero-card{padding:12px 6px 46px!important}#storyScreen .story-hero-card .story-hero-name{font-size:.85rem!important;padding:4px 6px!important}}',
    // ===== V367 CARD DA OCA ORGANIZADO (amostra aprovada) =====
    // Linha de topo reservada (?/arma à esquerda, selo DIVINO
    // inteiro à direita, nada cortado), nome/elemento com respiro,
    // status em duas linhas, nível em selo próprio e rodapé
    // dividido no wide; no celular o bônus stat11 (inclusive
    // Jackpot de 2 stats) ocupa a largura toda acima do Skin,
    // sem um cobrir o outro. Badge de expedição entra no fluxo
    // abaixo da linha de topo, sem sobrepor ?/arma/divino.
    '#storyScreen .story-hero-card{display:flex;flex-direction:column;align-items:center;padding:44px 12px 58px}',
    '#storyScreen .story-hero-card.locked{padding:20px 12px 22px}',
    '#storyScreen .story-hero-card .story-hero-sprite{margin-bottom:8px}',
    '#storyScreen .story-hero-card .story-hero-name{margin:2px 0 7px;max-width:100%;box-sizing:border-box}',
    '#storyScreen .story-hero-card .story-hero-element{display:flex;margin-bottom:7px}',
    '#storyScreen .story-hero-card .story-hero-level{line-height:1.4;margin-bottom:5px}',
    '#storyScreen .story-hero-card .story-hero-xp{display:inline-block;padding:2px 12px;border:1px solid rgba(217,169,46,.55);border-radius:999px;background:rgba(20,12,4,.55);color:#e8d9ae;font-weight:700;letter-spacing:.6px}',
    '#storyScreen .story-hero-card .selo-divino-badge{top:8px;right:8px}',
    '#storyScreen .story-hero-card .selo-divino-stats{margin-top:7px;line-height:1.4;padding:0 4px;max-width:100%;box-sizing:border-box}',
    // V368 carimbo de selecionado: selo dourado maior no lado
    // esquerdo do sprite (área sem informação), abaixo da linha
    // ?/arma e longe do selo divino/expedição à direita. Com
    // badge de expedição no fluxo o sprite desce, o carimbo desce
    // junto via :has, sem cobrir badge, sprite, nome ou rodapé.
    '#storyScreen .story-hero-card .story-hero-check{top:72px;left:8px;right:auto;z-index:9;width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 35% 30%,#fff3c4,#e8b923 55%,#a87e14);border:3px solid #7a5f1a;outline:2px solid rgba(255,240,184,.75);outline-offset:-6px;box-shadow:0 6px 16px rgba(0,0,0,.75),0 0 18px rgba(232,185,35,.65);transform:rotate(-10deg);pointer-events:none;font-size:1.5rem;line-height:1}',
    '#storyScreen .story-hero-card .story-hero-check img{width:28px;height:28px;object-fit:contain;filter:drop-shadow(0 2px 2px rgba(0,0,0,.55))}',
    '#storyScreen .story-hero-card:has(.expedicao-badge-oca) .story-hero-check{top:106px}',
    '#storyScreen .story-hero-card .hero-expedition-btn{top:70px;right:10px}',
    '#storyScreen .story-hero-card .expedicao-badge-oca{position:static;order:-1;align-self:stretch;text-align:center;margin:0 0 8px;white-space:normal}',
    '#storyScreen .story-hero-card .stat11-oca-badge{position:absolute;left:8px;bottom:8px;max-width:calc(100% - 122px);box-sizing:border-box;white-space:normal;text-align:left;line-height:1.3;margin-top:0}',
    '#storyScreen .story-hero-card .skin-btn-oca{right:8px;bottom:8px;max-width:106px;box-sizing:border-box}',
    '#storyScreen .story-hero-card .skin-badge-oca{margin-top:7px;max-width:100%}',
    '@media(max-width:700px){#storyScreen .story-hero-card{padding:42px 8px 94px!important}#storyScreen .story-hero-card.locked{padding:18px 8px 20px!important}#storyScreen .story-hero-card .stat11-oca-badge{left:8px!important;right:8px!important;bottom:48px!important;max-width:none!important;text-align:center!important;font-size:.72rem!important;padding:4px 7px!important}#storyScreen .story-hero-card .skin-btn-oca{padding:5px 10px!important;font-size:.74rem!important}#storyScreen .story-hero-card .selo-divino-badge{font-size:.62rem;padding:2px 5px}#storyScreen .story-hero-card .story-hero-check{top:70px;left:5px;width:40px;height:40px}#storyScreen .story-hero-card .story-hero-check img{width:25px;height:25px}#storyScreen .story-hero-card:has(.expedicao-badge-oca) .story-hero-check{top:104px}}',
    'html.modo-leve .event-hub-card,html.modo-leve .victory-panel,html.modo-leve .story-result-panel{box-shadow:0 10px 30px rgba(0,0,0,.85)!important}'
    ].join('\n');
    var style = document.createElement('style');
    style.id = 'identidadeVisualV299Styles';
    style.textContent = css;
    document.head.appendChild(style);

    // ---------------------------------------------------------------
    // Classificação de contexto (função pura, testável)
    // ---------------------------------------------------------------
    function classificar(texto, ehDerrota) {
        if (ehDerrota) return 'derrota';
        var t = String(texto || '').toUpperCase();
        if (t.indexOf('PVP') >= 0) return 'pvp';
        if (t.indexOf('COOP') >= 0) return 'coop';
        if (t.indexOf('SAMAÚMA') >= 0 || t.indexOf('SAMAUMA') >= 0 ||
            t.indexOf('TORRE') >= 0 || t.indexOf('TOWER') >= 0 ||
            t.indexOf('ANDAR') >= 0 || t.indexOf('FLOOR') >= 0) return 'torre';
        if (t.indexOf('SELADO') >= 0) return 'selados';
        if (t.indexOf('RAID') >= 0) return 'raids';
        if (t.indexOf('NAÇ') >= 0 || t.indexOf('NAC') >= 0) return 'nacoes';
        if (t.indexOf('EVENTO') >= 0 || t.indexOf('SEMANA') >= 0) return 'evento';
        return 'ato';
    }
    function arteDoCard(titulo) {
        var t = String(titulo || '').toUpperCase();
        if (t.indexOf('SAMA') >= 0 || t.indexOf('TORRE') >= 0 || t.indexOf('TOWER') >= 0) return arte.torre;
        if (t.indexOf('SELADO') >= 0) return arte.selados;
        if (t.indexOf('RAID') >= 0) return arte.raids;
        return arte.nacoes; // Sete Nações: mapa do evento
    }
    var NACAO_CHAVES = { 'TAÍNOS':'tainos','TAINOS':'tainos','ASTECAS':'astecas',
        'MAIAS':'maias','INCAS':'incas','MAPUCHES':'mapuches',
        'CHIBCHAS':'chibchas','NAVAJOS':'navajos' };
    function fundoDaNacao(texto) {
        var t = String(texto || '').toUpperCase();
        var tabela = window.A_NACAO_BACKGROUNDS || {};
        for (var nome in NACAO_CHAVES) {
            if (t.indexOf(nome) >= 0 && tabela[NACAO_CHAVES[nome]]) {
                return tabela[NACAO_CHAVES[nome]].desktop;
            }
        }
        return null;
    }
    window.__idv299 = window.__idv298 = window.__idv297 = { classificar: classificar, arteDoCard: arteDoCard, fundoDaNacao: fundoDaNacao };

    function fundoDoAto() {
        var tela = document.getElementById('storyScreen');
        var bg = (tela && tela.style.backgroundImage) || '';
        var m = bg.match(/url\(['"]?([^'")]+)['"]?\)/);
        if (m && m[1] && m[1].indexOf('textura') < 0) return m[1];
        return arte.vitoriaMata;
    }
    function fundoDoContexto(ctx) {
        if (ctx === 'derrota') return arte.derrota;
        if (ctx === 'pvp') return arte.pvp;
        if (ctx === 'coop') return arte.coop;
        if (ctx === 'torre') return arte.torre;
        if (ctx === 'selados') return arte.selados;
        if (ctx === 'raids') return arte.raids;
        if (ctx === 'nacoes') return arte.nacoes;
        if (ctx === 'evento') return arte.vitoriaEvento;
        return fundoDoAto();
    }
    function aplicarFundo(el, ctx) {
        if (!el) return;
        var chave = ctx;
        if (el.dataset.idvFundo === chave) return;
        el.dataset.idvFundo = chave;
        var url = fundoDoContexto(ctx);
        var veu = ctx === 'derrota'
            ? 'linear-gradient(rgba(52,5,4,.58),rgba(18,2,1,.86))'
            : 'linear-gradient(rgba(26,17,5,.42),rgba(12,8,2,.78))';
        var img = new Image();
        img.onload = function () {
            if (el.dataset.idvFundo !== chave) return;
            el.style.setProperty('background-image', veu + ',url("' + url + '")', 'important');
        };
        img.src = url;
    }

    // ---------------------------------------------------------------
    // Decoração idempotente das telas reais
    // ---------------------------------------------------------------
    function decorarHub() {
        var cards = document.querySelectorAll('#storyScreen .event-hub-card');
        cards.forEach(function (card) {
            if (card.querySelector('.idv-card-arte')) return;
            var titulo = (card.querySelector('h2') || {}).textContent || '';
            var div = document.createElement('div');
            div.className = 'idv-card-arte';
            div.style.backgroundImage = 'url("' + arteDoCard(titulo) + '")';
            card.insertBefore(div, card.firstChild);
        });
    }
    function decorarPaineis() {
        document.querySelectorAll('.coop-painel-overlay').forEach(function (p) {
            var t = (p.querySelector('h2') || {}).textContent || '';
            var ctx = /PVP/i.test(t) ? 'pvp' : 'coop';
            p.classList.toggle('idv-pvp', ctx === 'pvp');
            p.classList.toggle('idv-coop', ctx === 'coop');
        });
    }
    function decorarFinais() {
        // ato/coop: story-result
        document.querySelectorAll('.story-result-overlay').forEach(function (ov) {
            var panel = ov.querySelector('.story-result-panel');
            if (!panel) return;
            var derrota = panel.classList.contains('defeat');
            aplicarFundo(ov, classificar(panel.textContent, derrota));
        });
        // evento/raid/PvP/arcade: victory-panel no gameOverlay
        var go = document.getElementById('gameOverlay');
        if (go) {
            var vp = go.querySelector('.victory-panel');
            if (vp) {
                aplicarFundo(go, classificar(vp.textContent, vp.classList.contains('defeat')));
            } else if (go.dataset.idvFundo) {
                go.style.removeProperty('background-image');
                delete go.dataset.idvFundo;
            }
        }
        // Nações: overlay próprio (vitória ou derrota pelo texto)
        var nac = document.getElementById('nacaoVictoryOverlay');
        if (nac) {
            var derrotaN = /DERROTA|DEFEAT/i.test(nac.textContent || '');
            aplicarFundo(nac, derrotaN ? 'derrota' : 'evento');
        }
        // Torre: fim de run / menus já têm fundo samaúma do torre.js;
        // derrota da dupla ganha véu vermelho sobre a samaúma.
        var tor = document.getElementById('torreOverlay');
        if (tor && /DUPLA CAIU|DUO HAS FALLEN/i.test(tor.textContent || '')) {
            tor.style.setProperty('box-shadow', 'inset 0 0 180px rgba(160,25,10,.75)');
        } else if (tor) {
            tor.style.removeProperty('box-shadow');
        }
    }

    function decorarEventos() {
        var tela = document.getElementById('storyScreen');
        if (!tela) return;
        var titulo = ((tela.querySelector('.story-title') || {}).textContent || '').toUpperCase();
        var mobile = window.innerWidth <= 700;
        // tela de cada evento: fundo do próprio evento
        if (titulo.indexOf('SELADO') >= 0) {
            aplicarFundo(tela, 'selados');
            if (mobile) tela.style.setProperty('background-image',
                'linear-gradient(rgba(10,10,24,.5),rgba(6,6,16,.8)),url("' + arte.seladosMobile + '")', 'important');
        } else if (titulo.indexOf('RAID') >= 0) {
            aplicarFundo(tela, 'raids');
            if (mobile) tela.style.setProperty('background-image',
                'linear-gradient(rgba(30,14,4,.45),rgba(14,7,2,.8)),url("' + arte.raidsMobile + '")', 'important');
        } else if (tela.dataset.idvFundo === 'selados' || tela.dataset.idvFundo === 'raids') {
            // saiu para hub/outra tela: devolve o fundo a quem manda nela
            tela.style.removeProperty('background-image');
            delete tela.dataset.idvFundo;
        }
        // cards internos: Nações com fundo da nação; Selados/Raids
        // com fundo do evento atrás do sprite do chefe
        tela.querySelectorAll('.nacao-card').forEach(function (card) {
            var area = card.querySelector('.nacao-card-sprite');
            var fundo = fundoDaNacao(card.textContent);
            if (area && fundo && area.dataset.idvArte !== fundo) {
                area.dataset.idvArte = fundo;
                area.style.setProperty('background-image',
                    'linear-gradient(rgba(12,10,4,.25),rgba(12,10,4,.72)),url("' + fundo + '")', 'important');
                area.style.setProperty('background-size', 'cover', 'important');
                area.style.setProperty('background-position', 'center', 'important');
            }
        });
        tela.querySelectorAll('.evento-card .evento-card-sprite').forEach(function (area) {
            if (area.dataset.idvArte === arte.selados) return;
            area.dataset.idvArte = arte.selados;
            area.style.setProperty('background-image',
                'linear-gradient(rgba(10,10,24,.2),rgba(10,10,24,.7)),url("' + arte.selados + '")', 'important');
            area.style.setProperty('background-size', 'cover', 'important');
            area.style.setProperty('background-position', 'center', 'important');
        });
        tela.querySelectorAll('.raid-card .raid-card-sprite').forEach(function (area) {
            if (area.dataset.idvArte === arte.raids) return;
            area.dataset.idvArte = arte.raids;
            area.style.setProperty('background-image',
                'linear-gradient(rgba(30,14,4,.15),rgba(30,14,4,.68)),url("' + arte.raids + '")', 'important');
            area.style.setProperty('background-size', 'cover', 'important');
            area.style.setProperty('background-position', 'center', 'important');
        });
    }
    function decorar() {
        try { decorarHub(); } catch (e) {}
        try { decorarEventos(); } catch (e) {}
        try { decorarPaineis(); } catch (e) {}
        try { decorarFinais(); } catch (e) {}
    }
    var agendado = null;
    function agendar() {
        if (agendado) return;
        agendado = setTimeout(function () { agendado = null; decorar(); }, 50);
    }
    function init() {
        if (document.body) {
            new MutationObserver(agendar).observe(document.body,
                { childList: true, subtree: true });
        }
        window.addEventListener('resize', agendar);
        decorar();
        // telas montadas por timers de outros scripts
        [300, 900, 2000].forEach(function (ms) { setTimeout(decorar, ms); });
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else { init(); }
})();
