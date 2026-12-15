// =================================================================
// conta-google.js — Save na nuvem, ETAPA 1 (v271): só login
// -----------------------------------------------------------------
// O que faz: opção de vincular conta Google no Perfil do Jogador,
// mostrar a conta vinculada e desvincular/sair.
// O que NÃO faz (etapas seguintes): subir, baixar ou sincronizar
// save. Nenhuma leitura/escrita no Firestore.
// Online intacto: coop/PvP/raid continuam com o login anônimo de
// sempre. Vincular usa linkWithPopup sobre a conta anônima atual,
// preservando o UID (salas e progresso online não mudam de dono).
// Desvincular usa unlink (mantém a conta anônima e o UID).
// Chave liga/desliga: window.SAVE_NUVEM_ATIVO = false desliga tudo
// (card some do perfil, jogo volta a ser 100% offline como antes).
// =================================================================
(function contaGoogleEtapa1() {
    if (window._contaGoogleEtapa1) return;
    window._contaGoogleEtapa1 = true;
    if (typeof window.SAVE_NUVEM_ATIVO === 'undefined') window.SAVE_NUVEM_ATIVO = true;

    const esc = (s) => (typeof window.escapeHtmlEntidades === 'function')
        ? window.escapeHtmlEntidades(String(s == null ? '' : s))
        : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const aviso = (msg) => { if (typeof window.uiAviso === 'function') window.uiAviso(msg); else alert(msg); };
    const auth = () => (typeof firebase !== 'undefined' && firebase.auth) ? firebase.auth() : null;
    const provedorGoogle = (u) => u && u.providerData
        ? u.providerData.find(p => p && p.providerId === 'google.com') : null;

    function css() {
        if (document.getElementById('contaGoogleCSS')) return;
        const s = document.createElement('style');
        s.id = 'contaGoogleCSS';
        s.textContent = `
            .conta-google-card{margin-top:14px}
            .conta-google-status{font-family:'EB Garamond',serif;color:#d9c89a;font-size:.95rem;margin:6px 0 10px;word-break:break-all}
            .conta-google-btn{background:#fff;color:#1a1208;border:2px solid #c9a227;border-radius:6px;padding:10px 16px;font-family:'Cinzel',serif;font-weight:700;font-size:.8rem;letter-spacing:1px;cursor:pointer;min-height:44px}
            .conta-google-btn:disabled{opacity:.55;cursor:wait}
            .conta-google-sair{background:transparent;color:#b8a577;border:1px solid #6a5024}
        `;
        document.head.appendChild(s);
    }

    // v271: assinatura do último render. Sem ela, o MutationObserver
    // abaixo via o innerHTML do próprio card, chamava renderCard de
    // novo, que mexia no DOM de novo... loop infinito que travava a
    // tela ao abrir o perfil. Render só quando o estado muda.
    let _assinaturaCard = null;
    function renderCard(forcar) {
        const host = document.getElementById('contaGoogleCard');
        if (!host) { _assinaturaCard = null; return; }
        if (!window.SAVE_NUVEM_ATIVO) { _assinaturaCard = null; host.remove(); return; }
        const a = auth();
        const u0 = a ? a.currentUser : null;
        const g0 = provedorGoogle(u0);
        const assinatura = [!a ? 'sem-auth' : (g0 ? 'google:' + (g0.email || g0.displayName || u0.uid) : 'anon:' + (u0 ? u0.uid : 'ninguem'))].join('|');
        if (!forcar && assinatura === _assinaturaCard && host.childNodes.length) return;
        _assinaturaCard = assinatura;
        if (!a) {
            host.innerHTML = `<h3 class="profile-section-title">☁️ CONTA GOOGLE</h3>
                <p class="profile-section-desc">Indisponível agora (sem conexão com o Firebase). O jogo segue offline normalmente.</p>`;
            return;
        }
        const u = a.currentUser;
        const g = provedorGoogle(u);
        if (g) {
            host.innerHTML = `<h3 class="profile-section-title">☁️ CONTA GOOGLE VINCULADA</h3>
                <div class="conta-google-status">${esc(g.displayName || '')}${g.email ? ' · ' + esc(g.email) : ''}</div>
                <p class="profile-section-desc">Etapa 1: só o vínculo. Seus saves continuam neste aparelho; a sincronização vem numa etapa seguinte, com seu OK.</p>
                <div class="profile-btn-row"><button class="conta-google-btn conta-google-sair" id="contaGoogleSair">DESVINCULAR</button></div>`;
            document.getElementById('contaGoogleSair').onclick = desvincular;
        } else {
            host.innerHTML = `<h3 class="profile-section-title">☁️ SALVE NA NUVEM (OPCIONAL)</h3>
                <p class="profile-section-desc">Vincule sua conta Google para, nas próximas etapas, guardar até 3 saves na nuvem. Sem vincular, o jogo continua 100% offline como hoje.</p>
                <div class="profile-btn-row"><button class="conta-google-btn" id="contaGoogleEntrar">ENTRAR COM GOOGLE</button></div>`;
            document.getElementById('contaGoogleEntrar').onclick = vincular;
        }
    }

    async function vincular() {
        const a = auth(); if (!a) return;
        const btn = document.getElementById('contaGoogleEntrar');
        if (btn) btn.disabled = true;
        try {
            // Garante a conta anônima que coop/PvP já usam, para vincular
            // o Google NELA e preservar o UID.
            let u = a.currentUser;
            if (!u) u = (await a.signInAnonymously()).user;
            const provider = new firebase.auth.GoogleAuthProvider();
            if (u.isAnonymous) await u.linkWithPopup(provider);
            else await a.signInWithPopup(provider);
            aviso('Conta Google vinculada! Seus saves seguem neste aparelho por enquanto.');
        } catch (e) {
            console.warn('[conta-google] vincular:', e && e.code, e);
            if (e && e.code === 'auth/credential-already-in-use') {
                aviso('Essa conta Google já está vinculada a outro jogador/aparelho. Nada foi alterado: seu progresso e suas salas continuam como estão. Fale com o suporte do jogo para migrar com segurança.');
            } else if (e && (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request')) {
                // jogador desistiu: sem drama
            } else if (e && e.code === 'auth/operation-not-allowed') {
                aviso('Login Google ainda não foi ativado no Firebase. O jogo segue offline normalmente.');
            } else if (e && e.code === 'auth/unauthorized-domain') {
                aviso('Este domínio ainda não está autorizado no Firebase. O jogo segue offline normalmente.');
            } else {
                aviso('Não foi possível vincular agora. Nada foi alterado; tente de novo com internet.');
            }
        } finally { renderCard(true); }
    }

    async function desvincular() {
        const a = auth(); if (!a || !a.currentUser) return;
        const u = a.currentUser;
        try {
            const temAnonimo = u.providerData && u.providerData.some(p => p && p.providerId === 'anonymous');
            if (temAnonimo) {
                await u.unlink('google.com'); // mantém conta anônima e UID: coop/PvP intactos
                aviso('Google desvinculado. Você continua jogando offline, como antes.');
            } else {
                await a.signOut();
                await a.signInAnonymously(); // restaura o anônimo do online
                aviso('Você saiu da conta Google e voltou ao modo offline/anônimo.');
            }
        } catch (e) {
            console.warn('[conta-google] desvincular:', e && e.code, e);
            aviso('Não foi possível desvincular agora. Nada foi alterado.');
        } finally { renderCard(true); }
    }

    // Injeta o card na tela de perfil (aldeia.js) sem editar o perfil:
    // observa o storyScreen e acrescenta o card à grade de seções.
    function injetar() {
        if (!window.SAVE_NUVEM_ATIVO) return;
        // v271: card já na tela = nada a fazer. NÃO re-renderizar aqui:
        // era isso que fechava o loop observer -> render -> observer.
        // Quem atualiza o card é o onAuthStateChanged / vincular /
        // desvincular, e só quando o estado realmente muda.
        if (document.getElementById('contaGoogleCard')) return;
        const grid = document.querySelector('#storyScreen .profile-sections-grid');
        if (!grid) return;
        css();
        const card = document.createElement('div');
        card.className = 'profile-section-card conta-google-card';
        card.id = 'contaGoogleCard';
        grid.appendChild(card);
        renderCard();
    }

    const a = auth();
    if (a) a.onAuthStateChanged(() => renderCard());
    const obs = new MutationObserver(() => injetar());
    const start = () => { if (document.body) obs.observe(document.body, { childList: true, subtree: true }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();

    window._contaGoogle = { renderCard, vincular, desvincular };
})();
