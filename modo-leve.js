/* =================================================================
 * modo-leve.js — V222
 * -----------------------------------------------------------------
 * Opção manual nas Configurações do Modo História: "Modo leve".
 * Desligado por padrão. Ligado: remove só custo visual (partículas,
 * animações infinitas, sombras/brilhos e blend do tabuleiro).
 * Não altera regras, drops, corrupção, dificuldade, calendário nem raids.
 * ================================================================= */
(function () {
    'use strict';
    if (window._modoLeveV222) return;
    window._modoLeveV222 = true;

    const CHAVE = 'entity_story_settings';

    // ---- 1. Configuração persistida (padrão = DESLIGADO) -------------
    if (typeof STORY_DEFAULT_SETTINGS !== 'undefined' &&
        typeof STORY_DEFAULT_SETTINGS.modoLeve === 'undefined') {
        STORY_DEFAULT_SETTINGS.modoLeve = false;
    }
    if (typeof STORY_SETTINGS !== 'undefined' &&
        typeof STORY_SETTINGS.modoLeve === 'undefined') {
        let salvo = false;
        try {
            const raw = localStorage.getItem(CHAVE);
            if (raw) {
                const obj = JSON.parse(raw);
                if (typeof obj.modoLeve === 'boolean') {
                    STORY_SETTINGS.modoLeve = obj.modoLeve;
                    salvo = true;
                }
            }
        } catch (e) {}
        if (!salvo) STORY_SETTINGS.modoLeve = false;
    }

    function ativo() {
        return !!(typeof STORY_SETTINGS !== 'undefined' && STORY_SETTINGS.modoLeve);
    }

    function salvar() {
        if (typeof window.saveStorySettings === 'function') {
            window.saveStorySettings();
            return;
        }
        try {
            localStorage.setItem(CHAVE, JSON.stringify(STORY_SETTINGS));
        } catch (e) {}
    }

    // ---- 2. CSS de redução (só atua com a classe no <html>) ----------
    const CSS = `<style id="modoLeveCSS">
        html.modo-leve #board > .board-particles,
        html.modo-leve .atm-particle { display: none !important; }

        html.modo-leve #board > .board-tint { mix-blend-mode: normal !important; }

        html.modo-leve .aura-tema,
        html.modo-leve .aura-tema::before,
        html.modo-leve .aura-tema::after,
        html.modo-leve [class*="aura--"],
        html.modo-leve [class*="aura--"]::before,
        html.modo-leve [class*="aura--"]::after,
        html.modo-leve .lv11-glow,
        html.modo-leve .token.lv11-rays::before,
        html.modo-leve .lv11-bolt,
        html.modo-leve .lv11-bolt-glow,
        html.modo-leve [class*="encanto--"],
        html.modo-leve [class*="encanto--"]::before,
        html.modo-leve .encanto-tema,
        html.modo-leve .encanto-item,
        html.modo-leve .encanto-item::before,
        html.modo-leve [class*="encanto-item--"]::before,
        html.modo-leve #board .fx-id::before,
        html.modo-leve #board .fx-id::after,
        html.modo-leve #board .raid-boss-token::after,
        html.modo-leve .token img {
            animation: none !important;
            filter: none !important;
            box-shadow: none !important;
        }

        html.modo-leve .token { transition: none !important; }
    </style>`;

    if (!document.getElementById('modoLeveCSS')) {
        document.head.insertAdjacentHTML('beforeend', CSS);
    }

    function aplicar() {
        const on = ativo();
        document.documentElement.classList.toggle('modo-leve', on);
        return on;
    }

    window.modoLeveAtivo = ativo;
    window.modoLeveAplicar = aplicar;
    aplicar();

    // ---- 3. Reaplica depois de "Restaurar padrão" --------------------
    if (typeof window.applyStorySettings === 'function') {
        const _origApply = window.applyStorySettings;
        window.applyStorySettings = function () {
            const r = _origApply.apply(this, arguments);
            aplicar();
            return r;
        };
    }

    // ---- 4. Toggle na tela de configurações --------------------------
    if (typeof window.renderStorySettingsScreen === 'function') {
        const _origRender = window.renderStorySettingsScreen;
        window.renderStorySettingsScreen = function () {
            const r = _origRender.apply(this, arguments);
            const screen = document.getElementById('storyScreen');
            if (!screen) return r;

            const actions = screen.querySelector('.story-settings-actions');
            if (!actions || screen.querySelector('.story-settings-section-leve')) return r;

            const secao = document.createElement('div');
            secao.className = 'story-settings-section story-settings-section-leve';
            secao.innerHTML = `
                <div class="story-settings-section-title">⚡ DESEMPENHO</div>
                <div class="story-settings-row">
                    <label class="story-settings-label">Modo leve (menos efeitos)</label>
                    <label class="story-settings-toggle">
                        <input type="checkbox" id="setModoLeve" ${ativo() ? 'checked' : ''}>
                        <span class="story-settings-toggle-slider"></span>
                    </label>
                </div>
                <div class="story-settings-hint">
                    Remove partículas, brilhos animados, sombras e o blend do tabuleiro.
                    Também desliga as reaplicações constantes dos encantos temáticos.
                    Útil em celulares mais simples. Não muda regras, recompensas nem dificuldade.
                    A mudança vale na hora; se o ato estiver aberto, entre nele de novo.
                </div>
            `;
            actions.parentNode.insertBefore(secao, actions);

            const toggle = document.getElementById('setModoLeve');
            if (toggle) {
                toggle.addEventListener('change', function () {
                    STORY_SETTINGS.modoLeve = this.checked;
                    salvar();
                    aplicar();
                });
            }
            return r;
        };
    }

    console.log('✅ [V222] Modo leve instalado (padrão: desligado).');
})();
