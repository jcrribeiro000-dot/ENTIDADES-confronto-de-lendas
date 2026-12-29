/* =================================================================
 * aura-ancestral.js — Despertar Ancestral (lv11) — v309
 * -----------------------------------------------------------------
 * Camada visual separada (manutenção num arquivo só), no padrão de
 * identidade-visual.js / tutorial-guiado.js: observa o DOM e desenha
 * por cima, sem tocar em combate/save/coop/PvP.
 *
 * Conceito aprovado pelo Jonatan (prévia "Despertar Ancestral"):
 *   1. Selo de grafismo indígena no chão (anéis de triângulos e
 *      losangos girando em sentidos opostos, cor do elemento).
 *   2. Espírito ancestral: silhueta maior do próprio herói,
 *      translúcida na cor do elemento, pulsando atrás dele.
 *   3. Partículas com matéria do elemento subindo em espiral
 *      (brasa FOGO, folha TERRA, pena/pólen AR, gota ÁGUA).
 *   4. Descarga branca rara escapando (herdada da prévia v7).
 * Substitui a aura antiga de raios dourados (V43–V46), que lia "+-".
 *
 * Verdade online: em coop/PvP o nível/skin/elemento do OUTRO jogador
 * vêm do retrato da sala (p._nivelSync/_skinSync/_elemSync/
 * _saveElemSync, publicados por coop.js/pvp.js no v306). Sem retrato
 * (sala legada), o parceiro NÃO ganha aura emprestada do meu save.
 *
 * Tupã/Sumé/Caipora: elemento = elemento do save (atribuído pelo
 * nome do jogador), qualquer um dos quatro — local via
 * getSaveElement(), parceiro via saveElemento do retrato.
 *
 * Desempenho (Moto G10): só transform/opacity, sem blur grande, sem
 * regenerar forma em JS. Modo leve: só o selo estático.
 * ================================================================= */
