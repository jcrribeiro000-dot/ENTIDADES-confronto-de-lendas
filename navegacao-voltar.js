// ================================================================
// ↩️ NAVEGAÇÃO — VOLTAR UMA TELA POR VEZ (v340)
// ----------------------------------------------------------------
// Autoridade única da hierarquia de telas:
//   • botão flutuante do canto superior esquerdo;
//   • botões "← VOLTAR" de rodapé que pulariam uma tela;
//   • botão/gesto voltar do aparelho (popstate).
//
// A pilha guarda a rota REAL percorrida (ex.: Aldeia → Eventos →
// Sete Selados → fases do dia). Voltar desempilha exatamente um
// passo. Se a tela foi aberta direto (sem rota), vale o pai da
// hierarquia. Overlays (Calendário, Coop, PvP, Torre, Expedições,
// detalhes do herói...) são um passo: voltar fecha só o overlay,
// com a tela de baixo intacta. Em batalha, voltar do aparelho não
// abandona a partida nem pula de tela — sair é pelo botão da
// batalha. Na tela final dos Selados, voltar retorna aos Selados.
// ================================================================
(function navegacaoVoltarV340() {
    'use strict';
    if (window._navegacaoVoltarAtivo) return;
    window._navegacaoVoltarAtivo = true;

    var TELAS = {
        aldeia:        { fn: 'renderAldeiaScreen',        rotulo: 'ALDEIA',          pai: null },
        atos:          { fn: 'renderAtosScreen',          rotulo: 'ATOS',            pai: 'aldeia' },
        atoFases:      { fn: 'renderAtosScreen',          rotulo: 'ATOS',            pai: 'atos' },
        oca:           { fn: 'renderOcaScreenFiltered',   rotulo: 'OCA',             pai: 'aldeia' },
        loja:          { fn: 'renderLojaScreenCompleta',  rotulo: 'ALDEIA',          pai: 'aldeia' },
        ritual:        { fn: 'renderRitualScreen',        rotulo: 'RITUAL',          pai: 'aldeia' },
        bestiario:     { fn: 'renderBestiaryScreen',      rotulo: 'BESTIÁRIO',       pai: 'aldeia' },
        tesouraria:    { fn: 'renderTesourariaScreen',    rotulo: 'TESOURARIA',      pai: 'aldeia' },
        eventos:       { fn: 'renderEventosHubScreen',    rotulo: 'EVENTOS',         pai: 'aldeia' },
        selados:       { fn: 'renderSeteSeladosScreen',   rotulo: 'SETE SELADOS',    pai: 'eventos' },
        seladosFases:  { fn: 'renderSeteSeladosScreen',   rotulo: 'SETE SELADOS',    pai: 'selados' },
        seladosLoja:   { fn: 'renderEventoShopScreen',    rotulo: 'LOJA DAS SOMBRAS', pai: 'selados' },
        nacoes:        { fn: 'renderSeteNacoesScreen',    rotulo: 'SETE NAÇÕES',     pai: 'eventos' },
        nacaoFases:    { fn: 'renderSeteNacoesScreen',    rotulo: 'SETE NAÇÕES',     pai: 'nacoes' },
        nacoesLoja:    { fn: 'renderLojaNacoes',          rotulo: 'LOJA DAS NAÇÕES', pai: 'nacoes' },
        raidsRegional: { fn: 'raidSoloOpenMenu',          rotulo: 'RAIDS',           pai: 'eventos' },
        raidMenu:      { fn: 'raidAbrirTelaSelecao',      rotulo: 'RAIDS',           pai: 'eventos' },
        raidForja:     { fn: 'raidAbrirTelaSelecao',      rotulo: 'RAIDS',           pai: 'raidMenu' },
        perfil:        { fn: '_abrirTelaPerfilV3',        rotulo: 'PERFIL',          pai: 'aldeia' },
        conquistas:    { fn: 'renderConquistasScreen',    rotulo: 'CONQUISTAS',      pai: 'perfil' },
        ajuda:         { fn: 'renderAjudaScreen',         rotulo: 'AJUDA',           pai: 'perfil' },
        sobre:         { fn: '_abrirTelaSobreDarkwind',   rotulo: 'SOBRE',           pai: 'perfil' },
        config:        { fn: 'renderStorySettingsScreen', rotulo: 'CONFIGURAÇÕES',   pai: 'aldeia' }
    };

    var OVERLAYS = [
        { id: 'finalSelados',  rotulo: 'SETE SELADOS', finalSelados: true },
        { id: 'calendario',    rotulo: 'CALENDÁRIO',   fechar: 'calendarioFechar' },
        { id: 'expedicoes',    rotulo: 'EXPEDIÇÕES',   fechar: '_expFecharLista' },
        { id: 'expedicao',     rotulo: 'EXPEDIÇÃO',    fechar: '_expFechar' },
        { id: 'coop',          rotulo: 'COOP',         fechar: 'coopFecharPainel' },
        { id: 'pvp',           rotulo: 'PVP',          fechar: 'pvpFecharPainel' },
        { id: 'torreSub',      rotulo: 'SAMAÚMA',      torreSub: true },
        { id: 'torre',         rotulo: 'SAMAÚMA',      fechar: 'torreFechar' },
        { id: 'raidPrep',      rotulo: 'RAIDS',        fechar: 'raidSoloClosePreparation' },
        { id: 'raidEntrada',   rotulo: 'RAID',         remover: 'raidModalEntrada' },
        { id: 'detalhesHeroi', rotulo: 'HERÓI',        fechar: 'closeHeroDetails' },
        { id: 'upgradeItem',   rotulo: 'ITEM',         remover: 'upgradeModalOverlay' },
        { id: 'modalGenerico', rotulo: 'VOLTAR',       generico: true }
    ];

    function visivel(el) {
        if (!el) return false;
        try {
            var cs = getComputedStyle(el);
            return cs.display !== 'none' && cs.visibility !== 'hidden';
        } catch (e) { return true; }
    }

    function overlayAtual() {
        var ov;
        ov = document.querySelector('#gameOverlay.active .victory-panel.selados-final');
        if (ov && visivel(document.getElementById('gameOverlay'))) return 'finalSelados';
        ov = document.getElementById('calendarioOverlay');
        if (ov && ov.classList.contains('active') && visivel(ov)) return 'calendario';
        if (visivel(document.getElementById('expedicoesListaOverlay'))) return 'expedicoes';
        if (document.querySelector('#expedicaoOverlay, #expedicaoOverlayV86, .expedicao-overlay')) return 'expedicao';
        if (document.getElementById('coopPainel')) return 'coop';
        if (document.getElementById('pvpPainel')) return 'pvp';
        ov = document.getElementById('torreOverlay');
        if (ov) return ov.querySelector('#torreFechar') ? 'torre' : 'torreSub';
        if (document.querySelector('#storyScreen .raid-preparation-overlay')) return 'raidPrep';
        if (document.getElementById('raidModalEntrada')) return 'raidEntrada';
        if (document.querySelector('.hero-details-overlay')) return 'detalhesHeroi';
        if (document.getElementById('upgradeModalOverlay')) return 'upgradeItem';
        if (document.getElementById('battleHeroModal') ||
            document.getElementById('escolherLiderOverlay') ||
            document.querySelector('.enc-escolha-painel')) return 'modalGenerico';
        return null;
    }

    function telaFinalGenerica() {
        var ids = ['gameOverlay', 'storyVictoryOverlay', 'nacaoVictoryOverlay', 'coopDefeatOverlay'];
        for (var i = 0; i < ids.length; i++) {
            var el = document.getElementById(ids[i]);
            if (el && visivel(el) && (el.classList.contains('active') || el.innerHTML.trim())) {
                if (el.querySelector('.victory-panel, .story-result-panel') || ids[i] !== 'gameOverlay') return el;
            }
        }
        return null;
    }

    function emBatalha() {
        var gs = document.getElementById('gameScreen');
        return !!(gs && gs.classList.contains('active') && visivel(gs));
    }

    function detectarTela() {
        var screen = document.getElementById('storyScreen');
        if (!screen || !screen.classList.contains('active') || !visivel(screen)) return null;
        // A aldeia moderna é um hub visual sem .story-title/.story-ald-title.
        // Sem reconhecer a estrutura, sair de Eventos/Bestiário não limpava
        // a pilha e a próxima tela herdava esse hub como destino velho.
        if (screen.querySelector('.aldeia-visual-wrap, .story-ald-grid, .modern-ald-header')) {
            return { id: 'aldeia', param: '', overlay: false };
        }
        var tituloEl = screen.querySelector('.story-title, .story-ald-title');
        var titulo = ((tituloEl && tituloEl.textContent) || '').replace(/\s+/g, ' ').trim().toUpperCase();
        if (!titulo) return null;
        var id = null;
        if (titulo.indexOf('LOJA DAS SOMBRAS') >= 0 || titulo.indexOf('SHADOW SHOP') >= 0) id = 'seladosLoja';
        else if (titulo.indexOf('LOJA DAS NAÇÕES') >= 0 || titulo.indexOf('LOJA DAS NACOES') >= 0 || titulo.indexOf('NATIONS SHOP') >= 0) id = 'nacoesLoja';
        else if (screen.querySelector('.evento-fases-grid')) id = 'seladosFases';
        else if (screen.querySelector('.nacao-fases-grid')) id = 'nacaoFases';
        else if (screen.querySelector('.story-phases-grid')) id = 'atoFases';
        else if (titulo.indexOf('PROVAÇÕES') >= 0 || titulo.indexOf('PROVACOES') >= 0 || titulo.indexOf('TRIALS') >= 0) id = 'raidsRegional';
        else if (titulo.indexOf('FORJA DE RAID') >= 0 || titulo.indexOf('RAID FORGE') >= 0) id = 'raidForja';
        else if (titulo.indexOf('MODO RAID') >= 0 || titulo.indexOf('RAID MODE') >= 0) id = 'raidMenu';
        else if (titulo.indexOf('SEMANA DAS SOMBRAS') >= 0 || titulo.indexOf('WEEK OF SHADOWS') >= 0 || titulo.indexOf('SEVEN SEALS') >= 0) id = 'selados';
        else if (titulo.indexOf('SETE NAÇÕES') >= 0 || titulo.indexOf('SETE NACOES') >= 0 || titulo.indexOf('SEVEN NATIONS') >= 0) id = 'nacoes';
        else if (titulo === 'EVENTOS' || titulo.endsWith(' EVENTOS') || titulo === 'EVENTS' || titulo.endsWith(' EVENTS') || screen.querySelector('.event-hub-container')) id = 'eventos';
        else if (titulo.indexOf('PERFIL E AJUDA') >= 0 || titulo.indexOf('PROFILE AND HELP') >= 0 || screen.querySelector('.ajuda-tabs, .ajuda-topico')) id = 'ajuda';
        else if (/^(SOBRE|ABOUT)\b/.test(titulo)) id = 'sobre';
        else if (titulo.indexOf('CONQUISTAS') >= 0 || titulo.indexOf('ACHIEVEMENTS') >= 0) id = 'conquistas';
        else if (titulo.indexOf('PERFIL') >= 0 || titulo.indexOf('PROFILE') >= 0) id = 'perfil';
        else if (titulo.indexOf('TESOURARIA') >= 0 || titulo.indexOf('TREASURY') >= 0) id = 'tesouraria';
        else if (titulo.indexOf('RITUAL') >= 0) id = 'ritual';
        else if (titulo.indexOf('BESTI') >= 0) id = 'bestiario';
        else if (titulo.indexOf('CONFIGURA') >= 0 || titulo.indexOf('SETTINGS') >= 0) id = 'config';
        else if (/(^|\s)OCA(\s|$)/.test(titulo)) id = 'oca';
        else if (/CURANDEIRO|MERCADOR|REGATÃO|REGATAO|ESCAMBO|HEALER|MERCHANT|TRADE/.test(titulo)) id = 'loja';
        else if (/(^|\s)(ATOS|ACTS)(\s|$)/.test(titulo)) id = 'atos';
        else if (titulo.indexOf('ALDEIA') >= 0 || titulo.indexOf('VILLAGE') >= 0) id = 'aldeia';
        if (!id) return null;
        return { id: id, param: titulo, overlay: false };
    }

    function detectarAtual() {
        var ov = overlayAtual();
        if (ov) return { id: ov, param: '', overlay: true };
        return detectarTela();
    }

    function chave(e) { return e.id + '|' + (e.param || ''); }
    function rotuloDe(id) {
        var r = null;
        if (TELAS[id]) r = TELAS[id].rotulo;
        else for (var i = 0; i < OVERLAYS.length; i++) if (OVERLAYS[i].id === id) r = OVERLAYS[i].rotulo;
        if (!r) r = 'VOLTAR';
        return (typeof window.traduzirEntidades === 'function') ? window.traduzirEntidades(r) : r;
    }
    function paiDe(id) { return TELAS[id] ? TELAS[id].pai : null; }

    var pilha = [{ id: 'aldeia', param: '', overlay: false }];
    var suprimirPop = 0;
    var esperadoVoltar = null;
    var voltarPendente = 0;

    function topo() { return pilha[pilha.length - 1]; }
    function anterior() { return pilha.length > 1 ? pilha[pilha.length - 2] : null; }

    function empurrarHistorico(e, substituir) {
        try {
            var estado = { entNav: chave(e), passo: pilha.length };
            if (substituir) history.replaceState(estado, '', location.href);
            else history.pushState(estado, '', location.href);
        } catch (err) { /* file:// pode bloquear; a pilha interna segue valendo */ }
    }

    var ROTAS_CANONICAS = {
        aldeia: ['aldeia'],
        eventos: ['aldeia', 'eventos'],
        selados: ['aldeia', 'eventos', 'selados'],
        nacoes: ['aldeia', 'eventos', 'nacoes'],
        raidsRegional: ['aldeia', 'eventos', 'raidsRegional'],
        raidMenu: ['aldeia', 'eventos', 'raidMenu'],
        perfil: ['aldeia', 'perfil'],
        atos: ['aldeia', 'atos']
    };

    function entradaCanonica(id) { return { id: id, param: '', overlay: false }; }

    function definirPilhaCanonica(id) {
        var rota = ROTAS_CANONICAS[id];
        if (!rota) return false;
        pilha = rota.map(entradaCanonica);
        esperadoVoltar = id;
        setTimeout(function () { if (esperadoVoltar === id) esperadoVoltar = null; }, 1500);
        empurrarHistorico(topo(), true);
        atualizarBotaoFlutuante();
        return true;
    }

    function irParaCanonico(id) {
        if (!definirPilhaCanonica(id)) return false;
        var ok = desenhar(topo());
        atualizarBotaoFlutuante();
        return ok;
    }

    function registrar(e) {
        if (!e) return;
        // Chegar à aldeia encerra qualquer rota: nenhum hub anterior pode
        // reaparecer como destino na próxima tela aberta.
        if (e.id === 'aldeia' && !e.overlay) {
            pilha = [entradaCanonica('aldeia')];
            esperadoVoltar = null;
            empurrarHistorico(topo(), true);
            atualizarBotaoFlutuante();
            return;
        }
        // Eventos é hub filho direto da aldeia. Atalho vindo de Selados,
        // Nações ou raids não deixa a tela anterior embaixo dele.
        if (e.id === 'eventos' && !e.overlay) {
            pilha = ROTAS_CANONICAS.eventos.map(entradaCanonica);
            esperadoVoltar = null;
            empurrarHistorico(topo(), true);
            atualizarBotaoFlutuante();
            return;
        }
        if (esperadoVoltar && e.id === esperadoVoltar) { esperadoVoltar = null; return; }
        // Entrada direta num destino de Eventos (card da aldeia, atalho ou
        // rota velha) ganha o pai Eventos na pilha.
        if (!e.overlay && ['selados', 'nacoes', 'raidsRegional', 'raidMenu'].indexOf(e.id) >= 0 &&
            !pilha.some(function (item) { return item.id === 'eventos'; })) {
            pilha = ROTAS_CANONICAS[e.id].slice(0, 2).map(entradaCanonica);
            pilha.push(e);
            empurrarHistorico(e, false);
            atualizarBotaoFlutuante();
            return;
        }
        if (!e.overlay && ['conquistas', 'ajuda', 'sobre'].indexOf(e.id) >= 0 &&
            !pilha.some(function (item) { return item.id === 'perfil'; })) {
            pilha = [entradaCanonica('aldeia'), entradaCanonica('perfil'), e];
            empurrarHistorico(e, false);
            atualizarBotaoFlutuante();
            return;
        }
        var atual = topo();
        if (chave(atual) === chave(e)) { atualizarBotaoFlutuante(); return; }
        if (atual.id === e.id && !e.overlay) {
            pilha[pilha.length - 1] = e;
            empurrarHistorico(e, true);
            atualizarBotaoFlutuante();
            return;
        }
        for (var i = pilha.length - 2; i >= 0; i--) {
            if (chave(pilha[i]) === chave(e) ||
                (pilha[i].id === e.id && !e.overlay && !pilha[i].overlay &&
                 ['selados', 'nacoes', 'eventos', 'aldeia', 'atos', 'oca'].indexOf(e.id) >= 0)) {
                pilha.length = i + 1;
                pilha[i] = e;
                atualizarBotaoFlutuante();
                return;
            }
        }
        // só abas de evento são irmãs; tela aberta de dentro de outra
        // (ex.: Bestiário a partir do Perfil) empilha normalmente
        if (anterior() && paiDe(e.id) && paiDe(e.id) === paiDe(atual.id) &&
            anterior().id === paiDe(e.id) && !e.overlay && !atual.overlay &&
            ['selados', 'nacoes', 'raidsRegional', 'raidMenu'].indexOf(e.id) >= 0 &&
            ['selados', 'nacoes', 'raidsRegional', 'raidMenu'].indexOf(atual.id) >= 0) {
            pilha[pilha.length - 1] = e;
            empurrarHistorico(e, true);
            atualizarBotaoFlutuante();
            return;
        }
        pilha.push(e);
        empurrarHistorico(e, false);
        atualizarBotaoFlutuante();
    }

    function sincronizar() {
        if (emBatalha() && !overlayAtual() && !telaFinalGenerica()) {
            atualizarBotaoFlutuante();
            return;
        }
        var e = detectarAtual();
        if (!e) { atualizarBotaoFlutuante(); return; }
        // transição interna de overlay (torre ↔ sub-tela da torre)
        // não é fechamento: empilha/desempilha pela detecção normal
        var transicaoInterna = topo().overlay && e.overlay &&
            ((topo().id === 'torre' && e.id === 'torreSub') ||
             (topo().id === 'expedicoes' && e.id === 'expedicao'));
        if (topo().overlay && e.id !== topo().id && !transicaoInterna) {
            pilha.pop();
            if (chave(topo()) === chave(e)) {
                suprimirPop++;
                try { history.back(); } catch (err) { suprimirPop--; }
                atualizarBotaoFlutuante();
                return;
            }
        }
        registrar(e);
        atualizarRotuloRodape();
    }

    function fecharOverlayPorId(id) {
        var cfg = null;
        for (var i = 0; i < OVERLAYS.length; i++) if (OVERLAYS[i].id === id) cfg = OVERLAYS[i];
        if (!cfg) return false;
        if (cfg.finalSelados) {
            var btn = document.querySelector('#gameOverlay .victory-panel.selados-final [data-nav-destino="selados"]') ||
                      document.querySelector('#gameOverlay .victory-panel.selados-final .victory-btn.secondary');
            if (btn) { btn.click(); return true; }
            return false;
        }
        if (cfg.torreSub) {
            var topoBtn = document.getElementById('torreVoltarTopo');
            if (topoBtn) { topoBtn.click(); return true; }
            return false;
        }
        if (cfg.fechar && typeof window[cfg.fechar] === 'function') {
            try { window[cfg.fechar](); return true; } catch (e) { return false; }
        }
        if (cfg.remover) {
            var el = document.getElementById(cfg.remover);
            if (el) { el.remove(); return true; }
        }
        if (cfg.generico) {
            var generico = document.getElementById('battleHeroModal') ||
                           document.getElementById('escolherLiderOverlay') ||
                           document.querySelector('.enc-escolha-painel');
            if (generico) {
                var fechar = generico.querySelector('button');
                if (fechar && /✕|FECHAR|CANCELAR/i.test(fechar.textContent || '')) fechar.click();
                else generico.remove();
                return true;
            }
        }
        return false;
    }

    function desenhar(e) {
        if (!e) return false;
        if (e.overlay) return true;
        if (e.id === 'selados' && anterior() && anterior().id === 'eventos' &&
            typeof window.renderEventosHubDestination === 'function') {
            try { window.renderEventosHubDestination('selados'); return true; } catch (err) {}
        }
        var cfg = TELAS[e.id];
        var fn = cfg && window[cfg.fn];
        if (typeof fn !== 'function') return false;
        try { fn(); return true; } catch (err) {
            console.warn('[voltar] falhou ao abrir', e.id, err);
            return false;
        }
    }

    function executarVoltar() {
        if (pilha.length <= 1) {
            var atual = detectarAtual() || topo();
            var pai = paiDe(atual.id);
            if (!pai) return false;
            pilha = [{ id: pai, param: '', overlay: false }];
            esperadoVoltar = pai;
            return desenhar(pilha[0]);
        }
        var saindo = pilha.pop();
        var destino = topo();
        esperadoVoltar = destino.id;
        setTimeout(function () { if (esperadoVoltar === destino.id) esperadoVoltar = null; }, 1500);
        if (saindo.overlay) {
            if (!fecharOverlayPorId(saindo.id)) desenhar(destino);
        } else {
            desenhar(destino);
        }
        atualizarBotaoFlutuante();
        return true;
    }

    function voltarUmaTela() {
        if (emBatalha() && !overlayAtual() && !telaFinalGenerica()) return false;
        if (pilha.length <= 1) return executarVoltar();
        voltarPendente = Date.now();
        try { history.back(); } catch (e) { voltarPendente = 0; return executarVoltar(); }
        setTimeout(function () {
            if (voltarPendente && Date.now() - voltarPendente >= 350) {
                voltarPendente = 0;
                executarVoltar();
            }
        }, 400);
        return true;
    }

    window.addEventListener('popstate', function () {
        if (suprimirPop > 0) { suprimirPop--; return; }
        voltarPendente = 0;
        if (emBatalha() && !overlayAtual() && !telaFinalGenerica()) {
            empurrarHistorico(topo(), false);
            return;
        }
        var final = telaFinalGenerica();
        if (final && overlayAtual() !== 'finalSelados') {
            var botoes = final.querySelectorAll('button');
            for (var i = 0; i < botoes.length; i++) {
                if (/VOLTAR À ALDEIA|VOLTAR A ALDEIA/.test((botoes[i].textContent || '').toUpperCase())) {
                    pilha = [{ id: 'aldeia', param: '', overlay: false }];
                    esperadoVoltar = 'aldeia';
                    botoes[i].click();
                    return;
                }
            }
            empurrarHistorico(topo(), false);
            return;
        }
        if (pilha.length <= 1) return;
        executarVoltar();
    });

    function destinoVoltar() {
        var atualTopo = topo();
        if (atualTopo.id === 'aldeia' && !atualTopo.overlay) return null;
        if (atualTopo.id === 'eventos' && !atualTopo.overlay) return entradaCanonica('aldeia');
        var ant = anterior();
        if (ant) return ant;
        var atual = detectarAtual() || topo();
        var pai = paiDe(atual.id);
        return pai ? { id: pai, param: '', overlay: false } : null;
    }

    function atualizarBotaoFlutuante() {
        var btn = document.getElementById('floatingBackBtn');
        if (!btn) return;
        var destino = destinoVoltar();
        var esconder = !destino || topo().id === 'aldeia' || topo().overlay ||
                       emBatalha() || !!telaFinalGenerica();
        btn.classList.toggle('nav-oculto', !!esconder);
        if (destino && !esconder) {
            btn.innerHTML = '←<span class="fb-text"> ' + rotuloDe(destino.id) + '</span>';
            btn.setAttribute('aria-label', 'Voltar para ' + rotuloDe(destino.id));
            btn.title = 'Voltar para ' + rotuloDe(destino.id);
        }
    }

    function destinoDoOnclick(acao) {
        if (/renderAldeiaScreen/.test(acao)) return 'aldeia';
        if (/renderEventosHubScreen/.test(acao)) return 'eventos';
        if (/renderSeteSeladosScreen|renderEventoSemanalScreen|eventoVoltarSemana/.test(acao)) return 'selados';
        if (/renderSeteNacoesScreen/.test(acao)) return 'nacoes';
        if (/renderAtosScreen/.test(acao)) return 'atos';
        if (/raidAbrirTelaSelecao/.test(acao)) return 'raidMenu';
        if (/_conqVoltarPerfil|_abrirTelaPerfilV3/.test(acao)) return 'perfil';
        if (/exitStoryToTitle/.test(acao)) return 'menu';
        return null;
    }

    function botoesVoltarRodape() {
        var screen = document.getElementById('storyScreen');
        if (!screen) return [];
        return Array.prototype.slice.call(screen.querySelectorAll('.story-back-btn'))
            .filter(function (b) { return /VOLTAR|←/.test((b.textContent || '').toUpperCase()); });
    }

    function atualizarRotuloRodape() {
        var destino = destinoVoltar();
        if (!destino || topo().overlay) return;
        var botoes = botoesVoltarRodape();
        if (botoes.length !== 1) return;
        var btn = botoes[0];
        var destOnclick = destinoDoOnclick(btn.getAttribute('onclick') || '');
        if (destOnclick === 'menu') return;
        // Botão nomeado para a tela-pai é saída explícita do hub
        // (Eventos/Bestiário → Aldeia, fases → Selados/Nações etc.).
        // Não renomear para um destino velho da pilha.
        if (destOnclick && destOnclick === paiDe(topo().id)) return;
        btn.textContent = '← VOLTAR ' +
            (destino.id === 'aldeia' ? 'À ALDEIA' :
             destino.id === 'eventos' ? 'A EVENTOS' :
             destino.id === 'selados' ? 'AOS SETE SELADOS' :
             destino.id === 'nacoes' ? 'ÀS NAÇÕES' :
             destino.id === 'atos' ? 'AOS ATOS' :
             destino.id === 'perfil' ? 'AO PERFIL' :
             destino.id === 'raidMenu' || destino.id === 'raidsRegional' ? 'ÀS RAIDS' :
             '— ' + rotuloDe(destino.id));
    }

    document.addEventListener('click', function (e) {
        var alvo = e.target && e.target.closest ? e.target : null;
        if (!alvo) return;
        if (alvo.closest('#floatingBackBtn')) {
            e.preventDefault();
            e.stopImmediatePropagation();
            voltarUmaTela();
            return;
        }
        var btn = alvo.closest('.story-back-btn');
        if (!btn) return;
        var atual = detectarAtual() || topo();
        if (!atual || atual.overlay || topo().overlay) return;
        var destOnclick = destinoDoOnclick(btn.getAttribute('onclick') || '');
        if (!destOnclick || destOnclick === 'menu') return;
        var botoes = botoesVoltarRodape();
        // Saída explícita para a tela-pai ou atalho nomeado entre vários
        // botões: honrar o destino escrito e limpar a rota até ele.
        // Isto corrige Eventos/Bestiário → Aldeia mesmo com pilha velha.
        if (ROTAS_CANONICAS[destOnclick] &&
            (destOnclick === paiDe(atual.id) || botoes.length > 1)) {
            e.preventDefault();
            e.stopImmediatePropagation();
            irParaCanonico(destOnclick);
            return;
        }
        var destino = destinoVoltar();
        if (!destino) return;
        if (botoes.length !== 1) return;
        if (destOnclick === destino.id) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        voltarUmaTela();
    }, true);

    document.addEventListener('click', function () {
        setTimeout(sincronizar, 0);
        setTimeout(sincronizar, 180);
    }, false);

    function iniciar() {
        var style = document.createElement('style');
        style.id = 'navegacaoVoltarCSS';
        style.textContent = '#floatingBackBtn.nav-oculto{display:none!important}';
        document.head.appendChild(style);
        var screen = document.getElementById('storyScreen');
        if (screen) {
            new MutationObserver(function () { sincronizar(); })
                .observe(screen, { childList: true, attributes: true, attributeFilter: ['class', 'style'] });
        }
        new MutationObserver(function () { sincronizar(); })
            .observe(document.body, { childList: true });
        try { history.replaceState({ entNav: 'aldeia|', passo: 1 }, '', location.href); } catch (e) {}
        var atual = detectarAtual();
        if (atual && atual.id !== 'aldeia') registrar(atual);
        atualizarBotaoFlutuante();
    }
    if (document.body) iniciar();
    else document.addEventListener('DOMContentLoaded', iniciar);

    window.voltarJogo = {
        pilha: function () { return pilha.map(function (e) { return e.id; }); },
        tela: function () { var e = detectarAtual(); return e ? e.id : null; },
        destino: function () { var d = destinoVoltar(); return d ? d.id : null; },
        voltarUmaTela: voltarUmaTela,
        irParaCanonico: irParaCanonico,
        voltar: voltarUmaTela
    };

    console.log('[voltar] navegação v340 ativa — voltar uma tela por vez.');
})();
