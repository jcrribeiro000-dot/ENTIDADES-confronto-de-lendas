/* =================================================================
 * polimento-v310.js — dois polimentos visuais (camada por cima)
 * -----------------------------------------------------------------
 * 1) ALDEIA: o herói que caminha até os pontos da aldeia não sai
 *    mais da tela. A caminhada original (aldeia.js, heroAldeiaWalker)
 *    para SEMPRE ao lado do ícone (direita se veio da esquerda,
 *    esquerda se veio da direita) sem limitar pela viewport — em
 *    celular, ponto perto da borda (Atos, Bestiário...) jogava o
 *    herói para fora da tela. Aqui o destino é recalculado no mesmo
 *    clique: prefere o lado original; se esse lado sai da tela, para
 *    do outro lado do ponto; se nenhum lado cabe, encosta na borda.
 *    Direção do movimento e do rosto preservadas. Vale wide/mobile
 *    e todos os pontos, sem tocar aldeia.js.
 *
 * 2) PURIFICAÇÃO: depois da purificação, o sprite do inimigo se
 *    desmancha em partículas douradas e some ANTES da tela de
 *    vitória / do próximo inimigo, em vez de ficar parado no
 *    tabuleiro. Envolve showPurificacao (solo, eventos, raid,
 *    torre, coop — todos aguardam essa função) e observa o overlay
 *    inline do PvP. Só visual: nenhum estado, dano, save ou retrato
 *    de sala é tocado — coop/PvP não dessincronizam.
 *    Token reaproveitado para o próximo inimigo é restaurado na
 *    hora (mudou posição, sprite ou HP => volta a aparecer), para
 *    nunca repetir o bug do inimigo invisível.
 * ================================================================= */
