/* =================================================================
 * polimento.js — polimentos visuais e de som (camada por cima, ARQUIVO ÚNICO)
 * v320: 'up' saiu daqui e mora no assets.js (biblioteca nativa:
 * A_SFX + sfx.up + hook do Ritual + silêncio do 'win' interno).
 * Este arquivo não instala mais o hook de upgrade.
 * v319: 'up' mudo no teste local do v318 (arquivo na raiz,
 * confirmado) — caminho endurecido: progresso lido também do
 * binding léxico (não só window.STORY_PROGRESS), sucesso aceito
 * também pelo result.ok do fluxo, hook também em ascendHero e
 * reprodução direta do arquivo (tocarReserva), sem depender da
 * cadeia playSfx/audioUnlocked. sw.js precacheia ?v=319 (o do
 * v318 ainda apontava ?v=317).
 * v318: som 'up' (up.mp3, criado pelo Jonatan, na raiz) no
 * upgrade de herói — Ritual de Ascensão, níveis 2 a 11 —
 * substituindo o 'win' que o fluxo pedia por dentro. Toca UMA
 * vez e só se o nível do herói realmente subiu; sem XP/ouro ou
 * já no máximo, silêncio. Mesmo padrão do coin (v313-v317):
 * biblioteca (A_SFX no assets.js, CUSTOM_SFX, sfx.up), win
 * interno silenciado durante + graça de 600ms, trava anti-duplo
 * de 900ms e flags preservadas no wrapper.
 * v317: coin toca UMA vez por compra. Causa do coin repetido:
 * conquistas.js tem reinstalador de hooks a cada 2s que envolve
 * comprarEventoItem se o topo não tiver a flag _conqHooked — e o
 * wrapper do polimento (v313) não preservava essa flag. O
 * reinstalador envolvia o wrapper do polimento sem preservar
 * _polimentoCoin, o instalador do polimento (também a cada 2s)
 * envolvia de novo, e cada volta do pingue-pongue empilhava uma
 * camada de coin: quanto mais tempo de jogo aberto, mais coins
 * por compra na loja de eventos. Correção em duas frentes:
 * (1) todo wrapper do polimento preserva as flags da função
 * envolvida, então nenhum reinstalador enxerga o topo "sem hook"
 * e o empilhamento para; (2) trava anti-duplo no tocarCoin
 * (no máximo 1 coin a cada 900ms), que cobre qualquer camada
 * empilhada por outro caminho e clique duplo rápido, em todas
 * as lojas. Junto vai o sw.js do v316 (cache runtime estável
 * de imagens/sons), com bump para v317.
 * v315 (A+B): o desmanche em partículas começa nos últimos
 * 650ms da purificação (450ms no modo leve), em vez de somar
 * esse tempo depois dela; e a pausa morta de 1.500ms que os
 * eventos faziam após a purificação final cai para 400ms.
 * v314: compra toca SÓ 'coin' em todas as lojas — o 'win' que o
 * fluxo de compra pedia por dentro (e o 'atkg' da loja de
 * eventos) é silenciado durante a compra e por 600ms depois do
 * sucesso. Craft idem: só 'forja', sem o 'win' interno.
 * v313: consolida v310+v311+v312 neste arquivo só (os antigos
 * polimento-v310/v311/v312.js saem da raiz — backup no bk/ do
 * pacote) e adiciona o som 'coin' nas compras do jogo.
 * v312 sobre o v311: classificação das telas finais corrigida —
 * o título de vitória dos eventos ("BOSS DO EVENTO DERROTADO!")
 * contém "DERROTA" e fazia a reserva tocar gameover junto do
 * win. Agora a classe do painel manda, o texto só entra como
 * palavra inteira no título, e a reserva nunca toca se qualquer
 * som final (win OU gameover) já foi pedido pelo fluxo.
 * Itens 1 e 2 são do v310; desmanche 1x, reserva de som e forja
 * são do v311.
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
 * 2) PURIFICAÇÃO: no fim da purificação, o sprite do inimigo se
 *    desmancha em partículas douradas e some ANTES da tela de
 *    vitória / do próximo inimigo, em vez de ficar parado no
 *    tabuleiro ou reaparecer entre o flash e o desmanche.
 *    Envolve showPurificacao (solo, eventos, raid,
 *    torre, coop — todos aguardam essa função) e observa o overlay
 *    inline do PvP. Só visual: nenhum estado, dano, save ou retrato
 *    de sala é tocado — coop/PvP não dessincronizam.
 *    Token reaproveitado para o próximo inimigo é restaurado na
 *    hora (mudou posição, sprite ou HP => volta a aparecer), para
 *    nunca repetir o bug do inimigo invisível.
 * ================================================================= */
