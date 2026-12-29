// =================================================================
// conta-google.js — Save na nuvem, ETAPA 3 (v278): baixar + sincronizar
// -----------------------------------------------------------------
// O que faz: opção de vincular conta Google no Perfil do Jogador,
// mostrar a conta vinculada e desvincular/sair.
// Etapa 2: no perfil, exportar backup JSON de todos os saves
// locais e subir CÓPIA de até 3 saves escolhidos para
// users/{uid}/saves/{saveId}. Excesso de saves fica só no aparelho.
// Etapa 3: baixar save da nuvem em outro aparelho, escolhendo o
// save; se já houver save local de mesmo nome diferente, mostra
// datas/resumo dos dois lados e o JOGADOR escolhe (usar nuvem,
// manter local ou baixar como cópia). Sobrescrever local só depois
// de backup atual exportado e confirmação; nunca apaga save local
// sem confirmação. Baixar restaura também as chaves globais.
// Sincronização automática: nasce DESLIGADA e só pode ser ligada
// depois de um download concluído neste aparelho/conta (validado).
// Ligada, observa os saves já sincronizados, espera debounce,
// enfileira offline (fila persistida) e, antes de subir, reconsulta
// a nuvem: se os dois lados mudaram desde a última sincronização,
// para e pede escolha do jogador em vez de sobrescrever. Se só a
// nuvem mudou, não sobrescreve o local sozinha: avisa e o jogador
// baixa pelo botão. Desligável a qualquer momento no perfil.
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
// v277: coop.js/pvp.js chamam signInAnonymously() no boot, antes
// de o Firebase restaurar a sessao salva (currentUser ainda null).
// Isso trocava a conta Google logada por um anonimo novo a cada
// recarregamento: perfil voltava a mostrar ENTRAR COM GOOGLE e o
// processo repetia. Correcao aqui, sem tocar coop/PvP: o login
// anonimo espera a restauracao; se ja houver usuario, devolve ele.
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
    const aviso = (msg) => { if (typeof window.uiAviso === 'function') window.uiAviso(msg); else alert(window.traduzirEntidades ? window.traduzirEntidades(msg) : msg); };
    const auth = () => (typeof firebase !== 'undefined' && firebase.auth) ? firebase.auth() : null;
    const provedorGoogle = (u) => u && u.providerData
        ? u.providerData.find(p => p && p.providerId === 'google.com') : null;
    // v277: espera a restauracao da sessao antes de qualquer login
    // anonimo (boot do coop/PvP) ou render de "entrar".
    let _authPronto = false;
    let _authReadyPromise = null;
    function aguardarAuth() {
        const a = auth();
        if (!a) return Promise.resolve(null);
        if (_authPronto) return Promise.resolve(a.currentUser);
        if (!_authReadyPromise) {
            _authReadyPromise = new Promise((resolve) => {
                const parar = a.onAuthStateChanged((u) => {
                    _authPronto = true;
                    if (typeof parar === 'function') parar();
                    resolve(u);
                }, () => { _authPronto = true; resolve(a.currentUser); });
            });
        }
        return _authReadyPromise;
    }
    (function protegerLoginAnonimo() {
        const a = auth();
        if (!a || a._contaGoogleAnonimoProtegido) return;
        const original = a.signInAnonymously.bind(a);
        a.signInAnonymously = async function () {
            const restaurado = await aguardarAuth();
            if (restaurado) return { user: restaurado };
            if (a.currentUser) return { user: a.currentUser };
            return original();
        };
        a._contaGoogleAnonimoProtegido = true;
        try {
            if (firebase.auth.Auth && firebase.auth.Auth.Persistence) {
                a.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(() => {});
            }
        } catch (e) {}
        aguardarAuth();
    })();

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
            .conta-google-cloudsave{display:flex;gap:8px;align-items:center;justify-content:space-between;text-align:left;margin:6px 0;color:#e8dcc0;font-family:'EB Garamond',serif}
            .conta-google-cloudsave button{flex:0 0 auto}
            .conta-google-conflito{border:2px solid #c0392b;border-radius:6px;padding:10px;margin:10px 0;color:#f3d9d7;font-family:'EB Garamond',serif;text-align:left}
            .conta-google-sync{display:flex;gap:8px;align-items:center;text-align:left;margin:8px 0;color:#e8dcc0;font-family:'EB Garamond',serif;cursor:pointer}
            .conta-google-sync input{width:20px;height:20px;flex:0 0 auto}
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
    // Etapa 3
    let _baixando = null;          // saveId em download
    let _conflitoBaixar = null;    // { id, nome, nuvem:{...resumo}, local:{...} }
    let _sincronizando = false;
    let _syncTimer = null;
    let _syncStatus = '';          // texto curto p/ card (assinatura)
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
        _conflitoBaixar = null;
        _syncStatus = '';
    }
    function saveIdDe(nome) {
        const base = String(nome).toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
            .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'') || 'save';
        let h = 0; const t = String(nome).toLowerCase().trim();
        for (let i=0;i<t.length;i++) h = ((h*31) + t.charCodeAt(i)) >>> 0;
        return base.slice(0,60) + '-' + h.toString(36);
    }
    // ---- Etapa 3: registro de sincronização (por conta) ----
    // Guarda, por save já sincronizado: hash da última sincronização
    // (base comum dos dois lados), datas e fila offline. Sem base
    // comum não há como saber quem mudou: vira conflito, não chute.
    function registroChave(uid) { return 'entity_cloud_sync_v1_' + uid; }
    function lerRegistro(uid) {
        try {
            const raw = localStorage.getItem(registroChave(uid));
            const reg = raw ? JSON.parse(raw) : null;
            if (reg && typeof reg === 'object') {
                reg.saves = (reg.saves && typeof reg.saves === 'object') ? reg.saves : {};
                return reg;
            }
        } catch (e) {}
        return { autoSync: false, downloadValidado: false, saves: {} };
    }
    function gravarRegistro(uid, reg) {
        try { localStorage.setItem(registroChave(uid), JSON.stringify(reg)); } catch (e) {}
    }
    function hashPacote(rawSave, globaisJson) {
        return hashTexto(String(rawSave == null ? '' : rawSave) + '\n@@\n' + String(globaisJson == null ? '' : globaisJson));
    }
    function resumoSave(raw) {
        try {
            const d = JSON.parse(raw);
            return { fases: Array.isArray(d.completedPhases) ? d.completedPhases.length : 0,
                ouro: (typeof d.gold === 'number' ? d.gold : 0), criadoEm: d.createdAt || 0 };
        } catch (e) { return { fases: 0, ouro: 0, criadoEm: 0 }; }
    }
    function fmtData(ms) {
        if (!ms) return 'data desconhecida';
        try { return new Date(ms).toLocaleString(window.entidadesIdioma && window.entidadesIdioma() === 'en' ? 'en-US' : 'pt-BR'); } catch (e) { return String(ms); }
    }
    function chaveLocalDe(nome) { return 'entity_story_save_' + String(nome).toLowerCase().trim(); }
    function registrarSincronizado(uid, id, nome, hash, nuvemMs) {
        const reg = lerRegistro(uid);
        const antes = reg.saves[id] || {};
        reg.saves[id] = { nome, hashBase: hash, nuvemMs: nuvemMs || Date.now(),
            localHash: hash, localAtualizadoMs: antes.localAtualizadoMs || 0,
            pendente: false, conflito: false, pendenteBaixar: false };
        gravarRegistro(uid, reg);
        return reg;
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
                _savesNuvem = snap.docs.map(doc => { const dd = doc.data() || {};
                    const r = resumoSave(dd.dadosJson || '');
                    return { id: doc.id, nome: dd.nome || doc.id,
                        atualizadoEmMs: dd.atualizadoEmMs || 0,
                        fases: r.fases, ouro: r.ouro }; });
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
        if (!saves.length && !Object.keys(chavesGlobais()).length) {
            aviso('Nenhum save local encontrado neste aparelho/endereço.'); return;
        }
        const ilegiveis = saves.filter(sv => !sv.legivel).length;
        const pacote = { jogo: 'ENTIDADES: Confronto de Lendas', tipo: 'backup-saves-locais', versao: 'v278',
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
            // Etapa 3: subir cópia manual também não atropela nuvem
            // alterada em outro aparelho desde a última sincronização.
            const regAtual = lerRegistro(uid);
            for (const sv of escolhidos) {
                const idSv = saveIdDe(sv.nome);
                const ent = regAtual.saves[idSv];
                if (!ent || !ent.hashBase || !existentes.has(idSv)) continue;
                const docAtual = await buscarDocNuvem(uid, idSv);
                if (!docAtual) continue;
                const hashNuvemAtual = hashPacote(docAtual.dadosJson, docAtual.chavesGlobaisJson || '{}');
                const hashLocalAtual = hashPacote(sv.raw, globaisJson);
                if (hashNuvemAtual !== ent.hashBase && hashLocalAtual !== hashNuvemAtual) {
                    ent.conflito = true; gravarRegistro(uid, regAtual);
                    _syncStatus = 'conflito em "' + sv.nome + '": escolha no perfil';
                    aviso('A nuvem de "' + sv.nome + '" mudou em outro aparelho desde a última sincronização. Não subi por cima: escolha USAR NUVEM ou SUBIR ESTE APARELHO no painel de conflito.');
                    return;
                }
            }
            const col = d.collection('users').doc(uid).collection('saves');
            const batch = d.batch();
            escolhidos.forEach(sv => {
                batch.set(col.doc(saveIdDe(sv.nome)), {
                    nome: sv.nome, dadosJson: sv.raw, tamanhoBytes: bytesTexto(sv.raw),
                    chavesGlobaisJson: globaisJson,
                    schemaVersion: 1, versaoJogo: 'v278', atualizadoEmMs: Date.now(),
                    dadosHash: hashPacote(sv.raw, globaisJson),
                    atualizadoEm: firebase.firestore.FieldValue.serverTimestamp()
                });
            });
            await batch.commit();
            escolhidos.forEach(sv => registrarSincronizado(uid, saveIdDe(sv.nome), sv.nome,
                hashPacote(sv.raw, globaisJson), Date.now()));
            aviso('Cópia enviada: ' + escolhidos.map(sv => sv.nome).join(', ') + '. Seus saves locais continuam neste aparelho, nada foi apagado.');
            await consultarNuvem();
        } catch (e) {
            console.warn('[conta-google] subir:', e && e.code, e);
            aviso(e && e.code === 'permission-denied'
                ? 'A nuvem recusou a escrita por permissão. Nada foi apagado; seus saves locais estão intactos. Me avise para conferirmos a regra.'
                : 'Não foi possível subir agora (sem internet ou erro do servidor). Nada foi apagado; seus saves locais estão intactos. Tente de novo.');
        } finally { _subindo = false; renderCard(true); }
    }
    // ---- Etapa 3: baixar da nuvem ----
    function backupAtualOk() {
        const locais = savesLocais();
        if (!locais.length && !Object.keys(chavesGlobais()).length) return true;
        return _backupExportado && _backupFingerprint === fingerprintAtual(locais);
    }
    async function buscarDocNuvem(uid, id) {
        const d = db(); if (!d) return null;
        const doc = await d.collection('users').doc(uid).collection('saves').doc(id).get();
        if (!doc || !doc.exists) return null;
        return Object.assign({ id: doc.id }, doc.data() || {});
    }
    // Aplica o pacote da nuvem no aparelho. Só chamado depois de
    // backup atual + escolha do jogador (quando há conflito).
    function aplicarDownload(uid, doc, nomeDestino) {
        const dados = JSON.parse(doc.dadosJson); // valida antes de tocar
        const nome = nomeDestino || doc.nome || dados.saveName;
        if (!nome) throw new Error('save sem nome');
        dados.saveName = nome;
        const rawFinal = JSON.stringify(dados);
        let globais = {};
        try { globais = JSON.parse(doc.chavesGlobaisJson || '{}') || {}; } catch (e) { globais = {}; }
        // Grava save e só então as globais da lista branca; chave
        // ausente na nuvem NÃO apaga a local.
        localStorage.setItem(chaveLocalDe(nome), rawFinal);
        CHAVES_GLOBAIS.forEach(k => {
            if (typeof globais[k] === 'string') {
                try { localStorage.setItem(k, globais[k]); } catch (e) {}
            }
        });
        try { localStorage.setItem('entity_story_current_save', nome); } catch (e) {}
        const id = doc.id;
        // Base comum = pacote como está na nuvem; se baixou como
        // cópia com outro nome, a base vale para o nome original e
        // a cópia local não entra na sincronização automática.
        const reg = lerRegistro(uid);
        reg.downloadValidado = true;
        gravarRegistro(uid, reg);
        if (!nomeDestino || nomeDestino === doc.nome) {
            registrarSincronizado(uid, id, doc.nome || nome,
                hashPacote(doc.dadosJson, doc.chavesGlobaisJson || JSON.stringify(globais)),
                doc.atualizadoEmMs || Date.now());
            const reg2 = lerRegistro(uid); reg2.downloadValidado = true; gravarRegistro(uid, reg2);
        }
        _conflitoBaixar = null;
        _backupExportado = false; _backupFingerprint = null;
        return nome;
    }
    async function concluirDownload(uid, doc, nomeDestino) {
        const nome = aplicarDownload(uid, doc, nomeDestino);
        aviso('Save "' + nome + '" baixado da nuvem e marcado como atual. ' +
            'A sincronização automática já pode ser ligada no perfil (nasce desligada).');
        const recarregar = (typeof window.uiConfirm === 'function')
            ? await window.uiConfirm('Recarregar o jogo agora para jogar com o save baixado? ' +
                'Sem recarregar, o progresso em memória pode sobrescrever o download ao salvar.',
                { titulo: 'Save baixado', ok: 'Recarregar agora', cancelar: 'Depois' })
            : confirm(window.traduzirEntidades ? window.traduzirEntidades('Recarregar o jogo agora para jogar com o save baixado?') : 'Recarregar o jogo agora para jogar com o save baixado?');
        if (recarregar && window.location && typeof window.location.reload === 'function') {
            window.location.reload(); return;
        }
        renderCard(true);
    }
    async function baixarSave(id, modo) {
        // modo: undefined=avaliar | 'nuvem'=sobrescrever local |
        // 'copia'=baixar com outro nome | 'manter'=cancelar conflito
        if (_baixando || _subindo || _sincronizando) return;
        if (modo === 'manter') { _conflitoBaixar = null; renderCard(true); return; }
        const a = auth(), d = db();
        if (!a || !d || !a.currentUser || !provedorGoogle(a.currentUser)) { aviso('Entre com a conta Google primeiro.'); return; }
        const uid = a.currentUser.uid;
        _baixando = id; renderCard(true);
        try {
            const doc = await buscarDocNuvem(uid, id);
            if (!a.currentUser || a.currentUser.uid !== uid) return;
            if (!doc || typeof doc.dadosJson !== 'string') {
                aviso('Esse save não está mais na nuvem (ou veio incompleto). Nada foi alterado neste aparelho.');
                await consultarNuvem(); return;
            }
            let dados;
            try { dados = JSON.parse(doc.dadosJson); }
            catch (e) { aviso('O save da nuvem está ilegível. Nada foi alterado neste aparelho.'); return; }
            const nome = doc.nome || dados.saveName || id;
            const chave = chaveLocalDe(nome);
            let rawLocal = null;
            try { rawLocal = localStorage.getItem(chave); } catch (e) {}
            const globaisNuvem = doc.chavesGlobaisJson || '{}';
            const hashNuvem = hashPacote(doc.dadosJson, globaisNuvem);
            const reg = lerRegistro(uid);
            const entrada = reg.saves[id] || {};
            if (modo === 'copia') {
                if (!backupAtualOk()) {
                    aviso('Exporte o backup atual antes de baixar. Nada foi alterado.'); return;
                }
                let nomeCopia = nome + ' (nuvem)', n = 2;
                while (localStorage.getItem(chaveLocalDe(nomeCopia))) nomeCopia = nome + ' (nuvem ' + (n++) + ')';
                const ok = (typeof window.uiConfirm === 'function')
                    ? await window.uiConfirm('Baixar como "' + nomeCopia + '"? Atenção: o elemento do jogador vem do nome do save, então a cópia pode ter elemento diferente do original. O save local atual não é tocado.',
                        { titulo: 'Baixar como cópia', ok: 'Baixar cópia', cancelar: 'Cancelar' })
                    : confirm('Baixar como cópia "' + nomeCopia + '"?');
                if (!ok) return;
                await concluirDownload(uid, doc, nomeCopia); return;
            }
            if (rawLocal && rawLocal !== doc.dadosJson && modo !== 'nuvem') {
                // Conflito ou simplesmente local diferente: jogador escolhe.
                const rl = resumoSave(rawLocal), rn = resumoSave(doc.dadosJson);
                _conflitoBaixar = { id, nome,
                    nuvem: { ms: doc.atualizadoEmMs || 0, fases: rn.fases, ouro: rn.ouro },
                    local: { ms: entrada.localAtualizadoMs || 0, fases: rl.fases, ouro: rl.ouro,
                        criadoEm: rl.criadoEm } };
                renderCard(true); return;
            }
            if ((rawLocal || Object.keys(chavesGlobais()).length) && !backupAtualOk()) {
                // Sobrescrever (ou restaurar globais) só com backup atual.
                const rl = rawLocal ? resumoSave(rawLocal) : { fases: 0, ouro: 0, criadoEm: 0 };
                const rn = resumoSave(doc.dadosJson);
                _conflitoBaixar = { id, nome, precisaBackup: true,
                    nuvem: { ms: doc.atualizadoEmMs || 0, fases: rn.fases, ouro: rn.ouro },
                    local: { ms: entrada.localAtualizadoMs || 0, fases: rl.fases, ouro: rl.ouro,
                        criadoEm: rl.criadoEm } };
                aviso('Exporte o backup atual (botão no painel abaixo) antes de baixar por cima. Nada foi alterado.');
                renderCard(true); return;
            }
            if (modo === 'nuvem' && rawLocal && rawLocal !== doc.dadosJson) {
                const ok = (typeof window.uiConfirm === 'function')
                    ? await window.uiConfirm('Substituir o save local "' + nome + '" pela versão da nuvem de ' +
                        fmtData(doc.atualizadoEmMs) + '? O backup que você exportou guarda a versão local. Isso não apaga os outros saves.',
                        { titulo: 'Usar versão da nuvem', ok: 'Substituir local', cancelar: 'Cancelar' })
                    : confirm(window.traduzirEntidades ? window.traduzirEntidades('Substituir o save local pela versão da nuvem?') : 'Substituir o save local pela versão da nuvem?');
                if (!ok) return;
            }
            await concluirDownload(uid, doc, null);
        } catch (e) {
            console.warn('[conta-google] baixar:', e && e.code, e);
            aviso(e && e.code === 'permission-denied'
                ? 'A nuvem recusou a leitura por permissão. Nada foi alterado neste aparelho.'
                : 'Não foi possível baixar agora (sem internet ou erro do servidor). Nada foi alterado neste aparelho; tente de novo.');
        } finally { _baixando = null; renderCard(true); }
    }
    // ---- Etapa 3: sincronização automática (opt-in, pós-download) ----
    function observarMudancasLocais() {
        const a = auth();
        if (!a || !a.currentUser || !provedorGoogle(a.currentUser)) return false;
        const uid = a.currentUser.uid;
        const reg = lerRegistro(uid);
        if (!reg.autoSync || !reg.downloadValidado) return false;
        const globaisJson = JSON.stringify(chavesGlobais());
        let mudou = false;
        Object.entries(reg.saves).forEach(([id, ent]) => {
            if (!ent || ent.conflito) return;
            let raw = null;
            try { raw = localStorage.getItem(chaveLocalDe(ent.nome)); } catch (e) {}
            if (!raw) return; // save sumiu local: nunca apaga nuvem sozinha
            const h = hashPacote(raw, globaisJson);
            if (h !== ent.localHash) {
                ent.localHash = h;
                ent.localAtualizadoMs = Date.now();
                if (h !== ent.hashBase) ent.pendente = true;
                mudou = true;
            }
        });
        if (mudou) gravarRegistro(uid, reg);
        const temPendente = Object.values(reg.saves).some(e => e && e.pendente && !e.conflito);
        if (temPendente) agendarSync();
        return temPendente;
    }
    function agendarSync() {
        if (_syncTimer) clearTimeout(_syncTimer);
        _syncTimer = setTimeout(() => { _syncTimer = null; sincronizarAgora(); }, 8000); // debounce
    }
    async function sincronizarAgora(forcarEscolha) {
        // forcarEscolha: { id, lado:'local'|'nuvem' } resolve conflito
        if (_sincronizando || _subindo || _baixando) return;
        const a = auth(), d = db();
        if (!a || !d || !a.currentUser || !provedorGoogle(a.currentUser)) return;
        const uid = a.currentUser.uid;
        const reg = lerRegistro(uid);
        if (!reg.autoSync || !reg.downloadValidado) return;
        _sincronizando = true;
        try {
            const globaisJson = JSON.stringify(chavesGlobais());
            for (const [id, ent] of Object.entries(reg.saves)) {
                if (!ent) continue;
                const escolha = forcarEscolha && forcarEscolha.id === id ? forcarEscolha.lado : null;
                if (ent.conflito && !escolha) continue;
                if (!ent.pendente && !escolha && !ent.pendenteBaixar) continue;
                let rawLocal = null;
                try { rawLocal = localStorage.getItem(chaveLocalDe(ent.nome)); } catch (e) {}
                if (!rawLocal) { ent.pendente = false; continue; }
                let doc;
                try { doc = await buscarDocNuvem(uid, id); }
                catch (e) { _syncStatus = 'offline: fila guardada, tenta de novo com internet'; continue; }
                if (!a.currentUser || a.currentUser.uid !== uid) return;
                const hashLocal = hashPacote(rawLocal, globaisJson);
                if (!doc) {
                    // Sumiu da nuvem: recria só se couber no teto de 3.
                    const consultou = await consultarNuvem();
                    if (!consultou || !Array.isArray(_savesNuvem) || _savesNuvem.length >= 3) {
                        _syncStatus = 'save não está na nuvem e não coube recriar (teto de 3)'; continue;
                    }
                    await d.collection('users').doc(uid).collection('saves').doc(id).set({
                        nome: ent.nome, dadosJson: rawLocal, tamanhoBytes: bytesTexto(rawLocal),
                        chavesGlobaisJson: globaisJson, dadosHash: hashLocal,
                        schemaVersion: 1, versaoJogo: 'v278', atualizadoEmMs: Date.now(),
                        atualizadoEm: firebase.firestore.FieldValue.serverTimestamp() });
                    ent.hashBase = hashLocal; ent.localHash = hashLocal;
                    ent.pendente = false; ent.conflito = false; ent.pendenteBaixar = false;
                    ent.nuvemMs = Date.now();
                    continue;
                }
                const hashNuvem = hashPacote(doc.dadosJson, doc.chavesGlobaisJson || '{}');
                const localMudou = hashLocal !== ent.hashBase;
                const nuvemMudou = hashNuvem !== ent.hashBase;
                if (hashLocal === hashNuvem) {
                    ent.hashBase = hashLocal; ent.localHash = hashLocal;
                    ent.pendente = false; ent.conflito = false; ent.pendenteBaixar = false;
                    ent.nuvemMs = doc.atualizadoEmMs || ent.nuvemMs;
                } else if (escolha === 'nuvem') {
                    gravarRegistro(uid, reg);
                    _sincronizando = false;
                    await baixarSave(id, 'nuvem'); return;
                } else if (localMudou && !nuvemMudou || escolha === 'local') {
                    if (bytesTexto(rawLocal) + bytesTexto(globaisJson) > 950000) {
                        _syncStatus = 'save "' + ent.nome + '" grande demais para a nuvem'; continue;
                    }
                    const agora = Date.now();
                    await d.collection('users').doc(uid).collection('saves').doc(id).set({
                        nome: ent.nome, dadosJson: rawLocal, tamanhoBytes: bytesTexto(rawLocal),
                        chavesGlobaisJson: globaisJson, dadosHash: hashLocal,
                        schemaVersion: 1, versaoJogo: 'v278', atualizadoEmMs: agora,
                        atualizadoEm: firebase.firestore.FieldValue.serverTimestamp() });
                    ent.hashBase = hashLocal; ent.localHash = hashLocal; ent.nuvemMs = agora;
                    ent.pendente = false; ent.conflito = false; ent.pendenteBaixar = false;
                    _syncStatus = 'sincronizado ' + fmtData(agora);
                } else if (nuvemMudou && !localMudou) {
                    // Só a nuvem mudou: não sobrescreve local sozinha.
                    ent.pendenteBaixar = true; ent.pendente = false; ent.nuvemMs = doc.atualizadoEmMs || 0;
                    _syncStatus = 'há versão mais nova de "' + ent.nome + '" na nuvem: baixe pelo perfil';
                } else {
                    ent.conflito = true; ent.pendente = false;
                    _syncStatus = 'conflito em "' + ent.nome + '": escolha no perfil';
                }
            }
            gravarRegistro(uid, reg);
            const regFim = lerRegistro(uid);
            if (!Object.values(regFim.saves).some(e => e && (e.pendente || e.conflito || e.pendenteBaixar)) &&
                !_syncStatus.startsWith('offline')) {
                if (!_syncStatus) _syncStatus = 'sincronizado';
            }
            await consultarNuvem();
        } catch (e) {
            console.warn('[conta-google] sync:', e && e.code, e);
            _syncStatus = 'offline/erro: fila guardada, tenta de novo com internet';
        } finally { _sincronizando = false; renderCard(true); }
    }
    function alternarAutoSync(ligar) {
        const a = auth();
        if (!a || !a.currentUser || !provedorGoogle(a.currentUser)) return;
        const uid = a.currentUser.uid;
        const reg = lerRegistro(uid);
        if (ligar && !reg.downloadValidado) {
            aviso('A sincronização automática só liga depois de baixar um save da nuvem neste aparelho (download validado).');
            renderCard(true); return;
        }
        reg.autoSync = !!ligar;
        gravarRegistro(uid, reg);
        _syncStatus = ligar ? 'sincronização automática ligada' : 'sincronização automática desligada';
        if (ligar) { observarMudancasLocais(); agendarSync(); }
        renderCard(true);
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
            !a ? 'sem-auth' : !_authPronto ? 'verificando-conta' : identidadeDe(u0),
            _savesNuvem === null ? 'nuvem?' : _savesNuvem === 'erro' ? 'nuvem-erro'
                : 'nuvem:' + _savesNuvem.map(x => x.id).join(','),
            _backupExportado ? 'backup' : 'sem-backup',
            _subindo ? 'subindo' : '',
            _baixando ? 'baixando:' + _baixando : '',
            _sincronizando ? 'sincronizando' : '',
            _syncStatus,
            _conflitoBaixar ? 'conflito-baixar:' + _conflitoBaixar.id + ':' + (_conflitoBaixar.precisaBackup ? 'backup' : '') : '',
            g0 ? JSON.stringify(lerRegistro(u0.uid)) : '',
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
        if (!_authPronto) {
            host.innerHTML = `<h3 class="profile-section-title">☁️ CONTA GOOGLE</h3>
                <p class="profile-section-desc">Verificando se você já está logado…</p>`;
            aguardarAuth().then(() => renderCard(true));
            return;
        }
        const u = a.currentUser;
        const g = provedorGoogle(u);
        if (g) {
            const locais = locaisAssinatura;
            const nomesRepetidos = new Set(locais.map(sv => sv.nome)
                .filter((n, i, arr) => arr.indexOf(n) !== i));
            const reg = lerRegistro(u.uid);
            const conflitosSync = Object.entries(reg.saves).filter(([, e]) => e && e.conflito);
            const pendentesBaixar = Object.entries(reg.saves).filter(([, e]) => e && e.pendenteBaixar && !e.conflito);
            const naNuvem = _savesNuvem === null ? 'Consultando a nuvem…'
                : _savesNuvem === 'erro' ? 'Não consegui consultar a nuvem agora (offline?). Seus saves locais estão intactos e nada sobe sem essa confirmação.'
                : _savesNuvem.length ? 'Na nuvem (' + _savesNuvem.length + '/3) — baixar em outro aparelho:'
                : 'Nenhum save na nuvem ainda.';
            const listaNuvem = Array.isArray(_savesNuvem) ? _savesNuvem.map(x =>
                `<div class="conta-google-cloudsave"><span>☁️ ${esc(x.nome)} · ${x.fases} fases · ${x.ouro} ouro<br><small>${esc(fmtData(x.atualizadoEmMs))}</small></span>` +
                `<button class="conta-google-btn contaGoogleBaixar" data-id="${esc(x.id)}" ${(_baixando || _subindo || _sincronizando) ? 'disabled' : ''}>${_baixando === x.id ? 'BAIXANDO…' : 'BAIXAR'}</button></div>`).join('') : '';
            const painelConflito = _conflitoBaixar ? `<div class="conta-google-conflito">
                <b>⚠️ Qual versão de "${esc(_conflitoBaixar.nome)}" você quer?</b><br>
                ☁️ Nuvem: ${esc(fmtData(_conflitoBaixar.nuvem.ms))} · ${_conflitoBaixar.nuvem.fases} fases · ${_conflitoBaixar.nuvem.ouro} ouro<br>
                📱 Este aparelho: ${_conflitoBaixar.local.ms ? esc(fmtData(_conflitoBaixar.local.ms)) : 'data de alteração desconhecida'} · ${_conflitoBaixar.local.fases} fases · ${_conflitoBaixar.local.ouro} ouro<br>
                ${_conflitoBaixar.precisaBackup || !backupAtualOk() ? 'Exporte o backup atual antes de substituir o local.<br>' : ''}
                <div class="profile-btn-row">
                  <button class="conta-google-btn" id="contaGoogleBackupConflito">EXPORTAR BACKUP</button>
                  <button class="conta-google-btn" id="contaGoogleUsarNuvem" ${backupAtualOk() ? '' : 'disabled'}>USAR NUVEM (SUBSTITUI LOCAL)</button>
                  <button class="conta-google-btn conta-google-sair" id="contaGoogleBaixarCopia" ${backupAtualOk() ? '' : 'disabled'}>BAIXAR COMO CÓPIA</button>
                  <button class="conta-google-btn conta-google-sair" id="contaGoogleManterLocal">MANTER LOCAL</button>
                </div></div>` : '';
            const painelSync = `<label class="conta-google-sync"><input type="checkbox" id="contaGoogleAutoSync" ${reg.autoSync ? 'checked' : ''} ${reg.downloadValidado ? '' : 'disabled'}>
                <span>Sincronização automática ${reg.downloadValidado ? '(saves já sincronizados; conflito sempre pede sua escolha)' : '(liga depois de baixar um save da nuvem neste aparelho)'}</span></label>
                ${_syncStatus ? `<div class="conta-google-nuvem">${esc(_syncStatus)}</div>` : ''}
                ${pendentesBaixar.map(([id, e]) => `<div class="conta-google-nuvem">☁️ "${esc(e.nome)}" tem versão mais nova na nuvem (${esc(fmtData(e.nuvemMs))}). Use BAIXAR acima quando quiser.</div>`).join('')}
                ${conflitosSync.map(([id, e]) => `<div class="conta-google-conflito"><b>⚠️ Conflito em "${esc(e.nome)}"</b>: este aparelho e a nuvem mudaram desde a última sincronização. A sincronização automática parou nesse save.<br>
                <div class="profile-btn-row">
                  <button class="conta-google-btn contaGoogleSyncNuvem" data-id="${esc(id)}">USAR NUVEM</button>
                  <button class="conta-google-btn conta-google-sair contaGoogleSyncLocal" data-id="${esc(id)}">SUBIR ESTE APARELHO</button>
                </div></div>`).join('')}`;
            host.innerHTML = `<h3 class="profile-section-title">☁️ CONTA GOOGLE</h3>
                <div class="conta-google-status">✅ <b>CONTA LOGADA</b>${g.displayName ? ' · ' + esc(g.displayName) : ''}${g.email ? ' · ' + esc(g.email) : ''}</div>
                <p class="profile-section-desc">Exporte o backup, suba cópia de até 3 saves ou baixe um save da nuvem. Nada é apagado deste aparelho sem sua confirmação; saves além de 3 ficam só aqui.</p>
                <div class="conta-google-nuvem">${naNuvem}</div>
                ${listaNuvem}
                ${painelConflito}
                ${painelSync}
                ${locais.length ? locais.map(sv => `<label class="conta-google-save"><input type="checkbox" class="contaGoogleSel" value="${esc(sv.key)}" ${_selecionados.has(sv.key) ? 'checked' : ''} ${(!sv.legivel || _subindo) ? 'disabled' : ''}> <span>${esc(sv.nome)}${nomesRepetidos.has(sv.nome) ? ' (' + esc(sv.key.slice(18)) + ')' : ''}${sv.atual ? ' ● ATUAL' : ''}${sv.legivel ? ' · ' + sv.fases + ' fases · ' + sv.ouro + ' ouro' : ' · ⚠️ ILEGÍVEL (entra no backup, não sobe)'}</span></label>`).join('') : '<p class="profile-section-desc">Nenhum save local neste aparelho/endereço.</p>'}
                <div class="profile-btn-row">
                  <button class="conta-google-btn" id="contaGoogleBackup" ${_subindo ? 'disabled' : ''}>1. EXPORTAR BACKUP</button>
                  <button class="conta-google-btn" id="contaGoogleSubir" ${(!_backupExportado || _subindo) ? 'disabled' : ''}>${_subindo ? 'SUBINDO…' : '2. SUBIR CÓPIA (ATÉ 3)'}</button>
                  <button class="conta-google-btn conta-google-sair" id="contaGoogleSair" ${_subindo ? 'disabled' : ''}>DESVINCULAR</button>
                </div>`;
            document.getElementById('contaGoogleSair').onclick = desvincular;
            document.getElementById('contaGoogleBackup').onclick = exportarBackup;
            document.getElementById('contaGoogleSubir').onclick = subirCopias;
            host.querySelectorAll('.contaGoogleBaixar').forEach(b => b.onclick = () => baixarSave(b.dataset.id));
            const chkSync = document.getElementById('contaGoogleAutoSync');
            if (chkSync) chkSync.onchange = () => alternarAutoSync(chkSync.checked);
            host.querySelectorAll('.contaGoogleSyncNuvem').forEach(b => b.onclick = () => {
                // Não limpa o conflito antes: se cancelar o download,
                // o conflito continua visível para escolher depois.
                baixarSave(b.dataset.id, 'nuvem');
            });
            host.querySelectorAll('.contaGoogleSyncLocal').forEach(b => b.onclick = () => {
                const reg2 = lerRegistro(u.uid);
                if (reg2.saves[b.dataset.id]) { reg2.saves[b.dataset.id].pendente = true; gravarRegistro(u.uid, reg2); }
                sincronizarAgora({ id: b.dataset.id, lado: 'local' });
            });
            const btnBC = document.getElementById('contaGoogleBackupConflito');
            if (btnBC) btnBC.onclick = exportarBackup;
            const btnUN = document.getElementById('contaGoogleUsarNuvem');
            if (btnUN) btnUN.onclick = () => baixarSave(_conflitoBaixar.id, 'nuvem');
            const btnCop = document.getElementById('contaGoogleBaixarCopia');
            if (btnCop) btnCop.onclick = () => baixarSave(_conflitoBaixar.id, 'copia');
            const btnML = document.getElementById('contaGoogleManterLocal');
            if (btnML) btnML.onclick = () => baixarSave(_conflitoBaixar.id, 'manter');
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
            let u = await aguardarAuth();
            if (!u) u = (await a.signInAnonymously()).user;
            const provider = new firebase.auth.GoogleAuthProvider();
            try { await a.setPersistence(firebase.auth.Auth.Persistence.LOCAL); } catch (e) {}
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
            : confirm(window.traduzirEntidades ? window.traduzirEntidades(pergunta) : pergunta);
        if (!confirmou || !_credencialExistente) return;

        const credencial = _credencialExistente.credential;
        _entrandoExistente = true; renderCard(true);
        try {
            try { await a.setPersistence(firebase.auth.Auth.Persistence.LOCAL); } catch (e) {}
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
                : confirm(window.traduzirEntidades ? window.traduzirEntidades('Recarregar o jogo agora para coop/PvP usarem a conta antiga?') : 'Recarregar o jogo agora para coop/PvP usarem a conta antiga?');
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
        _authPronto = true;
        const identidade = identidadeDe(u);
        if (_identidade !== null && _identidade !== identidade) resetarEstadoConta();
        _identidade = identidade;
        renderCard();
    });
    const obs = new MutationObserver(() => injetar());
    const start = () => { if (document.body) obs.observe(document.body, { childList: true, subtree: true }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();

    // Etapa 3: observação periódica (só age com autoSync ligado e
    // download validado), fila offline e retomada ao voltar a rede.
    setInterval(() => { try { observarMudancasLocais(); } catch (e) {} }, 15000);
    window.addEventListener('online', () => { try { observarMudancasLocais(); agendarSync(); } catch (e) {} });
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') { try { observarMudancasLocais(); } catch (e) {} }
        else { try { observarMudancasLocais(); } catch (e) {} }
    });
    aguardarAuth().then(() => { try { observarMudancasLocais(); } catch (e) {} });

    window._contaGoogle = { renderCard, vincular, entrarContaExistente, desvincular, exportarBackup, subirCopias, baixarSave, sincronizarAgora, alternarAutoSync, observarMudancasLocais, lerRegistro, savesLocais, saveIdDe, chavesGlobais, fingerprintAtual, _selecionados,
        _credencialExistente: () => _credencialExistente };
})();