(function () {
    'use strict';
    if (typeof window !== 'undefined' && window._auraAncestralV309) return;
    if (typeof window !== 'undefined') window._auraAncestralV309 = true;

    var CORES = {
        FOGO:  { cor: '#ff6a2a', clara: '#ffb37a', particula: 'brasa' },
        TERRA: { cor: '#7ac74f', clara: '#c4e8a8', particula: 'folha' },
        AR:    { cor: '#ffd94d', clara: '#fff0b3', particula: 'pena' },
        AGUA:  { cor: '#3fa9f5', clara: '#a8d8ff', particula: 'gota' }
    };

    function normElemento(el) {
        if (!el) return null;
        var s = String(el).toUpperCase().replace('Á', 'A');
        return CORES[s] ? s : null;
    }

    // Elemento do herói para a aura (NÃO é o do amuleto):
    // fixo da classe; Tupã/Sumé/Caipora (element null) = elemento do
    // save/nome do jogador — do parceiro, o saveElemento do retrato.
    function elementoDoHeroi(heroClass, saveElemSync) {
        try {
            var h = (typeof STORY_HERO_CLASSES !== 'undefined')
                ? STORY_HERO_CLASSES[heroClass] : null;
            if (h && h.element) return normElemento(h.element) || 'FOGO';
            if (saveElemSync) return normElemento(saveElemSync) || 'FOGO';
            if (typeof getSaveElement === 'function') {
                return normElemento(getSaveElement()) || 'FOGO';
            }
        } catch (e) {}
        return 'FOGO';
    }

    function nivelLocal(heroClass) {
        try {
            if (typeof getHeroLevel === 'function') return getHeroLevel(heroClass) || 1;
        } catch (e) {}
        return 1;
    }

    // Selo de grafismo: anel de triângulos + anel de losangos (SVG).
    var _seloCache = {};
    function seloSVG(cor) {
        if (_seloCache[cor]) return _seloCache[cor];
        var tri = '', los = '', i, a, x, y;
        for (i = 0; i < 16; i++) {
            a = (i / 16) * Math.PI * 2;
            x = 100 + Math.cos(a) * 88; y = 100 + Math.sin(a) * 88;
            tri += '<path d="M' + x.toFixed(1) + ' ' + (y - 9).toFixed(1) +
                ' L' + (x + 7).toFixed(1) + ' ' + (y + 6).toFixed(1) +
                ' L' + (x - 7).toFixed(1) + ' ' + (y + 6).toFixed(1) +
                ' Z" fill="' + cor + '"/>';
        }
        for (i = 0; i < 12; i++) {
            a = (i / 12) * Math.PI * 2 + 0.26;
            x = 100 + Math.cos(a) * 64; y = 100 + Math.sin(a) * 64;
            los += '<path d="M' + x.toFixed(1) + ' ' + (y - 8).toFixed(1) +
                ' L' + (x + 5).toFixed(1) + ' ' + y.toFixed(1) +
                ' L' + x.toFixed(1) + ' ' + (y + 8).toFixed(1) +
                ' L' + (x - 5).toFixed(1) + ' ' + y.toFixed(1) +
                ' Z" fill="' + cor + '"/>';
        }
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">' +
            '<circle cx="100" cy="100" r="96" fill="none" stroke="' + cor +
            '" stroke-width="3" stroke-dasharray="14 7" opacity=".85"/>' +
            tri +
            '<circle cx="100" cy="100" r="74" fill="none" stroke="' + cor +
            '" stroke-width="2" opacity=".6"/>' + los +
            '<circle cx="100" cy="100" r="50" fill="none" stroke="' + cor +
            '" stroke-width="2" stroke-dasharray="6 6" opacity=".5"/></svg>';
        _seloCache[cor] = 'url("data:image/svg+xml,' +
            encodeURIComponent(svg) + '")';
        return _seloCache[cor];
    }

    var api = {
        CORES: CORES,
        normElemento: normElemento,
        elementoDoHeroi: elementoDoHeroi,
        seloSVG: seloSVG
    };
    if (typeof window !== 'undefined') window.AuraAncestral = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    if (typeof document === 'undefined') return;

    // ---------------------------------------------------------------
    // CSS
    // ---------------------------------------------------------------
    var style = document.createElement('style');
    style.id = 'auraAncestralV309CSS';
    style.textContent = [
        /* aura antiga (V43–V46) aposentada de verdade (v308):
         * o v307 só escondia .lv11-bolts (V45), mas quem desenhava
         * no tabuleiro era o SVG do V46 (.lv11-lightning-svg) e o
         * ::before de raios do V44 (.token.lv11-rays) — por isso a
         * aura antiga "voltou" no print. Mata todos os caminhos.
         * Aura TEMÁTICA aplicada pelo jogador (.aura-tema) é item
         * escolhido e continua valendo por cima. */
        '.lv11-bolts,.lv11-lightning-svg{display:none!important}',
        '.token.lv11-rays::before,.token.lv11-lightning::before,' +
            '.token.lv11-lightning::after{content:none!important;' +
            'display:none!important}',
        /* v309 — DIREÇÃO DO HERÓI (bug relatado: herói lv11 virava
         * para o boss, virava para o outro lado e repetia).
         * Causa: a direção É a animação breatheFlipped (scale(-1,1))
         * da classe .flipped no sprite. O v306 pôs aqui
         * img.lv11-glow{animation:none!important} para matar o pulso
         * antigo — mas isso também matava o breatheFlipped sempre
         * que os patches V43–V46 reaplicavam .lv11-glow no sprite
         * (hooks de update + monitor de 3s), e a varredura desta
         * camada removia a classe logo depois: flip liga/desliga em
         * ciclo. Correção: NÃO tocar na animação do sprite do
         * token; matar só o contorno (filter) e reafirmar as
         * animações de direção com !important, para a presença ou
         * ausência de .lv11-glow nunca mudar o lado do herói.
         * Fora do tabuleiro (card/status/detalhes, sem classe de
         * direção) o pulso antigo continua desligado. */
        'img.lv11-glow{filter:none!important}',
        'img.lv11-glow:not(.flipped):not(.normal)' +
            ':not(.iara-flipped):not(.iara-normal)' +
            '{animation:none!important}',
        '.token img.normal{animation:breatheNormal 2s infinite ' +
            'ease-in-out!important}',
        '.token img.flipped{animation:breatheFlipped 2s infinite ' +
            'ease-in-out!important}',
        '.token img.iara-normal{animation:breatheIaraNormal 2s ' +
            'infinite ease-in-out!important}',
        '.token img.iara-flipped{animation:breatheIaraFlipped 2s ' +
            'infinite ease-in-out!important}',
        /* espírito acompanha o lado do herói (v309): sem isso ele
         * pulsava virado para o lado contrário do sprite flipado */
        '.token:has(>img.flipped) .anc-espirito,' +
            '.token:has(>img.iara-normal) .anc-espirito' +
            '{--anc-espelho:-1}',
        '.anc-wrap{position:relative;display:block;width:fit-content;' +
            'margin-left:auto;margin-right:auto;overflow:visible}',
        '.anc{position:absolute;inset:-16% -14% -6% -14%;' +
            'pointer-events:none;z-index:0;overflow:visible}',
        '.anc-selo{position:absolute;left:50%;bottom:-3%;width:124%;' +
            'aspect-ratio:1;transform:translateX(-50%) scaleY(.40);' +
            'transform-origin:50% 100%;' +
            'pointer-events:none}',
        '.anc-selo-a,.anc-selo-b{position:absolute;inset:0;' +
            'background-size:contain;background-repeat:no-repeat;' +
            'background-position:center;opacity:.9}',
        '.anc-selo-a{animation:ancGira 14s linear infinite}',
        '.anc-selo-b{inset:13%;opacity:.65;' +
            'animation:ancGiraRev 10s linear infinite}',
        '@keyframes ancGira{to{transform:rotate(360deg)}}',
        '@keyframes ancGiraRev{to{transform:rotate(-360deg)}}',
        '.anc-espirito{position:absolute;inset:0;width:100%;height:100%;' +
            'object-fit:contain;transform-origin:50% 100%;opacity:0;' +
            'mix-blend-mode:screen;pointer-events:none;' +
            'animation:ancEspirito 3.8s ease-in-out infinite}',
        '@keyframes ancEspirito{' +
            '0%,100%{opacity:0;transform:scale(1.08) scaleX(var(--anc-espelho,1)) translateY(2%)}' +
            '38%{opacity:.36;transform:scale(1.30) scaleX(var(--anc-espelho,1)) translateY(-5%)}' +
            '58%{opacity:.30;transform:scale(1.34) scaleX(var(--anc-espelho,1)) translateY(-7%)}' +
            '82%{opacity:0;transform:scale(1.40) scaleX(var(--anc-espelho,1)) translateY(-10%)}}',
        '.anc-part{position:absolute;bottom:6%;width:7px;height:7px;' +
            'pointer-events:none;opacity:0;' +
            'animation:ancSubir var(--anc-d,2.6s) linear infinite;' +
            'animation-delay:var(--anc-atraso,0s)}',
        '@keyframes ancSubir{' +
            '0%{opacity:0;transform:translate(0,0) rotate(0deg)}' +
            '18%{opacity:.95}' +
            '50%{transform:translate(var(--anc-desvio,8px),-190%) rotate(160deg)}' +
            '82%{opacity:.7}' +
            '100%{opacity:0;transform:translate(calc(var(--anc-desvio,8px) * -1),-380%) rotate(320deg)}}',
        '.anc-part.brasa{border-radius:50%;background:var(--anc-clara);' +
            'box-shadow:0 0 6px 2px var(--anc-cor)}',
        '.anc-part.folha{border-radius:90% 4px 90% 4px;background:var(--anc-cor);' +
            'box-shadow:0 0 4px var(--anc-cor)}',
        '.anc-part.pena{width:5px;height:11px;border-radius:90% 90% 40% 40%;' +
            'background:var(--anc-clara);box-shadow:0 0 5px var(--anc-cor)}',
        '.anc-part.gota{border-radius:50% 50% 60% 60%/70% 70% 40% 40%;' +
            'background:var(--anc-clara);box-shadow:0 0 6px 1px var(--anc-cor)}',
        '.anc-descarga{position:absolute;inset:0;width:100%;height:100%;' +
            'overflow:visible;pointer-events:none;opacity:0;' +
            'animation:ancDescarga 7s linear infinite}',
        '@keyframes ancDescarga{' +
            '0%,71%,79%,100%{opacity:0}' +
            '72%{opacity:.95}74%{opacity:.25}76%{opacity:.85}}',
        /* sprite acima da aura; barra de HP acima de tudo.
         * v307: NUNCA sobrescrever o posicionamento do token do
         * tabuleiro (.token é absolute; .anc-host relative o tirava
         * do tile e o sprite sumia). Só hosts comuns ganham relative. */
        '.anc-host:not(.token){position:relative}',
        '.token.anc-host{position:absolute}',
        '.anc-host>img{position:relative;z-index:2}',
        '.token>.anc{z-index:0}',
        '.token .anc-espirito{width:100%!important;height:100%!important;' +
            'animation:ancEspiritoToken 3.8s ease-in-out infinite}',
        /* .anc maior no tabuleiro: espírito precisa passar do sprite
         * de 140% para o pulso expandindo aparecer em volta dele */
        '.token>.anc{inset:-42% -34% -10% -34%}',
        /* selo mantém o tamanho do v307 apesar da .anc maior */
        '.token .anc-selo{width:92%;bottom:1%}',
        '@keyframes ancEspiritoToken{' +
            '0%,100%{opacity:0;transform:scale(.92) scaleX(var(--anc-espelho,1)) translateY(3%)}' +
            '38%{opacity:.52;transform:scale(1.12) scaleX(var(--anc-espelho,1)) translateY(-4%)}' +
            '58%{opacity:.46;transform:scale(1.16) scaleX(var(--anc-espelho,1)) translateY(-6%)}' +
            '82%{opacity:0;transform:scale(1.22) scaleX(var(--anc-espelho,1)) translateY(-9%)}}',
        /* barra de HP: NUNCA relative (v307 derrubou o absolute
         * original e a barra sumiu no fluxo flex do token).
         * Reafirma a geometria original acima de sprite e aura. */
        '.token.anc-host>.hp-container{position:absolute;top:-12px;' +
            'left:10%;width:80%;height:6px;z-index:5}',
        /* modo leve / menos movimento: só o selo, parado */
        'html.modo-leve .anc-espirito,html.modo-leve .anc-part,' +
            'html.modo-leve .anc-descarga{display:none!important}',
        'html.modo-leve .anc-selo-a,html.modo-leve .anc-selo-b{' +
            'animation:none!important}',
        '@media (prefers-reduced-motion: reduce){' +
            '.anc-espirito,.anc-part,.anc-descarga{display:none!important}' +
            '.anc-selo-a,.anc-selo-b{animation:none!important}}'
    ].join('');
    (document.head || document.documentElement).appendChild(style);

    // ---------------------------------------------------------------
    // Construção / remoção
    // ---------------------------------------------------------------
    var DESCARGA_SVG = '<svg class="anc-descarga" viewBox="0 0 100 100" ' +
        'preserveAspectRatio="none" aria-hidden="true">' +
        '<path d="M58 4 L44 34 L56 36 L38 66 L50 64 L34 96" fill="none" ' +
        'stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M46 36 L30 48 M48 64 L64 74" fill="none" ' +
        'stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round"/></svg>';

    function montarAura(host, img, elemento) {
        var meta = CORES[elemento] || CORES.FOGO;
        var anc = document.createElement('div');
        anc.className = 'anc';
        anc.dataset.elemento = elemento;
        anc.setAttribute('aria-hidden', 'true');
        anc.style.setProperty('--anc-cor', meta.cor);
        anc.style.setProperty('--anc-clara', meta.clara);

        var selo = document.createElement('div');
        selo.className = 'anc-selo';
        var seloA = document.createElement('div');
        seloA.className = 'anc-selo-a';
        seloA.style.backgroundImage = seloSVG(meta.cor);
        var seloB = document.createElement('div');
        seloB.className = 'anc-selo-b';
        seloB.style.backgroundImage = seloSVG(meta.clara);
        selo.appendChild(seloA);
        selo.appendChild(seloB);
        anc.appendChild(selo);

        if (img && img.getAttribute('src')) {
            var esp = document.createElement('img');
            esp.className = 'anc-espirito';
            esp.alt = '';
            esp.src = img.getAttribute('src');
            esp.style.filter = 'saturate(1.9) brightness(1.3) ' +
                'drop-shadow(0 0 7px ' + meta.cor + ')';
            anc.appendChild(esp);
        }

        for (var i = 0; i < 8; i++) {
            var p = document.createElement('span');
            p.className = 'anc-part ' + meta.particula;
            p.style.left = (14 + Math.random() * 72) + '%';
            p.style.setProperty('--anc-d', (2.1 + Math.random() * 1.6) + 's');
            p.style.setProperty('--anc-atraso', (-Math.random() * 3) + 's');
            p.style.setProperty('--anc-desvio',
                ((Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 9)) + 'px');
            anc.appendChild(p);
        }
        anc.insertAdjacentHTML('beforeend', DESCARGA_SVG);
        host.insertBefore(anc, host.firstChild);
        host.classList.add('anc-host');
        return anc;
    }

    // Garante aura (ou ausência dela) num host conforme nível/elemento.
    function sincronizar(host, img, nivel, elemento) {
        if (!host) return;
        var anc = host.querySelector(':scope > .anc');
        var quer = nivel >= 11 && !!elemento;
        if (!quer) {
            if (anc) anc.remove();
            host.classList.remove('anc-host');
            return;
        }
        if (anc && anc.dataset.elemento !== elemento) {
            anc.remove();
            anc = null;
        }
        if (!anc) anc = montarAura(host, img, elemento);
        // Espírito acompanha sprite/skin/direção atuais.
        // Direção: .flipped/.iara-normal = sprite espelhado (v309).
        if (img && img.classList) {
            var espelhado = img.classList.contains('flipped') ||
                img.classList.contains('iara-normal');
            anc.style.setProperty('--anc-espelho', espelhado ? '-1' : '1');
        }
        var esp = anc.querySelector('.anc-espirito');
        if (img && img.getAttribute('src')) {
            if (!esp) {
                anc.remove();
                montarAura(host, img, elemento);
            } else if (esp.getAttribute('src') !== img.getAttribute('src')) {
                esp.src = img.getAttribute('src');
            }
        }
    }

    function envolver(img) {
        var pai = img.parentElement;
        if (pai && pai.classList.contains('anc-wrap')) return pai;
        var wrap = document.createElement('span');
        wrap.className = 'anc-wrap';
        pai.insertBefore(wrap, img);
        wrap.appendChild(img);
        return wrap;
    }

    function classeDoCard(card) {
        var attr = (card && card.getAttribute('onclick')) || '';
        var m = attr.match(/toggleHeroSelection\('((?:\\'|[^'])*)'\)/) ||
            attr.match(/openHeroDetails\('((?:\\'|[^'])*)'\)/);
        if (m) return m[1].replace(/\\'/g, "'");
        return null;
    }

    function classePorAlt(img) {
        var alt = img && img.getAttribute('alt');
        if (!alt || typeof STORY_HERO_CLASSES === 'undefined') return null;
        var chaves = Object.keys(STORY_HERO_CLASSES);
        for (var i = 0; i < chaves.length; i++) {
            var h = STORY_HERO_CLASSES[chaves[i]];
            if (h && (h.displayName === alt || chaves[i] === alt)) return chaves[i];
        }
        return null;
    }

    function listaPlayers() {
        try {
            if (typeof players !== 'undefined' && Array.isArray(players)) return players;
        } catch (e) {}
        return Array.isArray(window.players) ? window.players : [];
    }

    function emOnline() {
        return !!(window._coopMode || window._pvpMode);
    }

    // ---------------------------------------------------------------
    // Varredura de todos os lugares onde o herói aparece
    // ---------------------------------------------------------------
    function limparAuraAntiga() {
        document.querySelectorAll('.lv11-bolts,.lv11-lightning-svg')
            .forEach(function (el) { el.remove(); });
        document.querySelectorAll('.token.lv11-rays,.token.lv11-lightning')
            .forEach(function (el) {
                el.classList.remove('lv11-rays', 'lv11-lightning');
            });
        document.querySelectorAll('img.lv11-glow')
            .forEach(function (el) { el.classList.remove('lv11-glow'); });
    }

    function varrer() {
        try { limparAuraAntiga(); } catch (e) {}
        try { varrerBatalha(); } catch (e) {}
        try { varrerCards(); } catch (e) {}
        try { varrerDetalhes(); } catch (e) {}
        // v358: aura temática sincroniza NESTA varredura (sem observer/
        // timer próprios). Idempotente: tela igual não cria/remove nó.
        try {
            if (typeof window.aurasTematicasSincronizar === 'function') {
                window.aurasTematicasSincronizar();
            }
        } catch (e) {}
    }

    function varrerBatalha() {
        var lista = listaPlayers();
        lista.forEach(function (p) {
            if (!p || !p.class) return;
            var token = document.getElementById('tokenP' + p.id);
            if (!token) return;
            var img = token.querySelector(':scope > img');
            var nivel, elemento;
            if (emOnline()) {
                // Verdade do retrato; sem nível publicado = sem aura
                // (nunca emprestar o nível do meu save ao parceiro).
                nivel = (typeof p._nivelSync === 'number') ? p._nivelSync : 0;
                elemento = elementoDoHeroi(p.class, p._saveElemSync);
            } else {
                nivel = nivelLocal(p.class);
                elemento = elementoDoHeroi(p.class, null);
            }
            sincronizar(token, img, (p.dead || p.placeholder) ? 0 : nivel, elemento);
        });
        // Painel lateral de status (coop/PvP/solo)
        document.querySelectorAll('.hero-status-row').forEach(function (row, i) {
            var p = lista[i];
            var img = row.querySelector('.hero-status-sprite');
            if (!p || !p.class || !img) return;
            var nivel = emOnline()
                ? ((typeof p._nivelSync === 'number') ? p._nivelSync : 0)
                : nivelLocal(p.class);
            var elemento = elementoDoHeroi(p.class,
                emOnline() ? p._saveElemSync : null);
            sincronizar(envolver(img), img, p.dead ? 0 : nivel, elemento);
        });
    }

    function varrerCards() {
        // Oca, seleção de evento/coop/PvP/torre, ritual: sprite do card.
        document.querySelectorAll('img.story-hero-sprite').forEach(function (img) {
            var card = img.closest('.story-hero-card') || img.parentElement;
            if (card && card.classList && card.classList.contains('locked')) {
                var wrap0 = img.parentElement;
                if (wrap0 && wrap0.classList.contains('anc-wrap')) {
                    sincronizar(wrap0, img, 0, null);
                }
                return;
            }
            var heroClass = classeDoCard(card) || classePorAlt(img);
            if (!heroClass) return;
            sincronizar(envolver(img), img, nivelLocal(heroClass),
                elementoDoHeroi(heroClass, null));
        });
    }

    function varrerDetalhes() {
        document.querySelectorAll('img.hero-details-sprite').forEach(function (img) {
            var heroClass = classePorAlt(img);
            if (!heroClass) return;
            sincronizar(envolver(img), img, nivelLocal(heroClass),
                elementoDoHeroi(heroClass, null));
        });
    }

    // ---------------------------------------------------------------
    // Observação (re-render das telas reaplica; sem loop: ignora .anc)
    // ---------------------------------------------------------------
    var agendado = false;
    function agendar() {
        if (agendado) return;
        agendado = true;
        setTimeout(function () { agendado = false; varrer(); }, 120);
    }
    if (typeof MutationObserver !== 'undefined' && document.body) {
        new MutationObserver(function (muts) {
            for (var i = 0; i < muts.length; i++) {
                var alvo = muts[i].target;
                if (alvo && alvo.closest &&
                    alvo.closest('.anc,.tema-aura,.profile-aura-seal')) continue;
                // Inserção/remoção só da camada temática não reagenda:
                // ela é resultado desta varredura, não mudança da tela.
                var nos = muts[i].addedNodes;
                var soTema = nos.length > 0;
                for (var j = 0; j < nos.length; j++) {
                    var n = nos[j];
                    if (!n.classList || (!n.classList.contains('tema-aura') &&
                        !n.classList.contains('profile-aura-seal'))) {
                        soTema = false; break;
                    }
                }
                if (soTema && !muts[i].removedNodes.length) continue;
                agendar();
                return;
            }
        }).observe(document.body, {
            childList: true, subtree: true,
            attributes: true, attributeFilter: ['src', 'class']
        });
    }
    setInterval(varrer, 2000);
    setTimeout(varrer, 300);
    setTimeout(varrer, 1200);
    api.varrer = varrer;
    console.log('✅ [V309] Despertar Ancestral (aura lv11) ativo — direção do herói estável.');
})();
