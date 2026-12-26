/* =================================================================
 * encantos-tematicos.js — V207 — Tier Encantado
 * -----------------------------------------------------------------
 * • Novo tier 3: Encantado (Acima de Ancestral). Nome evita colidir
 *   com "Divino", que já é raridade de herói.
 * • Item CONSUMÍVEL por tema: encanto_<tema>. Uma consagração = um
 *   equipamento Ancestral reescrito de @2 para @3.
 * • Bônus = stats existentes, sem nova lógica de combate:
 *     arma: +4 ATK total no tier (só +2 sobre Ancestral) e +1 elementoBonus
 *     amuleto: +4 nos stats que o tier já aumenta + sabor do tema
 * • Economia intacta: getUpgradeCost continua retornando null em
 *   tier >= 2 (window.TIER_MAX permanece 2).
 * • Save: STORY_PROGRESS.itemEncantos[uid] e encantosObtidos[].
 * • V226: efeito visual só é reaplicado quando existe item encantado
 *   EQUIPADO; eventos do mesmo frame são agrupados; só o elemento
 *   afetado é tocado; watchdog de 1200 ms removido. Os wrappers também
 *   levam a marca das auras para não serem sobrescritos pelo watchdog
 *   delas. Nada de regras, drop, save ou painel foi alterado.
 * • v333: botão APLICAR ENCANTO no equipamento Ancestral, na aba
 *   Inventário da Tesouraria (escolha do tema + confirmação
 *   irreversível de sempre); consagrar rerenderiza Calendário/
 *   Tesouraria. O clique "morto" no Calendário era o uiConfirm
 *   (z 50000) abrindo atrás do overlay do Calendário (z 60000) —
 *   corrigido no ui-confirm.js (z 90000). Regras/save intactos.
 * • v334: o botão saiu da seção no fim do inventário e foi para o
 *   CARD do equipamento Ancestral (aldeia.js, no lugar do "MAX",
 *   ao lado do desmanchar), com seletor de tema aqui quando há
 *   mais de um encanto. Amuleto encantado agora garante +2 ATK
 *   líquidos sobre o Ancestral mesmo sem atkBonus de base (a
 *   Máscara de Ouro não mostrava ATK nenhum) e o +1 de elemento
 *   do amuleto deixou de ser stat morto: encantoAmuletoElementoBonus
 *   é somado pelos executores (história, raid, coop, PvP) e pela
 *   prévia de dano quando o tile inicial bate o elemento do
 *   amuleto (elementOverride) ou do herói.
 * ================================================================= */
