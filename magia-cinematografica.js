/* =================================================================
 * magia-cinematografica.js — Projeção Ancestral — v307
 * -----------------------------------------------------------------
 * Camada visual separada, carregada por último. Substitui SÓ o
 * projétil 'Magic' (antes: sprite roxo deslizando em linha reta);
 * qualquer outro tipo delega ao spawnProjectile original, e sem
 * board/coordenadas/getStep também delega — nunca trava o ataque.
 *
 * Aprovado pelo Jonatan na prévia (bem cinematográfico):
 *   1. Conjuração (~190 ms): selo de grafismo indígena sob o mago
 *      (mesma assinatura do Despertar Ancestral), matéria do
 *      elemento convergindo em espiral, núcleo branco crescendo,
 *      arma equipada visível quando o jogo a fornece.
 *   2. Voo (~270 ms): orbe de núcleo branco alongado, halo do
 *      elemento, trajetória serpenteante viva com aceleração,
 *      filetes espiralando e trilha de matéria (brasa FOGO,
 *      folha TERRA, pena AR, gota ÁGUA).
 *   3. Impacto (~160 ms): flash, anel, selo quebrando no tile,
 *      coluna de matéria, explosão radial e shake leve existente.
 *
 * Elemento: do atacante (retrato online _elemSync primeiro — em
 * coop/PvP cada cliente vê a magia na cor verdadeira do dono);
 * Sumé (e trio) pelo elemento do save/nome do jogador.
 * Só visual: dano, turnos e sincronização intactos. Duração total
 * ~620 ms; modo leve encurta e corta selo/coluna.
 * ================================================================= */
