/* =================================================================
 * skins.js — V280 — Sistema de skins dos heróis (Samaúma)
 * -----------------------------------------------------------------
 * O QUE FAZ
 *   • Catálogo de skins por herói (27 heróis). A arte da Samaúma é
 *     PLACEHOLDER a aprovar: enquanto o sprite estiver vazio em
 *     A_SKINS (assets.js), o jogo mostra o sprite ORIGINAL.
 *   • Desbloqueio/equipar persistidos no save (STORY_PROGRESS.skins),
 *     sem quebrar save antigo: campo novo, criado/saneado na leitura.
 *     Save na nuvem (conta-google.js) sobe o JSON inteiro, então as
 *     skins acompanham automaticamente — nada a fazer no Firebase.
 *   • Botão "🎨 Skin" no card de cada herói desbloqueado da OCA,
 *     abrindo painel Original × Samaúma (equipar/desequipar).
 *   • Skin equipada reflete na OCA, no painel de detalhes do herói e
 *     na batalha SOLO (atos/eventos/raid solo/nações): token no
 *     tabuleiro + card de status. Só troca o <img> já renderizado;
 *     NUNCA muta SPRITES/SPRITES_STORY (mutar vazaria a skin para o
 *     parceiro de mesmo herói, para outro save e para o PvP).
 *   • Coop/PvP: NÃO aplicado nesta versão (ver LEIA-ME). O retrato da
 *     sala não carrega skin; aplicar só localmente faria cada cliente
 *     ver uma coisa. Paridade exige campo novo no retrato + replay.
 *
 * API PARA A TORRE (não implementa a torre)
 *   window.skinsRecompensarTorreMarco(heroisUsados)
 *   window.skinsRecompensarTorreRanking(heroisUsados)
 *   window.skinsRecompensarTorre({ heroisUsados, tipo, skinId, origem })
 *     → { desbloqueadas:[{heroClass,skinId}], jaTinham:[...], invalidos:[...] }
 *   Idempotente: chamar de novo não duplica nem apaga equipada.
 *   heroisUsados aceita className ('Tupa'), displayName ('Tupã') ou
 *   spriteKey ('heroi_Kanarott').
 *
 * API GERAL
 *   window.SKINS_CATALOGO / window.skinsCatalogo()
 *   window.skinsListar(heroClass)
 *   window.skinsDesbloqueada(heroClass, skinId)
 *   window.skinsEquipada(heroClass)            → skinId | null
 *   window.skinsEquipar(heroClass, skinId|null)→ bool (null = original)
 *   window.skinsDesbloquear(heroClass, skinId, origem)
 *   window.getHeroSpriteURL(heroClass)         → skin c/ arte ou original
 *   window.skinsAbrirPainel(heroClass)
 *
 * SAVE (STORY_PROGRESS.skins)
 *   { v:1,
 *     desbloqueadas:{ 'Tupa':['samauma'] },
 *     equipadas:{ 'Tupa':'samauma' },
 *     historico:[{heroClass,skinId,origem,em}] }
 *   Ids desconhecidos (skin de versão futura) são PRESERVADOS no save
 *   e só ignorados na resolução visual — voltar de versão não apaga.
 * ================================================================= */
