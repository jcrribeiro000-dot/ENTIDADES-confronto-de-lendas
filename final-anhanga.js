/* ENTIDADES v359 — final do Anhangá + pós-créditos.
   Carrega vídeo somente ao abrir o final; nenhum observer/timer novo.
   Recompensas/progresso já foram salvos antes de showStoryVictoryScreen. */
(function () {
  'use strict';
  if (window._finalAnhangaV359) return;
  window._finalAnhangaV359 = true;

  var TEXTOS = {
    pt: {
      titulo: 'O FINAL — ANHANGÁ',
      carregar: 'Carregando o final…',
      tocar: '▶ TOCAR O FINAL',
      pular: 'PULAR ›',
      rever: '🎬 REVER O FINAL',
      erro: 'Não foi possível carregar o vídeo agora. Suas recompensas já estão salvas.',
      creditosTitulo: 'OBRIGADO POR JOGAR',
      creditos: [
        '<b>ENTIDADES: Confronto de Lendas</b> foi criado por <b>Jonatan</b>, assinando como <b>Darkwind</b>.',
        'Antes de ser digital, ele nasceu como um tabuleiro físico: tiles em MDF, miniaturas e partidas de mesa com Tupã, Sumé, Caipora e os guardiões do folclore brasileiro.',
        'A ideia sempre foi a mesma: não matar as entidades. <b>Purificar</b> — e devolver cada guardião ao seu posto.',
        'Achou um bug ou quer contar como foi sua jornada? Seu feedback ajuda o jogo a crescer.'
      ],
      contato: '✉️ ENVIAR FEEDBACK',
      continuar: 'CONTINUAR ›',
      assinatura: 'Darkwind · ENTIDADES: Confronto de Lendas'
    },
    en: {
      titulo: 'THE ENDING — ANHANGÁ',
      carregar: 'Loading the ending…',
      tocar: '▶ PLAY THE ENDING',
      pular: 'SKIP ›',
      rever: '🎬 WATCH THE ENDING AGAIN',
      erro: 'The video could not be loaded right now. Your rewards are already saved.',
      creditosTitulo: 'THANK YOU FOR PLAYING',
      creditos: [
        '<b>ENTIDADES: Clash of Legends</b> was created by <b>Jonatan</b>, signing as <b>Darkwind</b>.',
        'Before going digital, it began as a physical board game: MDF tiles, miniatures, and tabletop matches with Tupã, Sumé, Caipora, and the guardians of Brazilian folklore.',
        'The idea was always the same: do not kill the entities. <b>Purify</b> them — and return every guardian to their post.',
        'Found a bug or want to share your journey? Your feedback helps the game grow.'
      ],
      contato: '✉️ SEND FEEDBACK',
      continuar: 'CONTINUE ›',
      assinatura: 'Darkwind · ENTIDADES: Clash of Legends'
    }
  };

  function idioma() {
    return (typeof window.entidadesIdioma === 'function' && window.entidadesIdioma() === 'en') ? 'en' : 'pt';
  }
  function retrato() {
    return window.innerHeight >= window.innerWidth;
  }
  function fonte() {
    return 'final-anhanga-' + (retrato() ? 'celular' : 'wide') + '-' + idioma() + '.mp4';
  }
  function progresso() {
    try { if (typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS) return STORY_PROGRESS; } catch (e) {}
    return window.STORY_PROGRESS || null;
  }
  function jaViu() {
    var sp = progresso();
    return !!(sp && sp.finalAnhangaVistoV359);
  }
  function marcarVisto() {
    try {
      var sp = progresso();
      if (sp) {
        sp.finalAnhangaVistoV359 = true;
        if (typeof saveStoryProgress === 'function') saveStoryProgress();
        else if (typeof window.saveStoryProgress === 'function') window.saveStoryProgress();
      }
    } catch (e) {}
  }
  function jaZerou() {
    var sp = progresso();
    return jaViu() || !!(sp && Array.isArray(sp.clearedDifficulties) && sp.clearedDifficulties.length);
  }

  function garantirCSS() {
    if (document.getElementById('finalAnhangaCSS')) return;
    var s = document.createElement('style');
    s.id = 'finalAnhangaCSS';
    s.textContent = [
      '#finalAnhangaOverlay{position:fixed;inset:0;z-index:190000;background:#050302;color:#f0e2c0;display:flex;flex-direction:column;font-family:Georgia,serif}',
      '#finalAnhangaOverlay .fa-topo{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;background:linear-gradient(180deg,#241607,#120b04);border-bottom:1px solid rgba(217,169,46,.45)}',
      '#finalAnhangaOverlay .fa-titulo{font-family:Cinzel,Georgia,serif;font-weight:700;letter-spacing:2px;color:#f7e3b0;font-size:clamp(.9rem,2.6vw,1.2rem)}',
      '#finalAnhangaOverlay button{font-family:Cinzel,Georgia,serif;font-weight:700;letter-spacing:1px;cursor:pointer;border-radius:6px;border:2px solid #8a6a14;background:linear-gradient(180deg,#4a3418,#241607);color:#fff3d6;padding:11px 18px;min-height:46px}',
      '#finalAnhangaOverlay button:active{transform:scale(.98)}',
      '#finalAnhangaOverlay .fa-palco{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 40%,#1d1206,#050302 72%)}',
      '#finalAnhangaOverlay video{display:block;width:100%;height:100%;object-fit:contain;background:#000}',
      '#finalAnhangaOverlay .fa-aviso{position:absolute;inset:auto 16px 22px 16px;text-align:center;color:#f0e2c0;text-shadow:0 2px 8px #000;font-size:1rem;pointer-events:none}',
      '#finalAnhangaOverlay .fa-tocar{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:1rem;padding:16px 24px}',
      '#finalAnhangaOverlay .fa-creditos{overflow:auto;padding:28px 18px 40px;text-align:center;background:radial-gradient(ellipse at 50% 0,#2a1c0d,#0d0805 68%)}',
      '#finalAnhangaOverlay .fa-card{max-width:760px;margin:0 auto;background:rgba(20,15,10,.94);border:1px solid #6a5024;outline:1px solid rgba(217,169,46,.35);outline-offset:-6px;border-radius:8px 8px 24px 8px;padding:30px 26px;box-sizing:border-box;box-shadow:0 18px 44px rgba(0,0,0,.8)}',
      '#finalAnhangaOverlay h1{font-family:Cinzel,Georgia,serif;color:#f7e3b0;letter-spacing:2px;font-size:clamp(1.35rem,5vw,2.2rem);margin:0 0 20px}',
      '#finalAnhangaOverlay p{font-size:clamp(1rem,3.8vw,1.18rem);line-height:1.6;color:#e5d5ab;margin:0 0 16px}',
      '#finalAnhangaOverlay .fa-acoes{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:24px}',
      '#finalAnhangaOverlay .fa-acoes a{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:46px;padding:11px 18px;border-radius:6px;border:2px solid #6a5024;background:#2a1f10;color:#f0e2c0;text-decoration:none;font-family:Cinzel,Georgia,serif;font-weight:700;letter-spacing:1px}',
      '#finalAnhangaOverlay .fa-assinatura{margin-top:26px;color:#a68d55;font-style:italic}',
      '@media (max-width:700px){#finalAnhangaOverlay .fa-topo{padding:10px 12px}#finalAnhangaOverlay .fa-card{padding:24px 18px}}'
    ].join('');
    document.head.appendChild(s);
  }

  var aberto = null;

  function fechar() {
    if (!aberto) return;
    var estado = aberto;
    aberto = null;
    window.removeEventListener('resize', estado.aoRedimensionar);
    window.removeEventListener('entidades:idioma', estado.aoIdioma);
    document.removeEventListener('keydown', estado.aoTeclar);
    try { if (estado.video) { estado.video.pause(); estado.video.removeAttribute('src'); estado.video.load(); } } catch (e) {}
    if (estado.overlay && estado.overlay.parentNode) estado.overlay.remove();
    if (typeof estado.aoFechar === 'function') estado.aoFechar();
    if (typeof estado.resolver === 'function') estado.resolver(true);
  }

  function mostrarCreditos() {
    if (!aberto) return;
    var t = TEXTOS[idioma()];
    aberto.fase = 'creditos';
    aberto.overlay.innerHTML =
      '<div class="fa-topo"><div class="fa-titulo">' + t.creditosTitulo + '</div>' +
      '<button type="button" data-fa="pular">' + t.pular + '</button></div>' +
      '<div class="fa-creditos"><div class="fa-card"><h1>' + t.creditosTitulo + '</h1>' +
      t.creditos.map(function (p) { return '<p>' + p + '</p>'; }).join('') +
      '<div class="fa-acoes">' +
      '<a href="https://github.com/jcrribeiro000-dot/ENTIDADES-confronto-de-lendas/issues" target="_blank" rel="noopener">' + t.contato + '</a>' +
      '<button type="button" data-fa="continuar">' + t.continuar + '</button></div>' +
      '<div class="fa-assinatura">' + t.assinatura + '</div></div></div>';
    aberto.video = null;
    ligarBotoes();
  }

  function ligarBotoes() {
    if (!aberto) return;
    aberto.overlay.querySelectorAll('[data-fa]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var acao = btn.getAttribute('data-fa');
        if (acao === 'tocar' && aberto && aberto.video) {
          btn.remove();
          aberto.video.play().catch(function () {});
        } else if (acao === 'pular' && aberto && aberto.fase === 'video') {
          marcarVisto();
          mostrarCreditos();
        } else {
          fechar();
        }
      });
    });
  }

  function trocarFontePreservando() {
    if (!aberto || aberto.fase !== 'video' || !aberto.video) return;
    var nova = fonte();
    if (aberto.fonteAtual === nova) return;
    var tempo = aberto.video.currentTime || 0;
    var tocando = !aberto.video.paused && !aberto.video.ended;
    aberto.fonteAtual = nova;
    aberto.video.src = nova;
    aberto.video.addEventListener('loadedmetadata', function umaVez() {
      aberto.video.removeEventListener('loadedmetadata', umaVez);
      try { aberto.video.currentTime = Math.min(tempo, Math.max(0, (aberto.video.duration || tempo) - 0.1)); } catch (e) {}
      if (tocando) aberto.video.play().catch(function () {});
    });
    aberto.video.load();
  }

  function abrirFinal(opcoes) {
    opcoes = opcoes || {};
    if (aberto) return false;
    garantirCSS();
    var t = TEXTOS[idioma()];
    var ov = document.createElement('div');
    ov.id = 'finalAnhangaOverlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML =
      '<div class="fa-topo"><div class="fa-titulo">' + t.titulo + '</div>' +
      '<button type="button" data-fa="pular">' + t.pular + '</button></div>' +
      '<div class="fa-palco"><video controls playsinline preload="auto"></video>' +
      '<div class="fa-aviso">' + t.carregar + '</div></div>';
    document.body.appendChild(ov);

    var video = ov.querySelector('video');
    aberto = {
      overlay: ov,
      video: video,
      fase: 'video',
      fonteAtual: fonte(),
      aoFechar: opcoes.aoFechar || null,
      resolver: opcoes.resolver || null,
      aoRedimensionar: function () { trocarFontePreservando(); },
      aoIdioma: function () {
        if (!aberto) return;
        if (aberto.fase === 'creditos') mostrarCreditos();
        else {
          var titulo = aberto.overlay.querySelector('.fa-titulo');
          var pular = aberto.overlay.querySelector('[data-fa="pular"]');
          if (titulo) titulo.textContent = TEXTOS[idioma()].titulo;
          if (pular) pular.textContent = TEXTOS[idioma()].pular;
          trocarFontePreservando();
        }
      },
      aoTeclar: function (ev) {
        if (ev.key === 'Escape' && aberto) {
          if (aberto.fase === 'video') { marcarVisto(); mostrarCreditos(); }
          else fechar();
        }
      }
    };
    window.addEventListener('resize', aberto.aoRedimensionar);
    window.addEventListener('entidades:idioma', aberto.aoIdioma);
    document.addEventListener('keydown', aberto.aoTeclar);
    ligarBotoes();

    video.src = aberto.fonteAtual;
    video.addEventListener('canplay', function () {
      var aviso = ov.querySelector('.fa-aviso');
      if (aviso) aviso.remove();
    }, { once: true });
    video.addEventListener('ended', function () {
      marcarVisto();
      mostrarCreditos();
    }, { once: true });
    video.addEventListener('error', function () {
      if (!aberto || aberto.fase !== 'video') return;
      var aviso = ov.querySelector('.fa-aviso');
      if (aviso) aviso.textContent = TEXTOS[idioma()].erro;
      var palco = ov.querySelector('.fa-palco');
      if (palco && !palco.querySelector('[data-fa="continuar"]')) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'fa-tocar';
        b.setAttribute('data-fa', 'continuar');
        b.textContent = TEXTOS[idioma()].continuar;
        palco.appendChild(b);
        ligarBotoes();
      }
    });
    var promessa = video.play();
    if (promessa && promessa.catch) {
      promessa.catch(function () {
        if (!aberto || aberto.fase !== 'video') return;
        var palco = ov.querySelector('.fa-palco');
        if (!palco || palco.querySelector('[data-fa="tocar"]')) return;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'fa-tocar';
        b.setAttribute('data-fa', 'tocar');
        b.textContent = TEXTOS[idioma()].tocar;
        palco.appendChild(b);
        ligarBotoes();
      });
    }
    return true;
  }

  window.mostrarFinalAnhanga = function (opcoes) {
    return new Promise(function (resolve) {
      var opts = Object.assign({}, opcoes || {}, { resolver: resolve });
      if (!abrirFinal(opts)) resolve(false);
    });
  };
  window.reverFinalAnhanga = function () { return abrirFinal({ rever: true }); };
  window._testarFinalAnhanga = window.reverFinalAnhanga;

  function adicionarBotaoRever(raiz) {
    if (!raiz || raiz.querySelector('[data-final-anhanga-rever]')) return;
    var acoes = raiz.querySelector('.story-result-actions') || raiz;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'story-result-btn secondary';
    b.setAttribute('data-final-anhanga-rever', '1');
    b.textContent = TEXTOS[idioma()].rever;
    b.addEventListener('click', function () { abrirFinal({ rever: true }); });
    acoes.appendChild(b);
  }

  var _origVictory = window.showStoryVictoryScreen;
  if (typeof _origVictory === 'function') {
    window.showStoryVictoryScreen = function (phase, drops, rewards, meta) {
      var resultado = _origVictory.apply(this, arguments);
      if (phase && phase.id === '13-4') {
        var ov = document.getElementById('storyVictoryOverlay');
        if (ov) adicionarBotaoRever(ov);
      }
      return resultado;
    };
  }

  var _origSobre = window._abrirTelaSobreDarkwind;
  if (typeof _origSobre === 'function') {
    window._abrirTelaSobreDarkwind = function () {
      var resultado = _origSobre.apply(this, arguments);
      if (jaZerou()) {
        var grid = document.querySelector('#storyScreen .sobre-grid');
        if (grid && !grid.querySelector('[data-final-anhanga-rever]')) {
          var card = document.createElement('div');
          card.className = 'sobre-card';
          var h = document.createElement('h3');
          h.textContent = TEXTOS[idioma()].titulo;
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'sobre-btn';
          b.setAttribute('data-final-anhanga-rever', '1');
          b.textContent = TEXTOS[idioma()].rever;
          b.addEventListener('click', function () { abrirFinal({ rever: true }); });
          card.appendChild(h);
          card.appendChild(b);
          grid.appendChild(card);
        }
      }
      return resultado;
    };
  }

  // Validação local sem rejogar a campanha: ?finalTeste=1
  try {
    if (/[?&]finalTeste=1(?:&|$)/.test(window.location.search)) {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { abrirFinal({ teste: true }); }, { once: true });
      } else {
        abrirFinal({ teste: true });
      }
    }
  } catch (e) {}
})();
