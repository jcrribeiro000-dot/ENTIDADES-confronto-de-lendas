// =================================================================
// jackpot-lv11-fix.js — V297
// -----------------------------------------------------------------
// Bug relatado: no card da Oca, herói nível 11 com Jackpot mostrava
// só "👑 Jackpot", sem os stats sorteados.
// Auditoria dos caminhos do stat lv11:
//   • animação do roll (ascensão/reroll): já mostra os 2 stats;
//   • card do Ritual nível 11: já mostra os 2 stats;
//   • badge da Oca (.stat11-oca-badge): SÓ escrevia "Jackpot" ← bug.
// Correção só de exibição: reescreve esse badge com os stats reais
// de STORY_PROGRESS.heroStat11. Não altera save, sorteio nem bônus.
// =================================================================
(function jackpotLv11FixV297() {
    if (window._jackpotLv11FixV297) return;
    window._jackpotLv11FixV297 = true;

    var STAT_NOME = {
        atk: 'ATK', hp: 'HP', formas: 'Formas', range: 'Alcance',
        pa: 'PA', cura: 'Cura', elemento: 'Elemento'
    };

    function textoJackpot(stat) {
        if (!stat || stat.tipo !== 'jackpot' || !Array.isArray(stat.stats)) return null;
        var partes = stat.stats.map(function (s) {
            var sinal = s.valor > 0 ? '+' : '';
            return sinal + s.valor + ' ' + (STAT_NOME[s.tipo] || s.tipo);
        });
        return '👑 Jackpot · ' + partes.join(' · ');
    }
    window.__jackpotLv11Texto = textoJackpot;

    function corrigir() {
        try {
            var progresso = window.STORY_PROGRESS;
            if (!progresso || !progresso.heroStat11) return;
            document.querySelectorAll('.story-hero-card .stat11-oca-badge').forEach(function (badge) {
                if (badge.dataset.jackpotCorrigido) return;
                if ((badge.textContent || '').indexOf('Jackpot') < 0) return;
                var card = badge.closest('.story-hero-card');
                var onclick = (card && card.getAttribute('onclick')) || '';
                var m = onclick.match(/toggleHeroSelection\('((?:\\'|[^'])*)'\)/);
                if (!m) return;
                var heroClass = m[1].replace(/\\'/g, "'");
                var texto = textoJackpot(progresso.heroStat11[heroClass]);
                if (!texto) return;
                badge.textContent = texto;
                badge.dataset.jackpotCorrigido = '1';
            });
        } catch (e) {}
    }

    var agendado = null;
    function agendar() {
        if (agendado) return;
        agendado = setTimeout(function () { agendado = null; corrigir(); }, 60);
    }
    function init() {
        if (document.body) {
            new MutationObserver(agendar).observe(document.body,
                { childList: true, subtree: true });
        }
        corrigir();
        [300, 900, 2000].forEach(function (ms) { setTimeout(corrigir, ms); });
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else { init(); }
})();
