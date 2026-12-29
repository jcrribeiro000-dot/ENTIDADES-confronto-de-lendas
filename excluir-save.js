// =================================================================
// excluir-save.js — EXCLUIR SAVE com reforço de certeza (v303)
// -----------------------------------------------------------------
// Camada separada (manutenção num arquivo só, padrão do tutorial
// guiado): não edita historia.js/conta-google.js/nome-online.js.
// Injeta o botão em dois lugares: card "EXCLUIR SAVE" no Perfil
// do Jogador e lixeira em cada save do modal de seleção/troca.
//
// Fluxo em 2 etapas, nada apaga num clique só:
//  1) resumo do save + opção de exportar backup dele antes +
//     se houver cópia na nuvem (conta Google), escolha explícita
//     obrigatória: só neste aparelho OU aparelho + nuvem;
//  2) digitar EXCLUIR para liberar o botão final.
//
// O que a exclusão NÃO apaga (de propósito):
//  - conta Google, nome online registrado e ranking da torre;
//  - os outros saves do aparelho;
//  - chaves globais compartilhadas entre saves (chaves de evento,
//    títulos, configurações, nome online): são do aparelho/conta,
//    não de um save só. Apagá-las quebraria o segundo save.
// O que apaga: a chave local entity_story_save_<nome>, o registro
// de sincronização daquele save (entity_cloud_sync_v1_*) para a
// sincronização automática não recriar/conflitar depois, e — só se
// o jogador escolher — o documento users/{uid}/saves/{saveId}.
// Se a nuvem recusar/falhar, NADA é apagado local (ordem segura).
// Excluir o save atual recarrega o jogo: sem recarregar, o
// progresso em memória (STORY_PROGRESS) ressuscitaria o save no
// próximo saveStoryProgress(). Antes de apagar, essa função é
// neutralizada. Sem save restante, cai no criar save e o tutorial
// guiado repete (estado do tutorial vive dentro do save).
// =================================================================
(function excluirSaveV303() {
    if (typeof window !== 'undefined' && window._excluirSaveV303) return;
    if (typeof window !== 'undefined') window._excluirSaveV303 = true;

    var PREFIXO = 'entity_story_save_';
    var CHAVE_ATUAL = 'entity_story_current_save';
    var PREFIXO_SYNC = 'entity_cloud_sync_v1_';

    // ---------- núcleo (testável em simulação) ----------
    function chaveDe(nome) { return PREFIXO + String(nome).toLowerCase().trim(); }

    function listarSaves(storage) {
        var out = [];
        var atual = null;
        try { atual = storage.getItem(CHAVE_ATUAL); } catch (e) {}
        for (var i = 0; i < storage.length; i++) {
            var key = storage.key(i);
            if (!key || key.indexOf(PREFIXO) !== 0) continue;
            var raw = storage.getItem(key);
            try {
                var d = JSON.parse(raw);
                var nome = d.saveName || key.slice(PREFIXO.length);
                out.push({ key: key, raw: raw, nome: nome, legivel: true,
                    atual: nome === atual,
                    ouro: typeof d.gold === 'number' ? d.gold : 0,
                    xp: typeof d.totalXP === 'number' ? d.totalXP : 0,
                    fases: Array.isArray(d.completedPhases) ? d.completedPhases.length : 0,
                    estrelas: d.starsByPhase ? Object.values(d.starsByPhase).reduce(function (a, b) { return a + (b || 0); }, 0) : 0,
                    criadoEm: d.createdAt || 0 });
            } catch (e) {
                out.push({ key: key, raw: raw, nome: key.slice(PREFIXO.length),
                    legivel: false, atual: key.slice(PREFIXO.length) === atual,
                    ouro: 0, xp: 0, fases: 0, estrelas: 0, criadoEm: 0 });
            }
        }
        out.sort(function (a, b) { return (b.atual - a.atual) || (b.criadoEm - a.criadoEm); });
        return out;
    }

    // Mesmo saveIdDe do conta-google.js (users/{uid}/saves/{id}).
    function saveIdDe(nome) {
        if (typeof window !== 'undefined' && window._contaGoogle && window._contaGoogle.saveIdDe) {
            try { return window._contaGoogle.saveIdDe(nome); } catch (e) {}
        }
        var base = String(nome).toLowerCase().trim().normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || 'save';
        var h = 0, t = String(nome).toLowerCase().trim();
        for (var i = 0; i < t.length; i++) h = ((h * 31) + t.charCodeAt(i)) >>> 0;
        return base.slice(0, 60) + '-' + h.toString(36);
    }

    // Tira o save dos registros de sincronização de TODAS as contas
    // já usadas neste aparelho: sem isso, recriar um save de mesmo
    // nome herdaria base de sync velha (conflito/recriação na nuvem).
    function limparRegistroSync(storage, nome) {
        var id = saveIdDe(nome), removidos = 0;
        var chaves = [];
        for (var i = 0; i < storage.length; i++) {
            var k = storage.key(i);
            if (k && k.indexOf(PREFIXO_SYNC) === 0) chaves.push(k);
        }
        chaves.forEach(function (k) {
            try {
                var reg = JSON.parse(storage.getItem(k));
                if (reg && reg.saves && reg.saves[id]) {
                    delete reg.saves[id];
                    storage.setItem(k, JSON.stringify(reg));
                    removidos++;
                }
            } catch (e) {}
        });
        return removidos;
    }

    // Apaga só o save local. Retorna o que aconteceu para a tela
    // decidir recarregar/trocar. Outros saves e globais intactos.
    function excluirLocal(storage, nome) {
        var antes = listarSaves(storage);
        var alvo = null;
        antes.forEach(function (s) { if (s.nome === nome) alvo = s; });
        if (!alvo) return { ok: false, motivo: 'nao-encontrado' };
        var eraAtual = alvo.atual;
        storage.removeItem(alvo.key);
        limparRegistroSync(storage, nome);
        var restantes = listarSaves(storage);
        var novoAtual = null;
        if (eraAtual) {
            if (restantes.length) {
                novoAtual = restantes[0].nome;
                storage.setItem(CHAVE_ATUAL, novoAtual);
            } else {
                storage.removeItem(CHAVE_ATUAL);
            }
        }
        return { ok: true, eraAtual: eraAtual, restantes: restantes.length, novoAtual: novoAtual };
    }

    function confirmacaoValida(texto) {
        var palavra = String(texto || '').trim().toUpperCase();
        return palavra === 'EXCLUIR' || palavra === 'DELETE';
    }

    // ---------- tela ----------
    var esc = function (s) {
        return (typeof window !== 'undefined' && typeof window.escapeHtmlEntidades === 'function')
            ? window.escapeHtmlEntidades(String(s == null ? '' : s))
            : String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
                return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
    };
    var aviso = function (msg) {
        if (typeof window.uiAviso === 'function') window.uiAviso(msg); else alert(window.traduzirEntidades ? window.traduzirEntidades(msg) : msg);
    };

    function css() {
        if (document.getElementById('excluirSaveCSS')) return;
        var s = document.createElement('style');
        s.id = 'excluirSaveCSS';
        s.textContent =
            '.excluir-save-card{margin-top:14px}' +
            '.excluir-save-linha{display:flex;gap:8px;align-items:center;justify-content:space-between;text-align:left;margin:6px 0;color:#e8dcc0;font-family:"EB Garamond",serif}' +
            '.excluir-save-btn{background:transparent;color:#e88;border:1px solid #8a3324;border-radius:6px;padding:8px 12px;font-family:Cinzel,serif;font-weight:700;font-size:.75rem;letter-spacing:1px;cursor:pointer;min-height:40px;flex:0 0 auto}' +
            '.excluir-save-btn:hover{background:rgba(160,40,25,.25)}' +
            '.story-save-item{position:relative}' +
            '.excluir-save-lixeira{position:absolute;right:8px;top:8px;background:transparent;border:1px solid #8a3324;border-radius:6px;color:#e88;cursor:pointer;padding:4px 8px;font-size:.85rem;line-height:1}' +
            '.excluir-save-overlay{position:fixed;inset:0;background:rgba(8,4,2,.82);z-index:99990;display:flex;align-items:center;justify-content:center;padding:16px}' +
            '.excluir-save-painel{background:#1d1208;border:2px solid #8a3324;border-radius:10px;max-width:480px;width:100%;max-height:92vh;overflow:auto;padding:22px;color:#e8dcc0;font-family:"EB Garamond",serif}' +
            '.excluir-save-painel h3{font-family:Cinzel,serif;color:#f0b9a8;margin:0 0 10px;letter-spacing:1px}' +
            '.excluir-save-resumo{background:rgba(0,0,0,.35);border:1px solid #6a5024;border-radius:8px;padding:10px 12px;margin:10px 0}' +
            '.excluir-save-opcao{display:flex;gap:8px;align-items:flex-start;text-align:left;margin:8px 0;cursor:pointer}' +
            '.excluir-save-opcao input{width:20px;height:20px;flex:0 0 auto;margin-top:2px}' +
            '.excluir-save-input{width:100%;box-sizing:border-box;padding:12px;border-radius:6px;border:2px solid #8a3324;background:#120a04;color:#fff;font-family:Cinzel,serif;letter-spacing:2px;text-align:center;font-size:1rem}' +
            '.excluir-save-acoes{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}' +
            '.excluir-save-final{background:#a02818;color:#fff;border:2px solid #e88;border-radius:6px;padding:12px 16px;font-family:Cinzel,serif;font-weight:700;cursor:pointer;min-height:44px}' +
            '.excluir-save-final:disabled{opacity:.4;cursor:not-allowed}' +
            '.excluir-save-neutro{background:transparent;color:#d9c89a;border:1px solid #6a5024;border-radius:6px;padding:12px 16px;font-family:Cinzel,serif;font-weight:700;cursor:pointer;min-height:44px}';
        document.head.appendChild(s);
    }

    function exportarBackupDoSave(save) {
        var globais = {};
        try {
            if (window._contaGoogle && window._contaGoogle.chavesGlobais) {
                globais = window._contaGoogle.chavesGlobais();
            }
        } catch (e) {}
        var pacote = { jogo: 'ENTIDADES: Confronto de Lendas', tipo: 'backup-save-individual',
            versao: 'v303', exportadoEm: new Date().toISOString(),
            save: save.legivel
                ? { nome: save.nome, chaveLocal: save.key, dados: JSON.parse(save.raw) }
                : { nome: save.nome, chaveLocal: save.key, ilegivel: true, dadosBrutos: save.raw },
            chavesGlobais: globais };
        var blob = new Blob([JSON.stringify(pacote, null, 2)], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'entidades-backup-' + String(save.nome).replace(/[^\w-]+/g, '_') +
            '-' + new Date().toISOString().slice(0, 10) + '.json';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
        aviso('Backup do save "' + save.nome + '" exportado. Guarde esse arquivo: ' +
            'é a única forma de recuperar depois de excluir.');
    }

    // Cópia na nuvem? Só existe com Google vinculado. Retorna
    // { estado: 'sem-google'|'sem-copia'|'com-copia'|'erro', uid }
    function verificarNuvem(nome) {
        return new Promise(function (resolve) {
            try {
                if (typeof firebase === 'undefined' || !firebase.auth || !firebase.firestore) {
                    return resolve({ estado: 'sem-google' });
                }
                var u = firebase.auth().currentUser;
                var google = u && u.providerData &&
                    u.providerData.some(function (p) { return p && p.providerId === 'google.com'; });
                if (!u || !google) return resolve({ estado: 'sem-google' });
                firebase.firestore().collection('users').doc(u.uid)
                    .collection('saves').doc(saveIdDe(nome)).get()
                    .then(function (doc) {
                        resolve({ estado: doc && doc.exists ? 'com-copia' : 'sem-copia', uid: u.uid });
                    })
                    .catch(function () { resolve({ estado: 'erro', uid: u.uid }); });
            } catch (e) { resolve({ estado: 'erro' }); }
        });
    }

    function apagarCopiaNuvem(uid, nome) {
        return firebase.firestore().collection('users').doc(uid)
            .collection('saves').doc(saveIdDe(nome)).delete();
    }

    var _aberto = false;
    function abrirExclusao(nome) {
        if (_aberto) return;
        var saves = listarSaves(localStorage);
        var save = null;
        saves.forEach(function (s) { if (s.nome === nome) save = s; });
        if (!save) { aviso('Save "' + nome + '" não encontrado neste aparelho.'); return; }
        _aberto = true;
        css();

        var overlay = document.createElement('div');
        overlay.className = 'excluir-save-overlay';
        overlay.id = 'excluirSaveOverlay';
        var criado = save.criadoEm
            ? new Date(save.criadoEm).toLocaleDateString(window.entidadesIdioma && window.entidadesIdioma() === 'en' ? 'en-US' : 'pt-BR') : 'data desconhecida';
        overlay.innerHTML =
            '<div class="excluir-save-painel" role="dialog" aria-modal="true">' +
            '<h3>🗑 EXCLUIR SAVE</h3>' +
            '<div class="excluir-save-resumo"><b>' + esc(save.nome) + '</b>' +
            (save.atual ? ' ● ATUAL' : '') + '<br>' +
            (save.legivel
                ? '⭐ ' + save.estrelas + ' · ' + save.fases + ' fase(s) · ' +
                  save.ouro + ' de ouro · ' + save.xp + ' XP<br>Criado em ' + criado
                : '⚠ Save ilegível neste aparelho (dados corrompidos).') +
            '</div>' +
            '<p>Excluir é <b>definitivo</b>: o progresso deste save some e ' +
            '<b>não tem como desfazer</b> pelo jogo.</p>' +
            '<p>Não serão apagados: sua conta Google, seu nome online, o ' +
            'ranking da torre nem os outros saves deste aparelho.</p>' +
            '<div class="excluir-save-acoes">' +
            '<button class="excluir-save-neutro" id="excluirSaveBackup">⬇ EXPORTAR BACKUP ANTES</button>' +
            '</div>' +
            '<div id="excluirSaveNuvem"><p>Verificando cópia na nuvem…</p></div>' +
            '<div class="excluir-save-acoes">' +
            '<button class="excluir-save-neutro" id="excluirSaveCancelar">CANCELAR</button>' +
            '<button class="excluir-save-final" id="excluirSaveContinuar" disabled>CONTINUAR</button>' +
            '</div></div>';
        document.body.appendChild(overlay);

        var fechar = function () { _aberto = false; overlay.remove(); };
        overlay.querySelector('#excluirSaveCancelar').onclick = fechar;
        overlay.querySelector('#excluirSaveBackup').onclick = function () {
            exportarBackupDoSave(save);
        };

        var escolhaNuvem = null; // 'local' | 'local+nuvem' | 'sem-copia'
        var uidNuvem = null;
        var btnContinuar = overlay.querySelector('#excluirSaveContinuar');
        var areaNuvem = overlay.querySelector('#excluirSaveNuvem');

        verificarNuvem(save.nome).then(function (r) {
            uidNuvem = r.uid || null;
            if (r.estado === 'com-copia') {
                areaNuvem.innerHTML =
                    '<p><b>Este save tem cópia na nuvem</b> (conta Google). ' +
                    'Escolha o que apagar:</p>' +
                    '<label class="excluir-save-opcao"><input type="radio" name="excluirNuvem" value="local">' +
                    '<span><b>Só neste aparelho</b> — a cópia da nuvem fica e pode ser baixada depois no perfil.</span></label>' +
                    '<label class="excluir-save-opcao"><input type="radio" name="excluirNuvem" value="local+nuvem">' +
                    '<span><b>Aparelho + nuvem</b> — apaga também a cópia da conta Google. Sem volta.</span></label>';
                areaNuvem.querySelectorAll('input[name="excluirNuvem"]').forEach(function (radio) {
                    radio.onchange = function () {
                        escolhaNuvem = radio.value;
                        btnContinuar.disabled = false;
                    };
                });
            } else if (r.estado === 'erro') {
                escolhaNuvem = 'local';
                areaNuvem.innerHTML = '<p>⚠ Não consegui verificar a nuvem agora ' +
                    '(sem internet?). Se houver cópia lá, ela <b>continua na nuvem</b> ' +
                    'e pode ser baixada depois. Aqui só apaga neste aparelho.</p>';
                btnContinuar.disabled = false;
            } else {
                escolhaNuvem = 'sem-copia';
                areaNuvem.innerHTML = '<p>Sem cópia deste save na nuvem: ' +
                    'excluir aqui apaga de vez.</p>';
                btnContinuar.disabled = false;
            }
        });

        btnContinuar.onclick = function () {
            if (!escolhaNuvem) return;
            var painel = overlay.querySelector('.excluir-save-painel');
            painel.innerHTML =
                '<h3>⚠ ÚLTIMA CONFIRMAÇÃO</h3>' +
                '<p>Você vai excluir o save <b>' + esc(save.nome) + '</b>' +
                (escolhaNuvem === 'local+nuvem'
                    ? ' <b>neste aparelho e na nuvem</b>.'
                    : ' <b>neste aparelho</b>.') +
                ' Isso não tem volta.</p>' +
                '<p>Para confirmar, digite <b>EXCLUIR</b> abaixo:</p>' +
                '<input class="excluir-save-input" id="excluirSaveDigitado" ' +
                'placeholder="EXCLUIR" autocomplete="off" autocapitalize="characters">' +
                '<div class="excluir-save-acoes">' +
                '<button class="excluir-save-neutro" id="excluirSaveVoltar">VOLTAR</button>' +
                '<button class="excluir-save-final" id="excluirSaveFinal" disabled>EXCLUIR DEFINITIVAMENTE</button>' +
                '</div>';
            var input = painel.querySelector('#excluirSaveDigitado');
            var btnFinal = painel.querySelector('#excluirSaveFinal');
            input.focus();
            input.oninput = function () {
                btnFinal.disabled = !confirmacaoValida(input.value);
            };
            painel.querySelector('#excluirSaveVoltar').onclick = fechar;
            btnFinal.onclick = function () {
                if (!confirmacaoValida(input.value)) return;
                btnFinal.disabled = true;
                btnFinal.textContent = 'EXCLUINDO…';
                executar(save, escolhaNuvem, uidNuvem, fechar, function (erro) {
                    btnFinal.disabled = false;
                    btnFinal.textContent = 'EXCLUIR DEFINITIVAMENTE';
                    aviso(erro);
                });
            };
        };
    }

    function executar(save, escolhaNuvem, uidNuvem, fechar, falhou) {
        var apagarLocal = function () {
            // Neutraliza o autosave: sem isso, qualquer
            // saveStoryProgress() antes do recarregar recria o save.
            try { window.saveStoryProgress = function () {}; } catch (e) {}
            var r = excluirLocal(localStorage, save.nome);
            fechar();
            if (!r.ok) { aviso('Save não encontrado. Nada foi apagado.'); return; }
            if (r.eraAtual) {
                aviso(r.restantes
                    ? 'Save "' + save.nome + '" excluído. Recarregando com o save "' + r.novoAtual + '".'
                    : 'Save "' + save.nome + '" excluído. Recarregando para criar um novo save.');
                setTimeout(function () { window.location.reload(); }, 900);
            } else {
                aviso('Save "' + save.nome + '" excluído deste aparelho' +
                    (escolhaNuvem === 'local+nuvem' ? ' e da nuvem.' : '.'));
                _assinaturaCard = null;
                injetar();
                var modal = document.getElementById('storySaveNameModal');
                if (modal && typeof window.changeStorySave === 'function') {
                    modal.remove();
                    window.changeStorySave();
                }
            }
        };
        if (escolhaNuvem === 'local+nuvem') {
            // Nuvem primeiro: se falhar, nada apaga local.
            apagarCopiaNuvem(uidNuvem, save.nome)
                .then(apagarLocal)
                .catch(function () {
                    falhou('A nuvem recusou apagar a cópia (sem internet ou permissão). ' +
                        'Nada foi apagado, nem neste aparelho. Tente de novo com internet.');
                });
        } else {
            apagarLocal();
        }
    }

    // ---------- injeção: perfil + modal de seleção ----------
    var _assinaturaCard = null;
    function injetar() {
        css();
        // Modal de seleção/troca de save: lixeira em cada item.
        var itens = document.querySelectorAll('#storySaveNameModal .story-save-item');
        if (itens.length) {
            var saves = listarSaves(localStorage);
            itens.forEach(function (item, i) {
                if (item.querySelector('.excluir-save-lixeira')) return;
                var s = saves[i];
                if (!s) return;
                var b = document.createElement('button');
                b.className = 'excluir-save-lixeira';
                b.type = 'button';
                b.title = 'Excluir o save ' + s.nome;
                b.setAttribute('aria-label', 'Excluir o save ' + s.nome);
                b.textContent = '🗑';
                b.onclick = function (ev) {
                    ev.stopPropagation();
                    ev.preventDefault();
                    abrirExclusao(s.nome);
                };
                item.appendChild(b);
            });
        }
        // Perfil: card próprio na grade de seções.
        var grid = document.querySelector('#storyScreen .profile-sections-grid');
        if (!grid || !grid.getClientRects || !grid.getClientRects().length) return;
        var lista = listarSaves(localStorage);
        var assinatura = lista.map(function (s) {
            return s.nome + (s.atual ? '*' : '');
        }).join('|');
        var card = document.getElementById('excluirSaveCard');
        if (card && assinatura === _assinaturaCard) return;
        _assinaturaCard = assinatura;
        if (!card) {
            card = document.createElement('div');
            card.className = 'profile-section-card excluir-save-card';
            card.id = 'excluirSaveCard';
            grid.appendChild(card);
        }
        card.innerHTML =
            '<h3 style="font-family:Cinzel,serif;color:#f0b9a8;margin-top:0">🗑 EXCLUIR SAVE</h3>' +
            '<p style="color:#d9c89a;font-family:\'EB Garamond\',serif">Apaga um save deste ' +
            'aparelho, com confirmação reforçada e opção de backup antes. Conta Google, ' +
            'nome online e os outros saves não são afetados.</p>' +
            (lista.length ? lista.map(function (s) {
                return '<div class="excluir-save-linha"><span><b>' + esc(s.nome) + '</b>' +
                    (s.atual ? ' ● ATUAL' : '') + '<br><small>⭐ ' + s.estrelas +
                    ' · ' + s.fases + ' fase(s) · ' + s.ouro + ' de ouro</small></span>' +
                    '<button class="excluir-save-btn" data-excluir-save="' + esc(s.nome) +
                    '">EXCLUIR</button></div>';
            }).join('') : '<p style="color:#d9c89a">Nenhum save neste aparelho.</p>');
        card.querySelectorAll('[data-excluir-save]').forEach(function (b) {
            b.onclick = function () { abrirExclusao(b.getAttribute('data-excluir-save')); };
        });
    }

    if (typeof document !== 'undefined') {
        var obs = new MutationObserver(function () { try { injetar(); } catch (e) {} });
        var start = function () {
            if (document.body) obs.observe(document.body, { childList: true, subtree: true });
            try { injetar(); } catch (e) {}
        };
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
        else start();
    }

    if (typeof window !== 'undefined') {
        window.ExcluirSave = { abrir: abrirExclusao, listar: function () { return listarSaves(localStorage); },
            _test: { listarSaves: listarSaves, excluirLocal: excluirLocal,
                limparRegistroSync: limparRegistroSync, saveIdDe: saveIdDe,
                confirmacaoValida: confirmacaoValida, chaveDe: chaveDe } };
    }
})();