(function polimentoV310() {
    'use strict';
    if (window._polimentoV310) return;
    window._polimentoV310 = true;

    function modoLeve() {
        try { return typeof window.modoLeveAtivo === 'function' && window.modoLeveAtivo(); }
        catch (e) { return false; }
    }

    /* =============================================================
     * 1) HERÓI DA ALDEIA DENTRO DA TELA
     * ============================================================= */
    var MARGEM = 4;          // respiro da borda
    var BADGE_H = 18;        // nome embaixo do herói não pode cortar

    function limitarWalker(walker) {
        if (!walker) return;
        var w = walker.offsetWidth || 52;
        var h = walker.offsetHeight || 52;
        var x = parseFloat(walker.style.left);
        var y = parseFloat(walker.style.top);
        if (isNaN(x) || isNaN(y)) return;
        var maxX = Math.max(MARGEM, window.innerWidth - w - MARGEM);
        var maxY = Math.max(MARGEM, window.innerHeight - h - BADGE_H - MARGEM);
        walker.style.left = Math.max(MARGEM, Math.min(maxX, x)) + 'px';
        walker.style.top = Math.max(MARGEM, Math.min(maxY, y)) + 'px';
    }

    function destinoNaTela(walker, icone) {
        var w = walker.offsetWidth || 52;
        var h = walker.offsetHeight || 52;
        var tgt = icone.getBoundingClientRect();
        var atualX = parseFloat(walker.style.left) || 0;
        // lado que a caminhada original escolheria
        var veioDaEsquerda = (tgt.left + tgt.width / 2) > atualX + w / 2;
        var ladoDireito = tgt.right + 8;            // parar à direita do ponto
        var ladoEsquerdo = tgt.left - w - 8;        // parar à esquerda do ponto
        var cabeDireito = ladoDireito + w <= window.innerWidth - MARGEM;
        var cabeEsquerdo = ladoEsquerdo >= MARGEM;
        var x;
        if (veioDaEsquerda) x = cabeDireito ? ladoDireito : (cabeEsquerdo ? ladoEsquerdo : ladoDireito);
        else x = cabeEsquerdo ? ladoEsquerdo : (cabeDireito ? ladoDireito : ladoEsquerdo);
        var y = tgt.top + tgt.height / 2 - h / 2;
        var maxX = Math.max(MARGEM, window.innerWidth - w - MARGEM);
        var maxY = Math.max(MARGEM, window.innerHeight - h - BADGE_H - MARGEM);
        x = Math.max(MARGEM, Math.min(maxX, x));
        y = Math.max(MARGEM, Math.min(maxY, y));
        walker.style.left = x + 'px';
        walker.style.top = y + 'px';
        // rosto virado para o ponto onde ele parou
        walker.classList.toggle('facing-left', (x + w / 2) > (tgt.left + tgt.width / 2));
    }

    function destinoForaDaTela(walker) {
        var w = walker.offsetWidth || 52;
        var h = walker.offsetHeight || 52;
        var x = parseFloat(walker.style.left), y = parseFloat(walker.style.top);
        if (isNaN(x) || isNaN(y)) return false;
        return x < MARGEM || y < MARGEM ||
            x + w > window.innerWidth - MARGEM ||
            y + h + BADGE_H > window.innerHeight - MARGEM;
    }

    function corrigirCaminhada(icone) {
        var walker = document.getElementById('aldeiaHeroWalker');
        if (!walker || !walker.classList.contains('walking')) return;
        if (!destinoForaDaTela(walker)) return; // destino normal: não mexe
        if (icone && icone.isConnected) destinoNaTela(walker, icone);
        else limitarWalker(walker);
    }

    // O clique da caminhada é capturado no window com
    // stopImmediatePropagation (aldeia.js), então nenhum listener de
    // click posterior enxerga o clique. O pointerup, porém, acontece
    // ANTES do click: agendamos a correção para logo depois dele,
    // quando o destino já foi definido e a transição mal começou —
    // ela simplesmente retargeta para o destino dentro da tela.
    document.addEventListener('pointerup', function (ev) {
        try {
            var icone = ev.target && ev.target.closest ? ev.target.closest('.aldeia-icone') : null;
            if (!icone) return;
            setTimeout(function () { corrigirCaminhada(icone); }, 0);
            requestAnimationFrame(function () { corrigirCaminhada(icone); });
        } catch (e) { /* polimento nunca quebra o clique */ }
    }, true);

    // Rede de segurança p/ clique programático (tutorial) e rotação
    // no meio da caminhada: se o destino está fora, corrige.
    setInterval(function () {
        try {
            var walker = document.getElementById('aldeiaHeroWalker');
            if (!walker || !walker.classList.contains('walking')) return;
            if (!destinoForaDaTela(walker)) return;
            var x = parseFloat(walker.style.left) || 0;
            var y = parseFloat(walker.style.top) || 0;
            var melhor = null, melhorDist = Infinity;
            document.querySelectorAll('.aldeia-icone').forEach(function (ic) {
                var r = ic.getBoundingClientRect();
                var d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y);
                if (d < melhorDist) { melhorDist = d; melhor = ic; }
            });
            corrigirCaminhada(melhor);
        } catch (e) {}
    }, 300);

    var _rt = null;
    function aoRedimensionar() {
        clearTimeout(_rt);
        _rt = setTimeout(function () {
            limitarWalker(document.getElementById('aldeiaHeroWalker'));
        }, 120);
    }
    window.addEventListener('resize', aoRedimensionar);
    window.addEventListener('orientationchange', aoRedimensionar);

    /* =============================================================
     * 2) INIMIGO SE DESMANCHA EM PARTÍCULAS APÓS A PURIFICAÇÃO
     * ============================================================= */
    var DUR = 900; // ms do desmanche (modo leve: mais curto)

    if (!document.getElementById('polimentoV310CSS')) {
        var style = document.createElement('style');
        style.id = 'polimentoV310CSS';
        style.textContent =
            '.v310-dissolvendo{transition:opacity .85s ease,filter .85s ease!important;' +
            'opacity:0!important;filter:blur(7px) brightness(1.9) saturate(.4)!important;pointer-events:none!important}' +
            '.v310-particula{position:absolute;border-radius:50%;pointer-events:none;z-index:400;' +
            'box-shadow:0 0 8px 2px rgba(255,214,110,.85)}';
        document.head.appendChild(style);
    }

    var _dissolvendo = new WeakMap(); // token -> timestamp

    function restaurar(token) {
        if (!token) return;
        token.classList.remove('v310-dissolvendo');
        _dissolvendo.delete(token);
        if (token._v310Obs) { try { token._v310Obs.disconnect(); } catch (e) {} token._v310Obs = null; }
        if (token._v310Timer) { clearTimeout(token._v310Timer); token._v310Timer = null; }
    }

    // Se o MESMO token for reaproveitado (próximo inimigo, nova fase,
    // retrato do coop reposicionando), ele volta a aparecer na hora.
    function vigiarReuso(token) {
        var left0 = parseFloat(token.style.left) || 0;
        var top0 = parseFloat(token.style.top) || 0;
        var img0 = token.querySelector('img');
        var src0 = img0 ? img0.getAttribute('src') : null;
        var hp0El = token.querySelector('.hp-bar');
        var hp0 = hp0El ? parseFloat(hp0El.style.width) : NaN;
        var obs = new MutationObserver(function () {
            try {
                if (!token.isConnected) { restaurar(token); return; }
                var img = token.querySelector('img');
                var src = img ? img.getAttribute('src') : null;
                var hp = token.querySelector('.hp-bar');
                var hpW = hp ? parseFloat(hp.style.width) : NaN;
                if (Math.abs((parseFloat(token.style.left) || 0) - left0) > 2 ||
                    Math.abs((parseFloat(token.style.top) || 0) - top0) > 2 ||
                    src !== src0 ||
                    (!isNaN(hpW) && hpW > Math.max(0, isNaN(hp0) ? 0 : hp0) + 1)) {
                    restaurar(token);
                }
            } catch (e) { restaurar(token); }
        });
        obs.observe(token, { attributes: true, attributeFilter: ['style', 'src'], subtree: true });
        token._v310Obs = obs;
        // rede de segurança: nunca fica invisível para sempre
        token._v310Timer = setTimeout(function () { restaurar(token); }, 25000);
    }

    function particulas(token) {
        var board = token.closest('#board, #tutorialBoard') || token.parentElement;
        if (!board) return;
        var tr = token.getBoundingClientRect();
        var br = board.getBoundingClientRect();
        if (!tr.width || !br.width) return;
        var leve = modoLeve();
        var area = (tr.width * tr.height) / (60 * 60); // boss 2x2 => ~4x
        var qtd = Math.round((leve ? 12 : 26) * Math.max(1, Math.min(1.6, area)));
        var cores = ['#ffd66e', '#fff3c4', '#e8b923', '#ffffff', '#b8e6c9'];
        for (var i = 0; i < qtd; i++) {
            var p = document.createElement('div');
            p.className = 'v310-particula';
            var tam = 3 + Math.random() * (leve ? 4 : 6);
            var x = tr.left - br.left + Math.random() * tr.width;
            var y = tr.top - br.top + Math.random() * tr.height;
            p.style.width = tam + 'px';
            p.style.height = tam + 'px';
            p.style.left = x + 'px';
            p.style.top = y + 'px';
            p.style.background = cores[i % cores.length];
            board.appendChild(p);
            var dx = (Math.random() - 0.5) * 90;
            var dy = -40 - Math.random() * 110;
            var dur = (leve ? 550 : 800) + Math.random() * 350;
            try {
                var anim = p.animate([
                    { transform: 'translate(0,0) scale(1)', opacity: 1 },
                    { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.2)', opacity: 0 }
                ], { duration: dur, easing: 'cubic-bezier(.2,.7,.3,1)', delay: Math.random() * 180 });
                anim.onfinish = (function (el) { return function () { el.remove(); }; })(p);
            } catch (e) {
                setTimeout((function (el) { return function () { el.remove(); }; })(p), dur);
            }
        }
    }

    function dissolver(token) {
        return new Promise(function (resolve) {
            try {
                if (!token || !token.isConnected) { resolve(); return; }
                var agora = Date.now();
                var antes = _dissolvendo.get(token);
                if (antes && agora - antes < 4000) { // já desmanchando
                    setTimeout(resolve, Math.max(0, DUR - (agora - antes)));
                    return;
                }
                _dissolvendo.set(token, agora);
                // raid esconde o token morto no impacto (display:none)
                // antes da purificação: reexibe só para desmanchar.
                if (token.classList.contains('raid-boss-token') &&
                    token.style.display === 'none') token.style.display = '';
                particulas(token);
                token.classList.add('v310-dissolvendo');
                vigiarReuso(token);
                setTimeout(resolve, modoLeve() ? 600 : DUR);
            } catch (e) { resolve(); }
        });
    }

    function tokensDoInimigo() {
        // raid: pode haver mais de um boss (metades) — desmancha só os
        // mortos ainda visíveis, nunca um boss vivo.
        var raid = Array.prototype.slice.call(
            document.querySelectorAll('#board .raid-boss-token'));
        var mortos = raid.filter(function (t) {
            var hp = t.querySelector('.hp-bar');
            var w = hp ? parseFloat(hp.style.width) : NaN;
            return isNaN(w) || w <= 0;
        });
        if (mortos.length) return mortos;
        if (raid.length) return []; // raid em andamento, ninguém morto
        var tok = document.getElementById('tokenBoss');
        return tok ? [tok] : [];
    }

    // --- caminho principal: solo, eventos, raid, torre, coop ---
    // Todos aguardam showPurificacao antes da vitória/próximo inimigo,
    // então o desmanche entra exatamente entre a purificação e a tela.
    var _ultimaPurificacao = 0;
    function instalarHook() {
        var atual = window.showPurificacao;
        if (typeof atual !== 'function' || atual._v310Hook) return;
        var original = atual;
        var wrapped = async function () {
            _ultimaPurificacao = Date.now();
            var r = await original.apply(this, arguments);
            _ultimaPurificacao = Date.now();
            await Promise.all(tokensDoInimigo().map(dissolver));
            return r;
        };
        wrapped._v310Hook = true;
        window.showPurificacao = wrapped;
    }
    instalarHook();
    // outras camadas podem re-envolver showPurificacao depois; o
    // vigia reinstala por cima sem empilhar (marca _v310Hook).
    setInterval(instalarHook, 2000);

    // --- PvP: purificação inline (overlay próprio, sem showPurificacao) ---
    // Ao overlay sair, desmancha o token mais perto do centro dele
    // (o perdedor) durante a pausa que já existe antes da tela final.
    var _obsPvP = new MutationObserver(function (muts) {
        try {
            // Coop, lado do parceiro: ele nunca roda a purificação —
            // o token morto só ganha .dead e fica até a tela final.
            // Se 1,2s depois ele continua morto e nenhuma purificação
            // rodou aqui, desmancha localmente (visual, sem estado).
            for (var k = 0; k < muts.length; k++) {
                var alvo = muts[k].target;
                if (muts[k].type === 'attributes' && alvo && alvo.id === 'tokenBoss' &&
                    alvo.classList && alvo.classList.contains('dead') &&
                    !alvo._v310DeadAgendado) {
                    alvo._v310DeadAgendado = true;
                    (function (tok) {
                        setTimeout(function () {
                            tok._v310DeadAgendado = false;
                            if (!tok.isConnected || !tok.classList.contains('dead')) return;
                            if (Date.now() - _ultimaPurificacao < 5000) return;
                            if (document.querySelector('#board .purificacao-overlay')) return;
                            dissolver(tok);
                        }, 1200);
                    })(alvo);
                }
            }
            if (Date.now() - _ultimaPurificacao < 5000) return; // caminho principal já cuida
            for (var i = 0; i < muts.length; i++) {
                var removidos = muts[i].removedNodes;
                for (var j = 0; j < removidos.length; j++) {
                    var no = removidos[j];
                    if (!no.classList || !no.classList.contains('purificacao-overlay')) continue;
                    var board = document.getElementById('board');
                    if (!board) return;
                    var halo = no.querySelector ? no.querySelector('.purificacao-halo') : null;
                    var br = board.getBoundingClientRect();
                    var cx = br.left + br.width / 2, cy = br.top + br.height / 2;
                    if (halo) {
                        var hx = parseFloat(halo.style.left), hy = parseFloat(halo.style.top);
                        if (!isNaN(hx)) cx = br.left + hx;
                        if (!isNaN(hy)) cy = br.top + hy;
                    }
                    var tokens = board.querySelectorAll('.token');
                    var melhor = null, melhorDist = Infinity;
                    tokens.forEach(function (t) {
                        var r = t.getBoundingClientRect();
                        if (!r.width) return;
                        var d = Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy);
                        if (d < melhorDist) { melhorDist = d; melhor = t; }
                    });
                    if (melhor) dissolver(melhor);
                    return;
                }
            }
        } catch (e) { /* nunca quebra o fim da partida */ }
    });
    var _boardObservado = null;
    function observarBoard() {
        var board = document.getElementById('board');
        if (board && board !== _boardObservado) {
            _boardObservado = board;
            _obsPvP.observe(board, { childList: true, attributes: true, attributeFilter: ['class'], subtree: true });
        }
        if (!board) setTimeout(observarBoard, 500);
    }
    setInterval(observarBoard, 2000);
    observarBoard();

    // diagnóstico/teste manual
    window._v310 = { dissolver: dissolver, restaurar: restaurar, limitarWalker: limitarWalker };
})();
