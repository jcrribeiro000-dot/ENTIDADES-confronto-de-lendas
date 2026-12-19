// =================================================================
// nome-online.js — V294 — Nome online único (criação de save; perfil só status)
// -----------------------------------------------------------------
// Decisão do Jonatan (2026-12-19): registrar no PERFIL do jogador,
// valendo para todos os modos online e ranking; conferir já na
// CRIAÇÃO do save (permitir ou barrar se já houver nome igual
// registrado); DIFERENCIAR maiúsculas/minúsculas, acentos e tudo
// mais — "Dark" e "dark" são nomes DIFERENTES, "João" ≠ "Joao".
// Ou seja: a chave é o nome EXATO (só apara espaços das pontas,
// como a criação de save já fazia). Nada de normalizar caixa/acento.
//
// V294 (decisão do Jonatan): a validação é na CRIAÇÃO do save, então
// NÃO há espaço/formulário de registrar nome no perfil nem na torre.
// O perfil mostra só o status (sem input e sem botão de registrar).
// Nome confirmado no servidor é IMUTÁVEL neste aparelho: nenhuma
// tela troca o nome depois (evita bug de identidade/ranking).
// Servidor: coleção Firestore `nomes_unicos/{chaveExata}`, reserva
// por TRANSAÇÃO (dois jogadores ao mesmo tempo: só um grava).
// Precisa da regra da coleção publicada no console (guia no
// LEIA-ME do pacote). Sem regra/sem internet, NÃO trava o jogo:
// o nome fica "pendente" COM A CAUSA guardada (ex.: regra não
// publicada) e a reserva é tentada de novo sozinha com espera
// crescente, ao voltar a rede, ao abrir o perfil e ao voltar à aba.
// Só barra a criação do save quando o servidor CONFIRMA que o nome
// é de outro jogador. Nomes atuais: na primeira abertura, o nome que
// o jogador já usa é reservado para ele sozinho (automático).
// O nome registrado é gravado em coop_player_name, que é o que
// coop/PvP/raid já leem ao criar/entrar em sala; ranking da torre
// lê window.nomeOnlineAtual().
// =================================================================
(function nomeOnlineV293() {
    if (typeof window === 'undefined') return;
    if (window._nomeOnlineV294) return;
    window._nomeOnlineV294 = true;

    var CHAVE_LOCAL = 'entity_nome_online'; // {nome, uid, status, em}
    var COLECAO = 'nomes_unicos';

    // ---------- funções puras (testáveis) ----------
    function nomeExato(nome) { return String(nome == null ? '' : nome).trim(); }
    function chaveDoNome(nome) {
        // Chave EXATA: encodeURIComponent preserva caixa e acentos e
        // escapa '/' etc. p/ virar id de documento válido.
        return 'n_' + encodeURIComponent(nomeExato(nome));
    }
    function nomeValido(nome) {
        var n = nomeExato(nome);
        if (n.length < 2 || n.length > 20) return false;
        if (/[<>\/\\]/.test(n)) return false;
        if (/[\u0000-\u001f\u007f]/.test(n)) return false;
        // precisa ter pelo menos uma letra ou número
        return /[\p{L}\p{N}]/u.test(n);
    }
    function candidatosSugestao(nome) {
        var base = nomeExato(nome), out = [];
        for (var i = 1; out.length < 8 && i < 100; i++) {
            var sufixo = String(i);
            var cand = base.slice(0, 20 - sufixo.length) + sufixo;
            if (nomeValido(cand) && out.indexOf(cand) === -1) out.push(cand);
        }
        return out;
    }

    // ---------- estado local ----------
    function lerLocal() {
        try { return JSON.parse(localStorage.getItem(CHAVE_LOCAL) || 'null'); }
        catch (e) { return null; }
    }
    function gravarLocal(estado) {
        try { localStorage.setItem(CHAVE_LOCAL, JSON.stringify(estado)); } catch (e) {}
        if (estado && estado.nome) {
            try { localStorage.setItem('coop_player_name', estado.nome); } catch (e) {}
        }
        _assinaturaCard = null;
        renderCard();
    }
    function nomeOnlineAtual() {
        var e = lerLocal();
        if (e && e.nome) return e.nome;
        try { return localStorage.getItem('coop_player_name') || null; } catch (err) { return null; }
    }

    // ---------- Firebase ----------
    var _authPronto = false, _authPromise = null;
    function auth() { return (typeof firebase !== 'undefined' && firebase.auth) ? firebase.auth() : null; }
    function db() { return (typeof firebase !== 'undefined' && firebase.firestore) ? firebase.firestore() : null; }
    function aguardarAuth() {
        var a = auth();
        if (!a) return Promise.resolve(null);
        if (_authPronto) return Promise.resolve(a.currentUser);
        if (!_authPromise) {
            _authPromise = new Promise(function (resolve) {
                var parar = a.onAuthStateChanged(function (u) {
                    _authPronto = true;
                    if (typeof parar === 'function') parar();
                    resolve(u);
                }, function () { _authPronto = true; resolve(a.currentUser); });
            });
        }
        return _authPromise;
    }
    async function garantirUid() {
        var a = auth();
        if (!a) return null;
        // Espera a restauração da sessão ANTES de qualquer login
        // anônimo (lição do loop v277): nunca trocar a conta logada.
        var u = await aguardarAuth();
        if (u) return u.uid;
        if (a.currentUser) return a.currentUser.uid;
        var cred = await a.signInAnonymously();
        return cred && cred.user ? cred.user.uid : null;
    }

    function causaDoErro(e) {
        var codigo = (e && (e.code || e.codigoNome)) || '';
        if (codigo === 'permission-denied' || /permission|insufficient/i.test(String(e && e.message || ''))) return 'regra-nao-publicada';
        if (codigo === 'unavailable' || codigo === 'deadline-exceeded' || /offline|network|unavailable/i.test(String(e && e.message || ''))) return 'sem-conexao';
        if (!auth() || !db()) return 'firebase-nao-carregou';
        return codigo || 'erro-servidor';
    }
    var _retryTimer = null, _retryEspera = 5000, _ultimaTentativa = 0;
    function agendarRetry() {
        if (_retryTimer) return;
        var espera = _retryEspera;
        _retryEspera = Math.min(120000, _retryEspera * 2);
        _retryTimer = setTimeout(function () {
            _retryTimer = null;
            tentarPendente(true);
        }, espera);
    }
    async function tentarPendente(forcar) {
        var e = lerLocal();
        if (!e || !e.nome || e.status !== 'pendente') { _retryEspera = 5000; return null; }
        if (!forcar && Date.now() - _ultimaTentativa < 10000) return null;
        _ultimaTentativa = Date.now();
        var r = await registrarNomeOnline(e.nome);
        if (r && r.status === 'servidor') _retryEspera = 5000;
        return r;
    }

    // Reserva em transação. Retorna:
    //  {ok:true, status:'servidor'|'pendente', nome}
    //  {ok:false, motivo:'ocupado'|'invalido', sugestoes:[...]}
    async function registrarNomeOnline(nomeBruto, opcoes) {
        opcoes = opcoes || {};
        var nome = nomeExato(nomeBruto);
        if (!nomeValido(nome)) return { ok: false, motivo: 'invalido', nome: nome, sugestoes: [] };
        var anterior = lerLocal();
        // Nome confirmado é imutável: nenhuma tela troca depois.
        if (anterior && anterior.status === 'servidor' && anterior.nome) {
            if (anterior.nome === nome) return { ok: true, status: 'servidor', nome: nome };
            return { ok: false, motivo: 'ja-registrado', nome: anterior.nome, sugestoes: [] };
        }
        var uid = null, erroAuth = null;
        try { uid = await garantirUid(); } catch (e) { uid = null; erroAuth = e; }
        var banco = db();
        if (!uid || !banco) {
            // Sem servidor agora: não trava o jogo, fica pendente
            // com a causa e retry automático agendado.
            var causa0 = causaDoErro(erroAuth);
            gravarLocal({ nome: nome, uid: uid, status: 'pendente', em: Date.now(), erro: causa0 });
            agendarRetry();
            return { ok: true, status: 'pendente', nome: nome, erro: causa0 };
        }
        var refNovo = banco.collection(COLECAO).doc(chaveDoNome(nome));
        var refAntigo = null; // v294: sem troca de nome confirmado
        try {
            await banco.runTransaction(async function (tx) {
                var docNovo = await tx.get(refNovo);
                if (docNovo.exists && docNovo.data().uid !== uid) {
                    var erro = new Error('ocupado'); erro.codigoNome = 'ocupado'; throw erro;
                }
                tx.set(refNovo, {
                    nome: nome, uid: uid,
                    criadoEm: docNovo.exists ? (docNovo.data().criadoEm || Date.now()) : Date.now(),
                    atualizadoEm: Date.now()
                });
            });
        } catch (e) {
            if (e && e.codigoNome === 'ocupado') {
                return { ok: false, motivo: 'ocupado', nome: nome, sugestoes: await sugestoesLivres(nome, uid) };
            }
            // Regra ainda não publicada / offline / erro de rede:
            // pendente COM CAUSA, sem barrar save nem jogo solo, e
            // com retry automático (não fica "aguardando" para sempre
            // sem tentar de novo nem dizer o porquê).
            var causa = causaDoErro(e);
            gravarLocal({ nome: nome, uid: uid, status: 'pendente', em: Date.now(), erro: causa });
            agendarRetry();
            return { ok: true, status: 'pendente', nome: nome, erro: causa };
        }
        gravarLocal({ nome: nome, uid: uid, status: 'servidor', em: Date.now() });
        marcarConquistaNome();
        return { ok: true, status: 'servidor', nome: nome };
    }

    async function sugestoesLivres(nome, uid) {
        var banco = db(), livres = [];
        var candidatos = candidatosSugestao(nome);
        if (!banco) return candidatos.slice(0, 3);
        for (var i = 0; i < candidatos.length && livres.length < 3; i++) {
            try {
                var doc = await banco.collection(COLECAO).doc(chaveDoNome(candidatos[i])).get();
                if (!doc.exists || doc.data().uid === uid) livres.push(candidatos[i]);
            } catch (e) { livres.push(candidatos[i]); }
        }
        return livres;
    }

    function marcarConquistaNome() {
        try {
            if (typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS && STORY_PROGRESS.torre &&
                STORY_PROGRESS.torre.stats && !STORY_PROGRESS.torre.stats.nomeReservado) {
                STORY_PROGRESS.torre.stats.nomeReservado = 1;
                if (typeof saveStoryProgress === 'function') saveStoryProgress();
            }
        } catch (e) {}
    }

    // Reserva o nome que o jogador JÁ usa (grandfather), uma vez.
    var _tentouAtual = false;
    async function reservarNomeAtualSePreciso() {
        var e = lerLocal();
        if (e && e.nome && e.status === 'servidor') {
            try { localStorage.setItem('coop_player_name', e.nome); } catch (err) {}
            return;
        }
        if (e && e.nome && e.status === 'pendente') { tentarPendente(false); return; }
        if (_tentouAtual) return;
        _tentouAtual = true;
        var atual = null;
        try {
            atual = (typeof STORY_CURRENT_SAVE_NAME !== 'undefined' && STORY_CURRENT_SAVE_NAME) ||
                localStorage.getItem('entity_story_current_save') ||
                localStorage.getItem('coop_player_name');
        } catch (err) {}
        atual = nomeExato(atual);
        if (!atual || atual === 'Jogador' || !nomeValido(atual)) return;
        var r = await registrarNomeOnline(atual);
        if (!r.ok && r.motivo === 'ocupado') {
            // Nome atual já é de outro jogador: não apaga nada, o
            // perfil mostra o aviso p/ escolher outro nome.
            gravarLocal({ nome: atual, uid: null, status: 'ocupado', em: Date.now(), sugestoes: r.sugestoes });
        }
    }

    // ---------- criação de save: conferir antes de criar ----------
    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
        });
    }
    function mensagemModal(html) {
        var modal = document.getElementById('storySaveNameModal');
        if (!modal) return;
        var msg = modal.querySelector('#nomeOnlineMsg');
        if (!msg) {
            msg = document.createElement('div');
            msg.id = 'nomeOnlineMsg';
            msg.style.cssText = 'margin-top:10px;color:#f3d9d7;font-size:.92rem;text-align:center;line-height:1.5';
            var wrap = modal.querySelector('.story-save-input-wrap');
            if (wrap && wrap.parentNode) wrap.parentNode.insertBefore(msg, wrap.nextSibling);
            else modal.appendChild(msg);
        }
        msg.innerHTML = html;
        msg.querySelectorAll('[data-nome-sugestao]').forEach(function (b) {
            b.onclick = function () {
                var inp = document.getElementById('storySaveNameInput');
                if (inp) { inp.value = b.getAttribute('data-nome-sugestao'); inp.focus(); }
                msg.innerHTML = '';
            };
        });
    }
    function instalarConferenciaCriacao() {
        var orig = window.confirmStorySaveName;
        if (typeof orig !== 'function' || orig._nomeOnlineV294) return false;
        var embrulhada = async function () {
            var inp = document.getElementById('storySaveNameInput');
            if (!inp) return orig.apply(this, arguments);
            var nome = nomeExato(inp.value);
            // Save local já existente = carregar, não criar: não barra
            // (nome atual do dono), só tenta reservar em segundo plano.
            var existeLocal = false;
            try {
                existeLocal = (typeof listStorySaves === 'function') &&
                    listStorySaves().some(function (s) { return s.name.toLowerCase() === nome.toLowerCase(); });
            } catch (e) {}
            if (existeLocal || !nome) {
                var r0 = await orig.apply(this, arguments);
                reservarNomeAtualSePreciso();
                return r0;
            }
            if (nome.length >= 2 && !nomeValido(nome)) {
                mensagemModal('Nome online inválido: use 2–20 caracteres, sem &lt; &gt; / \\.');
                return;
            }
            if (nome.length < 2) return orig.apply(this, arguments); // fluxo original avisa
            mensagemModal('Conferindo se o nome online está livre…');
            var r = await registrarNomeOnline(nome);
            if (!r.ok && r.motivo === 'ja-registrado') {
                // Nome online já confirmado não muda: o save local pode
                // ter outro nome, mas coop/PvP/raid/ranking seguem com
                // o nome registrado.
                mensagemModal('Seu nome online já é <b>' + esc(r.nome) + '</b> e não muda. ' +
                    'Este save pode ser criado, mas os modos online e o ranking usam <b>' + esc(r.nome) + '</b>.');
                return orig.apply(this, arguments);
            }
            if (!r.ok && r.motivo === 'ocupado') {
                mensagemModal('O nome online <b>' + esc(nome) + '</b> já está registrado por outro jogador.' +
                    '<br>Maiúsculas e acentos contam: <b>' + esc(nome) + '</b> é diferente de variações dele.' +
                    (r.sugestoes && r.sugestoes.length
                        ? '<br>Sugestões livres: ' + r.sugestoes.map(function (s) {
                            return '<button type="button" data-nome-sugestao="' + esc(s) + '" ' +
                                'style="margin:4px;padding:6px 12px;border-radius:8px;border:1px solid #c9a227;' +
                                'background:rgba(201,162,39,.15);color:#f0e2c0;cursor:pointer;font-weight:700">' +
                                esc(s) + '</button>';
                        }).join('')
                        : ''));
                return; // barra a criação, modal continua aberto
            }
            mensagemModal('');
            return orig.apply(this, arguments);
        };
        embrulhada._nomeOnlineV294 = true;
        window.confirmStorySaveName = embrulhada;
        return true;
    }

    // ---------- card no perfil ----------
    var _assinaturaCard = null, _perfilVisivel = false, _msgCard = '';
    function css() {
        if (document.getElementById('nomeOnlineCSS')) return;
        var s = document.createElement('style');
        s.id = 'nomeOnlineCSS';
        s.textContent =
            '.nome-online-status{font-family:\'EB Garamond\',serif;color:#d9c89a;font-size:.95rem;margin:6px 0 10px;word-break:break-word}' +
            '.nome-online-row{display:flex;gap:8px;flex-wrap:wrap}' +
            '.nome-online-input{flex:1;min-width:160px;padding:10px;border-radius:6px;border:1px solid #6a5024;background:rgba(0,0,0,.35);color:#f0e2c0;font-size:1rem}' +
            '.nome-online-btn{background:#fff;color:#1a1208;border:2px solid #c9a227;border-radius:6px;padding:10px 16px;font-family:\'Cinzel\',serif;font-weight:700;font-size:.8rem;letter-spacing:1px;cursor:pointer;min-height:44px}' +
            '.nome-online-btn:disabled{opacity:.55;cursor:wait}' +
            '.nome-online-sug{margin:4px;padding:6px 12px;border-radius:8px;border:1px solid #c9a227;background:rgba(201,162,39,.15);color:#f0e2c0;cursor:pointer;font-weight:700}';
        document.head.appendChild(s);
    }
    function textoStatus(e) {
        if (!e || !e.nome) return 'Nenhum nome online ainda. Ele é validado e registrado na <b>criação do save</b> e vale para coop, PvP, raid e ranking.';
        if (e.status === 'servidor') return '✅ Nome online registrado: <b>' + esc(e.nome) + '</b>. Ele não muda — coop, PvP, raid e ranking usam esse nome.';
        if (e.status === 'ocupado') return '⚠️ O nome <b>' + esc(e.nome) + '</b> já está registrado por outro jogador. Escolha uma sugestão abaixo para concluir seu registro.';
        if (e.erro === 'regra-nao-publicada') return '⏳ Nome <b>' + esc(e.nome) + '</b> aguardando: a regra <b>nomes_unicos</b> ainda não foi publicada no console do Firebase (guia no LEIA-ME do pacote). Tentando de novo sozinho; o jogo segue normal.';
        if (e.erro === 'sem-conexao') return '⏳ Nome <b>' + esc(e.nome) + '</b> aguardando conexão para confirmar no servidor. Tentando de novo sozinho; o jogo segue normal.';
        return '⏳ Nome <b>' + esc(e.nome) + '</b> aguardando confirmação do servidor. Tentando de novo sozinho; o jogo segue normal.';
    }
    // V294: perfil é SÓ STATUS. Sem input e sem botão de registrar
    // (a validação é na criação do save; nome confirmado não muda).
    // Única exceção: nome atual ocupado por outro jogador — aí as
    // sugestões clicáveis concluem o primeiro registro.
    function renderCard() {
        var card = document.getElementById('nomeOnlineCard');
        if (!card) return;
        var e = lerLocal();
        var assinatura = JSON.stringify([e, _msgCard]);
        if (assinatura === _assinaturaCard) return;
        _assinaturaCard = assinatura;
        var sugestoes = (e && e.status === 'ocupado' && e.sugestoes) ? e.sugestoes : [];
        card.innerHTML =
            '<h3 class="profile-section-title">✍️ NOME ONLINE ÚNICO</h3>' +
            '<div class="nome-online-status">' + textoStatus(e) + '</div>' +
            (sugestoes.length
                ? '<div>' + sugestoes.map(function (sug) {
                    return '<button type="button" class="nome-online-sug" data-sug="' + esc(sug) + '">' + esc(sug) + '</button>';
                }).join('') + '</div>'
                : '') +
            (_msgCard ? '<div class="nome-online-status">' + _msgCard + '</div>' : '');
        card.querySelectorAll('[data-sug]').forEach(function (b) {
            b.onclick = async function () {
                var r = await registrarNomeOnline(b.getAttribute('data-sug'));
                _msgCard = (r && r.status === 'servidor')
                    ? '✅ Registrado no servidor.'
                    : '⏳ Aguardando confirmação do servidor.';
                _assinaturaCard = null; renderCard();
            };
        });
        if (e && e.status === 'pendente') tentarPendente(false);
    }
    function injetarCard() {
        var grid = document.querySelector('#storyScreen .profile-sections-grid');
        var visivel = !!(grid && grid.getClientRects && grid.getClientRects().length);
        var existente = document.getElementById('nomeOnlineCard');
        if (existente) {
            if (visivel && !_perfilVisivel) { _assinaturaCard = null; renderCard(); reservarNomeAtualSePreciso(); }
            _perfilVisivel = visivel;
            return;
        }
        _perfilVisivel = visivel;
        if (!grid) return;
        css();
        var card = document.createElement('div');
        card.className = 'profile-section-card nome-online-card';
        card.id = 'nomeOnlineCard';
        grid.appendChild(card);
        _assinaturaCard = null;
        renderCard();
    }

    // ---------- instalação ----------
    function instalar() {
        instalarConferenciaCriacao();
        injetarCard();
    }
    var obs = new MutationObserver(function () { instalar(); });
    function start() {
        if (document.body) obs.observe(document.body, { childList: true, subtree: true });
        instalar();
        // Nome atual reservado p/ o dono; pendente tenta de novo.
        setTimeout(reservarNomeAtualSePreciso, 1500);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
    window.addEventListener('online', function () { tentarPendente(true); });
    document.addEventListener('visibilitychange', function () {
        if (!document.hidden) tentarPendente(false);
    });

    window.nomeOnlineAtual = nomeOnlineAtual;
    window.registrarNomeOnline = registrarNomeOnline;
    window.nomeOnlineEstado = lerLocal;
    window.nomeOnlineConfirmado = function () {
        var e = lerLocal();
        return !!(e && e.nome && e.status === 'servidor');
    };
    window.nomeOnlineGarantirUid = garantirUid;
    window.nomeOnlineChave = chaveDoNome;
    window.nomeOnlineTentarPendente = tentarPendente;
    window._nomeOnline = {
        nomeExato: nomeExato, chaveDoNome: chaveDoNome, nomeValido: nomeValido,
        candidatosSugestao: candidatosSugestao, lerLocal: lerLocal,
        registrarNomeOnline: registrarNomeOnline, nomeOnlineAtual: nomeOnlineAtual,
        tentarPendente: tentarPendente, causaDoErro: causaDoErro
    };
})();
