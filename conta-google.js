// =================================================================
// conta-google.js — Save na nuvem, ETAPA 2 (v276): login + subir cópia de até 3 saves
// -----------------------------------------------------------------
// O que faz: opção de vincular conta Google no Perfil do Jogador,
// mostrar a conta vinculada e desvincular/sair.
// Etapa 2: no perfil, exportar backup JSON de todos os saves
// locais e subir CÓPIA de até 3 saves escolhidos para
// users/{uid}/saves/{saveId}. Não baixa, não sincroniza automático
// e nunca apaga save local. Excesso de saves fica só no aparelho.
// Auditoria pré-validação (mesmo v276): backup e cópia incluem as
// chaves globais que vivem fora do save (chaves de evento, títulos,
// tutorial, configurações e nome online), save ilegível entra no
// backup bruto sem subir, a nuvem é reconsultada imediatamente
// antes de subir (sem consulta, não sobe: o teto de 3 não fura),
// backup velho não libera save criado/alterado depois dele, e
// trocar de conta zera seleção/backup/estado da conta anterior.
// Conta Google já vinculada a outro UID: linkWithPopup devolve
// auth/credential-already-in-use com a credencial. O card oferece
// ENTRAR nessa conta antiga (signInWithCredential), depois de
// exportar backup dos saves locais atuais. Trocar de UID não apaga
// save local; os saves da nuvem passam a ser os da conta antiga.
// Online intacto: coop/PvP/raid continuam com o login anônimo de
// sempre. Vincular usa linkWithPopup sobre a conta anônima atual,
// preservando o UID (salas e progresso online não mudam de dono).
// Entrar em conta existente troca o UID de propósito (salas do UID
// temporário não acompanham) e pede recarregar antes do online,
// porque coop.js/pvp.js guardam coopUser/pvpUser em memória.
// Desvincular usa unlink (mantém a conta anônima e o UID); se a
// conta antiga não tiver anônimo, sai e cria anônimo novo.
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
            .conta-google-save{display:flex;gap:8px;align-items:center;text-align:left;margin:6px 0;color:#e8dcc0;font-family:'EB Garamond',serif;cursor:pointer}
            .conta-google-save input{width:20px;height:20px;flex:0 0 auto}
            .conta-google-nuvem{color:#b8e6c8;font-size:.9rem;margin:8px 0;word-break:break-word}
        `;
        document.head.appendChild(s);
    }

    // v271: assinatura do último render. Sem ela, o MutationObserver
    // abaixo via o innerHTML do próprio card, chamava renderCard de
    // novo, que mexia no DOM de novo... loop infinito que travava a
    // tela ao abrir o perfil. Render só quando o estado muda.
    let _assinaturaCard = null;
    let _savesNuvem = null; // null=nao consultado, 'erro', []=nenhum, lista=docs
    let _backupExportado = false;
    let _backupFingerprint = null;
    let _subindo = false;
    let _credencialExistente = null; // { credential, email } só em memória
    let _entrandoExistente = false;
    let _identidade = null;
    let _consultaPromise = null;
    let _perfilVisivel = false;
    const _selecionados = new Set(); // chaves locais (entity_story_save_*), não nomes
    const db = () => (typeof firebase !== 'undefined' && firebase.firestore) ? firebase.firestore() : null;
    // Dados do jogador que vivem FORA do JSON do save. Sem eles, baixar
    // o save em outro aparelho (etapa 3) perderia chaves de evento,
    // títulos/stats do arcade, tutorial, configurações e nome online.
    const CHAVES_GLOBAIS = ['entity_evento_chaves', 'entity_titles_data',
        'entity_tutorial_data', 'entity_tutorial_fases',
        'entity_story_settings', 'coop_player_name'];
    function hashTexto(t) {
        let h = 2166136261;
        const s = String(t == null ? '' : t);
        for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
        return (h >>> 0).toString(36) + ':' + s.length;
    }
    function bytesTexto(t) {
        try { return new TextEncoder().encode(String(t)).length; }
        catch (e) { return String(t).length; }
    }
    function chavesGlobais() {
        const out = {};
        CHAVES_GLOBAIS.forEach(k => {
            try { const v = localStorage.getItem(k); if (v != null) out[k] = v; } catch (e) {}
        });
        return out;
    }
    function fingerprintAtual(locais) {
        const saves = locais || savesLocais();
        let atual = null;
        try { atual = localStorage.getItem('entity_story_current_save'); } catch (e) {}
        return hashTexto(JSON.stringify([
            atual,
            saves.map(sv => [sv.key, hashTexto(sv.raw)]),
            Object.entries(chavesGlobais()).map(([k, v]) => [k, hashTexto(v)])
        ]));
    }
    function savesLocais() {
        const out = [];
        try {
            const atual = localStorage.getItem('entity_story_current_save');
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (!key || !key.startsWith('entity_story_save_')) continue;
                const raw = localStorage.getItem(key);
                try {
                    const data = JSON.parse(raw);
                    const nome = data.saveName || key.slice(18);
                    out.push({ key, raw, nome, legivel: true, atual: nome === atual,
                        ouro: (typeof data.gold === 'number' ? data.gold : 0),
                        fases: Array.isArray(data.completedPhases) ? data.completedPhases.length : 0,
                        criadoEm: data.createdAt || 0 });
                } catch (e) {
                    // Ilegível não sobe, mas entra no backup bruto e
                    // aparece na lista: sumir em silêncio foi o erro.
                    out.push({ key, raw, nome: key.slice(18), legivel: false,
                        atual: key.slice(18) === atual, ouro: 0, fases: 0, criadoEm: 0 });
                }
            }
        } catch (e) {}
        out.sort((a,b) => (b.atual - a.atual) || (b.criadoEm - a.criadoEm));
        return out;
    }
    function identidadeDe(u) {
        if (!u) return 'ninguem';
        const g = provedorGoogle(u);
        return u.uid + '|' + (g ? ('google:' + (g.email || g.displayName || '')) : 'anon');
    }
    function resetarEstadoConta() {
        _savesNuvem = null;
        _backupExportado = false;
        _backupFingerprint = null;
        _selecionados.clear();
        _credencialExistente = null;
    }
    function saveIdDe(nome) {
        const base = String(nome).toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
            .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'') || 'save';
        let h = 0; const t = String(nome).toLowerCase().trim();
        for (let i=0;i<t.length;i++) h = ((h*31) + t.charCodeAt(i)) >>> 0;
        return base.slice(0,60) + '-' + h.toString(36);
    }
    function consultarNuvem() {
        if (_consultaPromise) return _consultaPromise;
        const a = auth(), d = db();
        if (!a || !d || !a.currentUser || !provedorGoogle(a.currentUser)) { _savesNuvem = null; return Promise.resolve(false); }
        const uid = a.currentUser.uid;
        _consultaPromise = (async () => {
            try {
                const snap = await d.collection('users').doc(uid).collection('saves').get();
                // Conta trocou no meio da consulta: resultado velho não vale.
                if (!a.currentUser || a.currentUser.uid !== uid) return false;
                _savesNuvem = snap.docs.map(doc => ({ id: doc.id, nome: (doc.data()||{}).nome || doc.id,
                    atualizadoEmMs: (doc.data()||{}).atualizadoEmMs || 0 }));
                return true;
            } catch (e) {
                console.warn('[conta-google] consultar nuvem:', e && e.code, e);
                if (a.currentUser && a.currentUser.uid === uid) _savesNuvem = 'erro';
                return false;
            } finally {
                _consultaPromise = null;
                renderCard(true);
            }
        })();
        return _consultaPromise;
    }
    function exportarBackup() {
        const saves = savesLocais();
        if (!saves.length) { aviso('Nenhum save local encontrado neste aparelho/endereço.'); return; }
        const ilegiveis = saves.filter(sv => !sv.legivel).length;
        const pacote = { jogo: 'ENTIDADES: Confronto de Lendas', tipo: 'backup-saves-locais', versao: 'v276',
            exportadoEm: new Date().toISOString(),
            saveAtual: (() => { try { return localStorage.getItem('entity_story_current_save'); } catch(e){ return null; } })(),
            chavesGlobais: chavesGlobais(),
            saves: saves.map(sv => sv.legivel
                ? { nome: sv.nome, chaveLocal: sv.key, dados: JSON.parse(sv.raw) }
                : { nome: sv.nome, chaveLocal: sv.key, ilegivel: true, dadosBrutos: sv.raw }) };
        const blob = new Blob([JSON.stringify(pacote, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const aEl = document.createElement('a');
        aEl.href = url; aEl.download = 'entidades-backup-saves-' + new Date().toISOString().slice(0,10) + '.json';
        document.body.appendChild(aEl); aEl.click(); aEl.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        _backupExportado = true;
        _backupFingerprint = fingerprintAtual(saves);
        aviso('Backup exportado com ' + saves.length + ' save(s)' +
            (ilegiveis ? ' (incluindo ' + ilegiveis + ' ilegível(is), em bruto)' : '') +
            ' e as chaves globais. Guarde esse arquivo. Agora você pode subir até 3 cópias.');
        renderCard(true);
    }
    async function subirCopias() {
        if (_subindo) return;
        const a = auth(), d = db();
        if (!a || !d || !a.currentUser || !provedorGoogle(a.currentUser)) { aviso('Vincule a conta Google primeiro.'); return; }
        const uid = a.currentUser.uid;
        const locais = savesLocais();
        if (!_backupExportado || _backupFingerprint !== fingerprintAtual(locais)) {
            _backupExportado = false; _backupFingerprint = null; renderCard(true);
            aviso('Exporte o backup (de novo, se algum save mudou depois do último) antes de subir, para ninguém perder save.');
            return;
        }
        const escolhidos = locais.filter(sv => sv.legivel && _selecionados.has(sv.key));
        if (!escolhidos.length || escolhidos.length > 3) { aviso('Escolha de 1 a 3 saves legíveis para subir.'); return; }
        const idsEscolhidos = escolhidos.map(sv => saveIdDe(sv.nome));
        if (new Set(idsEscolhidos).size !== idsEscolhidos.length) {
            aviso('Dois saves escolhidos têm o mesmo nome e um sobrescreveria o outro na nuvem. Suba um deles por vez, ou renomeie no jogo. Nada foi alterado.');
            return;
        }
        const globaisJson = JSON.stringify(chavesGlobais());
        const grande = escolhidos.find(sv => bytesTexto(sv.raw) + bytesTexto(globaisJson) > 950000);
        if (grande) {
            aviso('O save "' + grande.nome + '" passou do tamanho que a nuvem aceita num documento só. Nada foi alterado; me avise para tratarmos esse save.');
            return;
        }
        _subindo = true; renderCard(true);
        try {
            // Reconsulta fresca, sempre: sem saber o que já está lá,
            // não sobe. Era assim que o teto de 3 furava quando a
            // primeira consulta falhava (offline) e a escrita passava.
            const consultou = await consultarNuvem();
            if (!consultou || !Array.isArray(_savesNuvem) ||
                !a.currentUser || a.currentUser.uid !== uid) {
                aviso('Não consegui confirmar o que já está na nuvem, então não subi nada (é a trava do máximo de 3). Seus saves locais estão intactos; tente de novo com internet.');
                return;
            }
            const existentes = new Set(_savesNuvem.map(x => x.id));
            const novos = idsEscolhidos.filter(id => !existentes.has(id));
            if (existentes.size + novos.length > 3) {
                aviso('A nuvem guarda no máximo 3 saves. Você já tem ' + existentes.size + ' lá; suba só saves que já estejam na nuvem ou aguarde a etapa de gerenciar. Nada foi alterado.');
                return;
            }
            const col = d.collection('users').doc(uid).collection('saves');
            const batch = d.batch();
            escolhidos.forEach(sv => {
                batch.set(col.doc(saveIdDe(sv.nome)), {
                    nome: sv.nome, dadosJson: sv.raw, tamanhoBytes: bytesTexto(sv.raw),
                    chavesGlobaisJson: globaisJson,
                    schemaVersion: 1, versaoJogo: 'v276', atualizadoEmMs: Date.now(),
                    atualizadoEm: firebase.firestore.FieldValue.serverTimestamp()
                });
            });
            await batch.commit();
            aviso('Cópia enviada: ' + escolhidos.map(sv => sv.nome).join(', ') + '. Seus saves locais continuam neste aparelho, nada foi apagado.');
            await consultarNuvem();
        } catch (e) {
            console.warn('[conta-google] subir:', e && e.code, e);
            aviso(e && e.code === 'permission-denied'
                ? 'A nuvem recusou a escrita por permissão. Nada foi apagado; seus saves locais estão intactos. Me avise para conferirmos a regra.'
                : 'Não foi possível subir agora (sem internet ou erro do servidor). Nada foi apagado; seus saves locais estão intactos. Tente de novo.');
        } finally { _subindo = false; renderCard(true); }
    }
    function renderCard(forcar) {
        const host = document.getElementById('contaGoogleCard');
        if (!host) { _assinaturaCard = null; return; }
        if (!window.SAVE_NUVEM_ATIVO) { _assinaturaCard = null; host.remove(); return; }
        const a = auth();
        const u0 = a ? a.currentUser : null;
        const g0 = provedorGoogle(u0);
        // Assinatura completa: conta, nuvem, backup, seleção e os
        // saves locais. Reabrir o perfil depois de jogar/criar save
        // atualiza a lista; render sem mudança continua proibido
        // (era o loop do v271).
        const locaisAssinatura = (g0 || _credencialExistente) ? savesLocais() : [];
        const assinatura = [
            !a ? 'sem-auth' : identidadeDe(u0),
            _savesNuvem === null ? 'nuvem?' : _savesNuvem === 'erro' ? 'nuvem-erro'
                : 'nuvem:' + _savesNuvem.map(x => x.id).join(','),
            _backupExportado ? 'backup' : 'sem-backup',
            _subindo ? 'subindo' : '',
            _credencialExistente ? 'conta-existente:' + (_credencialExistente.email || '') : '',
            _entrandoExistente ? 'entrando-existente' : '',
            [..._selecionados].sort().join(','),
            (g0 || _credencialExistente) ? fingerprintAtual(locaisAssinatura) : ''
        ].join('|');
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
            const locais = locaisAssinatura;
            const nomesRepetidos = new Set(locais.map(sv => sv.nome)
                .filter((n, i, arr) => arr.indexOf(n) !== i));
            const naNuvem = _savesNuvem === null ? 'Consultando a nuvem…'
                : _savesNuvem === 'erro' ? 'Não consegui consultar a nuvem agora (offline?). Seus saves locais estão intactos e nada sobe sem essa confirmação.'
                : _savesNuvem.length ? 'Na nuvem (' + _savesNuvem.length + '/3): ' + _savesNuvem.map(x => esc(x.nome)).join(', ')
                : 'Nenhum save na nuvem ainda.';
            host.innerHTML = `<h3 class="profile-section-title">☁️ CONTA GOOGLE VINCULADA</h3>
                <div class="conta-google-status">${esc(g.displayName || '')}${g.email ? ' · ' + esc(g.email) : ''}</div>
                <p class="profile-section-desc">Etapa 2: exporte o backup e suba cópia de até 3 saves. Nada é apagado deste aparelho; saves além de 3 ficam só aqui. Ainda não baixa nem sincroniza sozinho.</p>
                <div class="conta-google-nuvem">${naNuvem}</div>
                ${locais.length ? locais.map(sv => `<label class="conta-google-save"><input type="checkbox" class="contaGoogleSel" value="${esc(sv.key)}" ${_selecionados.has(sv.key) ? 'checked' : ''} ${(!sv.legivel || _subindo) ? 'disabled' : ''}> <span>${esc(sv.nome)}${nomesRepetidos.has(sv.nome) ? ' (' + esc(sv.key.slice(18)) + ')' : ''}${sv.atual ? ' ● ATUAL' : ''}${sv.legivel ? ' · ' + sv.fases + ' fases · ' + sv.ouro + ' ouro' : ' · ⚠️ ILEGÍVEL (entra no backup, não sobe)'}</span></label>`).join('') : '<p class="profile-section-desc">Nenhum save local neste aparelho/endereço.</p>'}
                <div class="profile-btn-row">
                  <button class="conta-google-btn" id="contaGoogleBackup" ${_subindo ? 'disabled' : ''}>1. EXPORTAR BACKUP</button>
                  <button class="conta-google-btn" id="contaGoogleSubir" ${(!_backupExportado || _subindo) ? 'disabled' : ''}>${_subindo ? 'SUBINDO…' : '2. SUBIR CÓPIA (ATÉ 3)'}</button>
                  <button class="conta-google-btn conta-google-sair" id="contaGoogleSair" ${_subindo ? 'disabled' : ''}>DESVINCULAR</button>
                </div>`;
            document.getElementById('contaGoogleSair').onclick = desvincular;
            document.getElementById('contaGoogleBackup').onclick = exportarBackup;
            document.getElementById('contaGoogleSubir').onclick = subirCopias;
            host.querySelectorAll('.contaGoogleSel').forEach(chk => chk.onchange = () => {
                if (chk.checked) {
                    if (_selecionados.size >= 3) { chk.checked = false; aviso('Máximo de 3 saves na nuvem. Desmarque um para escolher outro; o resto fica neste aparelho.'); return; }
                    _selecionados.add(chk.value);
                } else _selecionados.delete(chk.value);
            });
            if (_savesNuvem === null) consultarNuvem();
        } else if (_credencialExistente) {
            const locais = locaisAssinatura;
            const backupAtual = !locais.length ||
                (_backupExportado && _backupFingerprint === fingerprintAtual(locais));
            host.innerHTML = `<h3 class="profile-section-title">☁️ CONTA GOOGLE JÁ EXISTE</h3>
                <div class="conta-google-status">${esc(_credencialExistente.email || 'Conta Google já vinculada')}</div>
                <p class="profile-section-desc">Essa conta já está vinculada a outro jogador/aparelho, por isso não dá para vincular de novo aqui. Você pode <b>entrar nessa conta antiga</b>: os saves da nuvem passam a ser os dela. <b>Seus ${locais.length} save(s) locais deste aparelho não serão apagados</b>, mas exporte o backup antes de trocar de conta. Salas coop/PvP do jogador temporário deste aparelho não acompanham a troca.</p>
                <div class="profile-btn-row">
                  ${locais.length ? `<button class="conta-google-btn" id="contaGoogleBackupExistente" ${_entrandoExistente ? 'disabled' : ''}>1. EXPORTAR BACKUP LOCAL</button>` : ''}
                  <button class="conta-google-btn" id="contaGoogleEntrarExistente" ${(!backupAtual || _entrandoExistente) ? 'disabled' : ''}>${_entrandoExistente ? 'ENTRANDO…' : 'ENTRAR NESSA CONTA'}</button>
                  <button class="conta-google-btn conta-google-sair" id="contaGoogleCancelarExistente" ${_entrandoExistente ? 'disabled' : ''}>CANCELAR</button>
                </div>
                ${locais.length && !backupAtual ? '<p class="profile-section-desc">O botão de entrar libera depois do backup atual.</p>' : ''}`;
            const btnBackup = document.getElementById('contaGoogleBackupExistente');
            if (btnBackup) btnBackup.onclick = exportarBackup;
            document.getElementById('contaGoogleEntrarExistente').onclick = entrarContaExistente;
            document.getElementById('contaGoogleCancelarExistente').onclick = () => {
                _credencialExistente = null;
                renderCard(true);
            };
        } else {
            host.innerHTML = `<h3 class="profile-section-title">☁️ SALVE NA NUVEM (OPCIONAL)</h3>
                <p class="profile-section-desc">Vincule sua conta Google para guardar até 3 saves na nuvem. Se ela já estiver vinculada em outro aparelho, o jogo oferece entrar nessa conta. Sem vincular, o jogo continua 100% offline como hoje.</p>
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
            resetarEstadoConta();
            aviso('Conta Google vinculada! Agora exporte o backup e escolha até 3 saves para subir cópia.');
        } catch (e) {
            console.warn('[conta-google] vincular:', e && e.code, e);
            if (e && e.code === 'auth/credential-already-in-use' && e.credential) {
                // Não troca nada ainda: guarda a credencial só em
                // memória e o card pede backup + confirmação.
                _credencialExistente = { credential: e.credential, email: e.email || '' };
                aviso('Essa conta Google já existe em outro jogador/aparelho. Nada foi alterado ainda. Exporte o backup local e use ENTRAR NESSA CONTA se quiser trocar para ela.');
            } else if (e && e.code === 'auth/credential-already-in-use') {
                aviso('Essa conta Google já está vinculada a outro jogador/aparelho, mas o navegador não devolveu a credencial para entrar nela. Nada foi alterado; tente de novo.');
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

    async function entrarContaExistente() {
        const a = auth();
        if (!a || !_credencialExistente || _entrandoExistente || _subindo) return;
        const locais = savesLocais();
        if (locais.length && (!_backupExportado || _backupFingerprint !== fingerprintAtual(locais))) {
            _backupExportado = false; _backupFingerprint = null; renderCard(true);
            aviso('Exporte o backup atual dos saves locais antes de trocar de conta. Nada foi alterado.');
            return;
        }
        const email = _credencialExistente.email || 'conta Google antiga';
        const pergunta = 'Entrar na conta ' + email + '?\n\n' +
            'Você passa a ser o jogador antigo dessa conta e os saves da nuvem serão os dela.\n' +
            'Os saves locais deste aparelho NÃO serão apagados.\n' +
            'Salas coop/PvP criadas pelo jogador temporário deste aparelho não acompanham a troca.';
        const confirmou = (typeof window.uiConfirm === 'function')
            ? await window.uiConfirm(pergunta, { titulo: 'Entrar em conta existente', ok: 'Entrar nessa conta', cancelar: 'Cancelar' })
            : confirm(pergunta);
        if (!confirmou || !_credencialExistente) return;

        const credencial = _credencialExistente.credential;
        _entrandoExistente = true; renderCard(true);
        try {
            const resultado = await a.signInWithCredential(credencial);
            const u = resultado && resultado.user ? resultado.user : a.currentUser;
            const g = provedorGoogle(u);
            // onAuthStateChanged também zera ao ver o UID novo; zerar
            // aqui garante card/consulta da conta antiga mesmo se o
            // callback chegar depois do render.
            resetarEstadoConta();
            _identidade = identidadeDe(u);
            aviso('Você entrou na conta ' + ((g && (g.email || g.displayName)) || email) +
                '. Seus saves locais continuam neste aparelho. Recarregue o jogo antes de entrar em coop/PvP, para as salas usarem esta conta.');
            const recarregar = (typeof window.uiConfirm === 'function')
                ? await window.uiConfirm('Recarregar o jogo agora para coop/PvP usarem a conta antiga? Seus saves locais não serão apagados.',
                    { titulo: 'Conta trocada', ok: 'Recarregar agora', cancelar: 'Depois' })
                : confirm('Recarregar o jogo agora para coop/PvP usarem a conta antiga?');
            if (recarregar && window.location && typeof window.location.reload === 'function') {
                window.location.reload();
                return;
            }
        } catch (e) {
            console.warn('[conta-google] entrar existente:', e && e.code, e);
            if (e && (e.code === 'auth/invalid-credential' || e.code === 'auth/credential-already-in-use' ||
                      e.code === 'auth/user-token-expired' || e.code === 'auth/requires-recent-login')) {
                _credencialExistente = null;
                aviso('Essa tentativa de entrada venceu. Nada foi alterado e seus saves locais estão intactos. Toque em ENTRAR COM GOOGLE de novo para gerar uma tentativa nova.');
            } else if (e && e.code === 'auth/unauthorized-domain') {
                aviso('Este domínio ainda não está autorizado no Firebase. Nada foi alterado; o jogo segue offline normalmente.');
            } else {
                aviso('Não foi possível entrar nessa conta agora. Nada foi alterado e seus saves locais estão intactos. Tente de novo com internet.');
            }
        } finally {
            _entrandoExistente = false;
            renderCard(true);
        }
    }

    async function desvincular() {
        if (_subindo) return;
        const a = auth(); if (!a || !a.currentUser) return;
        const u = a.currentUser;
        let desvinculou = false;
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
            desvinculou = true;
        } catch (e) {
            console.warn('[conta-google] desvincular:', e && e.code, e);
            aviso('Não foi possível desvincular agora. Nada foi alterado.');
        } finally { if (desvinculou) resetarEstadoConta(); renderCard(true); }
    }

    // Injeta o card na tela de perfil (aldeia.js) sem editar o perfil:
    // observa o storyScreen e acrescenta o card à grade de seções.
    function injetar() {
        const existente = document.getElementById('contaGoogleCard');
        if (!window.SAVE_NUVEM_ATIVO) {
            if (existente) { _assinaturaCard = null; existente.remove(); }
            _perfilVisivel = false;
            return;
        }
        const grid = document.querySelector('#storyScreen .profile-sections-grid');
        const visivel = !!(grid && grid.getClientRects && grid.getClientRects().length);
        if (existente) {
            // v271: nada de re-renderizar a cada mutação (loop
            // observer -> render -> observer). Só na transição
            // perfil fechado -> aberto, e a assinatura completa
            // decide se algo realmente mudou (save novo, ouro...).
            if (visivel && !_perfilVisivel) renderCard();
            _perfilVisivel = visivel;
            return;
        }
        _perfilVisivel = visivel;
        if (!grid) return;
        css();
        const card = document.createElement('div');
        card.className = 'profile-section-card conta-google-card';
        card.id = 'contaGoogleCard';
        grid.appendChild(card);
        renderCard();
    }

    const a = auth();
    if (a) a.onAuthStateChanged((u) => {
        const identidade = identidadeDe(u);
        if (_identidade !== null && _identidade !== identidade) resetarEstadoConta();
        _identidade = identidade;
        renderCard();
    });
    const obs = new MutationObserver(() => injetar());
    const start = () => { if (document.body) obs.observe(document.body, { childList: true, subtree: true }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();

    window._contaGoogle = { renderCard, vincular, entrarContaExistente, desvincular, exportarBackup, subirCopias, savesLocais, saveIdDe, chavesGlobais, fingerprintAtual, _selecionados,
        _credencialExistente: () => _credencialExistente };
})();