(function () {
    'use strict';
    if (typeof window !== 'undefined' && window._magiaCinematograficaV307) return;
    if (typeof window !== 'undefined') window._magiaCinematograficaV307 = true;

    var CORES = {
        FOGO:  { cor: '#ff6a2a', clara: '#ffb37a', escura: '#a83232', materia: 'brasa' },
        TERRA: { cor: '#7ac74f', clara: '#c4e8a8', escura: '#2e6b1e', materia: 'folha' },
        AR:    { cor: '#ffd94d', clara: '#fff0b3', escura: '#a08000', materia: 'pena' },
        AGUA:  { cor: '#3fa9f5', clara: '#a8d8ff', escura: '#1e5a80', materia: 'gota' }
    };
    var TEMPOS = { conjurar: 190, voo: 270, impacto: 160 };
    TEMPOS.total = TEMPOS.conjurar + TEMPOS.voo + TEMPOS.impacto;

    function normElemento(el) {
        if (!el) return null;
        var s = String(el).toUpperCase().replace('Á', 'A');
        return CORES[s] ? s : null;
    }

    function elementoDoAtacante(from) {
        if (!from) return 'FOGO';
        var direto = normElemento(from._elemSync) || normElemento(from.element);
        if (direto) return direto;
        try {
            var h = (typeof STORY_HERO_CLASSES !== 'undefined' && from.class)
                ? STORY_HERO_CLASSES[from.class] : null;
            if (h && h.element) return normElemento(h.element) || 'FOGO';
        } catch (e) {}
        var save = normElemento(from._saveElemSync);
        if (save) return save;
        try {
            if (typeof getHeroStoryElement === 'function' && from.class) {
                var e1 = normElemento(getHeroStoryElement(from.class));
                if (e1) return e1;
            }
        } catch (e) {}
        try {
            if (typeof getSaveElement === 'function') {
                var e2 = normElemento(getSaveElement());
                if (e2) return e2;
            }
        } catch (e) {}
        return 'FOGO';
    }

    // Ponto do voo serpenteante: t 0..1, aceleração no fim e onda
    // perpendicular que morre nas pontas (nasce e acerta no centro).
    function pontoVoo(x0, y0, x1, y1, t) {
        var e = t * t * (3 - 2 * t); // smoothstep: acelera e firma
        var dx = x1 - x0, dy = y1 - y0;
        var dist = Math.hypot(dx, dy) || 1;
        var amp = Math.min(26, dist * 0.16) * Math.sin(Math.PI * t);
        var onda = Math.sin(t * Math.PI * 3.2) * amp;
        return {
            x: x0 + dx * e + (-dy / dist) * onda,
            y: y0 + dy * e + (dx / dist) * onda,
            angulo: Math.atan2(dy, dx) * 180 / Math.PI
        };
    }

    var api = {
        CORES: CORES, TEMPOS: TEMPOS,
        normElemento: normElemento,
        elementoDoAtacante: elementoDoAtacante,
        pontoVoo: pontoVoo
    };
    if (typeof window !== 'undefined') window.MagiaCinematografica = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    if (typeof document === 'undefined' || typeof window === 'undefined') return;

    var original = window.spawnProjectile;

    // ---------------------------------------------------------------
    // CSS
    // ---------------------------------------------------------------
    var style = document.createElement('style');
    style.id = 'magiaCinematograficaV307CSS';
    style.textContent = [
        '.mag307{position:absolute;pointer-events:none;z-index:70}',
        '.mag307-selo{width:96px;height:96px;margin:-48px 0 0 -48px;',
        'background-size:contain;background-repeat:no-repeat;',
        'background-position:center;transform-origin:50% 50%;',
        'animation:mag307Selo .62s ease-out forwards}',
        '@keyframes mag307Selo{0%{opacity:0;transform:translateY(34%) scaleY(.38) rotate(0deg) scale(.55)}',
        '30%{opacity:.95}70%{opacity:.9}',
        '100%{opacity:0;transform:translateY(34%) scaleY(.38) rotate(115deg) scale(1.12)}}',
        '.mag307-selo-impacto{animation:mag307SeloImpacto .34s ease-out forwards}',
        '@keyframes mag307SeloImpacto{0%{opacity:.95;transform:translateY(34%) scaleY(.38) rotate(0deg) scale(.7)}',
        '55%{opacity:.9}100%{opacity:0;transform:translateY(34%) scaleY(.38) rotate(-70deg) scale(1.45)}}',
        '.mag307-nucleo{width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;',
        'background:radial-gradient(circle,#fff 0 22%,var(--mag-clara) 42%,var(--mag-cor) 68%,transparent 74%);',
        'box-shadow:0 0 18px 5px var(--mag-cor);animation:mag307Nucleo .2s ease-out forwards}',
        '@keyframes mag307Nucleo{0%{opacity:0;transform:scale(.25)}',
        '65%{opacity:1;transform:scale(1.25)}100%{opacity:1;transform:scale(1)}}',
        '.mag307-arma{width:44px;height:44px;margin:-34px 0 0 -6px;object-fit:contain;',
        'filter:drop-shadow(0 0 7px var(--mag-cor));animation:mag307Arma .34s ease-out forwards}',
        '@keyframes mag307Arma{0%{opacity:0;transform:rotate(-24deg) translateY(8px) scale(.8)}',
        '45%{opacity:1;transform:rotate(10deg) translateY(-4px) scale(1.08)}',
        '100%{opacity:0;transform:rotate(22deg) translateY(-10px) scale(.95)}}',
        '.mag307-orbe{width:38px;height:20px;margin:-10px 0 0 -19px;border-radius:50%;',
        'background:radial-gradient(ellipse at 68% 50%,#fff 0 20%,var(--mag-clara) 40%,var(--mag-cor) 66%,transparent 78%);',
        'box-shadow:0 0 16px 5px var(--mag-cor),-14px 0 18px 2px var(--mag-cor);',
        'will-change:left,top,transform}',
        '.mag307-filete{width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;',
        'border:2px solid transparent;border-top-color:var(--mag-clara);',
        'border-bottom-color:var(--mag-cor);opacity:.85;will-change:left,top,transform}',
        '.mag307-part{width:7px;height:7px;margin:-3px 0 0 -3px;opacity:0;',
        'will-change:transform,opacity}',
        '.mag307-part.brasa{border-radius:50%;background:var(--mag-clara);box-shadow:0 0 7px 2px var(--mag-cor)}',
        '.mag307-part.folha{border-radius:90% 4px 90% 4px;background:var(--mag-cor);box-shadow:0 0 5px var(--mag-cor)}',
        '.mag307-part.pena{width:5px;height:11px;border-radius:90% 90% 40% 40%;background:var(--mag-clara);box-shadow:0 0 6px var(--mag-cor)}',
        '.mag307-part.gota{border-radius:50% 50% 60% 60%/70% 70% 40% 40%;background:var(--mag-clara);box-shadow:0 0 7px 1px var(--mag-cor)}',
        '.mag307-flash{width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;',
        'background:radial-gradient(circle,#fff 0,var(--mag-clara) 34%,var(--mag-cor) 64%,transparent 74%);',
        'box-shadow:0 0 26px 10px var(--mag-cor);animation:mag307Flash .3s ease-out forwards}',
        '@keyframes mag307Flash{0%{opacity:1;transform:scale(.6)}100%{opacity:0;transform:scale(3.4)}}',
        '.mag307-anel{width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;',
        'border:3px solid var(--mag-clara);box-shadow:0 0 18px var(--mag-cor),inset 0 0 10px var(--mag-cor);',
        'animation:mag307Anel .38s cubic-bezier(.25,.8,.3,1) forwards}',
        '@keyframes mag307Anel{0%{opacity:1;transform:scale(.7)}100%{opacity:0;transform:scale(4.6)}}',
        '.mag307-coluna{width:22px;height:64px;margin:-58px 0 0 -11px;border-radius:50%;',
        'background:linear-gradient(to top,var(--mag-cor),var(--mag-clara) 55%,transparent);',
        'opacity:.75;filter:blur(1px);transform-origin:50% 100%;',
        'animation:mag307Coluna .36s ease-out forwards}',
        '@keyframes mag307Coluna{0%{opacity:.85;transform:scaleY(.25) scaleX(1.25)}',
        '100%{opacity:0;transform:scaleY(1.25) scaleX(.55)}}',
        'html.modo-leve .mag307-selo,html.modo-leve .mag307-coluna{display:none!important}',
        '@media (prefers-reduced-motion: reduce){.mag307-selo,.mag307-coluna{display:none!important}}'
    ].join('');
    (document.head || document.documentElement).appendChild(style);

    function espera(ms) {
        return new Promise(function (resolve) { setTimeout(resolve, ms); });
    }
    function modoLeve() {
        return document.documentElement.classList.contains('modo-leve');
    }
    function seloFundo(cor) {
        try {
            if (window.AuraAncestral && window.AuraAncestral.seloSVG) {
                return window.AuraAncestral.seloSVG(cor);
            }
        } catch (e) {}
        return '';
    }
    function criar(board, classe, x, y, meta) {
        var el = document.createElement('div');
        el.className = 'mag307 ' + classe;
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        el.style.setProperty('--mag-cor', meta.cor);
        el.style.setProperty('--mag-clara', meta.clara);
        el.setAttribute('aria-hidden', 'true');
        board.appendChild(el);
        return el;
    }
    function particula(board, x, y, meta, dx, dy, dur, giro) {
        var p = criar(board, 'mag307-part ' + meta.materia, x, y, meta);
        requestAnimationFrame(function () {
            p.style.transition = 'transform ' + dur + 'ms cubic-bezier(.25,.8,.3,1),opacity ' + dur + 'ms ease-out';
            p.style.opacity = '0.95';
            p.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + giro + 'deg) scale(.25)';
            setTimeout(function () { p.style.opacity = '0'; }, Math.max(30, dur - 90));
        });
        setTimeout(function () { p.remove(); }, dur + 80);
        return p;
    }

    async function projetar(board, from, to, step) {
        var elemento = elementoDoAtacante(from);
        var meta = CORES[elemento];
        var leve = modoLeve();
        var pad = 8;
        var x0 = from.x * step + pad + step / 2;
        var y0 = from.y * step + pad + step / 2 - step * 0.12;
        var x1 = to.x * step + pad + step / 2;
        var y1 = to.y * step + pad + step / 2 - step * 0.08;
        var criados = [];
        function guarda(el) { criados.push(el); return el; }

        try {
            // ── Ato 1: conjuração ──────────────────────────────────
            if (!leve) {
                var selo = guarda(criar(board, 'mag307-selo', x0, y0 + step * 0.34, meta));
                selo.style.backgroundImage = seloFundo(meta.cor);
                selo.style.width = selo.style.height = Math.max(64, step * 1.55) + 'px';
                selo.style.margin = (-Math.max(64, step * 1.55) / 2) + 'px 0 0 ' +
                    (-Math.max(64, step * 1.55) / 2) + 'px';
            }
            try {
                if (typeof window._createStoryWeaponVisual === 'function') {
                    var arma = window._createStoryWeaponVisual(from, 'Mago');
                    if (arma) {
                        arma.className = (arma.className || '') + ' mag307 mag307-arma';
                        arma.style.left = x0 + 'px';
                        arma.style.top = y0 + 'px';
                        arma.style.setProperty('--mag-cor', meta.cor);
                        board.appendChild(arma);
                        guarda(arma);
                    }
                }
            } catch (e) {}
            var nucleo = guarda(criar(board, 'mag307-nucleo', x0, y0, meta));
            var nConv = leve ? 6 : 14;
            for (var i = 0; i < nConv; i++) {
                var a = (i / nConv) * Math.PI * 2 + Math.random() * 0.5;
                var r = step * (0.55 + Math.random() * 0.35);
                // nasce em volta e converge em espiral para o núcleo
                particula(board, x0 + Math.cos(a) * r, y0 + Math.sin(a) * r * 0.8,
                    meta, -Math.cos(a) * r, -Math.sin(a) * r * 0.8,
                    200, 220 + Math.random() * 180);
            }
            await espera(leve ? 110 : TEMPOS.conjurar);
            nucleo.remove();

            // ── Ato 2: voo serpenteante ────────────────────────────
            var orbe = guarda(criar(board, 'mag307-orbe', x0, y0, meta));
            var fileteA = guarda(criar(board, 'mag307-filete', x0, y0, meta));
            var fileteB = guarda(criar(board, 'mag307-filete', x0, y0, meta));
            var durVoo = leve ? 190 : TEMPOS.voo;
            var inicio = performance.now();
            var ultimoTrail = 0;
            await new Promise(function (resolve) {
                function quadro(agora) {
                    var t = Math.min(1, (agora - inicio) / durVoo);
                    var pt = pontoVoo(x0, y0, x1, y1, t);
                    orbe.style.left = pt.x + 'px';
                    orbe.style.top = pt.y + 'px';
                    orbe.style.transform = 'rotate(' + pt.angulo + 'deg) scale(' +
                        (0.85 + t * 0.45) + ')';
                    var giro = agora * 0.9;
                    fileteA.style.left = pt.x + 'px';
                    fileteA.style.top = pt.y + 'px';
                    fileteA.style.transform = 'rotate(' + giro + 'deg)';
                    fileteB.style.left = pt.x + 'px';
                    fileteB.style.top = pt.y + 'px';
                    fileteB.style.transform = 'rotate(' + (-giro * 1.25) + 'deg) scale(.72)';
                    if (!leve && agora - ultimoTrail > 16) {
                        ultimoTrail = agora;
                        particula(board, pt.x, pt.y, meta,
                            (Math.random() - 0.5) * 26, 10 + Math.random() * 22,
                            330, Math.random() * 320);
                    }
                    if (t < 1) requestAnimationFrame(quadro);
                    else resolve();
                }
                requestAnimationFrame(quadro);
            });
            orbe.remove(); fileteA.remove(); fileteB.remove();

            // ── Ato 3: impacto ─────────────────────────────────────
            guarda(criar(board, 'mag307-flash', x1, y1, meta));
            guarda(criar(board, 'mag307-anel', x1, y1, meta));
            if (!leve) {
                var seloImp = guarda(criar(board, 'mag307-selo mag307-selo-impacto',
                    x1, y1 + step * 0.36, meta));
                seloImp.style.backgroundImage = seloFundo(meta.clara);
                guarda(criar(board, 'mag307-coluna', x1, y1 + step * 0.3, meta));
                try {
                    board.classList.remove('fx2-shake');
                    void board.offsetWidth;
                    board.style.setProperty('--fx2-shake-intensity', '3px');
                    board.classList.add('fx2-shake');
                    setTimeout(function () { board.classList.remove('fx2-shake'); }, 200);
                } catch (e) {}
            }
            var nImp = leve ? 8 : 18;
            for (var j = 0; j < nImp; j++) {
                var ang = (j / nImp) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
                var d = step * (0.45 + Math.random() * 0.55);
                particula(board, x1, y1, meta,
                    Math.cos(ang) * d, Math.sin(ang) * d - step * 0.18,
                    360, Math.random() * 360);
            }
            await espera(leve ? 110 : TEMPOS.impacto);
        } finally {
            criados.forEach(function (el) { try { el.remove(); } catch (e) {} });
        }
    }

    window.spawnProjectile = async function (from, to, type) {
        if (type !== 'Magic') {
            if (typeof original === 'function') return original.apply(this, arguments);
            return Promise.resolve();
        }
        var board = document.getElementById('board');
        var step = (typeof window.getStep === 'function') ? window.getStep() : 0;
        if (!board || !from || !to ||
            typeof from.x !== 'number' || typeof to.x !== 'number' ||
            typeof from.y !== 'number' || typeof to.y !== 'number' || !step) {
            if (typeof original === 'function') return original.apply(this, arguments);
            return Promise.resolve();
        }
        try {
            return await projetar(board, from, to, step);
        } catch (e) {
            // Visual nunca pode travar o ataque: cai para o original.
            if (typeof original === 'function') return original.apply(this, arguments);
            return Promise.resolve();
        }
    };
    window.spawnProjectile._magiaCinematograficaV307 = true;
    console.log('✅ [V307] Magia cinematográfica (Projeção Ancestral) ativa.');
})();