(function polimento() {
    'use strict';
    if (window._polimento) return;
    window._polimento = true;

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
    var DUR = 650; // ms do desmanche (v311: mais curto, transição não arrasta)

    if (!document.getElementById('polimentoV312CSS')) {
        var style = document.createElement('style');
        style.id = 'polimentoV312CSS';
        style.textContent =
            '.v312-dissolvendo{transition:opacity .6s ease,filter .6s ease!important;' +
            'opacity:0!important;filter:blur(7px) brightness(1.9) saturate(.4)!important;pointer-events:none!important}' +
            '.v312-particula{position:absolute;border-radius:50%;pointer-events:none;z-index:400;' +
            'box-shadow:0 0 8px 2px rgba(255,214,110,.85)}';
        document.head.appendChild(style);
    }

    // v311: UMA morte = UM desmanche. No v310 a trava era só de 4s e
    // três caminhos (hook da purificação, vigia do .dead e saída do
    // overlay) podiam desmanchar o mesmo token em sequência quando a
    // purificação demorava na fila (Sete Selados: até 3x partículas).
    // Agora o token fica marcado como desmanchado até ser REAPROVEITADO
    // (mudou posição/sprite/HP) — aí sim pode desmanchar de novo.
    var _dissolvendo = new WeakMap(); // token -> {inicio, feito}

    function restaurar(token, manterFeito) {
        if (!token) return;
        token.classList.remove('v312-dissolvendo');
        if (!manterFeito) _dissolvendo.delete(token);
        if (token._v312Obs) { try { token._v312Obs.disconnect(); } catch (e) {} token._v312Obs = null; }
        if (token._v312Timer) { clearTimeout(token._v312Timer); token._v312Timer = null; }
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
        token._v312Obs = obs;
        // rede de segurança: nunca fica invisível para sempre, mas
        // continua marcado como desmanchado (não repete partículas)
        token._v312Timer = setTimeout(function () { restaurar(token, true); }, 25000);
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
            p.className = 'v312-particula';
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
            var dur = (leve ? 400 : 550) + Math.random() * 250;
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
                if (antes) { // já desmanchando ou já desmanchou nesta morte
                    var falta = antes.feito ? 0 : Math.max(0, DUR - (agora - antes.inicio));
                    setTimeout(resolve, falta);
                    return;
                }
                var estado = { inicio: agora, feito: false };
                _dissolvendo.set(token, estado);
                setTimeout(function () { estado.feito = true; }, modoLeve() ? 450 : DUR);
                // raid esconde o token morto no impacto (display:none)
                // antes da purificação: reexibe só para desmanchar.
                if (token.classList.contains('raid-boss-token') &&
                    token.style.display === 'none') token.style.display = '';
                particulas(token);
                token.classList.add('v312-dissolvendo');
                vigiarReuso(token);
                setTimeout(resolve, modoLeve() ? 450 : DUR);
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

    // --- v315 B: pausa morta dos eventos 1.500ms -> 400ms ---
    // Os três caminhos de fim de evento (historia-eventos.js x2 e
    // historia-sistemas.js) fazem showPurificacao(final) e logo em
    // seguida sleep(1500) com a tela vazia; o coop dos Selados tem
    // o mesmo sleep. Em vez de editar esses motores, armamos uma
    // janela curtíssima ao fim da purificação final em evento: só
    // o PRIMEIRO timer de exatamente 1.500ms pedido nos próximos
    // 250ms (o sleep do chamador, que é imediato) vira 400ms.
    // Qualquer outro timer, em qualquer outro momento, é intacto.
    var _pausaEventoPendenteAte = 0;
    function instalarCortePausaEvento() {
        var atual = window.setTimeout;
        if (typeof atual !== 'function' || atual._polimentoCortePausa) return;
        var wrapped = function (fn, delay) {
            var args = Array.prototype.slice.call(arguments);
            if (_pausaEventoPendenteAte && Number(delay) === 1500 &&
                Date.now() <= _pausaEventoPendenteAte) {
                _pausaEventoPendenteAte = 0; // um sleep só, o do evento
                args[1] = 400;
            }
            return atual.apply(this, args);
        };
        wrapped._polimentoCortePausa = true;
        window.setTimeout = wrapped;
    }
    instalarCortePausaEvento();

    // --- v315 A: desmanche sobreposto ao fim da purificação ---
    // Antes o desmanche (650ms) só começava DEPOIS da purificação
    // (2.600/3.200ms), somando na transição, e o sprite reaparecia
    // entre o flash e as partículas. Agora ele começa nos últimos
    // 650ms da purificação (450ms no modo leve), quando o flash já
    // está apagando: a classe de desmanche (opacity:0) já está no
    // token quando o flash sai, então nada reaparece.
    // O relógio começa quando o overlay da purificação APARECE,
    // não na chamada: a purificação pode ficar na fila esperando
    // o GIF do Poder Ancestral, e agendar pela chamada desmancharia
    // cedo demais. Sem overlay (guard, erro de board), cai no
    // comportamento antigo: desmancha logo após a purificação.
    var _purifContexto = null;
    function duracaoDesmanche() { return modoLeve() ? 450 : DUR; }
    function duracaoPurificacao(ctx) {
        try {
            if (window._storyMode &&
                typeof STORY_SETTINGS !== 'undefined' &&
                STORY_SETTINGS.skipBravelyAnimations) return 800; // versão curta
        } catch (e) {}
        return ctx.final ? 3200 : 2600;
    }
    function iniciarDesmanche(ctx) {
        if (!ctx.desmanche) {
            ctx.desmanche = Promise.all(tokensDoInimigo().map(dissolver));
        }
        return ctx.desmanche;
    }
    function agendarDesmancheSobreposto(ctx, duracao) {
        if (ctx.agendado || ctx.desmanche) return;
        ctx.agendado = true;
        var atraso = Math.max(0, duracao - duracaoDesmanche());
        ctx.timer = setTimeout(function () { iniciarDesmanche(ctx); }, atraso);
    }
    function overlayPurificacaoDe(no) {
        if (!no || !no.classList) return null;
        if (no.classList.contains('purificacao-overlay')) return no;
        return no.querySelector ? no.querySelector('.purificacao-overlay') : null;
    }
    function tokenMaisPertoDoOverlay(no) {
        var board = document.getElementById('board');
        if (!board) return null;
        var halo = no.querySelector ? no.querySelector('.purificacao-halo') : null;
        var br = board.getBoundingClientRect();
        var cx = br.left + br.width / 2, cy = br.top + br.height / 2;
        if (halo) {
            var hx = parseFloat(halo.style.left), hy = parseFloat(halo.style.top);
            if (!isNaN(hx)) cx = br.left + hx;
            if (!isNaN(hy)) cy = br.top + hy;
        }
        var melhor = null, melhorDist = Infinity;
        board.querySelectorAll('.token').forEach(function (t) {
            var r = t.getBoundingClientRect();
            if (!r.width) return;
            var d = Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy);
            if (d < melhorDist) { melhorDist = d; melhor = t; }
        });
        return melhor;
    }
    // PvP: overlay inline dura 2.800ms; o perdedor desmancha nos
    // últimos 650ms dele, sem reaparecer na saída do overlay.
    function agendarDesmanchePvP(overlay) {
        if (overlay._v315DesmancheAgendado) return;
        overlay._v315DesmancheAgendado = true;
        setTimeout(function () {
            if (!overlay.isConnected) return; // saída do overlay cuida
            var melhor = tokenMaisPertoDoOverlay(overlay);
            if (melhor) dissolver(melhor);
        }, Math.max(0, 2800 - duracaoDesmanche()));
    }

    // --- caminho principal: solo, eventos, raid, torre, coop ---
    // Todos aguardam showPurificacao antes da vitória/próximo inimigo.
    var _ultimaPurificacao = 0;
    var _purifEmAndamento = null; // promessa da purificação atual
    function instalarHook() {
        var atual = window.showPurificacao;
        if (typeof atual !== 'function' || atual._v312Hook) return;
        var original = atual;
        var wrapped = function () {
            // v311: chamada duplicada enquanto uma purificação roda
            // (morte disparada por mais de um caminho) devolve a MESMA
            // promessa — não enfileira outra purificação nem outro
            // desmanche. Era isso que arrastava a transição nos
            // Selados e repetia as partículas. Purificação seguinte,
            // depois que esta termina, roda normal.
            if (_purifEmAndamento) return _purifEmAndamento;
            var self = this, args = arguments;
            var ctx = {
                final: !!args[3],
                evento: !!window._eventoAtivo,
                overlayVisto: false,
                agendado: false,
                desmanche: null,
                timer: null
            };
            _purifContexto = ctx;
            _ultimaPurificacao = Date.now();
            _purifEmAndamento = (async function () {
                try {
                    var r = await original.apply(self, args);
                    _ultimaPurificacao = Date.now();
                    if (!ctx.agendado && !ctx.desmanche) {
                        // Sem overlay (guard/board): comportamento
                        // antigo, desmancha logo após a purificação.
                        iniciarDesmanche(ctx);
                        if (ctx.evento) {
                            await Promise.race([ctx.desmanche,
                                new Promise(function (res) { setTimeout(res, 250); })]);
                        } else {
                            await ctx.desmanche;
                        }
                    } else if (!ctx.evento) {
                        // Sobreposto: termina junto da purificação;
                        // aguardar aqui não soma tempo (só garante
                        // que o token sumiu antes do próximo inimigo).
                        await iniciarDesmanche(ctx);
                    }
                    // Evento com overlay: o desmanche já rodou dentro
                    // da purificação — nada a aguardar, e a pausa de
                    // 1.500ms do motor vira 400ms (corte acima).
                    return r;
                } finally {
                    if (_purifContexto === ctx) _purifContexto = null;
                    if (ctx.final && (ctx.evento || window._eventoAtivo)) {
                        _pausaEventoPendenteAte = Date.now() + 250;
                    }
                    _ultimaPurificacao = Date.now();
                    _purifEmAndamento = null;
                }
            })();
            return _purifEmAndamento;
        };
        wrapped._v312Hook = true;
        window.showPurificacao = wrapped;
    }
    instalarHook();
    // outras camadas podem re-envolver showPurificacao depois; o
    // vigia reinstala por cima sem empilhar (marca _v312Hook).
    setInterval(function () {
        instalarHook();
        instalarCortePausaEvento();
    }, 2000);

    // --- PvP: purificação inline (overlay próprio, sem showPurificacao) ---
    // O perdedor (token mais perto do centro do overlay) desmancha
    // nos últimos 650ms do overlay; a saída dele é só rede de
    // segurança se o agendamento não tiver rodado.
    var _obsPvP = new MutationObserver(function (muts) {
        try {
            // v315 A: overlay da purificação apareceu -> agenda o
            // desmanche para os últimos 650ms dele. Overlay sem
            // hook em andamento é o inline do PvP (2.800ms).
            for (var a = 0; a < muts.length; a++) {
                var adicionados = muts[a].addedNodes || [];
                for (var b = 0; b < adicionados.length; b++) {
                    var overlay = overlayPurificacaoDe(adicionados[b]);
                    if (!overlay) continue;
                    if (_purifContexto && !_purifContexto.overlayVisto) {
                        _purifContexto.overlayVisto = true;
                        agendarDesmancheSobreposto(
                            _purifContexto, duracaoPurificacao(_purifContexto));
                    } else if (!_purifEmAndamento) {
                        agendarDesmanchePvP(overlay);
                    }
                }
            }
            // Coop, lado do parceiro: ele nunca roda a purificação —
            // o token morto só ganha .dead e fica até a tela final.
            // Se 1,2s depois ele continua morto e nenhuma purificação
            // rodou aqui, desmancha localmente (visual, sem estado).
            for (var k = 0; k < muts.length; k++) {
                var alvo = muts[k].target;
                if (muts[k].type === 'attributes' && alvo && alvo.id === 'tokenBoss' &&
                    alvo.classList && alvo.classList.contains('dead') &&
                    !alvo._v312DeadAgendado) {
                    alvo._v312DeadAgendado = true;
                    (function (tok) {
                        setTimeout(function () {
                            tok._v312DeadAgendado = false;
                            if (!tok.isConnected || !tok.classList.contains('dead')) return;
                            if (_purifEmAndamento) return; // hook principal cuida
                            if (Date.now() - _ultimaPurificacao < 5000) return;
                            if (document.querySelector('#board .purificacao-overlay')) return;
                            dissolver(tok);
                        }, 1200);
                    })(alvo);
                }
            }
            if (_purifEmAndamento) return; // caminho principal já cuida
            if (Date.now() - _ultimaPurificacao < 5000) return;
            for (var i = 0; i < muts.length; i++) {
                var removidos = muts[i].removedNodes;
                for (var j = 0; j < removidos.length; j++) {
                    var no = removidos[j];
                    if (!no.classList || !no.classList.contains('purificacao-overlay')) continue;
                    // Rede de segurança: se o desmanche sobreposto
                    // não rodou (overlay saiu cedo), desmancha agora.
                    var melhor = tokenMaisPertoDoOverlay(no);
                    if (melhor) dissolver(melhor);
                    return;
                }
            }
        } catch (e) { /* nunca quebra o fim da partida */ }
    });
    var _boardsObservados = new WeakSet();
    function observarBoard() {
        // #board (batalha) e #tutorialBoard (purificação do tutorial)
        ['board', 'tutorialBoard'].forEach(function (id) {
            var board = document.getElementById(id);
            if (board && !_boardsObservados.has(board)) {
                _boardsObservados.add(board);
                _obsPvP.observe(board, { childList: true, attributes: true, attributeFilter: ['class'], subtree: true });
            }
        });
        if (!document.getElementById('board')) setTimeout(observarBoard, 500);
    }
    setInterval(observarBoard, 2000);
    observarBoard();

    /* =============================================================
     * 3) SONS DE VITÓRIA/DERROTA E DE FORJA (v311, classificação v312)
     * -------------------------------------------------------------
     * Vitória/derrota: as telas finais chamam playSfx('win'/
     * 'gameover'), mas algumas abrem mudas (Nações derrota, coop
     * derrota e torre não pedem som nenhum). Aqui vigiamos a tela
     * final aparecer e, só se NENHUM som final foi pedido nos
     * últimos 1,5s, tocamos o correto direto do arquivo
     * (pré-carregado), respeitando o volume de efeitos.
     *
     * v312 — classificação (auditoria de todas as telas finais):
     * a classe do painel manda ('defeat'/'victory' em ato,
     * Selados, raid, PvP e entidades). Texto só entra para os
     * painéis sem classe (Nações, coop, torre) e só como palavra
     * inteira no título: no v311 o teste /DERROTA/ casava com
     * "BOSS DO EVENTO DERROTADO!" e a reserva tocava gameover
     * junto do win na vitória dos Selados. E se o fluxo já pediu
     * win OU gameover, a reserva não toca nada — nunca dois sons
     * finais juntos, mesmo se um dia a classificação divergir.
     *
     * Forja: o som existia (interceptador antigo em
     * historia-sistemas.js), mas historia-expedicoes.js carrega
     * DEPOIS e redefine handleCraftWeapon/Amulet sem som — o
     * interceptador ficou para trás. Aqui envolvemos os handlers
     * atuais (última camada) e tocamos 'forja' só quando o item
     * realmente entrou no inventário (craft que falhou não toca).
     * ============================================================= */
    var _ultimoSfxPedido = {}; // nome -> timestamp
    // v314: durante compra/craft, 'win' e 'atkg' pedidos por
    // dentro do fluxo são silenciados — compra é só 'coin',
    // craft é só 'forja'. A janela de 600ms depois do sucesso
    // cobre som agendado com atraso curto pelo fluxo da loja;
    // fora de loja não há tela final para perder som legítimo.
    var _silencioWin = 0;      // >0 durante compra/craft
    var _silencioWinAte = 0;   // timestamp: graça pós-sucesso
    function winSilenciado() {
        return _silencioWin > 0 || Date.now() < _silencioWinAte;
    }
    // v317: preserva as flags (_conqHooked etc.) da função
    // envolvida no wrapper. Sem isso, reinstaladores de hooks de
    // outras camadas (conquistas.js, a cada 2s) enxergam o topo
    // "sem hook", envolvem de novo sem preservar a nossa flag, o
    // nosso instalador envolve outra vez — e cada volta empilha
    // uma camada (foi assim que o coin passou a tocar várias
    // vezes por compra na loja de eventos).
    function preservarFlags(wrapped, original) {
        try { Object.assign(wrapped, original); } catch (e) {}
        return wrapped;
    }
    // v319: STORY_PROGRESS é 'let' global; window.STORY_PROGRESS
    // só existe pelo getter do V121. Ler dos dois jeitos (mesmo
    // padrão do getSP da aldeia) para a detecção de sucesso da
    // forja/coin/up nunca depender de um caminho só.
    function progressoAtual() {
        try {
            if (typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS) return STORY_PROGRESS;
        } catch (e) {}
        try { return window.STORY_PROGRESS || null; } catch (e) { return null; }
    }
    function instalarRegistroSfx() {
        var atual = window.playSfx;
        if (typeof atual !== 'function' || atual._polimentoRegistro) return;
        var original = atual;
        var wrapped = function (name) {
            if (winSilenciado() && (name === 'win' || name === 'atkg')) return;
            _ultimoSfxPedido[name] = Date.now();
            return original.apply(this, arguments);
        };
        preservarFlags(wrapped, original);
        wrapped._polimentoRegistro = true;
        window.playSfx = wrapped;
    }
    instalarRegistroSfx();
    setInterval(instalarRegistroSfx, 2000);

    var _audioReserva = {};
    function tocarReserva(nome) {
        try {
            var mult = (typeof window._sfxVolumeMultiplier === 'number')
                ? window._sfxVolumeMultiplier : 1;
            if (mult <= 0) return; // efeitos desligados nas configurações
            if (!_audioReserva[nome]) {
                _audioReserva[nome] = new Audio(nome + '.mp3');
                _audioReserva[nome].preload = 'auto';
            }
            var a = _audioReserva[nome].cloneNode();
            a.volume = 0.6 * mult;
            var p = a.play();
            if (p && p.catch) p.catch(function () {});
        } catch (e) { /* som nunca quebra a tela */ }
    }
    // pré-carrega para o primeiro uso não atrasar/falhar
    try { ['win', 'gameover', 'forja', 'coin', 'up'].forEach(function (n) {
        _audioReserva[n] = new Audio(n + '.mp3');
        _audioReserva[n].preload = 'auto';
    }); } catch (e) {}

    var _painelSonorizado = new WeakSet();
    var _ultimaReserva = {}; // nome -> timestamp (anti-duplo)

    // 'win' | 'gameover' | null (null = não é tela final de
    // vitória/derrota, ex.: abandono da torre — não toca nada).
    function classificarPainel(painel) {
        if (!painel || !painel.classList) return null;
        // 1) classe explícita manda (ato, Selados, raid, PvP,
        //    entidades): texto nenhum passa por cima dela.
        if (painel.classList.contains('defeat')) return 'gameover';
        if (painel.classList.contains('victory')) return 'win';
        if (painel.classList.contains('victory-panel') ||
            painel.classList.contains('story-result-panel')) return 'win';
        // 2) painéis sem classe (Nações, coop, torre): só o
        //    TÍTULO, e DERROTA como palavra inteira — nunca
        //    DERROTADO/DERROTADA, que é título de vitória.
        var titulo = '';
        try {
            var h = painel.querySelector ?
                painel.querySelector('h1, h2, .victory-title, .story-result-title') : null;
            titulo = ((h && h.textContent) || painel.textContent || '').toUpperCase();
        } catch (e) { titulo = (painel.textContent || '').toUpperCase(); }
        if (/\bDERROTAD[OA]\b/.test(titulo)) return 'win';
        if (/\bDERROTA\b/.test(titulo) || /A DUPLA CAIU/.test(titulo)) return 'gameover';
        if (/MARCO 30 FECHADO|CONCLUÍDA|CONCLUIDA|NAÇÃO COMPLETA|NACAO COMPLETA/.test(titulo)) return 'win';
        if (/SUBIDA ENCERRADA/.test(titulo)) return null; // abandono: sem som final
        return null;
    }

    function sonorizarPainel(painel, nomeForcado) {
        if (!painel || _painelSonorizado.has(painel)) return;
        var nome = nomeForcado || classificarPainel(painel);
        if (!nome) return;
        _painelSonorizado.add(painel);
        // espera um instante: se o fluxo original pedir o som, ele
        // fica registrado e a reserva não toca por cima
        setTimeout(function () {
            try {
                if (!painel.isConnected) return;
                // v312: se QUALQUER som final já foi pedido (o
                // certo ou não), a reserva fica muda — dois sons
                // finais juntos é pior que um só.
                var agora = Date.now();
                if (agora - (_ultimoSfxPedido.win || 0) < 1500) return;
                if (agora - (_ultimoSfxPedido.gameover || 0) < 1500) return;
                if (agora - (_ultimaReserva[nome] || 0) < 3000) return;
                _ultimaReserva[nome] = agora;
                tocarReserva(nome);
            } catch (e) {}
        }, 350);
    }
    function procurarPaineis(raiz) {
        try {
            if (!raiz || !raiz.querySelectorAll) return;
            if (raiz.classList && (raiz.classList.contains('victory-panel') ||
                raiz.classList.contains('story-result-panel'))) sonorizarPainel(raiz);
            raiz.querySelectorAll('.victory-panel, .story-result-panel')
                .forEach(function (p) { sonorizarPainel(p); });
            // Nações: overlay próprio, filho sem classe (vitória
            // pede win no fluxo; derrota não pede nada)
            var nac = document.getElementById('nacaoVictoryOverlay');
            if (nac && nac.firstElementChild) sonorizarPainel(nac.firstElementChild);
            // Coop derrota: overlay próprio, sem pedido de som
            var coop = document.getElementById('coopDefeatOverlay');
            if (coop && coop.firstElementChild) sonorizarPainel(coop.firstElementChild, 'gameover');
            // Torre: fim de run é o overlay com #torreFimHub;
            // marco 30 = win, dupla caiu = gameover, abandono = nada
            var torre = document.getElementById('torreOverlay');
            if (torre && torre.querySelector && torre.querySelector('#torreFimHub')) {
                sonorizarPainel(torre.firstElementChild || torre);
            }
        } catch (e) {}
    }
    try {
        var _obsSom = new MutationObserver(function (muts) {
            for (var i = 0; i < muts.length; i++) {
                var nos = muts[i].addedNodes;
                for (var j = 0; j < nos.length; j++) procurarPaineis(nos[j]);
            }
        });
        if (document.body) _obsSom.observe(document.body, { childList: true, subtree: true });
    } catch (e) {}

    // --- forja ---
    function qtdCraft(campo) {
        try {
            var p = progressoAtual();
            return (p && Array.isArray(p[campo])) ? p[campo].length : -1;
        } catch (e) { return -1; }
    }
    function instalarSomForja() {
        [['handleCraftWeapon', 'craftedWeapons'],
         ['handleCraftAmulet', 'craftedAmulets']].forEach(function (par) {
            var atual = window[par[0]];
            if (typeof atual !== 'function' || atual._polimentoForja) return;
            var original = atual, campo = par[1];
            var wrapped = function () {
                var antes = qtdCraft(campo);
                _silencioWin++; // handler original pede 'win' por dentro
                var r;
                try { r = original.apply(this, arguments); }
                finally { _silencioWin--; }
                var depois = qtdCraft(campo);
                // só toca se o item entrou (sucesso); falha de
                // material/ouro/limite não faz barulho de forja
                if (antes >= 0 && depois > antes) {
                    if (typeof window.playSfx === 'function') {
                        try { window.playSfx('forja'); } catch (e) { tocarReserva('forja'); }
                    } else tocarReserva('forja');
                }
                return r;
            };
            preservarFlags(wrapped, original);
            wrapped._polimentoForja = true;
            window[par[0]] = wrapped;
        });
    }
    instalarSomForja();
    setInterval(instalarSomForja, 2000);


    /* =============================================================
     * 4) SOM DE COMPRA — 'coin' (v313)
     * -------------------------------------------------------------
     * O coin.mp3 (criado pelo Jonatan, na raiz do projeto) entra
     * na biblioteca de sons: tabela A_SFX do assets.js (chave
     * 'coin'), CUSTOM_SFX e sfx.coin em tempo de execução.
     * Toca SÓ em compra com sucesso, nas três entradas de compra
     * do jogo:
     *   - buyShopItem        loja/mercador/regatão/escambo (ouro)
     *   - comprarEventoItem  loja de eventos (essências, async)
     *   - _nacaoComprarArma  loja das Nações (essências)
     * Sucesso = ouro ou inventário diminuiu depois da chamada;
     * sem saldo, cancelado na confirmação ou já possuído não
     * toca. Venda de material e aposta do PvP não são compra e
     * ficam sem coin. Craft continua só com som de forja.
     * ============================================================= */
    function registrarCoin() {
        try {
            window.CUSTOM_SFX = window.CUSTOM_SFX || {};
            if (!window.CUSTOM_SFX.coin) window.CUSTOM_SFX.coin = 'coin.mp3';
        } catch (e) {}
        try {
            if (typeof sfx !== 'undefined' && sfx && !sfx.coin) {
                sfx.coin = new Audio('coin.mp3');
                sfx.coin.preload = 'auto';
            }
        } catch (e) {}
    }
    registrarCoin();
    setInterval(registrarCoin, 2000);

    var _ultimoCoin = -10000; // primeira compra sempre toca
    function tocarCoin() {
        // v317: trava anti-duplo — uma compra, um coin. Cobre
        // camada empilhada por qualquer caminho e clique duplo
        // rápido; compra legítima seguinte (>900ms) toca normal.
        var agora = Date.now();
        if (agora - _ultimoCoin < 900) return;
        _ultimoCoin = agora;
        if (typeof window.playSfx === 'function') {
            try { window.playSfx('coin'); return; } catch (e) {}
        }
        tocarReserva('coin');
    }
    function fotoCarteira() {
        try {
            var p = progressoAtual();
            if (!p) return null;
            var inv = 0;
            if (p.inventory) for (var k in p.inventory) {
                var v = Number(p.inventory[k]);
                if (isFinite(v)) inv += v;
            }
            return { gold: Number(p.gold) || 0, inv: inv };
        } catch (e) { return null; }
    }
    function compraDeuCerto(antes) {
        var depois = fotoCarteira();
        if (!antes || !depois) return false;
        return depois.gold < antes.gold || depois.inv < antes.inv;
    }
    function instalarSomCompra() {
        ['buyShopItem', 'comprarEventoItem', '_nacaoComprarArma'].forEach(function (nomeFn) {
            var atual = window[nomeFn];
            if (typeof atual !== 'function' || atual._polimentoCoin) return;
            var original = atual;
            var wrapped = function () {
                var antes = fotoCarteira();
                // v314: TODAS as lojas — 'win'/'atkg' do fluxo
                // interno silenciados, sobra só o 'coin'.
                _silencioWin++;
                var r;
                try { r = original.apply(this, arguments); }
                catch (e) {
                    _silencioWin--;
                    throw e;
                }
                var concluir = function () {
                    _silencioWin--;
                    if (compraDeuCerto(antes)) {
                        _silencioWinAte = Date.now() + 600;
                        tocarCoin();
                    }
                };
                if (r && typeof r.then === 'function') {
                    // compra de evento espera a confirmação;
                    // coin só depois, e só se pagou de verdade
                    return r.then(function (v) { concluir(); return v; },
                                  function (e) { concluir(); throw e; });
                }
                concluir();
                return r;
            };
            preservarFlags(wrapped, original);
            wrapped._polimentoCoin = true;
            window[nomeFn] = wrapped;
        });
    }
    instalarSomCompra();
    setInterval(instalarSomCompra, 2000);

    /* =============================================================
     * 5) SOM DE UPGRADE DE HERÓI — 'up' (v318)
     * -------------------------------------------------------------
     * O up.mp3 (criado pelo Jonatan, na raiz do projeto, junto
     * dos outros mp3) entra na biblioteca de sons: tabela A_SFX
     * do assets.js (chave 'up'), CUSTOM_SFX e sfx.up em tempo de
     * execução — mesmo caminho do coin.
     * Auditoria dos upgrades de herói: o nível sobe num lugar só,
     * o Ritual de Ascensão (handleRitualAscend -> ascendHero,
     * níveis 2-10 e 11 com Núcleo; wrappers de scroll/jackpot por
     * cima). O fluxo pedia 'win' por dentro no sucesso — aqui ele
     * é silenciado (mesma janela do coin/forja) e sobra só o
     * 'up', UMA vez, e só se o nível do herói realmente subiu:
     * sem XP/ouro, já no máximo ou erro não faz barulho.
     * Fora do escopo, de propósito: reroll do stat 11 (não pede
     * win) e upgrade de equipamento (animação de tier própria,
     * continua com o som dela).
     * ============================================================= */
    function registrarUp() {
        try {
            window.CUSTOM_SFX = window.CUSTOM_SFX || {};
            window.CUSTOM_SFX.up = 'up.mp3'; // v319: força, nunca vazio/velho
        } catch (e) {}
        try {
            if (typeof sfx !== 'undefined' && sfx && !sfx.up) {
                sfx.up = new Audio('up.mp3');
                sfx.up.preload = 'auto';
            }
        } catch (e) {}
    }
    registrarUp();
    setInterval(registrarUp, 2000);

    var _ultimoUp = -10000; // primeiro upgrade sempre toca
    function tocarUp() {
        // trava anti-duplo igual à do coin: um upgrade, um 'up'.
        // Cobre camada empilhada e clique duplo rápido; upgrade
        // legítimo seguinte (>900ms) toca normal.
        var agora = Date.now();
        if (agora - _ultimoUp < 900) return;
        _ultimoUp = agora;
        // v319: direto do arquivo, respeitando o volume de
        // efeitos — sem depender da cadeia playSfx (hook do
        // assets.js exige audioUnlocked e CUSTOM_SFX; qualquer
        // elo falhando, o upgrade ficava mudo). O registro na
        // biblioteca continua valendo para o resto do jogo.
        tocarReserva('up');
    }
    function nivelDoHeroi(heroClass) {
        try {
            var p = progressoAtual();
            if (!p || !p.heroLevels) return -1;
            return Number(p.heroLevels[heroClass]) || 1;
        } catch (e) { return -1; }
    }
    function instalarSomUpgrade() {
        // v319: hook nos DOIS pontos do fluxo — handleRitualAscend
        // (botão) e ascendHero (onde o nível sobe de verdade).
        // Se alguma camada reinstalar um deles por cima e desviar
        // do outro, o som continua saindo; a trava de 900ms do
        // tocarUp garante UMA vez só quando os dois disparam.
        [['handleRitualAscend', '_polimentoUp'],
         ['ascendHero', '_polimentoUpAscend']].forEach(function (par) {
            var atual = window[par[0]];
            if (typeof atual !== 'function' || atual[par[1]]) return;
            var original = atual, flag = par[1];
            var wrapped = function (heroClass) {
                var antes = nivelDoHeroi(heroClass);
                // o fluxo pede 'win' por dentro no sucesso:
                // silenciado, sobra só o 'up'
                _silencioWin++;
                var r;
                try { r = original.apply(this, arguments); }
                catch (e) {
                    _silencioWin--;
                    throw e;
                }
                var concluir = function (resultado) {
                    _silencioWin--;
                    var depois = nivelDoHeroi(heroClass);
                    // sucesso: nível subiu OU o fluxo devolveu ok
                    // (ascendHero/handleRitualAscend retornam
                    // {ok:true} — cobre heroLevels sem a chave do
                    // herói e qualquer leitura defasada)
                    if ((antes >= 0 && depois > antes) ||
                        (resultado && resultado.ok)) {
                        _silencioWinAte = Date.now() + 600;
                        tocarUp();
                    }
                };
                if (r && typeof r.then === 'function') {
                    return r.then(function (v) { concluir(v); return v; },
                                  function (e) { concluir(null); throw e; });
                }
                concluir(r);
                return r;
            };
            preservarFlags(wrapped, original);
            wrapped[flag] = true;
            window[par[0]] = wrapped;
        });
    }
    // v320: hook do 'up' REMOVIDO daqui — o som de upgrade mora
    // agora no assets.js (biblioteca nativa). Manter os dois
    // tocaria em dobro. tocarUp fica só para diagnóstico manual.

    // diagnóstico/teste manual
    window._polimentoDiag = { dissolver: dissolver, restaurar: restaurar, limitarWalker: limitarWalker,
                     tocarReserva: tocarReserva, classificarPainel: classificarPainel,
                     tocarCoin: tocarCoin, tocarUp: tocarUp,
                     fotoCarteira: fotoCarteira,
                     duracaoDesmanche: duracaoDesmanche,
                     duracaoPurificacao: duracaoPurificacao,
                     pausaEventoPendente: function () { return _pausaEventoPendenteAte; } };
    window._v312 = window._polimentoDiag; // compat com diagnóstico antigo
})();
