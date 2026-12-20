/* =================================================================
 * versao-jogo.js — V211
 * -----------------------------------------------------------------
 * Fonte ÚNICA da versão exibida no jogo: o próprio arquivo sw.js.
 *
 * Toda vez que o sw.js for bumpado (+1), a versão mostrada no perfil
 * e no rodapé do calendário acompanha automaticamente — sem precisar
 * alterar temas-catalogo.js nem calendario-tematico.js.
 *
 * O sw.js roda em outro contexto, então a leitura é assíncrona:
 *   fetch('sw.js?cb=<agora>') -> regex em `const CACHE = 'entidades-vNNN'`
 * O querystring impede o cache-first do service worker de devolver
 * uma cópia antiga do próprio sw.js.
 *
 * Fallback (v211) só entra se o fetch falhar, por ex. abrir o
 * index.html direto com file:// durante o desenvolvimento local.
 * ================================================================= */
(function () {
    'use strict';
    if (window._versaoJogoV211) return;
    window._versaoJogoV211 = true;

    // V306 (decisão do Jonatan): internamente v306, v307...; na
    // visualização (perfil/rodapé) 0.306, 0.307... — 1.0 é reservada
    // para o game finalizado. Só detalhe visual.
    const FALLBACK = 'v306';
    let atual = null;
    let resolvido = false;

    function parse(texto) {
        const m = String(texto || '').match(/const\s+CACHE\s*=\s*['"]entidades-v(\d+)['"]/);
        return m ? ('v' + m[1]) : null;
    }

    function exibicao(interna) {
        const m = String(interna || '').match(/^v(\d+)$/);
        return m ? ('0.' + m[1]) : interna;
    }
    window.getVersaoJogoInterna = function () { return atual || FALLBACK; };
    window.getVersaoJogo = function () {
        return exibicao(window.getVersaoJogoInterna());
    };
    window.getVersaoJogoFallback = FALLBACK;

    // Espelho dinâmico: qualquer código que ler window.VERSAO_JOGO
    // sempre recebe a versão vigente, mesmo se lida depois do fetch.
    try {
        Object.defineProperty(window, 'VERSAO_JOGO', {
            configurable: true,
            enumerable: true,
            get: function () { return window.getVersaoJogo(); },
            set: function () { /* ignorado: a fonte é o sw.js */ },
        });
    } catch (e) {
        window.VERSAO_JOGO = FALLBACK;
    }

    function notificar() {
        try {
            window.dispatchEvent(new Event('versaojogo:ready'));
        } catch (e) {
            try { window.dispatchEvent(new CustomEvent('versaojogo:ready')); } catch (e2) {}
        }
    }

    function resolver(textoOuVersao) {
        const v = String(textoOuVersao || '').indexOf('entidades-v') !== -1
            ? parse(textoOuVersao)
            : String(textoOuVersao || '');
        if (!v || !/^v\d+$/.test(v)) return false;
        atual = v;
        resolvido = true;
        notificar();
        return true;
    }

    // Exposto para testes/diagnóstico; não é usado pelo jogo.
    window._versaoJogoResolver = resolver;

    async function tentarFetch(url) {
        try {
            const resp = await fetch(url, { cache: 'no-store' });
            if (resp && resp.ok && resolver(await resp.text())) return true;
        } catch (e) {}
        return false;
    }

    async function carregar() {
        if (await tentarFetch('sw.js?cb=' + Date.now())) return;

        // Segunda tentativa: scriptURL do service worker ativo (se já registrado).
        try {
            const nav = (typeof navigator !== 'undefined') ? navigator : null;
            if (nav && nav.serviceWorker) {
                const reg = await nav.serviceWorker.ready;
                if (reg && reg.active && reg.active.scriptURL
                    && await tentarFetch(reg.active.scriptURL + '?cb=' + Date.now())) return;
            }
        } catch (e) {}

        // Terceira tentativa: sem querystring (ambientes sem SW ativo).
        await tentarFetch('sw.js');
        if (!resolvido) notificar(); // mantém o fallback visível
    }
    window._versaoJogoCarregar = carregar;

    // ⭐ V213: o evento de load é disparado no window (e também chega ao
    // document em alguns navegadores). Registra nos dois para garantir que
    // a versão seja lida do sw.js mesmo quando o script entra no fim do HTML.
    let iniciado = false;
    function aoCarregar() {
        if (iniciado) return;
        iniciado = true;
        carregar();
    }
    const doc = (typeof document !== 'undefined') ? document : null;
    const win = (typeof window !== 'undefined') ? window : null;
    const temWin = !!(win && typeof win.addEventListener === 'function');
    const temDoc = !!(doc && typeof doc.addEventListener === 'function');
    if (doc && doc.readyState === 'complete') aoCarregar();
    else if (temWin || temDoc) {
        if (temWin) win.addEventListener('load', aoCarregar, { once: true });
        if (temDoc) doc.addEventListener('load', aoCarregar, { once: true });
    } else {
        aoCarregar();
    }
})();
