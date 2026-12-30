// =================================================================
// tutorial-guiado.js — v305 (complementos: equipar guiado,
// Expedições e tour de fases/dificuldade/elemental)
// Camada separada por cima do jogo. Manutenção toda neste arquivo.
//
// v304 (relato do Jonatan no v302/v303): a caixa de diálogo era
// fixa embaixo no centro e ficava parcialmente sobre a OCA; no
// passo da CAIPORA ela cobria o card e não dava para clicar,
// obrigando a pular o tutorial. Correções:
//   - posicionamento inteligente: a caixa procura canto/lado
//     OPOSTO ao destaque e nunca fica sobre nenhum alvo (todos
//     os passos da Parte 1, tours ao entrar e gatilhos);
//   - passo de clicar usa caixa compacta; se nenhum canto cabe
//     sem cobrir o alvo (alvo gigante/tela cheia), a caixa
//     encolhe para uma barrinha (título + Ler + botões) e some
//     da frente do destaque; Ler expande, Mostrar destaque
//     recolhe de volta; botão Ocultar recolhe quando quiser;
//   - geometria (buraco do overlay, seta, caixa) recalculada a
//     cada avaliação/rolagem/redimensionamento — antes, com a
//     assinatura igual, nada reposicionava e o buraco ficava no
//     lugar velho após rolar, bloqueando o clique no alvo;
//   - overlay e corpo da caixa com pointer-events:none (só os
//     botões respondem): mesmo se algo escapar da geometria, o
//     toque atravessa a caixa e acerta o destaque embaixo. O
//     bloqueio total continua no clique capturado: fora do alvo
//     permitido e dos botões, nada clica.
//
// PARTE 1 (save novo; segundo save repete; antigo não vê):
//   apresentação → destacar OCA → dentro, mecânica de escolher
//   herói destacando a CAIPORA (arqueira, mais fácil p/ iniciante)
//   → mecânica de escolher LÍDER destacando o botão e depois o
//   TUPÃ → VOLTAR → aldeia ATOS → destacar o TUTORIAL (Ato 0),
//   entrar na fase 0-1 (não precisa completar) → voltar à aldeia
//   → ATOS → ATO 1 → fase 1-1 (perdendo também conclui).
// PARTE 2 (ao entrar / primeira vez, sem recompensa):
//   tour guiado dentro de cada tela na primeira entrada — hub de
//   Eventos, Sete Selados, Sete Nações (+ loja), Raids, Torre,
//   Coop, PvP, Tesouraria/Inventário (destaca craft quando dá
//   para forjar), Bestiário, Ajuda, Perfil, Ritual, Escambo e
//   fases (dificuldade/estrelas/elemental) — e direcionamento
//   quando conquista/diária completa, dá para subir de nível,
//   herói novo, skin, Expedições (após a 1ª fase) e, ao craftar,
//   o caminho inteiro até equipar: Tesouraria → VOLTAR → aldeia
//   OCA → botão ? (perfil) do herói compatível → Equipar.
// Auditoria v305 (principais, sem exagerar): liderança = Parte 1;
// elemental = tour de fases + Selados + amuleto na Tesouraria;
// conta Google/nome online/títulos = tour do Perfil; encantos e
// endgame ficam fora de propósito (Ajuda cobre; apresentar tudo
// seria o exagero que o Jonatan quer evitar).
// BLOQUEIO TOTAL (decisão do Jonatan): sempre que há destaque,
// não clica em outro lugar. Só o alvo destacado (quando o passo
// é de clicar) e os botões do card (Começar/Próximo/Entendi/
// Depois/Pular) respondem. Direcionar mesmo.
// Estado por save: STORY_PROGRESS.tutorialGuiado (acompanha nuvem).
// =================================================================
(function () {
    'use strict';
    if (typeof window !== 'undefined' && window._tutorialGuiadoV305) return;
    if (typeof window !== 'undefined') window._tutorialGuiadoV305 = true;

    // -------------------------------------------------------------
    // Funções puras (simulação)
    // -------------------------------------------------------------
    function ehSaveVirgem(p) {
        if (!p) return false;
        var fases = (p.completedPhases || []).length;
        var estrelas = 0;
        if (p.starsByPhase) for (var k in p.starsByPhase) estrelas += (p.starsByPhase[k] || 0);
        var nivelMax = 1;
        if (p.heroLevels) for (var h in p.heroLevels) nivelMax = Math.max(nivelMax, p.heroLevels[h] || 1);
        return fases === 0 && estrelas === 0 && nivelMax <= 1
            && !(p.craftedWeapons || []).length && !(p.craftedAmulets || []).length
            && !(p.bossesDefeated || []).length
            && (p.unlockedHeroesStory || []).length <= 3
            && (p.unlockedChapters || [1]).length <= 1;
    }
    function classificarSave(p) {
        if (!p) return 'sem-save';
        if (p.tutorialGuiado) return 'com-estado';
        return ehSaveVirgem(p) ? 'novo' : 'antigo';
    }
    function temMateriais(p, receita) {
        var inv = (p && p.inventory) || {};
        for (var id in (receita || {})) if ((inv[id] || 0) < receita[id]) return false;
        return true;
    }
    function podeForjar(p, catalogo) {
        if (!p || !catalogo) return null;
        var atos = p.unlockedChapters || [1];
        for (var id in catalogo) {
            var item = catalogo[id];
            if (atos.indexOf(item.ato) === -1) continue;
            if ((p.gold || 0) < (item.custoOuro || 0)) continue;
            if (temMateriais(p, item.receita)) return item;
        }
        return null;
    }
    function algumNivelAcimaDe1(p) {
        if (!p || !p.heroLevels) return false;
        for (var h in p.heroLevels) if ((p.heroLevels[h] || 1) > 1) return true;
        return false;
    }
    function podeSubirNivel(p, upgrades) {
        if (!p || !upgrades) return null;
        var desbloqueados = p.unlockedHeroesStory || ['Tupa', 'Sume', 'Caipora'];
        for (var i = 0; i < desbloqueados.length; i++) {
            var heroi = desbloqueados[i];
            var nivel = (p.heroLevels && p.heroLevels[heroi]) || 1;
            var custo = upgrades[nivel + 1];
            if (!custo) continue;
            if ((p.totalXP || 0) >= custo.xp && (p.gold || 0) >= custo.gold) {
                return { heroi: heroi, alvo: nivel + 1, xp: custo.xp, gold: custo.gold };
            }
        }
        return null;
    }
    function conquistasPendentes(p) {
        var n = 0, resgatadas = 0;
        var ach = (p && p.achievements) || {};
        for (var id in ach) {
            var e = ach[id];
            if (!e) continue;
            if (e.claimedAt) resgatadas++;
            else if (e.unlockedAt) n++;
        }
        return { pendentes: n, resgatadas: resgatadas };
    }
    function algumEquipado(p) {
        var eq = (p && p.heroEquipment) || {};
        for (var h in eq) if (eq[h] && (eq[h].arma || eq[h].amuleto)) return true;
        return false;
    }
    // Herói certo para equipar o que foi craftado: arma pede o
    // arquétipo dela (tacape=Guerreiro, flecha=Arqueiro,
    // cajado=Mago); amuleto serve em qualquer um (prefere o
    // selecionado). craftedWeapons pode guardar UID com @tier.
    var PAPEL_POR_TIPO = { tacape: 'Guerreiro', flecha: 'Arqueiro', cajado: 'Mago' };
    function escolherHeroiEquipar(p, armas, classes) {
        if (!p) return null;
        var desbloqueados = p.unlockedHeroesStory || ['Tupa', 'Sume', 'Caipora'];
        var selecionados = p.selectedHeroes || [];
        var tipos = [];
        (p.craftedWeapons || []).forEach(function (id) {
            var item = armas && armas[String(id).split('@')[0]];
            if (item && item.tipo) tipos.push(item.tipo);
        });
        for (var i = 0; i < tipos.length; i++) {
            var papel = PAPEL_POR_TIPO[tipos[i]];
            var candidatos = desbloqueados.filter(function (h) {
                return classes && classes[h] && classes[h].role === papel;
            });
            if (candidatos.length) {
                var pref = candidatos.filter(function (h) { return selecionados.indexOf(h) !== -1; });
                return pref[0] || candidatos[0];
            }
        }
        if ((p.craftedAmulets || []).length) {
            return selecionados[0] || desbloqueados[0] || null;
        }
        return selecionados[0] || desbloqueados[0] || null;
    }
    function expedicoesFeitas(p) {
        return ((p && p.expeditions) || []).length;
    }
    function skinsDesbloqueadas(p) {
        var d = p && p.skins && p.skins.desbloqueadas;
        return d ? Object.keys(d).filter(function (k) { return d[k]; }).length : 0;
    }

    // Ordem oficial da Parte 1 (lógica do Jonatan).
    var PASSOS_P1 = ['apresentacao', 'oca', 'heroi', 'liderBtn', 'liderTupa',
        'voltarOca', 'atos1', 'tutorialCard', 'tutorialFase', 'tutorialDentro',
        'voltarAldeia', 'atos2', 'ato1', 'fase11'];
    function proximoPasso(passo) {
        var i = PASSOS_P1.indexOf(passo);
        return (i === -1 || i >= PASSOS_P1.length - 1) ? null : PASSOS_P1[i + 1];
    }

    // Tours ao entrar: id -> tela que dispara.
    var TOURS = {
        eventos: 'eventos', selados: 'selados', nacoes: 'nacoes',
        lojaNacoes: 'lojaNacoes', raids: 'raids', torre: 'torre',
        coop: 'coop', pvp: 'pvp', tesouraria: 'tesouraria',
        bestiario: 'bestiario', ajuda: 'ajuda', perfil: 'perfil',
        ritual: 'ritual', escambo: 'escambo', fases: 'fases'
    };
    var GATILHOS_ORDEM = ['equipar', 'conquista', 'diaria', 'nivel', 'expedicoes', 'heroiNovo', 'skin'];
    function gatilhoCondicao(id, p, ctx) {
        ctx = ctx || {};
        if (!p) return false;
        switch (id) {
            case 'conquista': return conquistasPendentes(p).pendentes > 0;
            case 'diaria': return !!ctx.diariaResgatavel;
            case 'nivel': return !algumNivelAcimaDe1(p) && !!podeSubirNivel(p, ctx.upgrades);
            case 'equipar': return ((p.craftedWeapons || []).length > 0 || (p.craftedAmulets || []).length > 0) && !algumEquipado(p);
            case 'expedicoes': return (p.completedPhases || []).length >= 1 && expedicoesFeitas(p) === 0;
            case 'heroiNovo': return (p.unlockedHeroesStory || []).length > 3;
            case 'skin': return skinsDesbloqueadas(p) > 0;
        }
        return false;
    }
    function gatilhoJaFeito(id, p, ctx) {
        ctx = ctx || {};
        if (!p) return false;
        switch (id) {
            case 'conquista': return conquistasPendentes(p).resgatadas > 0;
            case 'diaria': return (ctx.diariasResgatadas || 0) > 0;
            case 'nivel': return algumNivelAcimaDe1(p);
            case 'equipar': return algumEquipado(p);
            case 'expedicoes': return expedicoesFeitas(p) > 0;
        }
        return false;
    }

    // Migração v300/v301 -> v302.
    function migrarEstado(p) {
        var est = p.tutorialGuiado;
        if (!est || typeof est !== 'object') return null;
        if (est.v === 2) return est;
        var vistos = {};
        if (est.parte1 === 'antigo') {
            Object.keys(TOURS).forEach(function (id) { vistos[id] = 'visto'; });
            GATILHOS_ORDEM.forEach(function (id) { vistos['g:' + id] = 'visto'; });
            p.tutorialGuiado = { v: 2, parte1: 'antigo', passo: null, vistos: vistos };
        } else if (est.parte1 === 'concluida' || est.parte1 === 'pulada') {
            // Já fez/pulou a Parte 1: não repete. Tours ao entrar
            // continuam valendo (são apresentação nova, dispensável).
            p.tutorialGuiado = { v: 2, parte1: est.parte1, passo: null, vistos: vistos };
        } else {
            // Estava no meio (ou mal classificado): recomeça na
            // apresentação da lógica nova, se ainda está no começo.
            var fases = (p.completedPhases || []).filter(function (f) { return f !== '1-1'; });
            if (fases.length === 0 && ehSaveVirgem(Object.assign({}, p, { completedPhases: [], starsByPhase: {} }))) {
                p.tutorialGuiado = { v: 2, parte1: 'ativa', passo: 'apresentacao', vistos: vistos };
            } else {
                Object.keys(TOURS).forEach(function (id) { vistos[id] = 'visto'; });
                p.tutorialGuiado = { v: 2, parte1: 'antigo', passo: null, vistos: vistos };
            }
        }
        return p.tutorialGuiado;
    }

    // -------------------------------------------------------------
    // Geometria pura (v304): onde a caixa pode ficar sem cobrir
    // nenhum destaque. Retângulos {left,top,right,bottom}.
    // -------------------------------------------------------------
    function areaSobreposicao(a, b) {
        var w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        var h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        return (w > 0 && h > 0) ? w * h : 0;
    }
    function expandirRet(r, mx, my) {
        return { left: r.left - mx, top: r.top - my, right: r.right + mx, bottom: r.bottom + my };
    }
    // Candidatos: embaixo/topo (centro e cantos) e laterais.
    // Prefere o lado oposto ao centro dos alvos; sobreposição com
    // o alvo (margem 6) é o critério que manda, depois a zona
    // da seta (margem vertical 42), depois a preferência.
    function posicionarCard(vw, vh, alvos, largura, altura) {
        var m = 4; // encostado na borda: canto justo ainda é canto livre
        var w = Math.min(largura, Math.max(200, vw - 16));
        var h = Math.min(altura, Math.max(80, vh - 16));
        var cx = (vw - w) / 2, cy = (vh - h) / 2;
        var candidatos = [
            { nome: 'baixo-centro', x: cx, y: vh - h - m },
            { nome: 'topo-centro', x: cx, y: m },
            { nome: 'baixo-esquerda', x: m, y: vh - h - m },
            { nome: 'baixo-direita', x: vw - w - m, y: vh - h - m },
            { nome: 'topo-esquerda', x: m, y: m },
            { nome: 'topo-direita', x: vw - w - m, y: m },
            { nome: 'meio-esquerda', x: m, y: cy },
            { nome: 'meio-direita', x: vw - w - m, y: cy },
            { nome: 'centro', x: cx, y: cy }
        ];
        var alvoCx = vw / 2, alvoCy = vh / 2;
        if (alvos && alvos.length) {
            var sx = 0, sy = 0;
            alvos.forEach(function (r) { sx += (r.left + r.right) / 2; sy += (r.top + r.bottom) / 2; });
            alvoCx = sx / alvos.length; alvoCy = sy / alvos.length;
        }
        var melhor = null;
        candidatos.forEach(function (c, i) {
            c.x = Math.max(4, Math.min(vw - w - 4, c.x));
            c.y = Math.max(4, Math.min(vh - h - 4, c.y));
            var ret = { left: c.x, top: c.y, right: c.x + w, bottom: c.y + h };
            var sobre = 0, sobreSeta = 0;
            (alvos || []).forEach(function (r) {
                sobre += areaSobreposicao(ret, expandirRet(r, 6, 6));
                sobreSeta += areaSobreposicao(ret, expandirRet(r, 14, 42));
            });
            var centroCx = c.x + w / 2, centroCy = c.y + h / 2;
            var pref = i * 0.01;
            // Lado oposto ao alvo é o preferido.
            if (alvos && alvos.length) {
                if ((alvoCy > vh / 2 && centroCy < vh / 2) || (alvoCy < vh / 2 && centroCy > vh / 2)) pref -= 2;
                if ((alvoCx > vw / 2 && centroCx < vw / 2) || (alvoCx < vw / 2 && centroCx > vw / 2)) pref -= 1;
            }
            var cand = { x: Math.round(c.x), y: Math.round(c.y), largura: w, altura: h,
                posicao: c.nome, sobreposicao: sobre, sobreSeta: sobreSeta,
                livre: sobre === 0, pref: pref };
            if (!melhor ||
                cand.sobreposicao < melhor.sobreposicao ||
                (cand.sobreposicao === melhor.sobreposicao && cand.sobreSeta < melhor.sobreSeta) ||
                (cand.sobreposicao === melhor.sobreposicao && cand.sobreSeta === melhor.sobreSeta && cand.pref < melhor.pref)) {
                melhor = cand;
            }
        });
        return melhor;
    }
    // Seta no lado do alvo que tem espaço e não fica sob a caixa.
    function escolherSeta(vw, vh, r, caixa) {
        var cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
        var opcoes = [
            { lado: 'cima', simbolo: '▼', x: cx - 17, y: r.top - 46 },
            { lado: 'baixo', simbolo: '▲', x: cx - 17, y: r.bottom + 6 },
            { lado: 'esquerda', simbolo: '▶', x: r.left - 42, y: cy - 20 },
            { lado: 'direita', simbolo: '◀', x: r.right + 8, y: cy - 20 }
        ];
        for (var i = 0; i < opcoes.length; i++) {
            var o = opcoes[i];
            if (o.x < 2 || o.y < 2 || o.x + 34 > vw - 2 || o.y + 40 > vh - 2) continue;
            var ret = { left: o.x, top: o.y, right: o.x + 34, bottom: o.y + 40 };
            if (caixa && areaSobreposicao(ret, caixa) > 0) continue;
            return o;
        }
        return null;
    }

    var internos = {
        posicionarCard: posicionarCard, escolherSeta: escolherSeta,
        areaSobreposicao: areaSobreposicao,
        ehSaveVirgem: ehSaveVirgem, classificarSave: classificarSave,
        podeForjar: podeForjar, podeSubirNivel: podeSubirNivel,
        conquistasPendentes: conquistasPendentes, algumEquipado: algumEquipado,
        gatilhoCondicao: gatilhoCondicao, gatilhoJaFeito: gatilhoJaFeito,
        escolherHeroiEquipar: escolherHeroiEquipar, expedicoesFeitas: expedicoesFeitas,
        migrarEstado: migrarEstado, PASSOS_P1: PASSOS_P1,
        proximoPasso: proximoPasso, TOURS: TOURS, GATILHOS_ORDEM: GATILHOS_ORDEM
    };
    if (typeof window !== 'undefined') window.TutorialGuiadoInterno = internos;
    if (typeof window === 'undefined' || window.__TG_SEM_AUTO) return;
    if (typeof document === 'undefined') return;

    // -------------------------------------------------------------
    // Acesso às globais
    // -------------------------------------------------------------
    function SP() { try { if (typeof STORY_PROGRESS !== 'undefined') return STORY_PROGRESS; } catch (e) {} return window.STORY_PROGRESS || null; }
    function saveNome() {
        try { if (typeof STORY_CURRENT_SAVE_NAME !== 'undefined' && STORY_CURRENT_SAVE_NAME) return STORY_CURRENT_SAVE_NAME; } catch (e) {}
        var p = SP();
        if (p && p.saveName) return p.saveName;
        try { return localStorage.getItem('entity_story_current_save') || null; } catch (e) { return null; }
    }
    function catalogo(nome) {
        try { if (nome === 'armas' && typeof STORY_WEAPONS !== 'undefined') return STORY_WEAPONS; } catch (e) {}
        try { if (nome === 'amuletos' && typeof STORY_AMULETS !== 'undefined') return STORY_AMULETS; } catch (e) {}
        try { if (nome === 'upgrades' && typeof STORY_LEVEL_UPGRADES !== 'undefined') return STORY_LEVEL_UPGRADES; } catch (e) {}
        return window[nome === 'armas' ? 'STORY_WEAPONS' : nome === 'amuletos' ? 'STORY_AMULETS' : 'STORY_LEVEL_UPGRADES'] || null;
    }
    function persistir() { try { if (typeof saveStoryProgress === 'function') saveStoryProgress(); } catch (e) {} }

    var sessao = {
        chaveSave: null, visitaAldeia: 0, estavaNaAldeia: false,
        tourAtivo: null, tourPasso: 0, tourTela: null,
        gatilhoAtivo: null, gatilhoVisitaUsada: -1, adiadosNestaVisita: {},
        clicouAlvo: false, entrou11: false, baseConquistas: null,
        passoChave: null, semAlvoChave: null, semAlvoDesde: 0,
        encerramentoVisto: false, telaAnterior: null
    };

    function estado(p) {
        if (!p.tutorialGuiado || typeof p.tutorialGuiado !== 'object') {
            var classe = classificarSave(p);
            if (classe === 'antigo') {
                var vistos = {};
                Object.keys(TOURS).forEach(function (id) { vistos[id] = 'visto'; });
                GATILHOS_ORDEM.forEach(function (id) { vistos['g:' + id] = 'visto'; });
                p.tutorialGuiado = { v: 2, parte1: 'antigo', passo: null, vistos: vistos };
            } else {
                p.tutorialGuiado = { v: 2, parte1: 'ativa', passo: 'apresentacao', vistos: {} };
            }
            persistir();
        } else if (p.tutorialGuiado.v !== 2) {
            migrarEstado(p); persistir();
        }
        if (!p.tutorialGuiado.vistos) p.tutorialGuiado.vistos = {};
        return p.tutorialGuiado;
    }

    // -------------------------------------------------------------
    // Detecção de tela
    // -------------------------------------------------------------
    function visivel(el) {
        if (!el) return false;
        var r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return false;
        var st = window.getComputedStyle(el);
        return st.display !== 'none' && st.visibility !== 'hidden';
    }
    function q(sel) { var el = document.querySelector(sel); return visivel(el) ? el : null; }
    function qa(sel) { return Array.prototype.filter.call(document.querySelectorAll(sel), visivel); }
    function tituloTela() {
        var t = q('#storyScreen .story-title');
        return t ? t.textContent.trim().toUpperCase() : '';
    }
    function emBatalha() {
        try { if (typeof storyBattleActive !== 'undefined' && storyBattleActive) return true; } catch (e) {}
        return visivel(document.getElementById('gameScreen'));
    }
    function tela() {
        if (q('#storySaveNameModal')) return 'modal-save';
        if (q('#escolherLiderOverlay')) return 'lider';
        if (q('#coopPainel')) return 'coop';
        if (q('#pvpPainel')) return 'pvp';
        if (q('#torreOverlay')) return 'torre';
        if (q('#expedicaoOverlay')) return 'expedicao';
        if (q('.hero-details-panel')) return 'detalhes';
        var titulo = tituloTela();
        if (q('.aldeia-visual-wrap')) return 'aldeia';
        if (q('#storyScreen .event-hub-grid')) return 'eventos';
        if (titulo.indexOf('LOJA DAS NAÇÕES') !== -1 || titulo.indexOf('NATIONS SHOP') !== -1) return 'lojaNacoes';
        if (q('#storyScreen .nacao-grid')) return 'nacoes';
        if (q('#storyScreen .evento-grid')) return 'selados';
        if (q('#storyScreen .raid-grid-selecao')) return 'raids';
        if (q('#storyScreen .story-heroes-grid')) return 'oca';
        if (q('#storyScreen .story-chapters-grid')) return 'atos';
        if (q('#storyScreen .story-phases-grid')) {
            return (titulo.indexOf('ATO 0') !== -1 || titulo.indexOf('ACT 0') !== -1) ? 'ato0' : 'fases';
        }
        if (q('#storyScreen .ajuda-topico')) return 'ajuda';
        if (q('#storyScreen .profile-main-card')) return 'perfil';
        if (q('#storyScreen .bestiary-card')) return 'bestiario';
        if (q('#storyScreen .tesouraria-tabs')) return 'tesouraria';
        if (q('#storyScreen .ritual-grid')) return 'ritual';
        if (q('#storyScreen .story-shop-grid') || q('#storyScreen .curandeiro-tab')) return 'escambo';
        if (q('.conq-claim-btn') || (titulo.indexOf('CONQUISTAS') !== -1 || titulo.indexOf('ACHIEVEMENTS') !== -1)) return 'conquistas';
        if (q('.cal-missao-card')) return 'calendario';
        var ss = document.getElementById('storyScreen');
        if (visivel(ss) && ss.classList.contains('active')) return 'outra';
        if (visivel(document.getElementById('storyVictoryOverlay'))) return 'resultado';
        if (visivel(document.getElementById('tutorialScreen'))) return 'batalha-tutorial';
        if (emBatalha()) return 'batalha';
        if (window._introPendente) return 'intro';
        if (visivel(ss)) return 'outra';
        return 'fora';
    }

    // -------------------------------------------------------------
    // Alvos
    // -------------------------------------------------------------
    function iconeAldeia(id) { return q('.aldeia-icone[data-id="' + id + '"]'); }
    function botaoVoltar() { return q('#storyScreen .story-back-btn'); }
    function cardHeroi(classe) {
        var cards = qa('#storyScreen .story-hero-card');
        for (var i = 0; i < cards.length; i++) {
            if ((cards[i].getAttribute('onclick') || '').indexOf("toggleHeroSelection('" + classe + "')") !== -1) return cards[i];
        }
        return null;
    }
    function porOnclick(trecho) {
        var els = qa('#storyScreen [onclick]');
        for (var i = 0; i < els.length; i++) {
            if ((els[i].getAttribute('onclick') || '').indexOf(trecho) !== -1) return els[i];
        }
        return null;
    }
    function cardHub(titulo) {
        // v356: em inglês o título do card já vem traduzido; o alvo
        // precisa casar nos dois idiomas (como ATO 0/ACT 0).
        var alias = { 'NAÇÕES': 'NATIONS', 'SELADOS': 'SEALS' }[titulo] || titulo;
        var cards = qa('#storyScreen .event-hub-card');
        for (var i = 0; i < cards.length; i++) {
            var h = cards[i].querySelector('h2');
            if (!h) continue;
            var texto = h.textContent.trim().toUpperCase();
            if (texto.indexOf(titulo) !== -1 || texto.indexOf(alias) !== -1) return cards[i];
        }
        return null;
    }
    function abaTesouraria(texto) {
        // v356: aba traduzida em inglês casa pelo alias.
        var alias = {
            'Inventário': 'Inventory',
            'Forja de Armas': 'Weapon Forge',
            'Forja de Amuletos': 'Amulet Forge'
        }[texto] || texto;
        var tabs = qa('#storyScreen .tesouraria-tab');
        for (var i = 0; i < tabs.length; i++) {
            if (tabs[i].textContent.indexOf(texto) !== -1 ||
                tabs[i].textContent.indexOf(alias) !== -1) return tabs[i];
        }
        return null;
    }
    function primeiro(sels) {
        for (var i = 0; i < sels.length; i++) {
            var els = qa(sels[i]);
            if (els.length) return els[0];
        }
        return null;
    }

    // -------------------------------------------------------------
    // PARTE 1 — cada passo: {titulo, texto, alvos, clicar} |
    // 'concluir' | 'aguardar'. clicar=true: só o alvo responde.
    // -------------------------------------------------------------
    function passoParte1(passo, t, p) {
        var batalha = (t === 'batalha' || t === 'resultado');
        switch (passo) {
            case 'apresentacao':
                if (t !== 'aldeia' && t !== 'oca') return 'aguardar';
                return { titulo: 'Bem-vindo ao ENTIDADES', alvos: [], clicar: false, apresentacao: true,
                    texto: 'A mata está doente e as entidades chamam por você. Antes da primeira caçada, um <b>guia rápido</b> apresenta a aldeia: onde moram seus heróis, quem comanda, onde treinar e onde começa a história. Toque em <b>COMEÇAR</b> e siga o destaque dourado — ele mostra exatamente onde tocar.' };
            case 'oca':
                if (t === 'oca' || t === 'lider') return 'concluir';
                return { titulo: 'A Oca', alvos: [iconeAldeia('oca')], clicar: true,
                    texto: 'Toque na <b>OCA</b>: é onde moram seus heróis.' };
            case 'heroi': {
                if ((p.selectedHeroes || []).indexOf('Caipora') !== -1 && sessao.clicouAlvo) return 'concluir';
                if (t !== 'oca') return { titulo: 'Escolha seu herói', alvos: [iconeAldeia('oca')], clicar: true,
                    texto: 'Volte à <b>OCA</b> para escolher seu herói.' };
                return { titulo: 'Escolha seu herói', alvos: [cardHeroi('Caipora')], clicar: true,
                    texto: 'Aqui você escolhe <b>1 herói por fase</b>: toque no card e ele entra em batalha. Para começar, toque na <b>Caipora</b> — arqueira, ataca de longe e é mais fácil para quem está aprendendo. Dá para trocar quando quiser.' };
            }
            case 'liderBtn':
                if (t === 'lider') return 'concluir';
                if (t !== 'oca') return { titulo: 'Escolha o líder', alvos: [iconeAldeia('oca')], clicar: true,
                    texto: 'Volte à <b>OCA</b> para escolher o líder.' };
                return { titulo: 'Escolha o líder', alvos: [q('.oca-leader-btn')], clicar: true,
                    texto: 'Além do herói da fase, o grupo tem um <b>líder</b>: ele gera um bônus passivo para todos, mesmo sem estar na fase. Toque em <b>ESCOLHER LÍDER</b>.' };
            case 'liderTupa':
                if (p.leader === 'Tupa') return 'concluir';
                if (t !== 'lider') return { titulo: 'Tupã comanda', alvos: [q('.oca-leader-btn')], clicar: true,
                    texto: 'Toque em <b>ESCOLHER LÍDER</b> para abrir a escolha.' };
                return { titulo: 'Tupã comanda', alvos: [q('.escolher-lider-card[data-lider="Tupa"]')], clicar: true,
                    texto: 'Toque no <b>Tupã</b> para ser o líder. O bônus dele protege o grupo inteiro. Depois você pode trocar e testar os outros.' };
            case 'voltarOca':
                if (t === 'aldeia') return 'concluir';
                return { titulo: 'Volte à aldeia', alvos: [botaoVoltar()], clicar: true,
                    texto: 'Herói e líder escolhidos! Toque em <b>VOLTAR</b> para retornar à aldeia.' };
            case 'atos1':
                if (t === 'atos' || t === 'ato0' || t === 'batalha-tutorial') return 'concluir';
                return { titulo: 'O caminho dos Atos', alvos: [iconeAldeia('atos')], clicar: true,
                    texto: 'Toque em <b>ATOS</b>: é a história principal, ato por ato, até o Anhangá.' };
            case 'tutorialCard':
                if (t === 'ato0' || t === 'batalha-tutorial') return 'concluir';
                if (t === 'aldeia') return { titulo: 'Treine antes da mata', alvos: [iconeAldeia('atos')], clicar: true,
                    texto: 'Toque em <b>ATOS</b> para chegar ao treinamento.' };
                return { titulo: 'Treine antes da mata', alvos: [q('#storyScreen .tutorial-card')], clicar: true,
                    texto: 'Toque no <b>Ato 0 — O Treinamento</b>. São fases curtas que ensinam movimento, formas e Poder Ancestral.' };
            case 'tutorialFase':
                if (t === 'batalha-tutorial') return 'concluir';
                if (t === 'atos') return { titulo: 'Entre no treinamento', alvos: [q('#storyScreen .tutorial-card')], clicar: true,
                    texto: 'Toque no <b>Ato 0 — O Treinamento</b>.' };
                if (t === 'aldeia') return { titulo: 'Entre no treinamento', alvos: [iconeAldeia('atos')], clicar: true,
                    texto: 'Toque em <b>ATOS</b>.' };
                return { titulo: 'Entre no treinamento', alvos: [porOnclick('abrirFaseTutorial(0)')], clicar: true,
                    texto: 'Toque na fase <b>0-1</b> para entrar no treinamento. <b>Não precisa completar agora</b>: entre, veja como funciona e saia quando quiser pelo botão ABANDONAR.' };
            case 'tutorialDentro':
                if (t === 'batalha-tutorial') return 'aguardar'; // o treino ensina; guia some
                if (t === 'atos' || t === 'ato0' || t === 'aldeia') return 'concluir';
                return 'aguardar';
            case 'voltarAldeia':
                if (t === 'aldeia') return 'concluir';
                return { titulo: 'Volte à aldeia', alvos: [botaoVoltar()], clicar: true,
                    texto: 'Treinamento conhecido! Toque em <b>VOLTAR</b> até chegar à aldeia. Você pode refazer o Ato 0 quando quiser.' };
            case 'atos2':
                if (t === 'atos' || t === 'fases') return 'concluir';
                return { titulo: 'Primeira caçada', alvos: [iconeAldeia('atos')], clicar: true,
                    texto: 'Hora da primeira fase de verdade. Toque em <b>ATOS</b>.' };
            case 'ato1':
                if (t === 'fases') return 'concluir';
                if (t === 'aldeia') return { titulo: 'Primeira caçada', alvos: [iconeAldeia('atos')], clicar: true,
                    texto: 'Toque em <b>ATOS</b>.' };
                return { titulo: 'Primeira caçada', alvos: [porOnclick('selectStoryChapter(1)')], clicar: true,
                    texto: 'Toque no <b>Ato 1</b>, o ato do Saci.' };
            case 'fase11': {
                if ((p.completedPhases || []).indexOf('1-1') !== -1) return 'concluir';
                if (t === 'batalha') { sessao.entrou11 = true; return 'aguardar'; }
                if (batalha && sessao.entrou11) return 'concluir';
                if (sessao.entrou11 && (t === 'aldeia' || t === 'atos' || t === 'fases')) return 'concluir';
                if (t === 'aldeia') return { titulo: 'Primeira caçada', alvos: [iconeAldeia('atos')], clicar: true,
                    texto: 'Toque em <b>ATOS</b>.' };
                if (t === 'atos') return { titulo: 'Primeira caçada', alvos: [porOnclick('selectStoryChapter(1)')], clicar: true,
                    texto: 'Toque no <b>Ato 1</b>.' };
                return { titulo: 'Primeira caçada', clicar: true,
                    alvos: [porOnclick("startStoryPhase('1','1-1')") || porOnclick('startStoryPhase(1')],
                    texto: 'Toque na fase <b>1-1</b>. Vença ou perca, você aprende do mesmo jeito — derrota aqui não trava nada.' };
            }
        }
        return 'concluir';
    }

    // -------------------------------------------------------------
    // PARTE 2 — tours ao entrar. Cada passo destaca um elemento;
    // clicar=false (só Próximo/Entendi responde, bloqueio total).
    // -------------------------------------------------------------
    function passosTour(id, p, ctx) {
        switch (id) {
            case 'eventos': return [
                { titulo: 'Os Eventos', alvos: [cardHub('NAÇÕES'), cardHub('SELADOS'), cardHub('RAIDS')], texto: 'Aqui moram os desafios semanais: <b>Sete Nações</b>, <b>Sete Selados</b>, <b>Raids</b> e a <b>Samaúma Ancestral</b>. Cada um se apresenta quando você entrar pela primeira vez.' },
                { titulo: 'Um por dia', alvos: [cardHub('SELADOS')], texto: 'Nos eventos semanais, cada dia da semana abre um desafio. Perdeu o dia, ele volta na semana seguinte — sem pressa.' }
            ];
            case 'selados': return [
                { titulo: 'Sete Selados', alvos: [primeiro(['#storyScreen .evento-card.hoje', '#storyScreen .evento-card'])], texto: 'Um <b>Selado por dia</b>: o card de hoje fica aceso. São 4 fases e o boss, cada um com seu elemento — confira a vantagem elemental antes de entrar.' },
                { titulo: 'Chaves e Fragmentos', alvos: [primeiro(['#storyScreen .evento-chaves-badge', '#storyScreen .evento-progresso-fragmentos'])], texto: 'Você gasta <b>chaves</b> para entrar e coleta <b>Fragmentos Divinos</b>. Reunir os sete desperta um herói novo.' },
                { titulo: 'Pesadelo mensal', alvos: [primeiro(['#storyScreen .evento-pesadelo-aviso', '#storyScreen .evento-pesadelo-banner'])], texto: 'Uma vez por mês os sete se fundem no <b>Pesadelo</b>. É o desafio mais duro do evento — volte quando estiver forte.' }
            ];
            case 'nacoes': return [
                { titulo: 'Sete Nações', alvos: [primeiro(['#storyScreen .nacao-card.hoje', '#storyScreen .nacao-card'])], texto: 'Cada nação tem <b>3 divindades</b>: vença a primeira, depois duas, depois as três. O card do dia fica aceso.' },
                { titulo: 'Fragmentos e Essências', alvos: [primeiro(['#storyScreen .nacao-essencias-badge', '#storyScreen .nacao-progresso-fragmentos'])], texto: 'Vencer rende <b>Essências</b> e o <b>Fragmento</b> da nação. Os sete fragmentos despertam <b>Abya, o Filho das Sete</b>.' },
                { titulo: 'Loja das Nações', alvos: [porOnclick('renderLojaNacoes')], texto: 'As Essências se gastam na <b>Loja das Nações</b>, aqui em cima: armas e amuletos fortes que não caem nos atos.' }
            ];
            case 'lojaNacoes': return [
                { titulo: 'Loja das Nações', alvos: [primeiro(['#storyScreen .story-shop-item', '#storyScreen .nacao-loja-item', '#storyScreen .story-container'])], texto: 'Troque <b>Essências</b> por equipamento. Confira o elemento do item: ele pode virar a batalha contra o boss certo.' }
            ];
            case 'raids': return [
                { titulo: 'Raids — As Sete Provações', alvos: [primeiro(['#storyScreen .raid-grid-selecao > *'])], texto: 'Guardiões regionais fortes, <b>uma tentativa por semana</b> em cada raid. Toque num guardião para ver skills, dificuldade e recompensa antes de entrar.' },
                { titulo: 'Perigo anunciado', alvos: [primeiro(['#storyScreen .raid-grid-selecao'])], texto: 'As skills da raid marcam o perigo <b>um turno antes</b>: saia da área marcada. Dá para jogar solo ou criar sala coop.' }
            ];
            case 'torre': return [
                { titulo: 'Samaúma Ancestral', alvos: [primeiro(['#torreOverlay .torre-card'])], texto: 'Torre infinita em <b>dupla</b> (ativo + reserva), blocos de 5 andares com boss no quinto. Equipamento do save não vale: nível e skills valem.' },
                { titulo: 'Livre e Semanal', alvos: [primeiro(['#torreOverlay [data-modo="livre"]', '#torreOverlay .torre-btn'])], texto: '<b>Torre Livre</b> não tem teto. A <b>Temática da Semana</b> tem restrições e marco no andar 30, que rende skin. Cartas de bônus carregam pela run.' },
                { titulo: 'Ranking', alvos: [document.getElementById('torreRanking')].filter(visivel), texto: 'Seu recorde entra no <b>ranking online</b> pelo seu nome registrado. Top 3 da semana ganha skin de campeão.' }
            ];
            case 'coop': return [
                { titulo: 'Jogar em Coop', alvos: [primeiro(['#coopPainel .coop-painel-subtitle', '#coopPainel .coop-painel-section'])], texto: 'Para <b>criar sala</b>, vá em ATOS, escolha uma fase e toque no botão coop dela. Aqui você entra nas <b>salas abertas</b> de outros jogadores.' },
                { titulo: 'Salas abertas', alvos: [document.getElementById('coopListaAbertas')].filter(visivel), texto: 'Use os filtros por tipo, fase e dificuldade. Cada jogador comanda o próprio herói, turnos compartilhados.' }
            ];
            case 'pvp': return [
                { titulo: 'PvP Online', alvos: [primeiro(['#pvpPainel .coop-btn-coop', '#pvpPainel .coop-painel-section'])], texto: 'Duelo <b>1 contra 1</b> em sala, turnos alternados. Crie uma sala ou entre numa aberta — seu nome registrado aparece para o oponente.' }
            ];
            case 'tesouraria': {
                var arma = podeForjar(p, ctx.armas), amuleto = podeForjar(p, ctx.amuletos);
                var passos = [
                    { titulo: 'Tesouraria', alvos: [abaTesouraria('Inventário')], texto: 'Aqui moram <b>Inventário</b>, <b>Forja de Armas</b> e <b>Forja de Amuletos</b>. Materiais caem nas fases e nos eventos.' }
                ];
                if (arma) passos.push({ titulo: 'Dá para forjar!', alvos: [abaTesouraria('Forja de Armas')], texto: 'Você já tem materiais e ouro para forjar <b>' + (arma.nome || arma.name || 'uma arma') + '</b>. Abra a <b>Forja de Armas</b> e toque em forjar no item aceso.' });
                else if (amuleto) passos.push({ titulo: 'Dá para forjar!', alvos: [abaTesouraria('Forja de Amuletos')], texto: 'Você já tem materiais e ouro para forjar <b>' + (amuleto.nome || amuleto.name || 'um amuleto') + '</b>. Abra a <b>Forja de Amuletos</b>.' });
                else passos.push({ titulo: 'Forja', alvos: [abaTesouraria('Forja de Armas')], texto: 'Quando juntar materiais e ouro de uma receita, o guia avisa aqui. Arma muda ataque e elemento; amuleto muda vida, ataque ou elemento do herói equipado.' });
                return passos;
            }
            case 'bestiario': return [
                { titulo: 'O Bestiário', alvos: [primeiro(['#storyScreen .bestiary-card.unlocked', '#storyScreen .bestiary-card'])], texto: 'Todo inimigo derrotado entra aqui com <b>lore, skills e o que derruba</b>. Silhueta é quem você ainda não venceu — volte antes de um boss difícil.' }
            ];
            case 'ajuda': return [
                { titulo: 'Ajuda completa', alvos: [primeiro(['#storyScreen .ajuda-topico'])], texto: 'Todas as mecânicas explicadas por tópico: combate, elementos, liderança, eventos. Toque num tópico para abrir. Na dúvida, é aqui.' }
            ];
            case 'perfil': return [
                { titulo: 'Seu perfil', alvos: [primeiro(['#storyScreen .profile-main-card'])], texto: 'Nome, elemento e progresso moram aqui. Seu <b>nome online</b> é o da criação do save e vale para coop, PvP, raid e ranking.' },
                { titulo: 'Conta e conquistas', alvos: [primeiro(['.profile-conquistas-btn', '#storyScreen .profile-main-card'])], texto: 'Aqui também ficam <b>conquistas e títulos</b>, a <b>conta Google</b> para guardar o save na nuvem e a <b>Ajuda completa</b> — vale abrir uma vez.' }
            ];
            case 'fases': return [
                { titulo: 'Fases e estrelas', alvos: [primeiro(['#storyScreen .story-phases-grid > *'])], texto: 'Cada fase rende <b>estrelas</b> pelo desempenho. Rejogar fase antiga rende ouro, materiais e estrela que faltou — é assim que se farma para forjar.' },
                { titulo: 'Dificuldade', alvos: [primeiro(['#storyScreen .story-difficulty-selector', '#storyScreen .story-phases-grid'])], texto: '<b>Normal, Difícil e Pesadelo</b> liberam com o progresso: inimigo mais forte, recompensa maior. Preso numa fase? Volte mais forte, sem vergonha.' },
                { titulo: 'Vantagem elemental', alvos: [primeiro(['#storyScreen .story-phases-grid'])], texto: 'Confira o elemento do ato: <b>FOGO &gt; TERRA &gt; AR &gt; ÁGUA &gt; FOGO</b>, vantagem e desvantagem de 30% no dano dos dois lados. Arma e amuleto certos viram a batalha.' }
            ];
            case 'ritual': return [
                { titulo: 'Ritual de Ascensão', alvos: [primeiro(['#storyScreen .ritual-grid > *', '#storyScreen .ritual-grid'])], texto: 'Aqui o herói <b>sobe de nível</b> gastando XP e ouro. Nível fortalece para sempre — priorize quem você mais usa.' }
            ];
            case 'escambo': return [
                { titulo: 'O Escambo', alvos: [primeiro(['#storyScreen .story-shop-item', '#storyScreen .curandeiro-tab'])], texto: 'Compre o material que falta para forjar e venda o que sobra. Ouro também entra em ritual e raids: não gaste tudo de uma vez.' }
            ];
        }
        return [];
    }

    // Gatilhos de ação: direciona clicando, bloqueio total.
    var GATILHOS_INFO = {
        conquista: { titulo: 'Conquista para resgatar', texto: 'Você desbloqueou uma <b>conquista</b>! A recompensa não cai sozinha: siga o destaque até resgatar.' },
        diaria: { titulo: 'Missão diária completa', texto: 'A <b>missão do dia</b> está completa. Siga o destaque e resgate tocando no próprio card da missão.' },
        nivel: { titulo: 'Hora de subir de nível', texto: 'Você já tem XP e ouro para o <b>Ritual de Ascensão</b>. Siga o destaque.' },
        equipar: { titulo: 'Equipe seu herói', texto: 'Forjou, agora <b>equipe</b>: siga o destaque até o equipamento do herói.' },
        expedicoes: { titulo: 'Expedições', texto: 'Herói parado também trabalha: siga o destaque até as <b>Expedições</b>.' },
        heroiNovo: { titulo: 'Herói novo na Oca', texto: 'Um <b>herói novo</b> se juntou à aldeia! Abra a Oca para conhecer quem chegou.' },
        skin: { titulo: 'Skin desbloqueada', texto: 'Você desbloqueou uma <b>skin Samaúma</b>! Siga o destaque até o botão Skin do herói.' }
    };
    function alvosGatilho(id, t) {
        switch (id) {
            case 'conquista':
                if (t === 'conquistas') return qa('.conq-claim-btn').slice(0, 1);
                if (t === 'perfil') return [primeiro(['.profile-conquistas-btn']) || porOnclick('onquista')];
                return [q('.modern-profile-btn')];
            case 'diaria':
                if (t === 'calendario') return qa('.cal-missao-card.resgatavel, .cal-dia.resgatavel').slice(0, 1);
                return [document.getElementById('btnCalendarioV206')].filter(visivel);
            case 'nivel':
                if (t === 'ritual') return qa('#storyScreen .ritual-ascend-btn:not([disabled])').slice(0, 1);
                return [iconeAldeia('ritual')];
            case 'equipar': return [];
            case 'expedicoes': return [];
            case 'heroiNovo': return [iconeAldeia('oca')];
            case 'skin':
                if (t === 'oca') return qa('#storyScreen .skin-btn-oca').slice(0, 1);
                return [iconeAldeia('oca')];
        }
        return [];
    }
    // Visão por etapa dos gatilhos guiados (equipar/expedições):
    // o destaque anda tela a tela até o clique final.
    function nomeHeroi(classe) {
        try {
            var c = window.STORY_HERO_CLASSES && window.STORY_HERO_CLASSES[classe];
            if (c && c.displayName) return c.displayName;
        } catch (e) {}
        return classe || 'seu herói';
    }
    function visaoGatilho(id, t, p, ctx) {
        if (id === 'equipar') {
            var heroi = escolherHeroiEquipar(p, ctx.armas,
                (typeof window !== 'undefined' && window.STORY_HERO_CLASSES) || null);
            var nome = nomeHeroi(heroi);
            if (t === 'detalhes') return { titulo: 'Equipe ' + nome, clicar: true,
                alvos: qa('.equip-card-btn.equip').slice(0, 1),
                texto: 'Este é o <b>perfil do personagem</b>: skills, elemento e equipamento. Toque em <b>Equipar</b> no item aceso — arma muda ataque e elemento, amuleto muda vida, ataque ou o elemento do herói.' };
            if (t === 'oca') {
                var card = heroi ? cardHeroi(heroi) : null;
                var btn = card ? card.querySelector('.hero-details-btn') : null;
                return { titulo: 'Abra o perfil de ' + nome, clicar: true,
                    alvos: [btn && visivel(btn) ? btn : card],
                    texto: 'Na Oca, o botão <b>?</b> do card abre o <b>perfil do personagem</b>. Toque no <b>?</b> de <b>' + nome + '</b>, que é quem pode usar o que você forjou.' };
            }
            if (t === 'tesouraria') return { titulo: 'Forjou! Agora equipe', clicar: true,
                alvos: [botaoVoltar()],
                texto: 'Item forjado não equipa sozinho. Toque em <b>VOLTAR</b>: o guia leva você até a Oca para equipar em <b>' + nome + '</b>.' };
            return { titulo: 'Equipe seu herói', clicar: true, alvos: [iconeAldeia('oca')],
                texto: 'Toque na <b>OCA</b>: é no perfil de <b>' + nome + '</b> que o item forjado é equipado.' };
        }
        if (id === 'expedicoes') {
            if (t === 'expedicao') return { titulo: 'Expedições', clicar: false,
                alvos: [primeiro(['#expedicaoOverlay .expedicao-panel'])],
                texto: 'Escolha uma <b>fase já completada</b> e a dificuldade: o herói viaja sozinho por <b>30 min a 2 h</b> e volta com XP, ouro e materiais. Ele fica <b>indisponível na Oca</b> enquanto viaja, não dá para cancelar e expedição <b>não rende estrela</b>. Ao voltar, colete o resultado nos slots da Oca.' };
            if (t === 'oca') return { titulo: 'Expedições', clicar: true,
                alvos: qa('#storyScreen .hero-expedition-btn:not([disabled])').slice(0, 1),
                texto: 'O botão <b>mapa</b> no card do herói abre as <b>Expedições</b>: enviar herói parado para refazer fase completada e trazer recompensa com o tempo. Toque nele para conhecer.' };
            return { titulo: 'Expedições', clicar: true, alvos: [iconeAldeia('oca')],
                texto: 'Você completou a primeira fase e liberou as <b>Expedições</b>. Toque na <b>OCA</b> para conhecer.' };
        }
        var info = GATILHOS_INFO[id];
        return { titulo: info.titulo, texto: info.texto, clicar: true, alvos: alvosGatilho(id, t) };
    }
    function gatilhoConcluido(id, p, ctx) {
        switch (id) {
            case 'conquista': {
                var c = conquistasPendentes(p);
                if (sessao.baseConquistas === null) sessao.baseConquistas = c.resgatadas;
                return c.pendentes === 0 || c.resgatadas > sessao.baseConquistas;
            }
            case 'diaria': return !ctx.diariaResgatavel;
            case 'nivel': return algumNivelAcimaDe1(p);
            case 'equipar': return algumEquipado(p);
            case 'expedicoes': return expedicoesFeitas(p) > 0;
            case 'heroiNovo': return !!sessao.clicouAlvo && sessao.cliqueTela === 'aldeia';
            case 'skin': return !!sessao.clicouAlvo && sessao.cliqueTela === 'oca';
        }
        return false;
    }

    // -------------------------------------------------------------
    // Desenho + BLOQUEIO TOTAL
    // -------------------------------------------------------------
    var els = {};
    function montarDOM() {
        if (els.card) return;
        var style = document.createElement('style');
        style.id = 'tutorialGuiadoCSS';
        style.textContent = [
            // Overlay só escurece: pointer-events none, quem bloqueia
            // o clique fora do alvo é o listener capturado. Assim um
            // buraco desatualizado nunca torna o destaque inclicável.
            '#tgOverlay{position:fixed;inset:0;background:rgba(8,5,2,.62);z-index:99980;pointer-events:none}',
            '#tgSeta{position:fixed;z-index:99982;font-size:2rem;line-height:1;color:#f3c94e;text-shadow:0 2px 8px #000;pointer-events:none;animation:tgPula .7s ease-in-out infinite alternate}',
            '@keyframes tgPula{from{transform:translateY(0)}to{transform:translateY(8px)}}',
            // Caixa posicionada por JS (left/top/largura) no canto
            // oposto ao destaque. Corpo com pointer-events none: o
            // toque atravessa e acerta o alvo embaixo se algo escapar;
            // só os botões respondem.
            '#tgCard{position:fixed;left:10px;top:10px;z-index:99983;width:min(520px,calc(100vw - 24px));max-height:calc(100vh - 20px);box-sizing:border-box;padding:14px 18px 12px;background:linear-gradient(180deg,#3d2a13,#201405 75%);border:3px solid #2c1c08;outline:1px solid rgba(217,169,46,.55);outline-offset:-6px;border-radius:8px 8px 24px 8px;box-shadow:0 14px 36px rgba(0,0,0,.85);color:#f0e2c0;font-family:Georgia,serif;pointer-events:none}',
            '#tgCard .tg-progresso{font-family:Cinzel,serif;font-size:.68rem;letter-spacing:2px;color:#c9a227;text-transform:uppercase}',
            '#tgCard .tg-titulo{font-family:Cinzel,serif;font-size:1.15rem;color:#f7e3b0;margin:2px 0 6px}',
            '#tgCard .tg-texto{font-size:.98rem;line-height:1.45}',
            '#tgCard .tg-botoes{display:flex;gap:10px;justify-content:flex-end;margin-top:10px;flex-wrap:wrap}',
            '#tgCard button{font-family:Cinzel,serif;font-weight:700;letter-spacing:1px;cursor:pointer;border-radius:6px;padding:8px 16px;border:2px solid #6a5024;background:linear-gradient(180deg,rgba(201,162,39,.15),transparent),#2a1f10;color:#e8d9ae;pointer-events:auto}',
            '#tgCard button.tg-principal{border-color:#e8b923;color:#fff5dc;background:linear-gradient(180deg,rgba(232,185,35,.3),transparent 50%),#4a3418}',
            // Passo de clicar: caixa compacta, sai da frente.
            '#tgCard.tg-compacto{padding:10px 14px 8px}',
            '#tgCard.tg-compacto .tg-titulo{font-size:1rem;margin:0 0 3px}',
            '#tgCard.tg-compacto .tg-texto{font-size:.88rem;line-height:1.35}',
            '#tgCard.tg-compacto .tg-botoes{margin-top:6px}',
            '#tgCard.tg-compacto button{padding:6px 12px}',
            // Barrinha: nenhum canto cabia sem cobrir o destaque (ou
            // o jogador tocou Ocultar). Texto some, destaque livre.
            '#tgCard.tg-mini{padding:8px 12px}',
            '#tgCard.tg-mini .tg-progresso,#tgCard.tg-mini .tg-texto{display:none}',
            '#tgCard.tg-mini .tg-titulo{font-size:.95rem;margin:0}',
            '#tgCard.tg-mini .tg-botoes{margin-top:6px;justify-content:flex-start}',
            '.tg-alvo{outline:3px solid #f3c94e!important;outline-offset:3px;box-shadow:0 0 0 4px rgba(243,201,78,.35),0 0 34px rgba(243,201,78,.65)!important}',
            '#tgCard.tg-treme{animation:tgTreme .3s}',
            '@keyframes tgTreme{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}',
            '@media(max-width:700px){#tgCard{padding:12px 14px 10px}#tgCard .tg-texto{font-size:.92rem}#tgCard.tg-compacto .tg-texto{font-size:.86rem}}'
        ].join('\n');
        document.head.appendChild(style);
        els.overlay = document.createElement('div'); els.overlay.id = 'tgOverlay';
        els.seta = document.createElement('div'); els.seta.id = 'tgSeta'; els.seta.textContent = '▼';
        els.card = document.createElement('div'); els.card.id = 'tgCard';
        els.card.innerHTML = '<div class="tg-progresso"></div><div class="tg-titulo"></div><div class="tg-texto"></div><div class="tg-botoes"></div>';
        document.body.appendChild(els.overlay);
        document.body.appendChild(els.seta);
        document.body.appendChild(els.card);
        els.overlay.addEventListener('click', tremer);
    }
    function tremer() {
        if (!els.card) return;
        els.card.classList.remove('tg-treme');
        void els.card.offsetWidth;
        els.card.classList.add('tg-treme');
    }
    var alvosAtuais = [], assinaturaAtual = null;
    var bloqueando = false, permitirAlvo = false;
    var modoAtual = null, posicaoAtual = null;
    // Modo manual da caixa neste passo: 'mini' (Ocultar) ou
    // 'expandido' (Ler na barrinha). Troca de passo limpa.
    var modoManual = { chave: null, modo: null };
    function limparAlvos() {
        alvosAtuais.forEach(function (el) { if (el && el.classList) el.classList.remove('tg-alvo'); });
        alvosAtuais = [];
    }
    function esconder() {
        assinaturaAtual = null; bloqueando = false; permitirAlvo = false;
        modoAtual = null; posicaoAtual = null;
        limparAlvos();
        if (els.card) { els.overlay.style.display = 'none'; els.seta.style.display = 'none'; els.card.style.display = 'none'; }
        sessao.passoChave = null;
    }
    function botoesComInternos(view, modo) {
        var lista = [];
        if (modo === 'mini') {
            lista.push({ rotulo: 'Ler', principal: true, acao: function () {
                modoManual = { chave: view.chave, modo: 'expandido' }; avaliar();
            } });
        } else if (modo === 'expandido') {
            lista.push({ rotulo: 'Mostrar destaque', principal: true, acao: function () {
                modoManual = { chave: view.chave, modo: 'mini' }; avaliar();
            } });
        } else if ((view.alvos || []).length) {
            lista.push({ rotulo: 'Ocultar', acao: function () {
                modoManual = { chave: view.chave, modo: 'mini' }; avaliar();
            } });
        }
        return lista.concat(view.botoes || []);
    }
    function montarBotoes(view, modo) {
        var botoes = els.card.querySelector('.tg-botoes');
        botoes.innerHTML = '';
        botoesComInternos(view, modo).forEach(function (b) {
            var btn = document.createElement('button');
            btn.textContent = b.rotulo;
            if (b.principal) btn.className = 'tg-principal';
            btn.addEventListener('click', b.acao);
            botoes.appendChild(btn);
        });
    }
    // Mede a caixa no modo dado e acha posição sem cobrir alvo.
    // Retorna {modo, pos} — modo: normal|compacto|mini|expandido.
    function medirEPosicionar(view, alvos) {
        var vw = window.innerWidth, vh = window.innerHeight;
        var rects = alvos.map(function (el) {
            var r = el.getBoundingClientRect();
            return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
        });
        var manual = (modoManual.chave === view.chave) ? modoManual.modo : null;
        function medir(classe, largura) {
            els.card.className = classe;
            els.card.style.width = largura + 'px';
            els.card.style.display = 'block';
            return els.card.offsetHeight;
        }
        if (manual === 'mini') {
            var hm = medir('tg-mini', Math.min(330, vw - 16));
            return { modo: 'mini', pos: posicionarCard(vw, vh, rects, Math.min(330, vw - 16), hm) };
        }
        var base = view.clicar ? 'tg-compacto' : '';
        var largura = view.clicar ? Math.min(400, vw - 16) : Math.min(520, vw - 24);
        var h = medir(base, largura);
        var pos = posicionarCard(vw, vh, rects, largura, h);
        if (!pos.livre && rects.length && largura > 300) {
            // Encolhe antes de desistir: caixa estreita cabe em
            // canto que a larga não cabia (celular, alvo grande).
            var estreita = Math.max(260, Math.min(320, vw - 16));
            var h2 = medir(base, estreita);
            var pos2 = posicionarCard(vw, vh, rects, estreita, h2);
            if (pos2.livre || pos2.sobreposicao < pos.sobreposicao) { pos = pos2; largura = estreita; h = h2; }
        }
        if (pos.livre || !rects.length) {
            return { modo: view.clicar ? 'compacto' : 'normal', pos: pos };
        }
        if (manual === 'expandido') {
            // Jogador pediu Ler: caixa cheia no centro, com botão
            // Mostrar destaque para recolher antes de clicar.
            var he = medir(base, largura);
            return { modo: 'expandido', pos: { x: Math.round((vw - largura) / 2),
                y: Math.max(8, Math.round((vh - he) / 2)), largura: largura,
                altura: he, posicao: 'centro-expandido', livre: false } };
        }
        // Nenhum canto cabe sem cobrir: barrinha some da frente.
        var hb = medir('tg-mini', Math.min(330, vw - 16));
        return { modo: 'mini', pos: posicionarCard(vw, vh, rects, Math.min(330, vw - 16), hb) };
    }
    function desenhar(view) {
        montarDOM();
        bloqueando = true; // bloqueio total sempre que o guia aparece
        permitirAlvo = !!view.clicar;
        var alvos = (view.alvos || []).filter(function (el) { return el && visivel(el); });
        var assinatura = view.chave + '|' + (view.titulo || '') + '|' +
            (view.botoes || []).map(function (b) { return b.rotulo; }).join(',');
        var mesmosAlvos = alvos.length === alvosAtuais.length &&
            alvos.every(function (el, i) { return el === alvosAtuais[i]; });
        var conteudoMudou = assinatura !== assinaturaAtual || !mesmosAlvos ||
            els.card.style.display !== 'block';
        if (conteudoMudou) {
            assinaturaAtual = assinatura;
            limparAlvos();
            alvosAtuais = alvos;
            alvos.forEach(function (el) { el.classList.add('tg-alvo'); });
            els.card.querySelector('.tg-progresso').textContent = view.progresso || '';
            els.card.querySelector('.tg-titulo').textContent = view.titulo || '';
            els.card.querySelector('.tg-texto').innerHTML = view.texto || '';
            modoAtual = null; // força remontar botões no modo novo
        }
        // Geometria SEMPRE recalculada (v304): rolar, girar a tela
        // ou o layout assentar reposiciona buraco, seta e caixa.
        // Antes o retorno antecipado congelava tudo no lugar velho.
        els.overlay.style.display = 'block';
        if (alvos.length && window.CSS && CSS.supports &&
            CSS.supports('clip-path', 'path(evenodd, "M0 0H1V1H0Z")')) {
            var W = window.innerWidth, H = window.innerHeight;
            var d = 'M0 0H' + W + 'V' + H + 'H0Z';
            alvos.forEach(function (el) {
                var r = el.getBoundingClientRect(), m = 6;
                var x = Math.max(0, r.left - m), y = Math.max(0, r.top - m);
                var x2 = Math.min(W, r.right + m), y2 = Math.min(H, r.bottom + m);
                d += 'M' + x + ' ' + y + 'H' + x2 + 'V' + y2 + 'H' + x + 'Z';
            });
            els.overlay.style.clipPath = 'path(evenodd, "' + d + '")';
        } else {
            els.overlay.style.clipPath = '';
        }
        var mp = medirEPosicionar(view, alvos);
        // Botões do modo mudam a altura: remonta e remede até o
        // modo estabilizar (máx. 3 voltas, sem loop).
        for (var volta = 0; volta < 3 && mp.modo !== modoAtual; volta++) {
            modoAtual = mp.modo;
            montarBotoes(view, mp.modo);
            mp = medirEPosicionar(view, alvos);
        }
        modoAtual = mp.modo;
        posicaoAtual = mp.pos.posicao + '/' + mp.modo;
        els.card.style.width = mp.pos.largura + 'px';
        els.card.style.left = mp.pos.x + 'px';
        els.card.style.top = mp.pos.y + 'px';
        els.card.style.display = 'block';
        if (alvos.length) {
            var r0 = alvos[0].getBoundingClientRect();
            var caixa = { left: mp.pos.x, top: mp.pos.y,
                right: mp.pos.x + mp.pos.largura, bottom: mp.pos.y + els.card.offsetHeight };
            var seta = escolherSeta(window.innerWidth, window.innerHeight,
                { left: r0.left, top: r0.top, right: r0.right, bottom: r0.bottom }, caixa);
            if (seta) {
                els.seta.textContent = seta.simbolo;
                els.seta.style.display = 'block';
                els.seta.style.left = seta.x + 'px';
                els.seta.style.top = seta.y + 'px';
            } else els.seta.style.display = 'none';
        } else els.seta.style.display = 'none';
        if (alvos.length && sessao.passoChave !== view.chave) {
            var r = alvos[0].getBoundingClientRect();
            // Alvo fora da zona segura (perto das bordas, onde a
            // caixa mora): rola para o centro uma vez por passo.
            if ((r.top < 80 || r.bottom > window.innerHeight - 80) &&
                r.height < window.innerHeight - 160) {
                try { alvos[0].scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
                setTimeout(avaliar, 300);
                setTimeout(avaliar, 650);
            }
        }
        sessao.passoChave = view.chave;
    }

    // Clique: bloqueio total fora do alvo permitido e do card.
    document.addEventListener('click', function (ev) {
        var alvo = ev.target;
        if (!alvo || !alvo.closest) return;
        if (els.card && els.card.contains(alvo)) return;
        var dentro = alvosAtuais.some(function (el) { return el && el.contains(alvo); });
        if (bloqueando && !(permitirAlvo && dentro)) {
            ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
            tremer();
            return;
        }
        if (dentro) { sessao.clicouAlvo = true; sessao.cliqueTela = tela(); }
        setTimeout(avaliar, 60);
        setTimeout(avaliar, 350);
        setTimeout(avaliar, 800);
    }, true);
    // Rolagem continua livre (celular precisa rolar até o alvo);
    // o bloqueio é no clique, que é onde o jogo responde.

    // -------------------------------------------------------------
    // Avaliação
    // -------------------------------------------------------------
    function contexto(p) {
        var diaria = false, diarias = 0;
        try {
            if (typeof window.calendarioTemRecompensa === 'function') diaria = !!window.calendarioTemRecompensa();
            if (typeof window.calendarioEstado === 'function') {
                var ce = window.calendarioEstado();
                if (ce) diarias = ce.diarias || 0;
            }
        } catch (e) {}
        return { armas: catalogo('armas'), amuletos: catalogo('amuletos'),
            upgrades: catalogo('upgrades'), diariaResgatavel: diaria, diariasResgatadas: diarias };
    }
    var _erroLogado = false;
    function avaliar() {
        try { avaliarInterno(); } catch (e) {
            if (!_erroLogado) { _erroLogado = true; console.warn('[tutorial-guiado] erro ao avaliar:', e); }
        }
    }
    function avancarP1(est) {
        var prox = proximoPasso(est.passo);
        sessao.clicouAlvo = false;
        if (!prox) {
            est.parte1 = 'concluida'; est.passo = null; est.encerramento = true;
        } else est.passo = prox;
        persistir();
    }

    function avaliarInterno() {
        var p = SP(), nome = saveNome();
        if (!p || !nome || !p.saveName) { esconder(); return; }
        var chave = nome + '|' + (p.createdAt || 0);
        if (sessao.chaveSave !== chave) {
            sessao.chaveSave = chave;
            sessao.tourAtivo = null; sessao.gatilhoAtivo = null;
            sessao.gatilhoVisitaUsada = -1; sessao.adiadosNestaVisita = {};
            sessao.clicouAlvo = false; sessao.entrou11 = false;
            sessao.baseConquistas = null; sessao.encerramentoVisto = false;
            sessao.telaAnterior = null;
        }
        var est = estado(p);
        var t = tela();
        if (t === 'aldeia' && !sessao.estavaNaAldeia) {
            sessao.visitaAldeia++;
            sessao.adiadosNestaVisita = {};
        }
        sessao.estavaNaAldeia = (t === 'aldeia');
        if (t === 'modal-save' || t === 'intro' || t === 'fora') { esconder(); return; }
        if (est.parte1 === 'antigo') { esconder(); return; }

        // ----- Parte 1 -----
        if (est.parte1 === 'ativa') {
            if (!est.passo || PASSOS_P1.indexOf(est.passo) === -1) est.passo = 'apresentacao';
            var passo = passoParte1(est.passo, t, p);
            if (passo === 'concluir') { avancarP1(est); avaliarInterno(); return; }
            if (passo === 'aguardar') { esconder(); return; }
            var botoes = [];
            if (passo.apresentacao) {
                botoes.push({ rotulo: 'Pular tutorial', acao: function () {
                    est.parte1 = 'pulada'; est.passo = null; persistir(); esconder(); avaliar();
                } });
                botoes.push({ rotulo: 'COMEÇAR', principal: true, acao: function () {
                    avancarP1(est); esconder(); avaliar();
                } });
            } else {
                botoes.push({ rotulo: 'Pular tutorial', acao: function () {
                    est.parte1 = 'pulada'; est.passo = null; persistir(); esconder(); avaliar();
                } });
                // Saída segura se o alvo não existir nesta tela.
                var temAlvo = (passo.alvos || []).some(function (el) { return el && visivel(el); });
                var chavePasso = 'p1-' + est.passo + '-' + t;
                if (temAlvo) sessao.semAlvoChave = null;
                else if (sessao.semAlvoChave !== chavePasso) {
                    sessao.semAlvoChave = chavePasso; sessao.semAlvoDesde = Date.now();
                }
                if (!temAlvo && Date.now() - (sessao.semAlvoDesde || 0) > 3000) {
                    botoes.push({ rotulo: 'Continuar', principal: true, acao: function () {
                        avancarP1(est); esconder(); avaliar();
                    } });
                }
            }
            desenhar({
                chave: 'p1-' + est.passo + '-' + t,
                progresso: 'Tutorial · Passo ' + (PASSOS_P1.indexOf(est.passo) + 1) + ' de ' + PASSOS_P1.length,
                titulo: passo.titulo, texto: passo.texto,
                alvos: passo.alvos, clicar: passo.clicar, botoes: botoes
            });
            return;
        }

        // Encerramento
        if (est.encerramento && !sessao.encerramentoVisto && t === 'aldeia') {
            desenhar({
                chave: 'encerramento', progresso: 'Tutorial concluído', titulo: 'A mata é sua',
                texto: 'Você conhece a Oca, seu herói, seu líder, o treinamento e a primeira fase. Daqui em diante, cada sistema novo <b>se apresenta quando você entrar</b> — eventos, inventário, bestiário e o resto. Boa caçada!',
                alvos: [], clicar: false,
                botoes: [{ rotulo: 'Entendido', principal: true, acao: function () {
                    est.encerramento = false; sessao.encerramentoVisto = true; persistir(); esconder(); avaliar();
                } }]
            });
            return;
        }

        if (t === 'batalha' || t === 'batalha-tutorial' || t === 'resultado') { esconder(); return; }
        var ctx = contexto(p);

        // ----- Tour ao entrar (prioridade: tela onde ele está) -----
        if (sessao.tourAtivo) {
            if (t !== sessao.tourTela) {
                // Saiu da tela no meio do tour: marca visto, não persegue.
                est.vistos[sessao.tourAtivo] = 'visto'; persistir();
                sessao.tourAtivo = null; esconder();
            } else {
                var passos = passosTour(sessao.tourAtivo, p, ctx);
                var atual = passos[sessao.tourPasso];
                if (!atual) {
                    est.vistos[sessao.tourAtivo] = 'visto'; persistir();
                    sessao.tourAtivo = null; esconder(); return;
                }
                var ultimo = sessao.tourPasso >= passos.length - 1;
                desenhar({
                    chave: 'tour-' + sessao.tourAtivo + '-' + sessao.tourPasso,
                    progresso: 'Conhecendo · ' + (sessao.tourPasso + 1) + ' de ' + passos.length,
                    titulo: atual.titulo, texto: atual.texto,
                    alvos: atual.alvos, clicar: false,
                    botoes: [
                        { rotulo: 'Pular', acao: function () {
                            est.vistos[sessao.tourAtivo] = 'visto'; persistir();
                            sessao.tourAtivo = null; esconder(); avaliar();
                        } },
                        { rotulo: ultimo ? 'Entendi' : 'Próximo', principal: true, acao: function () {
                            sessao.tourPasso++;
                            if (sessao.tourPasso >= passos.length) {
                                est.vistos[sessao.tourAtivo] = 'visto'; persistir();
                                sessao.tourAtivo = null;
                            }
                            esconder(); avaliar();
                        } }
                    ]
                });
                return;
            }
        }
        // Entrou numa tela com tour não visto?
        for (var tourId in TOURS) {
            if (TOURS[tourId] === t && !est.vistos[tourId] && sessao.telaAnterior !== t) {
                sessao.tourAtivo = tourId; sessao.tourPasso = 0; sessao.tourTela = t;
                sessao.telaAnterior = t;
                avaliarInterno();
                return;
            }
        }
        sessao.telaAnterior = t;

        // ----- Gatilhos de ação -----
        var mudou = false;
        GATILHOS_ORDEM.forEach(function (id) {
            if (!est.vistos['g:' + id] && gatilhoJaFeito(id, p, ctx)) { est.vistos['g:' + id] = 'visto'; mudou = true; }
        });
        if (mudou) persistir();

        if (sessao.gatilhoAtivo) {
            var idAtivo = sessao.gatilhoAtivo;
            if (gatilhoConcluido(idAtivo, p, ctx)) {
                est.vistos['g:' + idAtivo] = 'visto'; persistir();
                sessao.gatilhoAtivo = null; sessao.clicouAlvo = false;
                sessao.baseConquistas = null; esconder();
                return;
            }
            var visao = visaoGatilho(idAtivo, t, p, ctx);
            desenhar({
                chave: 'g-' + idAtivo + '-' + t, progresso: 'Novo sistema',
                titulo: visao.titulo, texto: visao.texto,
                alvos: visao.alvos, clicar: visao.clicar,
                botoes: [
                    { rotulo: 'Depois', acao: function () {
                        sessao.adiadosNestaVisita[idAtivo] = true;
                        sessao.gatilhoAtivo = null; esconder();
                    } },
                    { rotulo: 'Já entendi', principal: true, acao: function () {
                        est.vistos['g:' + idAtivo] = 'visto'; persistir();
                        sessao.gatilhoAtivo = null; esconder(); avaliar();
                    } }
                ]
            });
            return;
        }
        // Equipar começa na hora do craft (Tesouraria), sem esperar
        // voltar à aldeia; os demais gatilhos nascem na aldeia.
        if (t !== 'aldeia') {
            if ((t === 'tesouraria' || t === 'oca' || t === 'detalhes') &&
                !est.vistos['g:equipar'] && !sessao.adiadosNestaVisita.equipar &&
                gatilhoCondicao('equipar', p, ctx)) {
                sessao.gatilhoAtivo = 'equipar'; sessao.clicouAlvo = false;
                avaliarInterno(); return;
            }
            esconder(); return;
        }
        if (sessao.gatilhoVisitaUsada === sessao.visitaAldeia) { esconder(); return; }
        for (var i = 0; i < GATILHOS_ORDEM.length; i++) {
            var id = GATILHOS_ORDEM[i];
            if (est.vistos['g:' + id] || sessao.adiadosNestaVisita[id]) continue;
            if (!gatilhoCondicao(id, p, ctx)) continue;
            sessao.gatilhoAtivo = id;
            sessao.gatilhoVisitaUsada = sessao.visitaAldeia;
            sessao.clicouAlvo = false; sessao.baseConquistas = null;
            avaliarInterno();
            return;
        }
        esconder();
    }

    var debounce = null;
    function agendar() { clearTimeout(debounce); debounce = setTimeout(avaliar, 160); }
    function instalar() {
        if (!document.body) { setTimeout(instalar, 300); return; }
        try { new MutationObserver(agendar).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
        setInterval(avaliar, 900);
        window.addEventListener('resize', agendar);
        window.addEventListener('orientationchange', agendar);
        window.addEventListener('scroll', agendar, true);
        avaliar();
    }
    instalar();

    window.TutorialGuiado = {
        avaliar: avaliar,
        diagnostico: function () {
            var p = SP();
            var d = { versao: 'v305', save: saveNome(), tela: tela(),
                classe: p ? classificarSave(p) : 'sem-save',
                estado: p ? (p.tutorialGuiado || null) : null,
                bloqueando: bloqueando, permitirAlvo: permitirAlvo, caixa: posicaoAtual,
                cardVisivel: !!(els.card && els.card.style.display === 'block') };
            console.log('[tutorial-guiado]', d);
            return d;
        },
        estado: function () { var p = SP(); return p ? p.tutorialGuiado : null; },
        reiniciar: function () {
            var p = SP(); if (!p) return;
            delete p.tutorialGuiado; sessao.chaveSave = null; persistir(); avaliar();
        }
    };
})();