(function () {
    'use strict';
    var RAIZ = (typeof window !== 'undefined') ? window : globalThis;
    if (RAIZ._skinsV280) return;
    RAIZ._skinsV280 = true;

    // ---------------------------------------------------------------
    // Catálogo — fonte soberana é A_SKINS em assets.js; este fallback
    // idêntico só entra se assets.js não tiver carregado (ex.: teste).
    // ---------------------------------------------------------------
    var HEROIS_27 = [
        'Tupa', 'Sume', 'Caipora', 'Kanarott', 'Teperesik', 'Eru',
        'Anduré', 'Mãe da Mata', 'Pajé Anhanguera', 'Juruá', 'Araci',
        'Bicho Folharal', 'Tapyra-Yawara', 'Curupira',
        'Kianumanka-Manã', 'Anhanga-Mirim', 'Matinta Pereira', 'Naiá',
        'Kuatí', 'Caboclo d Água', 'Tupinambá', 'Mbaraká',
        'Mãe-do-Ouro', 'Pajé-Açu', 'Negrinho do Pastoreio', 'Rudá', 'Abya'
    ];
    // Apelidos históricos → className canônico
    var ALIASES = {
        "Tapyra'yawara": 'Tapyra-Yawara',
        'Caboclo dágua': 'Caboclo d Água',
        "Caboclo d'Água": 'Caboclo d Água',
        'Tupã': 'Tupa', 'Sumé': 'Sume'
    };

    function catalogoFallback() {
        var sprites = {};
        HEROIS_27.forEach(function (h) { sprites[h] = ''; });
        return {
            samauma: {
                id: 'samauma',
                nome: 'Samaúma',
                descricao: 'Vestimenta da grande mãe da mata: raízes, copa e luz filtrada.',
                arteStatus: 'placeholder', // arte a aprovar; sprite vazio = original
                sprites: sprites
            }
        };
    }
    function catalogo() {
        var a = RAIZ.A_SKINS;
        if (a && typeof a === 'object' && Object.keys(a).length) return a;
        return catalogoFallback();
    }

    // ---------------------------------------------------------------
    // Acesso seguro às globais do jogo
    // ---------------------------------------------------------------
    function progresso() {
        try { if (typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS) return STORY_PROGRESS; } catch (e) {}
        return RAIZ.STORY_PROGRESS || null;
    }
    function classes() {
        try { if (typeof STORY_HERO_CLASSES !== 'undefined' && STORY_HERO_CLASSES) return STORY_HERO_CLASSES; } catch (e) {}
        return RAIZ.STORY_HERO_CLASSES || {};
    }
    function salvar() {
        try { if (typeof saveStoryProgress === 'function') { saveStoryProgress(); return; } } catch (e) {}
        try { if (typeof RAIZ.saveStoryProgress === 'function') RAIZ.saveStoryProgress(); } catch (e) {}
    }
    function aviso(titulo, texto, icone) {
        try { if (typeof showToast === 'function') { showToast(titulo, texto, icone || '🎨'); return; } } catch (e) {}
        try { if (typeof RAIZ.showToast === 'function') RAIZ.showToast(titulo, texto, icone || '🎨'); } catch (e) {}
    }

    // Resolve className/displayName/spriteKey/apelido → className ou null
    function resolverHeroi(hero) {
        if (!hero || typeof hero !== 'string') return null;
        var nome = hero.trim();
        if (!nome) return null;
        if (ALIASES[nome]) nome = ALIASES[nome];
        var hc = classes();
        if (hc[nome]) return nome;
        var chaves = Object.keys(hc);
        for (var i = 0; i < chaves.length; i++) {
            var h = hc[chaves[i]];
            if (h && (h.displayName === nome || h.spriteKey === nome || h.className === nome)) {
                return h.className || chaves[i];
            }
        }
        // Sem STORY_HERO_CLASSES (teste/cedo demais): aceita os 27 conhecidos
        if (HEROIS_27.indexOf(nome) !== -1) return nome;
        return null;
    }
    function nomeExibicao(heroClass) {
        var h = classes()[heroClass];
        return (h && h.displayName) || heroClass;
    }

    // ---------------------------------------------------------------
    // Save: cria/saneia STORY_PROGRESS.skins sem tocar no resto.
    // Save antigo (sem o campo) ganha o padrão; campo corrompido é
    // reconstruído; ids futuros desconhecidos são preservados.
    // ---------------------------------------------------------------
    function garantirSkins() {
        var p = progresso();
        if (!p) return null;
        var s = p.skins;
        if (!s || typeof s !== 'object' || Array.isArray(s)) s = {};
        if (!s.desbloqueadas || typeof s.desbloqueadas !== 'object' || Array.isArray(s.desbloqueadas)) s.desbloqueadas = {};
        if (!s.equipadas || typeof s.equipadas !== 'object' || Array.isArray(s.equipadas)) s.equipadas = {};
        if (!Array.isArray(s.historico)) s.historico = [];
        s.v = 1;

        Object.keys(s.desbloqueadas).forEach(function (hero) {
            var lista = s.desbloqueadas[hero];
            if (!Array.isArray(lista)) { delete s.desbloqueadas[hero]; return; }
            var limpa = [];
            lista.forEach(function (id) {
                if (typeof id === 'string' && id && limpa.indexOf(id) === -1) limpa.push(id);
            });
            if (limpa.length) s.desbloqueadas[hero] = limpa;
            else delete s.desbloqueadas[hero];
        });
        Object.keys(s.equipadas).forEach(function (hero) {
            var id = s.equipadas[hero];
            var desbloqueadas = s.desbloqueadas[hero] || [];
            // Equipada sem desbloqueio (save editado/corrompido) volta ao original.
            if (typeof id !== 'string' || !id || desbloqueadas.indexOf(id) === -1) {
                delete s.equipadas[hero];
            }
        });
        s.historico = s.historico.filter(function (h) {
            return h && typeof h === 'object' && typeof h.heroClass === 'string' && typeof h.skinId === 'string';
        }).slice(-200);

        p.skins = s;
        return s;
    }

    function skinExiste(skinId) {
        return !!(skinId && catalogo()[skinId]);
    }
    function desbloqueada(hero, skinId) {
        var heroClass = resolverHeroi(hero);
        var s = garantirSkins();
        if (!heroClass || !s || !skinId) return false;
        return (s.desbloqueadas[heroClass] || []).indexOf(skinId) !== -1;
    }
    function equipada(hero) {
        var heroClass = resolverHeroi(hero);
        var s = garantirSkins();
        if (!heroClass || !s) return null;
        var id = s.equipadas[heroClass] || null;
        // Skin futura desconhecida nesta versão: mantém no save, mas
        // visualmente vale o original (não finge que equipou).
        return (id && skinExiste(id)) ? id : null;
    }

    function desbloquear(hero, skinId, origem) {
        var heroClass = resolverHeroi(hero);
        skinId = skinId || 'samauma';
        if (!heroClass) return { ok: false, nova: false, motivo: 'heroi-desconhecido', hero: hero, skinId: skinId };
        if (!skinExiste(skinId)) return { ok: false, nova: false, motivo: 'skin-desconhecida', heroClass: heroClass, skinId: skinId };
        var s = garantirSkins();
        if (!s) return { ok: false, nova: false, motivo: 'sem-save', heroClass: heroClass, skinId: skinId };
        if (!s.desbloqueadas[heroClass]) s.desbloqueadas[heroClass] = [];
        if (s.desbloqueadas[heroClass].indexOf(skinId) !== -1) {
            return { ok: true, nova: false, heroClass: heroClass, skinId: skinId };
        }
        s.desbloqueadas[heroClass].push(skinId);
        s.historico.push({
            heroClass: heroClass, skinId: skinId,
            origem: (typeof origem === 'string' && origem) ? origem : 'manual',
            em: Date.now()
        });
        s.historico = s.historico.slice(-200);
        salvar();
        return { ok: true, nova: true, heroClass: heroClass, skinId: skinId };
    }

    function equipar(hero, skinId) {
        var heroClass = resolverHeroi(hero);
        if (!heroClass) return false;
        var s = garantirSkins();
        if (!s) return false;
        if (skinId === null || skinId === undefined || skinId === '' || skinId === 'original') {
            delete s.equipadas[heroClass];
            salvar();
            reaplicarTudo();
            return true;
        }
        if (!skinExiste(skinId) || !desbloqueada(heroClass, skinId)) return false;
        s.equipadas[heroClass] = skinId;
        salvar();
        reaplicarTudo();
        return true;
    }

    // Recompensa da torre: marco (andar 30 semanal / marcos da livre) e
    // ranking desbloqueiam a skin dos heróis usados na run. A torre
    // chama isto ao fechar a recompensa; aqui só desbloqueia (equipar
    // continua escolha do jogador na OCA).
    function recompensarTorre(opcoes) {
        opcoes = opcoes || {};
        var herois = Array.isArray(opcoes.heroisUsados) ? opcoes.heroisUsados
            : (Array.isArray(opcoes.herois) ? opcoes.herois : []);
        var tipo = (opcoes.tipo === 'ranking') ? 'ranking' : 'marco';
        var skinId = opcoes.skinId || 'samauma';
        var origem = opcoes.origem || ('torre-' + tipo);
        var resultado = { desbloqueadas: [], jaTinham: [], invalidos: [] };
        var vistos = {};
        herois.forEach(function (hero) {
            var heroClass = resolverHeroi(hero);
            if (!heroClass) { resultado.invalidos.push(hero); return; }
            if (vistos[heroClass]) return;
            vistos[heroClass] = true;
            var r = desbloquear(heroClass, skinId, origem);
            if (!r.ok) resultado.invalidos.push(hero);
            else if (r.nova) resultado.desbloqueadas.push({ heroClass: heroClass, skinId: skinId });
            else resultado.jaTinham.push({ heroClass: heroClass, skinId: skinId });
        });
        if (resultado.desbloqueadas.length) {
            var nomes = resultado.desbloqueadas.map(function (d) { return nomeExibicao(d.heroClass); }).join(', ');
            var skin = catalogo()[skinId];
            aviso('🎨 SKIN DESBLOQUEADA',
                'Skin ' + ((skin && skin.nome) || skinId) + ' para: ' + nomes + '. Equipe na OCA.', '🎨');
            reaplicarTudo();
        }
        return resultado;
    }

    // ---------------------------------------------------------------
    // Resolução visual: skin equipada COM arte > sprite original.
    // ---------------------------------------------------------------
    function spriteOriginal(heroClass) {
        var h = classes()[heroClass] || {};
        try {
            if (h.spriteKey && typeof SPRITES_STORY !== 'undefined' && SPRITES_STORY[h.spriteKey]) {
                return SPRITES_STORY[h.spriteKey];
            }
        } catch (e) {}
        try {
            if (typeof SPRITES !== 'undefined' && SPRITES[heroClass]) return SPRITES[heroClass];
        } catch (e) {}
        if (RAIZ.SPRITES_STORY && h.spriteKey && RAIZ.SPRITES_STORY[h.spriteKey]) return RAIZ.SPRITES_STORY[h.spriteKey];
        if (RAIZ.SPRITES && RAIZ.SPRITES[heroClass]) return RAIZ.SPRITES[heroClass];
        return '';
    }
    function spriteDaSkin(heroClass, skinId) {
        var skin = catalogo()[skinId];
        var url = skin && skin.sprites ? skin.sprites[heroClass] : '';
        return (typeof url === 'string' && url.trim() !== '') ? url : '';
    }
    function getHeroSpriteURL(hero) {
        var heroClass = resolverHeroi(hero);
        if (!heroClass) return '';
        var skinId = equipada(heroClass);
        if (skinId) {
            var url = spriteDaSkin(heroClass, skinId);
            if (url) return url; // placeholder (vazio) cai no original
        }
        return spriteOriginal(heroClass);
    }
    function listar(hero) {
        var heroClass = resolverHeroi(hero);
        if (!heroClass) return [];
        var cat = catalogo();
        return Object.keys(cat).map(function (skinId) {
            var skin = cat[skinId] || {};
            return {
                skinId: skinId,
                nome: skin.nome || skinId,
                descricao: skin.descricao || '',
                arteStatus: skin.arteStatus || (spriteDaSkin(heroClass, skinId) ? 'pronta' : 'placeholder'),
                temArte: !!spriteDaSkin(heroClass, skinId),
                desbloqueada: desbloqueada(heroClass, skinId),
                equipada: equipada(heroClass) === skinId
            };
        });
    }

    // ---------------------------------------------------------------
    // DOM (só navegador) — pós-processa o que já foi renderizado,
    // no mesmo padrão de auras-tematicas.js / encantos-tematicos.js.
    // ---------------------------------------------------------------
    var temDOM = (typeof document !== 'undefined');
    function esc(txt) {
        return String(txt == null ? '' : txt)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function injetarCSS() {
        if (!temDOM || document.getElementById('skinsV280CSS')) return;
        var style = document.createElement('style');
        style.id = 'skinsV280CSS';
        style.textContent = [
            // V293: botão absoluto no canto INFERIOR DIREITO do card
            // (pedido do Jonatan: lá não afeta nada). No rodapé no
            // fluxo (v292) cobria parcialmente o bônus/nível; no canto
            // superior esquerdo (antes) ficava embaixo do "?" e do
            // equipamento. padding-bottom no card reserva o respiro
            // p/ nível/XP e badge não ficarem embaixo do botão.
            '.skin-btn-oca{position:absolute;right:8px;bottom:8px;z-index:11;display:block;margin:0;',
            'background:rgba(20,40,24,.92);color:#b7e4a8;border:1px solid #4a7c3a;',
            'border-radius:8px;padding:5px 12px;font-size:.78rem;font-weight:700;',
            'cursor:pointer;line-height:1.2}',
            '.skin-btn-oca:hover{background:rgba(34,64,38,.95)}',
            '.story-hero-card{position:relative;padding-bottom:44px}',
            '.skin-badge-oca{display:block;margin-top:4px;font-size:.68rem;color:#9ccc7a;letter-spacing:.4px}',
            '.skin-overlay{position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:10050;',
            'display:flex;align-items:center;justify-content:center;padding:16px}',
            '.skin-painel{background:#16240f;border:2px solid #4a7c3a;border-radius:14px;',
            'max-width:420px;width:100%;max-height:88vh;overflow:auto;padding:18px;color:#e8f0d8;',
            'box-shadow:0 12px 40px rgba(0,0,0,.7)}',
            '.skin-painel h2{margin:0 0 4px;font-size:1.15rem;color:#cfe8a8}',
            '.skin-painel .skin-sub{margin:0 0 14px;font-size:.85rem;color:#a9bd8f}',
            '.skin-opcao{display:flex;gap:12px;align-items:center;border:1px solid #35502a;',
            'border-radius:10px;padding:10px;margin-bottom:10px;background:rgba(255,255,255,.03)}',
            '.skin-opcao.ativa{border-color:#8bc34a;background:rgba(139,195,74,.12)}',
            '.skin-opcao img{width:64px;height:64px;object-fit:contain;flex:0 0 auto}',
            '.skin-opcao .skin-info{flex:1;min-width:0}',
            '.skin-opcao .skin-nome{font-weight:700}',
            '.skin-opcao .skin-desc{font-size:.8rem;color:#b9c9a3;margin-top:2px}',
            '.skin-opcao button{background:#2e5b22;color:#eaffdd;border:1px solid #5c9440;',
            'border-radius:8px;padding:7px 12px;font-weight:700;cursor:pointer;flex:0 0 auto}',
            '.skin-opcao button[disabled]{opacity:.45;cursor:default}',
            '.skin-fechar{width:100%;margin-top:4px;background:transparent;color:#cfe8a8;',
            'border:1px solid #4a7c3a;border-radius:8px;padding:9px;font-weight:700;cursor:pointer}'
        ].join('');
        document.head.appendChild(style);
    }

    function trocarImg(img, heroClass) {
        if (!img || img.tagName !== 'IMG') return;
        var url = getHeroSpriteURL(heroClass);
        if (!url) return;
        if (img.getAttribute('src') === url) return;
        var original = spriteOriginal(heroClass);
        img.onerror = function () {
            // Arte da skin falhou ao baixar: volta ao original, sem quebrar.
            img.onerror = null;
            if (original && img.getAttribute('src') !== original) img.src = original;
        };
        img.src = url;
    }

    function aplicarOca() {
        if (!temDOM) return;
        injetarCSS();
        document.querySelectorAll('.story-hero-card').forEach(function (card) {
            if (card.classList.contains('locked')) return;
            var attr = card.getAttribute('onclick') || '';
            var m = attr.match(/toggleHeroSelection\('((?:\\'|[^'])*)'\)/);
            if (!m) return;
            var heroClass = resolverHeroi(m[1].replace(/\\'/g, "'"));
            if (!heroClass) return;
            trocarImg(card.querySelector('.story-hero-sprite'), heroClass);

            var skinId = equipada(heroClass);
            var badge = card.querySelector('.skin-badge-oca');
            if (skinId) {
                var skin = catalogo()[skinId] || {};
                var texto = '🎨 ' + (skin.nome || skinId) +
                    (spriteDaSkin(heroClass, skinId) ? '' : ' (arte a aprovar)');
                if (!badge) {
                    badge = document.createElement('span');
                    badge.className = 'skin-badge-oca';
                    card.appendChild(badge);
                }
                badge.textContent = texto;
            } else if (badge) {
                badge.remove();
            }

            if (!card.querySelector('.skin-btn-oca')) {
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'skin-btn-oca';
                btn.textContent = '🎨 Skin';
                btn.title = 'Trocar skin de ' + nomeExibicao(heroClass);
                btn.onclick = function (e) {
                    e.stopPropagation();
                    e.preventDefault();
                    abrirPainel(heroClass);
                };
                card.appendChild(btn);
            }
        });
    }

    function emOnline() {
        return !!(RAIZ._coopMode || RAIZ._pvpMode);
    }
    function emBatalhaSolo() {
        if (emOnline()) return false;
        return !!(RAIZ._storyMode || RAIZ._eventoAtivo || RAIZ._raidMode ||
            (RAIZ._nacaoBatalha && RAIZ._nacaoBatalha.ativa));
    }
    // V306: troca p/ a skin EXPLÍCITA (do retrato online), sem ler o
    // meu save. skinId null = sprite original do dono.
    function trocarImgSkin(img, heroClass, skinId) {
        if (!img || img.tagName !== 'IMG') return;
        var url = spriteDaSkin(heroClass, skinId) || spriteOriginal(heroClass);
        if (!url || img.getAttribute('src') === url) return;
        var original = spriteOriginal(heroClass);
        img.onerror = function () {
            img.onerror = null;
            if (original && img.getAttribute('src') !== original) img.src = original;
        };
        img.src = url;
    }

    function aplicarBatalha() {
        if (!temDOM) return;
        var online = emOnline();
        if (!online && !emBatalhaSolo()) return;
        var lista = [];
        try { if (typeof players !== 'undefined' && Array.isArray(players)) lista = players; } catch (e) {}
        if (!lista.length && Array.isArray(RAIZ.players)) lista = RAIZ.players;
        lista.forEach(function (p) {
            if (!p || p.dead || !p.class) return;
            var img = document.getElementById('imgP' + p.id);
            // Online: skin do DONO (retrato _skinSync), nunca a minha.
            if (online) trocarImgSkin(img, p.class, p._skinSync || null);
            else trocarImg(img, p.class);
        });
        document.querySelectorAll('.hero-status-sprite').forEach(function (img, i) {
            if (!lista[i] || !lista[i].class) return;
            if (online) trocarImgSkin(img, lista[i].class, lista[i]._skinSync || null);
            else trocarImg(img, lista[i].class);
        });
    }

    function reaplicarTudo() {
        if (!temDOM) return;
        try { aplicarOca(); } catch (e) {}
        try { aplicarBatalha(); } catch (e) {}
    }

    function fecharPainel() {
        if (!temDOM) return;
        var el = document.getElementById('skinPainelOverlay');
        if (el) el.remove();
    }
    function abrirPainel(hero) {
        var heroClass = resolverHeroi(hero);
        if (!temDOM || !heroClass) return false;
        injetarCSS();
        fecharPainel();
        var atual = equipada(heroClass);
        var original = spriteOriginal(heroClass);

        var opcoes = [{
            skinId: null, nome: 'Original', descricao: 'Sprite clássico do herói.',
            img: original, desbloqueada: true, ativa: !atual, rotulo: !atual ? 'EM USO' : 'USAR'
        }];
        listar(heroClass).forEach(function (s) {
            opcoes.push({
                skinId: s.skinId,
                nome: s.nome,
                descricao: s.desbloqueada
                    ? (s.descricao + (s.temArte ? '' : ' Arte a aprovar — por enquanto mostra o sprite original.'))
                    : 'Bloqueada. Recompensa da Torre: feche o marco ou fique no ranking com este herói na dupla.',
                img: spriteDaSkin(heroClass, s.skinId) || original,
                desbloqueada: s.desbloqueada,
                ativa: atual === s.skinId,
                rotulo: !s.desbloqueada ? '🔒' : (atual === s.skinId ? 'EM USO' : 'EQUIPAR')
            });
        });

        var overlay = document.createElement('div');
        overlay.id = 'skinPainelOverlay';
        overlay.className = 'skin-overlay';
        overlay.onclick = function (e) { if (e.target === overlay) fecharPainel(); };

        var painel = document.createElement('div');
        painel.className = 'skin-painel';
        var html = '<h2>🎨 Skins — ' + esc(nomeExibicao(heroClass)) + '</h2>' +
            '<p class="skin-sub">Skin é só visual: não muda HP, ATK, elemento nem skills.</p>';
        opcoes.forEach(function (op, i) {
            html += '<div class="skin-opcao' + (op.ativa ? ' ativa' : '') + '">' +
                (op.img ? '<img src="' + esc(op.img) + '" alt="' + esc(op.nome) + '">' : '') +
                '<div class="skin-info"><div class="skin-nome">' + esc(op.nome) + '</div>' +
                '<div class="skin-desc">' + esc(op.descricao) + '</div></div>' +
                '<button type="button" data-skin-opcao="' + i + '"' +
                ((op.ativa || !op.desbloqueada) ? ' disabled' : '') + '>' + esc(op.rotulo) + '</button></div>';
        });
        html += '<button type="button" class="skin-fechar">FECHAR</button>';
        painel.innerHTML = html;
        painel.querySelector('.skin-fechar').onclick = fecharPainel;
        painel.querySelectorAll('[data-skin-opcao]').forEach(function (btn) {
            btn.onclick = function () {
                var op = opcoes[Number(btn.getAttribute('data-skin-opcao'))];
                if (equipar(heroClass, op.skinId)) {
                    aviso('🎨 SKIN', nomeExibicao(heroClass) + ': ' + op.nome + ' em uso.', '🎨');
                    abrirPainel(heroClass); // redesenha com o novo "EM USO"
                }
            };
        });
        overlay.appendChild(painel);
        document.body.appendChild(overlay);
        return true;
    }

    function instalarHook(nome, fn) {
        if (!temDOM) return;
        var orig = RAIZ[nome];
        if (typeof orig !== 'function' || orig._skinsHookV280) return;
        RAIZ[nome] = function () {
            var args = Array.prototype.slice.call(arguments);
            var r = orig.apply(this, args);
            setTimeout(function () { try { fn.apply(null, args); } catch (e) {} }, 40);
            return r;
        };
        RAIZ[nome]._skinsHookV280 = true;
    }
    function instalarHooks() {
        instalarHook('renderOcaScreenFiltered', aplicarOca);
        instalarHook('renderOcaScreen', aplicarOca);
        instalarHook('updateHeroCard', aplicarBatalha);
        instalarHook('updateAllSpriteDirections', aplicarBatalha);
        instalarHook('openHeroDetails', function (heroClass) {
            var resolvido = resolverHeroi(heroClass);
            if (resolvido) trocarImg(document.querySelector('.hero-details-sprite'), resolvido);
        });
    }

    // ---------------------------------------------------------------
    // API pública
    // ---------------------------------------------------------------
    RAIZ.SKINS_CATALOGO = catalogo();
    RAIZ.skinsCatalogo = catalogo;
    RAIZ.skinsHerois = HEROIS_27.slice();
    RAIZ.skinsResolverHeroi = resolverHeroi;
    RAIZ.skinsGarantir = garantirSkins;
    RAIZ.skinsListar = listar;
    RAIZ.skinsDesbloqueada = desbloqueada;
    RAIZ.skinsEquipada = equipada;
    RAIZ.skinsSpriteDaSkin = spriteDaSkin;
    RAIZ.skinsSpriteOriginal = spriteOriginal;
    RAIZ.skinsEquipar = equipar;
    RAIZ.skinsDesbloquear = desbloquear;
    RAIZ.skinsRecompensarTorre = recompensarTorre;
    RAIZ.skinsRecompensarTorreMarco = function (heroisUsados, skinId) {
        return recompensarTorre({ heroisUsados: heroisUsados, tipo: 'marco', skinId: skinId });
    };
    RAIZ.skinsRecompensarTorreRanking = function (heroisUsados, skinId) {
        return recompensarTorre({ heroisUsados: heroisUsados, tipo: 'ranking', skinId: skinId });
    };
    RAIZ.getHeroSpriteURL = getHeroSpriteURL;
    RAIZ.skinsAbrirPainel = abrirPainel;
    RAIZ.skinsFecharPainel = fecharPainel;
    RAIZ.skinsReaplicar = reaplicarTudo;

    if (temDOM) {
        instalarHooks();
        setTimeout(reaplicarTudo, 180);
    }
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = {
            catalogo: catalogo, resolverHeroi: resolverHeroi,
            garantirSkins: garantirSkins, listar: listar,
            desbloqueada: desbloqueada, equipada: equipada,
            equipar: equipar, desbloquear: desbloquear,
            recompensarTorre: recompensarTorre,
            getHeroSpriteURL: getHeroSpriteURL, HEROIS_27: HEROIS_27
        };
    }
})();