(function () {
    'use strict';
    if (window._encantosTematicosV207) return;
    window._encantosTematicosV207 = true;

    // V224 — Modo leve: quando ligado, este arquivo não agenda os callbacks
    // repetidos nem reaplica classes. Recompensas, save e painel continuam
    // funcionando normalmente; ao desligar, os hooks voltam na hora.
    function modoLeveAtivo() {
        return typeof window.modoLeveAtivo === 'function' && window.modoLeveAtivo();
    }

    const RAIDES = (typeof window.RAIDS_TEMATICAS === 'object') ? window.RAIDS_TEMATICAS : [];
    const TIER_ENCANTADO = 3;
    const EXTRA_ATK_TOTAL = 4; // base + 4; Ancestral é base + 2 => +2 líquidos

    const SABOR = {
        cura:     ['mulher', 'namorados'],
        protecao: ['pascoa', 'folclore', 'criancas', 'natal'],
        elemento: ['carnaval', 'curupira', 'sao_joao', 'independencia', 'criancas', 'saci', 'consciencia'],
    };
    function saborDe(temaId) {
        if (SABOR.cura.includes(temaId)) return 'cura';
        if (SABOR.protecao.includes(temaId)) return 'protecao';
        return 'elemento';
    }
    function itemId(temaId) { return 'encanto_' + temaId; }

    function garantir() {
        if (typeof STORY_PROGRESS === 'undefined') return null;
        if (!STORY_PROGRESS.itemEncantos || typeof STORY_PROGRESS.itemEncantos !== 'object') {
            STORY_PROGRESS.itemEncantos = {};
        }
        if (!Array.isArray(STORY_PROGRESS.encantosObtidos)) STORY_PROGRESS.encantosObtidos = [];
        return STORY_PROGRESS;
    }
    function salvar() {
        try { if (typeof saveStoryProgress === 'function') saveStoryProgress(); } catch (e) {}
    }
    function som(nome) {
        try { if (typeof playSfx === 'function') playSfx(nome || 'forja'); } catch (e) {}
    }
    function aviso(titulo, texto, icone) {
        try { if (typeof showToast === 'function') showToast(titulo, texto, icone || '✨'); } catch (e) {}
    }
    function nomeTema(temaId) {
        const t = (typeof window.getTemaById === 'function') ? window.getTemaById(temaId) : null;
        return t ? t.nome : temaId;
    }
    function iconeTema(temaId) {
        const t = (typeof window.getTemaById === 'function') ? window.getTemaById(temaId) : null;
        return t ? t.icone : '✨';
    }

    // ═════════════════════════════════════════════════════════════
    // 1. REGISTRO DOS ITENS (aparecem sozinhos na Tesouraria)
    // ═════════════════════════════════════════════════════════════
    if (typeof STORY_MATERIALS !== 'undefined' && STORY_MATERIALS) {
        RAIDES.forEach(entry => {
            const id = itemId(entry.id);
            STORY_MATERIALS[id] = {
                id,
                name: 'Encanto do ' + nomeTema(entry.id),
                emoji: iconeTema(entry.id),
                descricao: 'Consagra um equipamento Ancestral (sem estágio 3) ao tier Encantado. Consumível.',
                preco: 0,
            };
        });
    }

    // ═════════════════════════════════════════════════════════════
    // 2. LEITURA DO ENCANTO POR UID
    // ═════════════════════════════════════════════════════════════
    function encantoDoUid(uid) {
        const p = garantir();
        if (!p || !uid) return null;
        const rec = p.itemEncantos[String(uid)];
        return rec && rec.temaId ? rec : null;
    }
    window.getEncantoDoUid = encantoDoUid;

    function uidEquipado(uid) {
        const p = garantir();
        if (!p || !p.heroEquipment) return false;
        return Object.values(p.heroEquipment).some(eq => eq && (eq.arma === uid || eq.amuleto === uid));
    }

    // ═════════════════════════════════════════════════════════════
    // 3. EXTENSÃO DO TIER — sem mexer no custo de upgrade
    // ═════════════════════════════════════════════════════════════
    const _getTierFromUid = window.getTierFromUid;
    window.getTierFromUid = function (uid) {
        if (!uid) return 0;
        const s = String(uid);
        const at = s.lastIndexOf('@');
        if (at !== -1 && parseInt(s.slice(at + 1), 10) === TIER_ENCANTADO) return TIER_ENCANTADO;
        return typeof _getTierFromUid === 'function' ? _getTierFromUid(uid) : 0;
    };

    const _getTierInfo = window.getTierInfo;
    window.getTierInfo = function (tier) {
        const t = (tier && typeof tier === 'object') ? tier.tier : tier;
        if (t === TIER_ENCANTADO) {
            return { tier: TIER_ENCANTADO, nome: 'Encantado', aura: 'encantado', cor: '#b14cff' };
        }
        return typeof _getTierInfo === 'function' ? _getTierInfo.apply(this, arguments) : { tier: 0, nome: 'Simples', aura: 'simples', cor: '#e8e8f0' };
    };
    if (Array.isArray(window.TIER_NOME) && !window.TIER_NOME[TIER_ENCANTADO]) {
        window.TIER_NOME = window.TIER_NOME.concat(['Encantado']);
    }

    const _getWeaponById = window.getWeaponById;
    window.getWeaponById = function (uid) {
        const w = typeof _getWeaponById === 'function' ? _getWeaponById(uid) : null;
        if (!w) return null;
        const enc = encantoDoUid(uid);
        if (!enc) return w;
        return Object.assign({}, w, {
            tier: TIER_ENCANTADO,
            baseAtkBonus: w.baseAtkBonus || 0,
            atkBonus: (w.baseAtkBonus || 0) + EXTRA_ATK_TOTAL,
            elementoBonus: (w.elementoBonus || 0) + 1,
            encanto: enc.temaId,
        });
    };

    const _getAmuletById = window.getAmuletById;
    window.getAmuletById = function (uid) {
        const a = typeof _getAmuletById === 'function' ? _getAmuletById(uid) : null;
        if (!a) return null;
        const enc = encantoDoUid(uid);
        if (!enc) return a;
        const ef = Object.assign({}, a.efeito || {});
        // v334: +2 ATK líquidos sobre o Ancestral SEMPRE. Com atkBonus
        // de base, base+4 contra base+2 do Ancestral. Sem atkBonus de
        // base (Máscara de Ouro, Concha da Iara...), o Ancestral tem 0
        // e o Encantado ganha 2 — antes não ganhava ATK nenhum e o
        // bônus anunciado não aparecia no card.
        if (ef.atkBonus)    ef.atkBonus    += EXTRA_ATK_TOTAL;
        else                ef.atkBonus     = EXTRA_ATK_TOTAL - 2;
        if (ef.hpBonus)     ef.hpBonus     += EXTRA_ATK_TOTAL;
        if (ef.healPerTurn) ef.healPerTurn += EXTRA_ATK_TOTAL;
        ef.elementoBonus = (ef.elementoBonus || 0) + 1;
        const sabor = saborDe(enc.temaId);
        if (sabor === 'cura')     ef.healPerTurn = (ef.healPerTurn || 0) + 1;
        if (sabor === 'protecao') ef.hpBonus     = (ef.hpBonus || 0) + 2;
        if (sabor === 'elemento') ef.elementoBonus += 1;
        return Object.assign({}, a, { tier: TIER_ENCANTADO, efeito: ef, encanto: enc.temaId });
    };

    // v334: bônus elemental do AMULETO encantado. Antes o
    // efeito.elementoBonus era gravado e nenhum executor lia —
    // stat morto e invisível no card. Regra igual à da arma:
    // vale quando o tile inicial do caminho bate o elemento do
    // amuleto (elementOverride) ou, sem override, o do herói.
    // Quem soma são os donos do cálculo de dano (história em
    // historia-atmosfera-herois.js, prévia em historia-combate.js,
    // raid.js, coop.js e pvp.js — coop/PvP calculam no cliente do
    // dono e publicam o totalAtk, então não dessincroniza).
    // Na torre equipamento do save não vale, então não entra.
    window.encantoAmuletoElementoBonus = function (heroClass, tileEl, elemAtivo) {
        try {
            if (!heroClass || !tileEl) return 0;
            if (typeof getHeroEquipment !== 'function') return 0;
            const eq = getHeroEquipment(heroClass);
            if (!eq || !eq.amuleto) return 0;
            const a = window.getAmuletById(eq.amuleto);
            const ef = (a && a.efeito) || {};
            const bonus = Number(ef.elementoBonus) || 0;
            if (bonus <= 0) return 0;
            const elemAmuleto = ef.elementOverride || elemAtivo;
            return tileEl === elemAmuleto ? bonus : 0;
        } catch (e) { return 0; }
    };

    // ═════════════════════════════════════════════════════════════
    // 4. CONCESSÃO (drop único por tema) + CONSAGRAÇÃO
    // ═════════════════════════════════════════════════════════════
    window.encantosConceder = function (temaId) {
        const p = garantir();
        if (!p || p.encantosObtidos.includes(temaId)) return false;
        p.encantosObtidos.push(temaId);
        const id = itemId(temaId);
        p.inventory[id] = (p.inventory[id] || 0) + 1;
        salvar();
        som(iconeTema(temaId) ? 'win' : 'forja');
        aviso('✨ ENCANTO CONQUISTADO', 'Encanto do ' + nomeTema(temaId) + ' foi para a Tesouraria.', iconeTema(temaId));
        return true;
    };

    function substituirUid(lista, antigo, novo) {
        if (!Array.isArray(lista)) return;
        for (let i = 0; i < lista.length; i++) {
            if (lista[i] === antigo) lista[i] = novo;
        }
    }

    window.encantosConsagrar = async function (uid, temaId) {
        const p = garantir();
        if (!p) return false;
        const id = itemId(temaId);
        if ((p.inventory[id] || 0) < 1) {
            aviso('✨ ENCANTO', 'Você não possui este encanto.', '⚠️');
            return false;
        }
        const item = window.getWeaponById(uid) || window.getAmuletById(uid);
        if (!item || item.tier !== 2) {
            aviso('✨ ENCANTO', 'Escolha um equipamento Ancestral.', '⚠️');
            return false;
        }
        if (uidEquipado(uid)) {
            aviso('✨ ENCANTO', 'Desequipe o item antes de consagrá-lo.', '⚠️');
            return false;
        }
        const ok = (typeof uiConfirm === 'function')
            ? await uiConfirm(
                `Consagrar "${item.nome}" com o Encanto do ${nomeTema(temaId)}?\n\n` +
                `Ancestral → Encantado.\nO encanto será consumido e a consagração não poderá ser desfeita.`,
                { titulo: 'Consagrar equipamento', ok: 'Consagrar', cancelar: 'Cancelar' })
            : true;
        if (!ok) return false;

        p.inventory[id] -= 1;
        if (p.inventory[id] <= 0) delete p.inventory[id];

        const novoUid = String(uid).replace(/@\d+$/, '') + '@3';
        substituirUid(p.craftedWeapons, uid, novoUid);
        substituirUid(p.craftedAmulets, uid, novoUid);
        if (p.heroEquipment) {
            Object.values(p.heroEquipment).forEach(eq => {
                if (!eq) return;
                if (eq.arma === uid) eq.arma = novoUid;
                if (eq.amuleto === uid) eq.amuleto = novoUid;
            });
        }
        p.itemEncantos[novoUid] = { temaId, aplicadoEm: Date.now() };
        salvar();
        som(window.getTemaById?.(temaId)?.som || 'forja');
        aviso('✨ EQUIPAMENTO ENCANTADO', item.nome + ' → Encantado do ' + nomeTema(temaId), iconeTema(temaId));
        reaplicarTudo();
        // v333: a tela de onde consagrou reflete o consumo na hora
        // (antes as listas do Calendário ficavam velhas e parecia que
        // nada tinha acontecido).
        try {
            const cal = document.querySelector('.cal-overlay');
            if (cal && cal.style.display !== 'none' && typeof window.calendarioRenderizar === 'function') {
                window.calendarioRenderizar();
            }
        } catch (e) {}
        try {
            if (document.querySelector('.tesouraria-content') &&
                typeof window.renderTesourariaScreen === 'function') {
                window.renderTesourariaScreen();
            }
        } catch (e) {}
        return novoUid;
    };

    // ═════════════════════════════════════════════════════════════
    // 5. EFEITO VISUAL — classe própria por tema na sprite do herói
    //    (box-shadow, sem usar ::before/::after das auras temáticas)
    // ═════════════════════════════════════════════════════════════
    const CORES = {
        carnaval:['#ff5fa2','#38e8d0'], mulher:['#7ad7f0','#ffc0d9'], pascoa:['#f7d6a0','#f8bbd0'],
        curupira:['#2e7d32','#ff7043'], namorados:['#ff5e8a','#ffc1d9'], sao_joao:['#ff8c1a','#ffe066'],
        folclore:['#8e5bd0','#69f0ae'], independencia:['#2e9e4f','#ffdf00'], criancas:['#ff7043','#40c4ff'],
        saci:['#d32f2f','#ff5252'], consciencia:['#d4af37','#fff8e1'], natal:['#e53935','#43a047'],
    };
    const CSS_ENCANTOS = RAIDES.map(e => {
        const c = CORES[e.id] || ['#b14cff', '#ffffff'];
        return `.encanto--${e.id}{animation:encanto_${e.id} 900ms ease-in-out infinite alternate}
                .encanto-item--${e.id}::before{content:'${iconeTema(e.id)}';position:absolute;right:2px;bottom:0;font-size:12px;animation:encantoItem 900ms ease-in-out infinite alternate}
                @keyframes encanto_${e.id}{from{box-shadow:0 0 5px ${c[0]},2px -2px 0 ${c[1]}}to{box-shadow:0 0 18px ${c[1]},-3px 3px 0 ${c[0]}}}`;
    }).join('\n');

    const CSS = `
    <style id="encantosTematicosCSS">
        .encanto-tema{position:relative;border-radius:inherit}
        .encanto-item{position:relative;display:inline-block}
        @keyframes encantoItem{from{transform:translateY(2px);opacity:.4}to{transform:translateY(-3px);opacity:1}}
        ${CSS_ENCANTOS}
        .enc-linha{display:flex;gap:6px;align-items:center;justify-content:space-between;margin:6px 0;font-size:11px;flex-wrap:wrap}
        .enc-select{max-width:100%;background:#151a2e;color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:8px;padding:5px 7px;font-size:11px}
        .enc-btn{border:0;border-radius:9px;padding:6px 9px;font-weight:800;font-size:10px;cursor:pointer;background:linear-gradient(135deg,#7c4dff,#00e5ff);color:#fff}
        .enc-btn:disabled{opacity:.4;cursor:not-allowed}
        .tier-badge-encantado{color:#fff;border:1px solid #b14cff;background:linear-gradient(135deg,rgba(124,77,255,.55),rgba(0,229,255,.35));box-shadow:0 0 10px rgba(177,76,255,.7)}
        .inv-equip-row.tier-row-encantado{background:linear-gradient(90deg,rgba(177,76,255,.16),transparent 45%);border-left-color:#b14cff}
        .tier-aura-encantado{filter:drop-shadow(0 0 8px rgba(177,76,255,1)) drop-shadow(0 0 16px rgba(0,229,255,.7))!important;border-color:#b14cff!important}
        .enc-card-btn{border:0;border-radius:9px;padding:6px 9px;font-weight:800;font-size:10px;cursor:pointer;background:linear-gradient(135deg,#7c4dff,#00e5ff);color:#fff;white-space:nowrap}
        .enc-card-btn.sem-encanto{background:rgba(255,255,255,.08);color:#b9a86a;border:1px dashed rgba(255,255,255,.3)}
        .enc-escolha-overlay{position:fixed;inset:0;background:rgba(5,3,12,.78);z-index:90000;display:flex;align-items:center;justify-content:center;padding:16px}
        .enc-escolha-painel{background:#171126;border:1px solid #b14cff;border-radius:14px;padding:18px;max-width:340px;width:100%;color:#f3e9ff;text-align:center;box-shadow:0 0 30px rgba(177,76,255,.45)}
        .enc-escolha-painel button{display:block;width:100%;margin:8px 0}
        @media(prefers-reduced-motion:reduce){.encanto-tema{animation-duration:.01ms!important;animation-iteration-count:1!important}}
    </style>`;
    function injetarCSS() {
        if (!document.getElementById('encantosTematicosCSS')) document.head.insertAdjacentHTML('beforeend', CSS);
    }
    injetarCSS();

    function encantoDoHeroi(heroClass) {
        const p = garantir();
        if (!p || !heroClass || !p.heroEquipment) return null;
        const eq = p.heroEquipment[heroClass] || {};
        for (const uid of [eq.arma, eq.amuleto]) {
            const rec = encantoDoUid(uid);
            if (rec) return rec.temaId;
        }
        return null;
    }

    function aplicarClasse(el, heroClass) {
        if (!el) return;
        RAIDES.forEach(e => el.classList.remove('encanto--' + e.id));
        el.classList.remove('encanto-tema');
        const temaId = encantoDoHeroi(heroClass);
        if (temaId) el.classList.add('encanto-tema', 'encanto--' + temaId);
    }

    function aplicarOca() {
        document.querySelectorAll('.story-hero-card').forEach(card => {
            if (card.classList.contains('locked')) return;
            const attr = card.getAttribute('onclick') || '';
            const m = attr.match(/toggleHeroSelection\('((?:\\'|[^'])*)'\)/);
            if (!m) return;
            aplicarClasse(card.querySelector('.story-hero-sprite'), m[1].replace(/\\'/g, "'"));
        });
    }
    function aplicarTabuleiro() {
        if (typeof players === 'undefined' || !Array.isArray(players)) return;
        players.forEach(p => {
            if (!p || p.dead) return;
            aplicarClasse(document.getElementById('imgP' + p.id), p.class);
        });
        document.querySelectorAll('.hero-status-sprite').forEach((img, i) => {
            if (players[i]) aplicarClasse(img, players[i].class);
        });
    }
    // ═════════════════════════════════════════════════════════════
    // 5b. REAPLICAÇÃO LEVE (V226)
    // ═════════════════════════════════════════════════════════════
    // Só há trabalho se algum item @3 estiver EQUIPADO. A checagem é
    // pequena (poucos itens encantados) e acontece no momento do evento.
    function temEncantoEquipado() {
        const p = garantir();
        if (!p || !p.heroEquipment || !p.itemEncantos) return false;
        return Object.values(p.heroEquipment).some(eq => {
            if (!eq) return false;
            return !!(eq.arma && p.itemEncantos[String(eq.arma)]) ||
                   !!(eq.amuleto && p.itemEncantos[String(eq.amuleto)]);
        });
    }

    // Vários eventos no mesmo frame viram UMA reaplicação.
    const pendentesV226 = new Set();
    let rafV226 = 0;
    function pedirFrameV226(fn) {
        if (typeof window.requestAnimationFrame === 'function') {
            return window.requestAnimationFrame(fn);
        }
        return setTimeout(fn, 0);
    }
    function agendarV226(fn) {
        if (modoLeveAtivo() || !temEncantoEquipado()) return;
        pendentesV226.add(fn);
        if (rafV226) return;
        rafV226 = pedirFrameV226(function () {
            rafV226 = 0;
            const lista = Array.from(pendentesV226);
            pendentesV226.clear();
            for (const f of lista) { try { f(); } catch (e) {} }
        });
    }

    // updateHeroCard() reconstrói só a lista de status.
    function aplicarStatus() {
        try {
            document.querySelectorAll('.hero-status-sprite').forEach((img, i) => {
                if (players[i]) aplicarClasse(img, players[i].class);
            });
        } catch (e) {}
    }

    function reaplicarTudo() {
        if (modoLeveAtivo()) return;
        try { aplicarOca(); } catch (e) {}
        try { aplicarTabuleiro(); } catch (e) {}
        try {
            const el = document.querySelector('.hero-details-sprite');
            if (el && window._encantoHeroAtual) aplicarClasse(el, window._encantoHeroAtual);
        } catch (e) {}
    }
    window.encantosReaplicar = reaplicarTudo;

    // Hooks sem setTimeout: agendam no máximo uma vez por frame.
    function instalarHook(nome, fn) {
        const orig = window[nome];
        if (typeof orig !== 'function' || orig._encantosHookV207) return;
        window[nome] = function () {
            const r = orig.apply(this, arguments);
            agendarV226(fn);
            return r;
        };
        window[nome]._encantosHookV207 = true;
        // O watchdog das auras (900 ms) re-embrulha funções sem esta marca.
        // O wrapper das auras fica embaixo do nosso; marcar também aqui
        // evita que ele nos sobrescreva quando o watchdog dele dispara.
        window[nome]._aurasHookV206 = true;
    }
    instalarHook('renderOcaScreenFiltered', aplicarOca);
    instalarHook('updateHeroCard', aplicarStatus);
    instalarHook('updateAllSpriteDirections', aplicarTabuleiro);

    // openHeroDetails recebe a classe do herói: atua só na sprite de detalhes.
    (function () {
        const orig = window.openHeroDetails;
        if (typeof orig !== 'function' || orig._encantosHookV207) return;
        window.openHeroDetails = function (heroClass) {
            const r = orig.apply(this, arguments);
            if (modoLeveAtivo() || !temEncantoEquipado()) return r;
            window._encantoHeroAtual = heroClass;
            agendarV226(function () {
                const el = document.querySelector('.hero-details-sprite');
                if (el) aplicarClasse(el, window._encantoHeroAtual);
            });
            return r;
        };
        window.openHeroDetails._encantosHookV207 = true;
        window.openHeroDetails._aurasHookV206 = true;
    })();

    // Uma rodada inicial; sem watchdog periódico.
    setTimeout(function () {
        try {
            instalarHook('renderOcaScreenFiltered', aplicarOca);
            instalarHook('updateHeroCard', aplicarStatus);
            instalarHook('updateAllSpriteDirections', aplicarTabuleiro);
        } catch (e) {}
        if (temEncantoEquipado()) reaplicarTudo();
    }, 200);

    // ═════════════════════════════════════════════════════════════
    // 6. PAINEL NO CALENDÁRIO (resgatar / consagrar)
    // ═════════════════════════════════════════════════════════════
    function painelExtra() {
        injetarCSS();
        const p = garantir();
        if (!p) return '';
        const posse = RAIDES.filter(e => (p.inventory[itemId(e.id)] || 0) > 0);
        const equipaveis = [];
        [['arma', p.craftedWeapons, window.getWeaponById], ['amuleto', p.craftedAmulets, window.getAmuletById]]
            .forEach(([tipo, lista, fn]) => {
                (Array.isArray(lista) ? lista : []).forEach(uid => {
                    const item = fn ? fn(uid) : null;
                    if (item && item.tier === 2 && !uidEquipado(uid)) equipaveis.push({ uid, item, tipo });
                });
            });

        let html = '<div class="cal-card"><b>✨ Encantos — tier Encantado</b>';
        html += '<div class="cal-pequeno">Cada raid temática concede um encanto único e consumível. ' +
                'Ele consagra 1 equipamento Ancestral desequipado (arma +2 ATK; amuleto reforça os stats; ambos +1 elemento).</div>';
        if (!posse.length) {
            html += '<div class="cal-pequeno">Você ainda não tem encantos. Vença uma raid temática na semana do tema.</div>';
            return html + '</div>';
        }
        html += '<div class="enc-linha"><span>Encanto</span><select class="enc-select" id="encantoItemV207">';
        posse.forEach(e => {
            html += `<option value="${e.id}">${iconeTema(e.id)} Encanto do ${nomeTema(e.id)} ×${p.inventory[itemId(e.id)]}</option>`;
        });
        html += '</select></div>';
        html += '<div class="enc-linha"><span>Ancestral</span><select class="enc-select" id="encantoEquipV207">';
        if (!equipaveis.length) {
            html += '<option value="">Nenhum item desequipado</option>';
        } else {
            equipaveis.forEach(x => {
                html += `<option value="${x.uid}">${x.tipo === 'arma' ? '⚔️' : '🧿'} ${x.item.nome} (Ancestral)</option>`;
            });
        }
        html += '</select></div>';
        html += `<div class="enc-linha"><button class="enc-btn" ${equipaveis.length ? '' : 'disabled'}
                    onclick="window.encantosConsagrar(document.getElementById('encantoEquipV207').value,document.getElementById('encantoItemV207').value)">✨ CONSAGRAR</button></div>`;
        if (Object.keys(p.itemEncantos || {}).length) {
            html += '<div class="cal-pequeno">Encantados: ' + Object.entries(p.itemEncantos)
                .map(([uid, rec]) => `${iconeTema(rec.temaId)} ${nomeTema(rec.temaId)}`).join(' · ') + '</div>';
        }
        return html + '</div>';
    }

    if (typeof window.calendarioRegistrarExtra === 'function') {
        window.calendarioRegistrarExtra(painelExtra);
    }

    function escHtml(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    // ═════════════════════════════════════════════════════════════
    // 7. BOTÃO NO CARD DO EQUIPAMENTO (v334)
    // -----------------------------------------------------------------
    // Pedido do Jonatan: o encanto não fica numa seção no fim do
    // inventário; o botão aparece no card do equipamento quando ele
    // é Ancestral, no lugar do "MAX" (upgrade não se aplica mais),
    // ao lado do desmanchar. Quem desenha o botão é o dono do card
    // (aldeia.js, renderTesourariaInventario); aqui fica a ação:
    // sem encanto explica o caminho, com um consagra direto (a
    // confirmação irreversível é a do encantosConsagrar), com
    // vários abre o seletor de tema. Equipado não aparece no
    // inventário, então o card é sempre de item desequipado.
    // ═════════════════════════════════════════════════════════════
    function encantosNaPosse() {
        const p = garantir();
        if (!p) return [];
        return RAIDES.filter(e => (p.inventory[itemId(e.id)] || 0) > 0);
    }
    window.encantosNaPosse = encantosNaPosse;

    window.encantosAplicarNoCard = function (uid) {
        const p = garantir();
        if (!p || !uid) return;
        const item = window.getWeaponById(uid) || window.getAmuletById(uid);
        if (!item || item.tier !== 2) {
            aviso('✨ ENCANTO', 'Só equipamento Ancestral pode ser consagrado.', '⚠️');
            return;
        }
        const posse = encantosNaPosse();
        if (!posse.length) {
            aviso('✨ ENCANTO',
                'Você ainda não tem encanto. Vença uma raid temática na semana do tema: ' +
                'o encanto é o item único da raid (uma vez por tema). Os fragmentos que ' +
                'caem toda vitória servem para forjar as armas daquela raid.',
                '🎄');
            return;
        }
        if (posse.length === 1) {
            window.encantosConsagrar(uid, posse[0].id);
            return;
        }
        // Vários encantos: seletor de tema por cima da Tesouraria.
        injetarCSS();
        const antigo = document.getElementById('encEscolhaV334');
        if (antigo) antigo.remove();
        const ov = document.createElement('div');
        ov.id = 'encEscolhaV334';
        ov.className = 'enc-escolha-overlay';
        let botoes = '';
        posse.forEach(e => {
            botoes += '<button class="enc-btn" data-enc-tema="' + escHtml(e.id) + '">' +
                iconeTema(e.id) + ' Encanto do ' + escHtml(nomeTema(e.id)) +
                ' ×' + (p.inventory[itemId(e.id)] || 0) + '</button>';
        });
        ov.innerHTML = '<div class="enc-escolha-painel">' +
            '<b>✨ Consagrar ' + escHtml(item.nome) + '</b>' +
            '<div style="font-size:12px;margin:8px 0;">Escolha o encanto. Consome o item e não pode ser desfeito.</div>' +
            botoes +
            '<button class="enc-btn" data-enc-tema="" style="background:rgba(255,255,255,.12);">Cancelar</button>' +
            '</div>';
        ov.addEventListener('click', function (ev) {
            if (ev.target === ov) { ov.remove(); return; }
            const btn = ev.target.closest ? ev.target.closest('[data-enc-tema]') : null;
            if (!btn) return;
            const temaId = btn.getAttribute('data-enc-tema');
            ov.remove();
            if (temaId) window.encantosConsagrar(uid, temaId);
        });
        document.body.appendChild(ov);
    };

    console.log('✅ [V207] Tier Encantado + ' + RAIDES.length + ' encantos consumíveis instalados.');
})();
