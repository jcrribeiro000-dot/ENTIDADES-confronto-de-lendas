// =================================================================
// pvp.js — PVP ONLINE V3.0
// -----------------------------------------------------------------
// Baseado 100% no coop.js V8.5 + patches (que funciona).
//
// FILOSOFIA:
//   • O "boss" do coop vira o ADVERSÁRIO no PVP
//   • Não existe IA de boss (storyEnemyAI nunca roda)
//   • Turnos alternados: criador → oponente → criador → ...
//   • Criador só joga após o oponente entrar
//
// MANTÉM DO COOP:
//   • Sincronização via Firestore
//   • Replay de eventos por UID
//   • Sistema de aposta
//   • Painel de salas com filtro por modo
//   • UI (badge, banner, resumo, sair)
//
// TROCA DO COOP:
//   • Coleção: salas_pvp_v1 (separada)
//   • Sem coopRodarBossP2, sem coopProcessarMorteBoss
//   • turnoDe só tem 'criador' e 'oponente'
//   • Vitória = adversário morre
// =================================================================

// =================================================================
// 1. FIREBASE
// =================================================================
const pvpFbAuth = firebase.auth();
const pvpFbDb = firebase.firestore();

// Fallback do escape (segurança v257): se o entidades.js em cache for
// anterior ao helper, define aqui para a listagem de salas não quebrar.
if (typeof window.escapeHtmlEntidades !== 'function') {
    window.escapeHtmlEntidades = function (valor) {
        return String(valor == null ? '' : valor)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };
}
const PVP_ROOMS = 'salas_pvp_v1';


// =================================================================
// ELEMENTAL 30/30 — PVP (desenho fechado 2026-12-15)
// -----------------------------------------------------------------
// Vantagem x1,30 / desvantagem x0,70 sobre o dano FINAL heroi->
// heroi, arredondando por golpe (min. 1 se dano > 0). +1 de ATK se
// o elemento efetivo do meu heroi = elemento do meu save (sem
// debuff). Mesmo elemento/neutro = x1,00.
//
// SINCRONIA (critico): quem calcula e' o cliente de quem esta'
// agindo; ele publica o HP final em estadoJogo.players e o evento
// attack com o dmg JA' multiplicado (so' visual no replay). O
// outro cliente nunca recalcula. O elemento efetivo do adversario
// vem do dono: criador/oponente.heroiElemento + saveElemento na
// sala e estadoJogo.players[].element/saveElement. Nao usar
// adv.element: o updateHeroCard (historia-sistemas V16.5)
// recalcula o elemento de TODOS com o save LOCAL, envenenando
// heroi base (Tupa/Sume/Caipora) do adversario. Verdade guardada
// em p._elemSync / p._saveElemSync.
// =================================================================
const PVP_ELEMS = ['FOGO', 'AGUA', 'TERRA', 'AR'];
function pvpElemNorm(e) {
    if (!e) return null;
    const n = String(e).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return PVP_ELEMS.includes(n) ? n : null;
}
function pvpElemMultLocal(atacante, defensor) {
    const a = pvpElemNorm(atacante), d = pvpElemNorm(defensor);
    if (!a || !d || a === d) return 1;
    const forte = { FOGO: 'TERRA', TERRA: 'AR', AR: 'AGUA', AGUA: 'FOGO' };
    if (forte[a] === d) return 1.3;
    if (forte[d] === a) return 0.7;
    return 1;
}
function pvpElemMult(atacante, defensor) {
    if (typeof window._elemMult === 'function') {
        try {
            const m = Number(window._elemMult(pvpElemNorm(atacante), pvpElemNorm(defensor)));
            if (Number.isFinite(m) && m > 0) return m;
        } catch (e) {}
    }
    return pvpElemMultLocal(atacante, defensor);
}
function pvpElemDanoFinal(amt, atacante, defensor) {
    const base = Number(amt) || 0;
    if (base <= 0) return base;
    return Math.max(1, Math.round(base * pvpElemMult(atacante, defensor)));
}
function pvpElemHeroiLocal(heroClass) {
    let el = null;
    if (typeof STORY_HERO_CLASSES !== 'undefined' && STORY_HERO_CLASSES[heroClass]?.element) {
        el = STORY_HERO_CLASSES[heroClass].element;
    } else if (typeof getHeroStoryElement === 'function') {
        try { el = getHeroStoryElement(heroClass); } catch (e) {}
    }
    if (!el && typeof getSaveElement === 'function') {
        try { el = getSaveElement(); } catch (e) {}
    }
    try {
        if (typeof getHeroEquipment === 'function' && typeof getAmuletById === 'function') {
            const eq = getHeroEquipment(heroClass);
            const am = eq?.amuleto ? getAmuletById(eq.amuleto) : null;
            if (am?.efeito?.elementOverride) el = am.efeito.elementOverride;
        }
    } catch (e) {}
    return pvpElemNorm(el) || 'FOGO';
}
function pvpElemSaveLocal() {
    if (typeof getSaveElement === 'function') {
        try { return pvpElemNorm(getSaveElement()); } catch (e) {}
    }
    return null;
}
function pvpElemDoPlayer(p, idx) {
    if (!p) return null;
    if (idx === pvpMeuIdx() && !p.placeholder) return pvpElemHeroiLocal(p.class);
    return pvpElemNorm(p._elemSync) || pvpElemNorm(p.element);
}
function pvpElemBonusJogador(active) {
    const save = pvpElemSaveLocal();
    if (!save || !active) return 0;
    return pvpElemHeroiLocal(active.class) === save ? 1 : 0;
}
// Dano heroi->heroi final: atacante sou eu (turno autoritativo).
function pvpElemAplicarDano(t, amt) {
    if (!window._pvpMode || pvpReplayRodando) return amt;
    const meuIdx = pvpMeuIdx();
    const atacante = (typeof players !== 'undefined') ? players[meuIdx] : null;
    if (!atacante || !t || t === atacante) return amt;
    return pvpElemDanoFinal(amt, pvpElemDoPlayer(atacante, meuIdx),
        pvpElemDoPlayer(t, players.indexOf(t)));
}
function pvpElemResolverDaSala(rd, idx, heroClass, estadoP) {
    const dono = idx === 0 ? rd?.criador : rd?.oponente;
    let save = pvpElemNorm(dono?.saveElemento) || pvpElemNorm(estadoP?.saveElement);
    if (!save && dono?.saveName && typeof getElementFromName === 'function') {
        try { save = pvpElemNorm(getElementFromName(dono.saveName)); } catch (e) {}
    }
    let elem = pvpElemNorm(dono?.heroiElemento);
    if (!elem && estadoP?.saveElement) elem = pvpElemNorm(estadoP.element);
    if (!elem && idx === pvpMeuIdx()) elem = pvpElemHeroiLocal(heroClass);
    if (!elem && typeof STORY_HERO_CLASSES !== 'undefined'
        && STORY_HERO_CLASSES[heroClass]?.element) {
        elem = pvpElemNorm(STORY_HERO_CLASSES[heroClass].element);
    }
    if (!elem) elem = save;
    if (idx === pvpMeuIdx()) save = pvpElemSaveLocal() || save;
    return { elem: elem || 'FOGO', save: save || null };
}

// =================================================================
// 2. ESTADO LOCAL
// =================================================================
let pvpUser = null;
let pvpRole = null;                  // 'criador' | 'oponente'
let pvpRoomId = null;
let pvpRoomData = null;
let pvpMeuHeroClass = null;
let pvpMeuNome = null;

let pvpEventosTurno = [];
let pvpReplayRodando = false;
let pvpUltimoHashReplay = '';
let pvpEventosReproduzidos = new Set();
let pvpListenerFila = Promise.resolve();
let pvpReplayRoomId = null;
let pvpPublishingLock = false;
let pvpListenerUnsub = null;
let pvpFinalizando = false;
let pvpPartidaConcluida = false;
let pvpProcessandoMorte = false;
let pvpAguardandoOponente = false;

let pvpMinhaAposta = { xp: 0, gold: 0 };

// =================================================================
// 3. UTILITÁRIOS
// =================================================================
function pvpLog(...args) { console.log('[pvp]', ...args); }
function pvpSleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function pvpMeuUid() { return pvpUser?.uid || null; }
function pvpMeuIdx() { return pvpRole === 'criador' ? 0 : 1; }
function pvpAdversarioIdx() { return pvpRole === 'criador' ? 1 : 0; }
function pvpSanitize(s) { return String(s || 'Jogador').substring(0, 20).replace(/[<>]/g, ''); }

function pvpEhMeuTurno() {
    if (!pvpRoomData) return false;
    if (pvpAguardandoOponente) return false;
    const t = pvpRoomData.estadoJogo?.turnoDe;
    if (!t) return false;
    return t === pvpRole;
}

function pvpRegistrarEvento(ev) {
    // Durante o PA o _pvpMode fica suspenso (ver pvpExecutarPA), mas os
    // eventos do turno continuam sendo capturados pelo contexto da ação.
    if (!window._pvpMode && !pvpContextoAcao) return;
    ev.uid = pvpMeuUid();
    ev.role = pvpRole;
    pvpEventosTurno.push(ev);
    return ev;
}

function pvpGetAdversario() {
    return players[pvpAdversarioIdx()];
}

// =================================================================
// 3b. PARIDADE COM HISTÓRIA/COOP — helpers de sincronização
// -----------------------------------------------------------------
// Regra de ouro (auditoria de paridade): toda mecânica que muda HP,
// posição, tile ou estado precisa estar nos TRÊS lugares — executor
// de quem joga, evento/replay de quem assiste e retrato publicado no
// Firestore. Os helpers abaixo são a base disso: snapshot de jogador
// em todo evento relevante e retrato completo em toda publicação.
// =================================================================

// Contexto da ação em execução (só no cliente de quem está jogando).
// Carrega o multiplicador de passiva do atacante (avaliado no início
// da ação, como no modo história), a fonte do dano e o dano do PA.
let pvpContextoAcao = null;

function pvpDistancia(a, b) {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function pvpSnapshot(p) {
    if (!p) return null;
    return {
        id: p.id, x: p.x, y: p.y, hp: p.hp, maxHp: p.maxHp,
        dead: !!p.dead, skillUsed: !!p.skillUsed, bonusAtk: p.bonusAtk || 0,
    };
}

// Retrato completo de um jogador para o Firestore. Inclui as flags de
// revive (Negrinho/Abya) e os marcadores de stats para o outro cliente
// nunca recalcular HP/ATK com o save errado.
// V306 — verdade visual do MEU herói p/ o retrato: nível e skin
// reais, p/ o adversário ver aura lv11/skin como são.
function pvpVisualLocal(heroClass) {
    let nivel = 1, skinId = null, auraId = null;
    try { if (typeof getHeroLevel === 'function') nivel = getHeroLevel(heroClass) || 1; } catch (e) {}
    try { if (typeof window.skinsEquipada === 'function') skinId = window.skinsEquipada(heroClass) || null; } catch (e) {}
    // v358: aura temática verdadeira do dono vai no retrato da sala.
    try { if (typeof window.getAuraAplicada === 'function') auraId = window.getAuraAplicada(heroClass) || null; } catch (e) {}
    return { heroiNivel: nivel, skinId, auraId };
}
function pvpCapturarJogador(p, i) {
    return {
        id: p.id, x: p.x, y: p.y, hp: p.hp, maxHp: p.maxHp,
        class: p.class,
        element: pvpElemDoPlayer(p, i) || p.element,
        saveElement: i === pvpMeuIdx() ? pvpElemSaveLocal() : (p._saveElemSync || null),
        name: p.name,
        skillUsed: !!p.skillUsed, dead: !!p.dead, bonusAtk: p.bonusAtk || 0,
        statsPublicados: !!p.statsPublicados,
        divinoHp: p.divinoHp || 0, divinoAtk: p.divinoAtk || 0,
        negrinhoReviveUsado: !!p._negrinhoReviveUsed,
        abyaEcoUsado: !!p._abyaEcoUsado,
        nivel: i === pvpMeuIdx() ? pvpVisualLocal(p.class).heroiNivel
            : (typeof p._nivelSync === 'number' ? p._nivelSync : null),
        skinId: i === pvpMeuIdx() ? pvpVisualLocal(p.class).skinId
            : (p._skinSync || null),
        auraId: i === pvpMeuIdx() ? pvpVisualLocal(p.class).auraId
            : (p._auraSync || null),
    };
}

function pvpCapturarJogadores() {
    return players.map((p, i) => pvpCapturarJogador(p, i));
}

// Tile livre = dentro do tabuleiro e sem herói vivo em cima.
// Borda e tile ocupado BLOQUEIAM empurrão/puxão.
function pvpTileLivre(x, y, excludeId) {
    if (x < 0 || x > 7 || y < 0 || y > 7) return false;
    return !players.some(p => p && !p.dead && p.id !== excludeId && p.x === x && p.y === y);
}

// Tile livre mais próximo de (x,y), determinístico (distância, depois
// linha, depois coluna) para os dois clientes chegarem ao mesmo tile.
function pvpTileLivreMaisProximo(x, y, excludeId) {
    const cx = Math.max(0, Math.min(7, x));
    const cy = Math.max(0, Math.min(7, y));
    let melhor = null;
    for (let ty = 0; ty < 8; ty++) {
        for (let tx = 0; tx < 8; tx++) {
            if (!pvpTileLivre(tx, ty, excludeId)) continue;
            const d = Math.abs(tx - cx) + Math.abs(ty - cy);
            if (!melhor || d < melhor.d) melhor = { x: tx, y: ty, d };
        }
    }
    return melhor;
}

// Saneia a posição depois de empurrão/puxão/PA: fora do tabuleiro ou
// sobre o outro herói vivo → tile livre mais próximo. Retorna true se
// precisou mover.
function pvpSanearPosicao(p, outro) {
    if (!p) return false;
    const fora = p.x < 0 || p.x > 7 || p.y < 0 || p.y > 7;
    const sobreposto = outro && !outro.dead && !p.dead && p.x === outro.x && p.y === outro.y;
    if (!fora && !sobreposto) return false;
    if (p.dead) {
        p.x = Math.max(0, Math.min(7, p.x));
        p.y = Math.max(0, Math.min(7, p.y));
        return fora;
    }
    const destino = pvpTileLivreMaisProximo(p.x, p.y, p.id);
    if (!destino) return false;
    p.x = destino.x;
    p.y = destino.y;
    return true;
}

// Roda fn como se fosse modo história: as camadas de história têm
// guarda anti-PvP (`if (_pvpMode) return`) e exigem _storyMode, então
// PA/Selo Divino só funcionam com _pvpMode suspenso + _storyMode ligado
// durante a chamada. Restaura sempre, mesmo com exceção.
function pvpComModoHistoria(fn) {
    const prevStory = window._storyMode;
    const prevPvp = window._pvpMode;
    window._storyMode = true;
    window._pvpMode = false;
    try {
        return fn();
    } finally {
        window._storyMode = prevStory;
        window._pvpMode = prevPvp;
    }
}

async function pvpComModoHistoriaAsync(fn) {
    const prevStory = window._storyMode;
    const prevPvp = window._pvpMode;
    window._storyMode = true;
    window._pvpMode = false;
    try {
        return await fn();
    } finally {
        window._storyMode = prevStory;
        window._pvpMode = prevPvp;
    }
}

// Bônus de Selo Divino (heróis divinos) do MEU save. seloDivinoBonusStats
// não tem trava de modo; quem tem é seloDivinoLiderAtivo (exclui PvP),
// por isso Caipora/Sumé são chamados via pvpComModoHistoria.
function pvpBonusDivino(classe) {
    try {
        if (typeof window.seloDivinoBonusStats === 'function') {
            const b = window.seloDivinoBonusStats(classe) || {};
            return { hp: Number(b.hp) || 0, atk: Number(b.atk) || 0 };
        }
    } catch (e) {}
    return { hp: 0, atk: 0 };
}

function pvpSeloLiderAtivo(classe) {
    try {
        if (typeof window.seloDivinoLiderAtivo !== 'function') return false;
        return pvpComModoHistoria(() => window.seloDivinoLiderAtivo(classe));
    } catch (e) {
        return false;
    }
}

// Multiplicador de passiva do atacante, avaliado no INÍCIO da ação
// (mesmo timing do wrapper de executeAction da história):
//   • Curupira adjacente ao alvo → 1,5×
//   • Kianumanka com alvo em tile de FOGO → 1,5×
function pvpPassivaAtacante(active, target) {
    if (!active || !target || target.dead) return { mult: 1, nome: null };
    if (active.class === 'Curupira' && pvpDistancia(active, target) <= 1) {
        return { mult: 1.5, nome: 'Instinto Selvagem' };
    }
    if (active.class === 'Kianumanka-Manã' && grid[target.y * 8 + target.x] === 'FOGO') {
        return { mult: 1.5, nome: 'Chama Ancestral' };
    }
    return { mult: 1, nome: null };
}

// Amuleto equipado resolvido NA HORA via getAmuletById: é assim que o
// encanto temático (tier Encantado) entra — o wrapper de
// encantos-tematicos.js reescreve efeito/tier na leitura.
function pvpAmuletoEquipado(player) {
    try {
        if (typeof getHeroEquipment === 'function' && typeof getAmuletById === 'function') {
            const eq = getHeroEquipment(player.class);
            if (eq?.amuleto) {
                const a = getAmuletById(eq.amuleto);
                if (a) return a;
            }
        }
    } catch (e) {}
    return player.equippedAmulet || null;
}

// Prepara os stats LOCAIS do meu herói (nível + equipamento/encanto +
// Selo Divino) uma única vez. O adversário nunca é recalculado com o
// meu save: os stats dele vêm do retrato que o cliente dele publicou.
function pvpPrepararStatsLocais(p, preservarHp) {
    const heroData = (typeof STORY_HERO_CLASSES !== 'undefined')
        ? STORY_HERO_CLASSES[p.class] : null;
    p.element = heroData?.element
        || (typeof getSaveElement === 'function' ? getSaveElement() : null)
        || p.element || 'FOGO';

    const hpAntes = p.hp;
    p.maxHp = heroData?.hp || p.maxHp || 16;
    p.bonusAtk = 0;

    // Equipamento (arma/amuleto, já com encanto via getWeaponById/
    // getAmuletById dentro do applyHeroEquipment) entra em bonusAtk/maxHp.
    if (typeof applyHeroEquipment === 'function') {
        try { applyHeroEquipment(p); } catch (e) {}
    }
    p.equipApplied = true;

    // Nível: HP entra no maxHp; ATK de nível é somado no executor
    // (mesma composição de hoje, sem duplicar em bonusAtk).
    if (typeof getHeroBonusFromLevel === 'function') {
        const b = getHeroBonusFromLevel(p.class) || {};
        if (b.hp > 0) p.maxHp += b.hp;
    }
    p.levelBonusApplied = true;

    // Selo Divino: HP entra no maxHp; ATK é somado no executor.
    const divino = pvpBonusDivino(p.class);
    p.divinoHp = divino.hp;
    p.divinoAtk = divino.atk;
    if (divino.hp > 0) p.maxHp += divino.hp;

    p.hp = preservarHp
        ? Math.max(0, Math.min(p.maxHp, hpAntes ?? p.maxHp))
        : p.maxHp;
    p.statsPublicados = true;

    const amuleto = pvpAmuletoEquipado(p);
    if (amuleto) p.equippedAmulet = amuleto;

    pvpLog('Stats locais:', p.class, '| HP', p.hp + '/' + p.maxHp,
        '| bonusAtk', p.bonusAtk, '| divino', divino.hp + 'HP/' + divino.atk + 'ATK',
        '| elemento', p.element);
    return p;
}

// =================================================================
// 4. HELPERS DE TELA
// =================================================================
function pvpMostrarGameScreen() {
    ['introScreen', 'titleScreen', 'modeScreen', 'playersScreen',
     'challengeScreen', 'configScreen', 'tutorialScreen', 'storyScreen']
        .forEach(id => {
            const el = document.getElementById(id);
            if (el) { el.style.display = 'none'; el.classList.remove('active'); }
        });
    const gs = document.getElementById('gameScreen');
    if (gs) { gs.style.display = 'flex'; gs.classList.add('active'); }
    window.currentScreen = 'game';
}

// =================================================================
// 5. LOGIN
// =================================================================
async function pvpInit() {
    if (pvpUser) return true;
    if (pvpFbAuth.currentUser) { pvpUser = pvpFbAuth.currentUser; return true; }
    try {
        const r = await pvpFbAuth.signInAnonymously();
        pvpUser = r.user;
        pvpLog('Login OK:', pvpUser.uid);
        return true;
    } catch (e) {
        console.error('[pvp] Erro no login:', e);
        uiAviso('Erro ao conectar no Firebase.');
        return false;
    }
}

// =================================================================
// 6. SISTEMA DE APOSTA
// =================================================================
function pvpCreditar(xp, gold) {
    if (xp > 0) STORY_PROGRESS.totalXP = (STORY_PROGRESS.totalXP || 0) + xp;
    if (gold > 0) STORY_PROGRESS.gold = (STORY_PROGRESS.gold || 0) + gold;
    if (typeof saveStoryProgress === 'function') saveStoryProgress();
}

function pvpDebitar(xp, gold) {
    if (xp > 0) STORY_PROGRESS.totalXP = Math.max(0, (STORY_PROGRESS.totalXP || 0) - xp);
    if (gold > 0) STORY_PROGRESS.gold = Math.max(0, (STORY_PROGRESS.gold || 0) - gold);
    if (typeof saveStoryProgress === 'function') saveStoryProgress();
}

function pvpModalAposta() {
    return new Promise(resolve => {
        const meuXP = STORY_PROGRESS.totalXP || 0;
        const meuGold = STORY_PROGRESS.gold || 0;
        const old = document.getElementById('pvpModalAposta');
        if (old) old.remove();

        const modal = document.createElement('div');
        modal.id = 'pvpModalAposta';
        modal.className = 'coop-painel-overlay';
        modal.style.zIndex = '21000';
        modal.innerHTML = `
            <div class="coop-painel-container" style="max-width: 480px;">
                <div class="coop-painel-header">
                    <h2>🔥 PVP VALENDO</h2>
                    <button class="coop-painel-close" id="pvpApostaCancelar">✕ CANCELAR</button>
                </div>
                <div class="coop-painel-subtitle">
                    Defina o que está em jogo. Quem perder, perde isso.<br>Quem ganhar, leva tudo.
                </div>
                <div style="padding: 20px;">
                    <div style="margin-bottom: 18px;">
                        <label style="display:block; color:#d9c89a; font-family:'Cinzel',serif; font-size:.85rem; margin-bottom:8px;">
                            ⭐ XP APOSTADO (você tem ${meuXP})
                        </label>
                        <input type="range" id="pvpApostaXP" min="0" max="${meuXP}" step="5" value="0" style="width:100%; accent-color:#e8b923;">
                        <div style="text-align:center; color:#e8b923; font-family:'Cinzel',serif; font-size:1.3rem; font-weight:700; margin-top:8px;" id="pvpApostaXPVal">0 XP</div>
                    </div>
                    <div style="margin-bottom: 18px;">
                        <label style="display:block; color:#d9c89a; font-family:'Cinzel',serif; font-size:.85rem; margin-bottom:8px;">
                            💰 OURO APOSTADO (você tem ${meuGold})
                        </label>
                        <input type="range" id="pvpApostaGold" min="0" max="${meuGold}" step="5" value="0" style="width:100%; accent-color:#e8b923;">
                        <div style="text-align:center; color:#e8b923; font-family:'Cinzel',serif; font-size:1.3rem; font-weight:700; margin-top:8px;" id="pvpApostaGoldVal">0 ouro</div>
                    </div>
                    <div style="background: rgba(10,6,2,0.5); padding: 12px; border-radius: 6px; border-left: 3px solid #c9a227; margin-bottom: 20px;">
                        <div style="font-family:'EB Garamond',serif; color:#b8a577; font-size:.9rem; font-style:italic;">
                            💡 Aposte 0 para jogar sem perder nada.
                        </div>
                    </div>
                    <button id="pvpApostaConfirmar" style="width:100%; padding:14px; background: linear-gradient(135deg, #6a5024, #3a2a14); color:#fff5dc; border: 2px solid #e8b923; border-radius:6px; font-family:'Cinzel',serif; font-weight:700; font-size:1rem; letter-spacing:2px; cursor:pointer;">
                        ⚔️ CRIAR SALA COM ESSA APOSTA
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        const xpS = document.getElementById('pvpApostaXP');
        const gS = document.getElementById('pvpApostaGold');
        const xpV = document.getElementById('pvpApostaXPVal');
        const gV = document.getElementById('pvpApostaGoldVal');
        xpS.oninput = () => { xpV.textContent = `${xpS.value} XP`; };
        gS.oninput = () => { gV.textContent = `${gS.value} ouro`; };

        document.getElementById('pvpApostaConfirmar').onclick = () => {
            modal.remove();
            resolve({ xp: parseInt(xpS.value) || 0, gold: parseInt(gS.value) || 0 });
        };
        document.getElementById('pvpApostaCancelar').onclick = () => {
            modal.remove();
            resolve(null);
        };
    });
}

function pvpModalAceitar(room) {
    return new Promise(resolve => {
        const apostaXP = room.aposta?.xp || 0;
        const apostaGold = room.aposta?.gold || 0;
        const meuXP = STORY_PROGRESS.totalXP || 0;
        const meuGold = STORY_PROGRESS.gold || 0;
        const temXP = meuXP >= apostaXP;
        const temGold = meuGold >= apostaGold;
        const podeEntrar = temXP && temGold;

        const old = document.getElementById('pvpModalAceitar');
        if (old) old.remove();

        const modal = document.createElement('div');
        modal.id = 'pvpModalAceitar';
        modal.className = 'coop-painel-overlay';
        modal.style.zIndex = '21000';
        modal.innerHTML = `
            <div class="coop-painel-container" style="max-width: 480px;">
                <div class="coop-painel-header">
                    <h2>⚔️ ACEITAR DESAFIO</h2>
                    <button class="coop-painel-close" id="pvpAceitarCancelar">✕ CANCELAR</button>
                </div>
                <div style="padding: 20px;">
                    <div style="text-align:center; margin-bottom:20px;">
                        <div class="entidades-nao-traduzir" style="font-family:'Cinzel',serif; color:#c39bd3; font-size:1.1rem;">${room.criador.nome}</div>
                        <div style="font-family:'EB Garamond',serif; color:#b8a577; font-size:.95rem; font-style:italic;">desafiou você valendo:</div>
                    </div>
                    ${apostaXP > 0 || apostaGold > 0 ? `
                        <div style="background: rgba(201,162,39,0.1); border: 2px solid #c9a227; border-radius: 8px; padding: 16px; margin-bottom: 20px; text-align:center;">
                            ${apostaXP > 0 ? `<div style="font-family:'Cinzel',serif; color:#e8b923; font-size:1.5rem;">⭐ ${apostaXP} XP</div>` : ''}
                            ${apostaGold > 0 ? `<div style="font-family:'Cinzel',serif; color:#e8b923; font-size:1.5rem;">💰 ${apostaGold} ouro</div>` : ''}
                        </div>
                    ` : `
                        <div style="background: rgba(10,6,2,0.5); border-left:3px solid #6ba35c; border-radius:6px; padding:16px; margin-bottom: 20px; text-align:center;">
                            <div style="color:#8ac070; font-family:'EB Garamond',serif; font-style:italic;">Partida amistosa</div>
                        </div>
                    `}
                    <div style="background: rgba(10,6,2,0.5); padding: 12px; border-radius: 6px; margin-bottom: 20px;">
                        <div style="font-family:'Cinzel',serif; color:#8a7a52; font-size:.75rem; margin-bottom:6px;">SEU SALDO</div>
                        <div style="color:${temXP ? '#8ac070' : '#d05050'}; font-family:'EB Garamond',serif;">⭐ ${meuXP} XP ${!temXP ? '(insuficiente)' : ''}</div>
                        <div style="color:${temGold ? '#8ac070' : '#d05050'}; font-family:'EB Garamond',serif;">💰 ${meuGold} ouro ${!temGold ? '(insuficiente)' : ''}</div>
                    </div>
                    <button id="pvpAceitarConfirmar" ${podeEntrar ? '' : 'disabled'} style="width:100%; padding:14px; background: ${podeEntrar ? 'linear-gradient(135deg, #6a5024, #3a2a14)' : '#2a1f10'}; color:${podeEntrar ? '#fff5dc' : '#6a5024'}; border: 2px solid ${podeEntrar ? '#e8b923' : '#3d2d18'}; border-radius:6px; font-family:'Cinzel',serif; font-weight:700; cursor:${podeEntrar ? 'pointer' : 'not-allowed'};">
                        ${podeEntrar ? '⚔️ ACEITAR E ENTRAR' : '✕ SALDO INSUFICIENTE'}
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        if (podeEntrar) {
            document.getElementById('pvpAceitarConfirmar').onclick = () => { modal.remove(); resolve(true); };
        }
        document.getElementById('pvpAceitarCancelar').onclick = () => { modal.remove(); resolve(false); };
    });
}

// =================================================================
// 7. PAINEL DE SALAS
// =================================================================
let pvpPainelUnsubs = [];

function pvpAbrirPainel() {
    if (window._pvpMode && pvpPartidaConcluida) {
        // NOVO DUELO a partir da tela final: encerra a partida anterior
        // (flags/banner/listener/overlay) antes de abrir o painel,
        // senao o estado PvP vazava para a proxima tela (ato solo).
        Promise.resolve(window.pvpSairParaAldeia()).then(() => pvpAbrirPainel());
        return;
    }
    if (!pvpUser) { pvpInit().then(ok => { if (ok) pvpAbrirPainel(); }); return; }

    const old = document.getElementById('pvpPainel');
    if (old) old.remove();
    pvpPainelUnsubs.forEach(u => u && u());
    pvpPainelUnsubs = [];

    const painel = document.createElement('div');
    painel.id = 'pvpPainel';
    painel.className = 'coop-painel-overlay';
    painel.innerHTML = `
        <div class="coop-painel-container">
            <div class="coop-painel-header">
                <h2>⚔️ PVP ONLINE</h2>
                <button class="coop-painel-close" onclick="pvpFecharPainel()">✕ FECHAR</button>
            </div>
            <div class="coop-painel-subtitle">
                Duelo 1 vs 1 online. Turnos alternados.
            </div>
            <div class="coop-painel-section">
                <div class="coop-painel-section-title">🎯 CRIAR PARTIDA</div>
                <div style="padding: 12px 0;">
                    <button class="coop-btn-coop entrar" style="width: 100%; padding: 14px;" onclick="pvpCriarSala()">
                        ➕ CRIAR SALA PVP
                    </button>
                </div>
            </div>
            <div class="coop-painel-section">
                <div class="coop-painel-section-title">
                    👤 MINHAS PARTIDAS <span class="coop-count" id="pvpCountMinhas">0</span>
                </div>
                <div class="coop-lista" id="pvpListaMinhas">
                    <div class="coop-empty">Carregando...</div>
                </div>
            </div>
            <div class="coop-painel-section">
                <div class="coop-painel-section-title">
                    🌐 SALAS ABERTAS <span class="coop-count" id="pvpCountAbertas">0</span>
                </div>
                <div class="coop-lista" id="pvpListaAbertas">
                    <div class="coop-empty">Carregando...</div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(painel);
    // Garante login antes de assinar listeners, senão as regras negam leitura.
    (pvpUser ? Promise.resolve(true) : pvpInit()).then(ok => {
        if (!ok) { console.warn('[pvp] Sem login, listeners não assinados.'); return; }
        pvpAssinarMinhas();
        pvpAssinarAbertas();
    });
}

function pvpFecharPainel() {
    pvpPainelUnsubs.forEach(u => u && u());
    pvpPainelUnsubs = [];
    const p = document.getElementById('pvpPainel');
    if (p) p.remove();
}

function pvpAssinarMinhas() {
    let c = [], o = [];
    const render = () => {
        const list = document.getElementById('pvpListaMinhas');
        const count = document.getElementById('pvpCountMinhas');
        if (!list) return;
        const todas = [...c, ...o];
        count.textContent = todas.length;
        if (todas.length === 0) {
            list.innerHTML = '<div class="coop-empty">Você não tem partidas.</div>';
            return;
        }
        todas.sort((a, b) => (b.atualizadaEm?.toMillis?.() || 0) - (a.atualizadaEm?.toMillis?.() || 0));
        list.innerHTML = todas.map(r => pvpRenderCard(r, 'minha')).join('');
    };

    const u1 = pvpFbDb.collection(PVP_ROOMS)
        .where('criador.uid', '==', pvpUser.uid)
        .onSnapshot(s => {
            c = s.docs.map(d => ({ id: d.id, ...d.data() }))
                .filter(r => r.status !== 'concluida' && r.status !== 'cancelada');
            render();
        }, e => console.warn('[pvp] Listener minhas (criador):', e));

    const u2 = pvpFbDb.collection(PVP_ROOMS)
        .where('oponente.uid', '==', pvpUser.uid)
        .onSnapshot(s => {
            o = s.docs.map(d => ({ id: d.id, ...d.data() }))
                .filter(r => r.status !== 'concluida' && r.status !== 'cancelada');
            render();
        }, e => console.warn('[pvp] Listener minhas (oponente):', e));

    pvpPainelUnsubs.push(u1, u2);
}

function pvpAssinarAbertas() {
    const unsub = pvpFbDb.collection(PVP_ROOMS)
        .onSnapshot(s => {
            const list = document.getElementById('pvpListaAbertas');
            const count = document.getElementById('pvpCountAbertas');
            if (!list) return;

            const abertas = s.docs
                .map(d => ({ id: d.id, ...d.data() }))
                .filter(r => r.criador?.uid !== pvpUser.uid && !r.oponente?.uid && r.status === 'aguardando_oponente')
                .sort((a, b) => (b.criadaEm?.toMillis?.() || 0) - (a.criadaEm?.toMillis?.() || 0));

            count.textContent = abertas.length;
            if (abertas.length === 0) {
                list.innerHTML = '<div class="coop-empty">Nenhuma sala aberta.</div>';
                return;
            }
            list.innerHTML = abertas.map(r => pvpRenderCard(r, 'aberta')).join('');
        }, e => console.warn('[pvp] Listener abertas:', e));
    pvpPainelUnsubs.push(unsub);
}

function pvpRenderCard(room, tipo) {
    const isC = room.criador?.uid === pvpUser.uid;
    const isO = room.oponente?.uid === pvpUser.uid;
    const aposta = room.aposta || { xp: 0, gold: 0 };
    const apostaTxt = (aposta.xp > 0 || aposta.gold > 0)
        ? `⭐ ${aposta.xp} XP · 💰 ${aposta.gold} ouro`
        : 'Sem aposta';

    let badge = '';
    let acoes = '';

    if (tipo === 'aberta') {
        badge = '<span class="coop-badge amarelo">🟡 Aberta</span>';
        acoes = `<button class="coop-btn-coop entrar" onclick="pvpEntrarSala('${window.escapeHtmlEntidades(String(room.id).replace(/\\/g,'\\\\').replace(/'/g,"\\'"))}')">⚔️ ENTRAR</button>`;
    } else {
        if (room.status === 'pausada') {
            badge = '<span class="coop-badge cinza">⏸️ Pausada</span>';
        } else if (room.status === 'aguardando_oponente') {
            badge = '<span class="coop-badge amarelo">⏳ Aguardando</span>';
        } else {
            const turnoDe = room.estadoJogo?.turnoDe;
            const meuTurno = (isC && turnoDe === 'criador') || (isO && turnoDe === 'oponente');
            badge = meuTurno
                ? '<span class="coop-badge verde">🎯 SEU TURNO</span>'
                : '<span class="coop-badge amarelo">⏳ Aguardando</span>';
        }
        acoes = `
            <button class="coop-btn-coop" onclick="pvpContinuarSala('${window.escapeHtmlEntidades(String(room.id).replace(/\\/g,'\\\\').replace(/'/g,"\\'"))}')">▶ CONTINUAR</button>
            ${isC ? `<button class="coop-btn-coop cancelar" onclick="pvpCancelarSala('${window.escapeHtmlEntidades(String(room.id).replace(/\\/g,'\\\\').replace(/'/g,"\\'"))}')">🗑️</button>` : ''}
        `;
    }

    return `
        <div class="coop-card">
            <div class="coop-card-header">
                <span class="coop-card-fase">⚔️ PVP 1v1</span>
                ${badge}
            </div>
            <div class="coop-card-players">
                <span class="coop-jogador ${isC ? 'me' : ''}">👤 <span class="entidades-nao-traduzir">${window.escapeHtmlEntidades(room.criador?.nome || '?')}</span> <b>(${window.escapeHtmlEntidades(room.criador?.heroi || '?')})</b></span>
                <span class="coop-vs">vs</span>
                <span class="coop-jogador ${isO ? 'me' : ''} ${!room.oponente ? 'vazio' : ''}">
                    ${room.oponente ? `👤 <span class="entidades-nao-traduzir">${window.escapeHtmlEntidades(room.oponente.nome)}</span> <b>(${window.escapeHtmlEntidades(room.oponente.heroi)})</b>` : '❓ aguardando...'}
                </span>
            </div>
            <div style="text-align:center; font-family:'EB Garamond',serif; color:#e8b923; font-size:.85rem; margin-top:6px;">
                🔥 ${apostaTxt}
            </div>
            <div class="coop-card-acoes">${acoes}</div>
        </div>
    `;
}

// =================================================================
// 8. CRIAR SALA
// =================================================================
async function pvpCriarSala() {
    try {
        if (!pvpUser) { const ok = await pvpInit(); if (!ok) return; }

        pvpMeuHeroClass = (STORY_PROGRESS.selectedHeroes || ['Tupa'])[0];
        const heroData = STORY_HERO_CLASSES[pvpMeuHeroClass];
        if (!heroData) { uiAviso('Selecione um herói antes.'); return; }

        pvpMeuNome = pvpSanitize(localStorage.getItem('coop_player_name') || 'Jogador');

        const aposta = await pvpModalAposta();
        if (!aposta) return;

        // Estado
        // v267: limpa resquicio de raid/coop/evento antes do PvP.
        if (typeof window._limparOnlineResidual === 'function') window._limparOnlineResidual('pvp');
        window._pvpMode = true;
        pvpRole = 'criador';
        pvpRoomId = null;
        pvpRoomData = null;
        pvpEventosTurno = [];
        pvpReplayRodando = false;
        pvpFinalizando = false;
        pvpPartidaConcluida = false;
        pvpProcessandoMorte = false;
        pvpAguardandoOponente = true;
        pvpMinhaAposta = aposta;

        // Config players
        try { mode = 'PVP'; } catch(e) {}
        window.mode = 'PVP';
        playerCount = 2;
        playerConfigs[0].active = true;
        playerConfigs[0].class = pvpMeuHeroClass;
        playerConfigs[0].name = pvpMeuNome;
        playerConfigs[1].active = true;
        playerConfigs[1].class = pvpMeuHeroClass;
        playerConfigs[1].name = 'aguardando...';

        pvpFecharPainel();
        pvpMostrarGameScreen();

        // Setup do initGame adaptado (usa o initGame original)
        const _origInitGame = window.initGame;
        window.initGame = async function() {
            const prevStory = window._storyMode;
            window._storyMode = false;

            try {
                await _origInitGame.apply(this, arguments);
            } finally {
                window.initGame = _origInitGame;
                window._storyMode = prevStory;
            }

            await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

            pvpRebuildPlayers();
            pvpBloquearTurno();
            setTimeout(() => pvpInjetarUI(), 500);
        };

        // Chama initGame
        if (typeof initGame === 'function') {
            await initGame();
        }

        // Cria sala
        await pvpCriarSalaNoFirestore(aposta);

        pvpLog('Sala criada. Aguardando oponente...');
    } catch (e) {
        console.error('[pvp] ERRO em pvpCriarSala:', e);
        console.error(e.stack);
        uiAviso('Erro ao criar sala: ' + e.message);
    }
}

async function pvpCriarSalaNoFirestore(aposta) {
    const heroData = STORY_HERO_CLASSES[pvpMeuHeroClass];
    const estado = pvpCapturarEstado();

    const roomData = {
        status: 'aguardando_oponente',
        aposta: { xp: aposta.xp || 0, gold: aposta.gold || 0 },
        criador: {
            uid: pvpUser.uid,
            nome: pvpMeuNome,
            heroi: heroData?.displayName || pvpMeuHeroClass,
            heroiClass: pvpMeuHeroClass,
            saveName: STORY_CURRENT_SAVE_NAME,
            heroiElemento: pvpElemHeroiLocal(pvpMeuHeroClass),
            saveElemento: pvpElemSaveLocal(),
            ...pvpVisualLocal(pvpMeuHeroClass),
        },
        oponente: null,
        estadoJogo: {
            grid: estado.grid,
            amulets: estado.amulets,
            players: estado.players,
            turnoDe: null,
            eventosTurno: [],
        },
        criadaEm: firebase.firestore.FieldValue.serverTimestamp(),
        atualizadaEm: firebase.firestore.FieldValue.serverTimestamp(),
    };

    const ref = await pvpFbDb.collection(PVP_ROOMS).add(roomData);
    pvpRoomId = ref.id;

    pvpLog('Sala criada:', ref.id);
    if (typeof showToast === 'function') {
        showToast('⚔️', `Sala criada! Aposta: ${aposta.xp} XP + ${aposta.gold} ouro`, '⚔️');
    }

    pvpInstalarListener();
    pvpAtualizarUI();
}

// =================================================================
// 9. ENTRAR EM SALA
// =================================================================
async function pvpEntrarSala(roomId) {
    try {
        if (!pvpUser) { const ok = await pvpInit(); if (!ok) return; }

        let room;
        try {
            const doc = await pvpFbDb.collection(PVP_ROOMS).doc(roomId).get();
            if (!doc.exists) { uiAviso('Sala não encontrada.'); return; }
            room = { id: doc.id, ...doc.data() };
        } catch (e) { uiAviso('Erro: ' + e.message); return; }

        if (room.criador?.uid === pvpUser.uid) { uiAviso('Você não pode entrar na sua própria sala.'); return; }
        if (room.oponente?.uid) { uiAviso('Sala já tem oponente.'); return; }
        if (room.status === 'concluida' || room.status === 'cancelada') {
            uiAviso('Esta partida já foi concluída.'); return;
        }

        const meuHeroClass = (STORY_PROGRESS.selectedHeroes || ['Tupa'])[0];
        const meuHeroData = STORY_HERO_CLASSES[meuHeroClass];
        const meuNome = pvpSanitize(localStorage.getItem('coop_player_name') || 'Jogador');
        if (!meuHeroData) { uiAviso('Herói inválido.'); return; }

        const aceitou = await pvpModalAceitar(room);
        if (!aceitou) return;

        // Publica MEUS stats reais (nível/equipamento/encanto/divino)
        // no retrato: sem isso o criador joga o 1º turno contra o HP
        // placeholder que ele mesmo criou, e os clientes dessincronizam.
        const placeholder = room.estadoJogo?.players?.[1] || {};
        const meuPlayer = pvpPrepararStatsLocais({
            id: 1,
            x: placeholder.x ?? 4, y: placeholder.y ?? 0,
            hp: meuHeroData.hp || 16, maxHp: meuHeroData.hp || 16,
            class: meuHeroClass, element: meuHeroData.element || 'FOGO',
            name: meuNome, skillUsed: false, dead: false, bonusAtk: 0,
            placeholder: false,
        }, false);
        const playersPublicados = [...(room.estadoJogo?.players || [])];
        playersPublicados[1] = pvpCapturarJogador(meuPlayer);

        try {
            await pvpFbDb.collection(PVP_ROOMS).doc(roomId).update({
                oponente: {
                    uid: pvpUser.uid, nome: meuNome,
                    heroi: meuHeroData.displayName, heroiClass: meuHeroClass,
                    saveName: STORY_CURRENT_SAVE_NAME,
                    heroiElemento: pvpElemHeroiLocal(meuHeroClass),
                    saveElemento: pvpElemSaveLocal(),
                    ...pvpVisualLocal(meuHeroClass),
                },
                status: 'turno_criador',
                'estadoJogo.turnoDe': 'criador',
                'estadoJogo.players': playersPublicados,
                'estadoJogo.ultimaAcao': {
                    tipo: 'entrada_oponente',
                    resumo: `${meuNome} entrou`,
                    em: Date.now(),
                },
                atualizadaEm: firebase.firestore.FieldValue.serverTimestamp(),
            });
        } catch (e) { uiAviso('Erro ao entrar: ' + e.message); return; }

        // Estado
        // v267: limpa resquicio de raid/coop/evento antes do PvP.
        if (typeof window._limparOnlineResidual === 'function') window._limparOnlineResidual('pvp');
        window._pvpMode = true;
        pvpRole = 'oponente';
        pvpRoomId = roomId;
        pvpRoomData = room;
        pvpMeuHeroClass = meuHeroClass;
        pvpMeuNome = meuNome;
        pvpEventosTurno = [];
        pvpReplayRodando = false;
        pvpFinalizando = false;
        pvpPartidaConcluida = false;
        pvpProcessandoMorte = false;
        pvpAguardandoOponente = false;
        pvpMinhaAposta = { xp: room.aposta?.xp || 0, gold: room.aposta?.gold || 0 };

        try { mode = 'PVP'; } catch(e) {}
        window.mode = 'PVP';
        playerCount = 2;
        playerConfigs[0].active = true;
        playerConfigs[0].class = room.criador.heroiClass;
        playerConfigs[0].name = room.criador.nome;
        playerConfigs[1].active = true;
        playerConfigs[1].class = meuHeroClass;
        playerConfigs[1].name = meuNome;

        pvpFecharPainel();
        pvpMostrarGameScreen();

        const _origInitGame = window.initGame;
        window.initGame = async function() {
            const prevStory = window._storyMode;
            window._storyMode = false;

            try {
                await _origInitGame.apply(this, arguments);
            } finally {
                window.initGame = _origInitGame;
                window._storyMode = prevStory;
            }

            await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

            try {
                const doc = await pvpFbDb.collection(PVP_ROOMS).doc(roomId).get();
                if (doc.exists) pvpRoomData = { id: doc.id, ...doc.data() };
            } catch (e) {}

            pvpRebuildPlayers();
            pvpInstalarListener();
            setTimeout(() => pvpInjetarUI(), 500);
        };

        if (typeof initGame === 'function') {
            await initGame();
        }

        pvpLog('Entrou na sala. Aguardando turno do criador.');
    } catch (e) {
        console.error('[pvp] ERRO em pvpEntrarSala:', e);
        uiAviso('Erro ao entrar: ' + e.message);
    }
}

// =================================================================
// 10. REBUILD PLAYERS
// =================================================================
function pvpRebuildPlayers() {
    if (!window._pvpMode) return;

    const rd = pvpRoomData || {};
    const heroCriador = rd.criador?.heroiClass || playerConfigs[0].class || 'Tupa';
    const heroOponente = rd.oponente?.heroiClass || playerConfigs[1].class || 'Tupa';

    const estadoPlayers = rd.estadoJogo?.players || [];
    const p0Data = estadoPlayers[0] || {};
    const p1Data = estadoPlayers[1] || {};

    players.length = 0;

    // Retrato é a autoridade. Stats locais (nível/equipamento/encanto/
    // divino do MEU save) só são calculados para o MEU herói e só
    // quando o retrato ainda não traz stats publicados (criação da
    // sala ou sala legada). O adversário NUNCA é recalculado com o
    // meu save — era isso que dessincronizava HP/ATK entre clientes.
    const meuIdx = pvpMeuIdx();
    const partidaEmAndamento = !!(rd.estadoJogo?.turnoDe || rd.status?.startsWith('turno_'));
    const montar = (i, pData, heroClass, nome, placeholder) => {
        // Elemento efetivo vem do dono (sala/retrato), nunca do meu save.
        const _elem = pvpElemResolverDaSala(rd, i, heroClass, pData);
        const jogador = {
            id: i,
            x: pData.x ?? (i === 0 ? 3 : 4),
            y: pData.y ?? (i === 0 ? 7 : 0),
            hp: pData.hp ?? (STORY_HERO_CLASSES[heroClass]?.hp || 16),
            maxHp: pData.maxHp ?? (STORY_HERO_CLASSES[heroClass]?.hp || 16),
            class: pData.statsPublicados && pData.class ? pData.class : heroClass,
            element: _elem.elem,
            _elemSync: _elem.elem,
            _saveElemSync: _elem.save,
            name: nome,
            skillUsed: pData.skillUsed || false,
            dead: pData.dead || false,
            bonusAtk: pData.bonusAtk || 0,
            placeholder: !!placeholder,
            statsPublicados: !!pData.statsPublicados,
            divinoHp: pData.divinoHp || 0,
            divinoAtk: pData.divinoAtk || 0,
            _negrinhoReviveUsed: !!pData.negrinhoReviveUsado,
            _abyaEcoUsado: !!pData.abyaEcoUsado,
            _nivelSync: placeholder ? null
                : (typeof pData.nivel === 'number' ? pData.nivel
                    : ((i === 0 ? rd.criador : rd.oponente)?.heroiNivel ?? null)),
            _skinSync: placeholder ? null
                : (pData.skinId ?? ((i === 0 ? rd.criador : rd.oponente)?.skinId ?? null)),
            _auraSync: placeholder ? null
                : (pData.auraId ?? ((i === 0 ? rd.criador : rd.oponente)?.auraId
                    ?? (i === meuIdx ? pvpVisualLocal(heroClass).auraId : null))),
        };
        if (i === meuIdx && !jogador.placeholder) {
            if (!jogador.statsPublicados) {
                // Sala nova (eu criando) → HP cheio. Sala legada em
                // andamento → preserva o HP do retrato, só corrige o teto.
                pvpPrepararStatsLocais(jogador, partidaEmAndamento);
            } else {
                // Stats já publicados: só religa o amuleto (cura de fim
                // de turno), sem somar bônus de novo.
                jogador.levelBonusApplied = true;
                jogador.equipApplied = true;
                const amuleto = pvpAmuletoEquipado(jogador);
                if (amuleto) jogador.equippedAmulet = amuleto;
            }
        }
        return jogador;
    };

    players.push(montar(0, p0Data, heroCriador, rd.criador?.nome || 'Criador', false));
    players.push(montar(1, p1Data, rd.oponente?.heroiClass || heroOponente,
        rd.oponente?.nome || 'aguardando...', !rd.oponente?.uid));

    // Tokens — cor alterada (hue) SÓ se os dois heróis forem iguais,
    // já na criação (a correção tardia do patch V5.0 continua como rede).
    const mesmoHeroi = players[0].class === players[1].class && !players[1].placeholder;
    const board = document.getElementById('board');
    if (board) {
        board.querySelectorAll('.token').forEach(t => t.remove());
        players.forEach((p, i) => {
            const tok = document.createElement('div');
            tok.id = `tokenP${i}`;
            tok.className = 'token' + (mesmoHeroi ? ` p-hue-${i}` : '');
            if (p.placeholder) tok.classList.add('placeholder');
            if (p.dead) tok.classList.add('dead');

            const spriteSrc = p.placeholder ? ''
                : ((typeof window.skinsSpriteDaSkin === 'function'
                    && window.skinsSpriteDaSkin(p.class, p._skinSync)) || SPRITES[p.class]);
            const imgHTML = p.placeholder
                ? `<div class="coop-silhueta">?</div>`
                : `<img id="imgP${i}" src="${spriteSrc}" class="normal">`;

            tok.innerHTML = `
                <div class="hp-container"><div id="hpBarP${i}" class="hp-bar"></div></div>
                ${imgHTML}
            `;
            board.appendChild(tok);
        });
    }

    // Grid + amulets
    if (rd.estadoJogo?.grid) {
        for (let i = 0; i < 64; i++) {
            if (rd.estadoJogo.grid[i]) grid[i] = rd.estadoJogo.grid[i];
        }
    }
    if (rd.estadoJogo?.amulets) {
        amulets.length = 0;
        rd.estadoJogo.amulets.forEach(a => amulets.push(a));
    }

    // PvP não tem corrupção: limpa resíduo do modo história para os
    // monitores de purificação não acordarem durante o PA interativo.
    if (Array.isArray(window._corruptedTiles)) window._corruptedTiles = [];

    // ⭐ Sincroniza o "boss" com o adversário (para o bossCard mostrar o adv)
    const advIdx = pvpAdversarioIdx();
    const adv = players[advIdx];
    if (adv) {
        boss.x = adv.x;
        boss.y = adv.y;
        boss.hp = adv.hp;
        boss.maxHp = adv.maxHp;
        boss.dead = adv.dead;
        boss.type = adv.class;  // guarda a classe do herói
    }

    window.currentPlayerIdx = pvpMeuIdx();
    window.editingIdx = pvpMeuIdx();

    pvpRenderTudo();
    pvpAtualizarUI();
}

function pvpRenderTudo() {
    if (typeof updateVisuals === 'function') updateVisuals();
    if (typeof updateHeroCard === 'function') updateHeroCard();
    if (typeof updateAllSpriteDirections === 'function') updateAllSpriteDirections();
    if (typeof updateHeaderBossName === 'function') updateHeaderBossName();

    // ⭐ Boss card = adversário
    const advIdx = pvpAdversarioIdx();
    const adv = players[advIdx];
    if (adv) {
        const spriteEl = document.getElementById('bossCardSprite');
        const nameEl = document.getElementById('bossCardName');
        const hpEl = document.getElementById('bossCardHp');
        if (spriteEl && SPRITES[adv.class]) spriteEl.src = SPRITES[adv.class];
        if (nameEl) nameEl.textContent = adv.name || 'Adversário';
        if (hpEl) hpEl.innerHTML = `HP: <b>${adv.hp}</b> / ${adv.maxHp}`;
    }

    // Tokens mortos
    players.forEach((p, i) => {
        const tok = document.getElementById(`tokenP${i}`);
        if (tok) {
            if (p.dead) tok.classList.add('dead');
            else tok.classList.remove('dead');
        }
    });
}

function pvpAtualizarUI() {
    const banner = document.getElementById('pvpBanner');
    if (!banner) return;
    if (!window._pvpMode) { banner.remove(); return; }
    if (pvpReplayRodando) return;

    if (pvpAguardandoOponente) {
        banner.innerHTML = `
            <span class="coop-banner-icon">⏳</span>
            <span class="coop-banner-text">AGUARDANDO OPONENTE</span>
            <span class="coop-banner-hint">Você jogará quando alguém entrar</span>
        `;
        banner.classList.add('waiting');
        banner.classList.remove('active');
        return;
    }

    const meuIdx = pvpMeuIdx();
    const eu = players[meuIdx];

    if (eu?.dead) {
        banner.innerHTML = `
            <span class="coop-banner-icon">💀</span>
            <span class="coop-banner-text">VOCÊ PERDEU</span>
            <span class="coop-banner-hint">Aguardando fim da partida</span>
        `;
        banner.classList.add('waiting');
        banner.classList.remove('active');
        return;
    }

    if (!pvpEhMeuTurno()) {
        const advIdx = pvpAdversarioIdx();
        const adv = players[advIdx];
        const nomeAdv = adv?.name || 'adversário';
        banner.innerHTML = `
            <span class="coop-banner-icon">⏳</span>
            <span class="coop-banner-text">AGUARDANDO ${nomeAdv.toUpperCase()}</span>
            <span class="coop-banner-hint">Sua vez vem a seguir</span>
        `;
        banner.classList.add('waiting');
        banner.classList.remove('active');
    } else {
        banner.innerHTML = `
            <span class="coop-banner-icon">🎯</span>
            <span class="coop-banner-text">SEU TURNO</span>
            <span class="coop-banner-hint">Jogue e clique em "JOGAR TURNO"</span>
        `;
        banner.classList.add('active');
        banner.classList.remove('waiting');
    }
}

function pvpInjetarUI() {
    // Badge
    const header = document.querySelector('.game-title');
    if (header && !header.querySelector('#pvpBadge')) {
        const badge = document.createElement('span');
        badge.className = 'coop-badge';
        badge.id = 'pvpBadge';
        badge.textContent = pvpRole === 'criador' ? '⚔️ PVP · Criador' : '⚔️ PVP · Oponente';
        badge.style.marginLeft = '8px';
        header.appendChild(badge);
    }

    // Botão sair
    const acoes = document.querySelector('.game-header-actions');
    if (acoes && !acoes.querySelector('.pvp-sair-btn')) {
        const btn = document.createElement('button');
        btn.className = 'coop-sair-btn pvp-sair-btn';
        btn.innerHTML = '🚪 SAIR';
        btn.onclick = async () => {
            if (await uiConfirm('Sair da partida?')) pvpSairParaAldeia();
        };
        acoes.insertBefore(btn, acoes.firstChild);
    }

    // Banner topo
    const main = document.querySelector('.game-main');
    if (main && !document.getElementById('pvpBanner')) {
        const banner = document.createElement('div');
        banner.id = 'pvpBanner';
        banner.className = 'coop-banner';
        main.parentNode.insertBefore(banner, main);
    }

    // Renomeia "Boss" no painel
    const bossTitle = document.querySelector('#bossSectionWrapper .status-section-title');
    if (bossTitle) bossTitle.textContent = 'Adversário';

    pvpAtualizarUI();
}

// =================================================================
// 11. CAPTURAR ESTADO
// =================================================================
function pvpCapturarEstado() {
    return {
        grid: [...grid],
        amulets: [...amulets],
        players: pvpCapturarJogadores(),
    };
}

// =================================================================
// 12. HANDLE SELECT
// =================================================================
function pvpHandleSelect(idx) {
    if (!window._pvpMode) return;
    if (pvpPartidaConcluida || pvpReplayRodando || pvpContextoAcao) return;
    if (pvpAguardandoOponente) return;
    if (!gameActive || arcadeBossTransition) return;

    const meuIdx = pvpMeuIdx();
    const p = players[meuIdx];
    if (!p || p.placeholder || p.dead) return;
    if (!pvpEhMeuTurno()) { pvpLog('Clique bloqueado: não é meu turno'); return; }

    // Solo Sagrado
    if (skillActive) {
        const _elemSkill = pvpElemHeroiLocal(p.class);
        p.element = _elemSkill;
        grid[idx] = _elemSkill;
        const tile = document.querySelectorAll('#grid .tile')[idx];
        if (tile) tile.className = `tile bg-${_elemSkill}`;
        p.skillUsed = true;
        skillActive = false;
        document.querySelectorAll('#grid .tile').forEach(t => t.classList.remove('skill-mode'));
        if (typeof addLog === 'function') addLog(`✨ ${window.escapeHtmlEntidades(p.name)} usou SOLO SAGRADO!`);
        pvpRegistrarEvento({
            tipo: 'skill', x: idx % 8, y: Math.floor(idx / 8), elemento: p.element,
            ator: pvpSnapshot(p), alvo: pvpSnapshot(pvpGetAdversario()), em: Date.now(),
        });
        pvpAtualizarUI();
        return;
    }

    const x = idx % 8, y = Math.floor(idx / 8);

    // ⭐ Selo Divino do Tupã: clique no adversário adjacente empurra
    // 1 tile (borda/ocupado bloqueia, com desvios laterais como no
    // _empurrarBoss da história) + 5 de dano. O evento vai junto com
    // a publicação do fim do turno; se matar, publica na hora.
    const adv = pvpGetAdversario();
    if (adv && !adv.dead && !adv.placeholder && x === adv.x && y === adv.y
        && pvpDistancia(p, adv) === 1
        && p.class === 'Tupa' && pvpSeloLiderAtivo('Tupa')) {
        if (window._pvpPushCooldown && Date.now() < window._pvpPushCooldown) return;
        const dirx = adv.x - p.x, diry = adv.y - p.y;
        const destinos = [{ x: adv.x + dirx, y: adv.y + diry }];
        if (dirx !== 0) destinos.push({ x: adv.x, y: adv.y + 1 }, { x: adv.x, y: adv.y - 1 });
        else destinos.push({ x: adv.x + 1, y: adv.y }, { x: adv.x - 1, y: adv.y });
        destinos.push({ x: adv.x - dirx, y: adv.y - diry });
        const destino = destinos.find(d => pvpTileLivre(d.x, d.y, adv.id));
        if (!destino) {
            if (typeof addLog === 'function') addLog('⛔ O adversário não tem para onde ser empurrado!');
            return;
        }
        const de = { x: adv.x, y: adv.y };
        adv.x = destino.x;
        adv.y = destino.y;
        window._pvpPushCooldown = Date.now() + 350;
        path = [];
        if (typeof renderPath === 'function') renderPath();
        pvpRegistrarEvento({
            tipo: 'empurrao', fonte: 'selo_tupa', de, para: { x: adv.x, y: adv.y },
            ator: pvpSnapshot(p), alvo: pvpSnapshot(adv), em: Date.now(),
        });
        if (typeof addLog === 'function') {
            addLog(`💥 ${window.escapeHtmlEntidades(p.name)} empurrou ${window.escapeHtmlEntidades(adv.name)}!`);
        }
        if (typeof spawnFxAt === 'function') {
            spawnFxAt('impact', 'fx-impact', adv.x, adv.y, { duration: 500 });
            spawnFxAt('impact', 'fx-impact', de.x, de.y, { duration: 500 });
        }
        // Dano do Trovão Divino (passivas defensivas do alvo aplicam).
        pvpContextoAcao = { active: p, target: adv, mult: 1, fonte: 'empurrao', danoPA: 0, ataquesPA: 0 };
        try {
            pvpApplyDmg(adv, 5);
        } finally {
            pvpContextoAcao = null;
        }
        pvpRenderTudo();
        pvpHabilitarBotoes();
        return;
    }

    if (typeof isOccupied === 'function' && isOccupied(x, y, p.id)) return;
    if (x === p.x && y === p.y) return;

    if (path.length === 0) {
        if ((Math.abs(x - p.x) + Math.abs(y - p.y)) === 1) {
            path.push(idx);
            if (typeof playSfx === 'function') playSfx('click');
        }
    } else {
        const lastIdx = path[path.length - 1];
        if (idx === lastIdx) {
            path.pop();
            if (typeof playSfx === 'function') playSfx('click');
        } else if (!path.includes(idx)
                   && grid[idx] === grid[lastIdx]
                   && (Math.abs(x - lastIdx % 8) + Math.abs(y - Math.floor(lastIdx / 8))) === 1) {
            path.push(idx);
            if (typeof playSfx === 'function') playSfx('click');
        }
    }

    if (typeof renderPath === 'function') renderPath();
    pvpHabilitarBotoes();
}

// =================================================================
// 13. EXECUTE ACTION
// =================================================================
async function pvpExecuteAction() {
    if (!window._pvpMode) return;
    if (pvpPartidaConcluida || pvpReplayRodando) return;
    if (pvpAguardandoOponente) return;
    if (pvpContextoAcao) return; // já executando (anti clique duplo)

    const meuIdx = pvpMeuIdx();
    const active = players[meuIdx];
    if (!active || active.placeholder || active.dead) return;
    if (!pvpEhMeuTurno()) return;

    pvpLog('executeAction. active =', active.name, '| path =', path?.length);

    // ⚠️ NÃO limpar pvpEventosTurno aqui: Solo Sagrado e empurrão do
    // Selo já registraram eventos neste turno e eles precisam ir na
    // publicação. Quem limpa é o pvpPublicarEstado, após publicar.
    if (!path || path.length === 0) {
        pvpLog('Path vazio, passando turno');
        pvpCuraSumeDivina(active);
        pvpAplicarCurasFimDeTurno(active);
        pvpRegistrarEvento({
            tipo: 'fim', ator: pvpSnapshot(active),
            alvo: pvpSnapshot(pvpGetAdversario()), em: Date.now(),
        });
        await pvpPublicarEstado();
        return;
    }

    try {
        await pvpExecutarAcaoManual(active);
    } catch (e) {
        console.error('[pvp] Erro na execução:', e);
    }
}

// Cura do Selo Divino da Sumé no início do turno (tile do elemento).
function pvpCuraSumeDivina(active) {
    if (!active || active.class !== 'Sume' || active.dead) return 0;
    if (!pvpSeloLiderAtivo('Sume')) return 0;
    if (!active.maxHp || active.hp >= active.maxHp) return 0;
    if (grid[active.y * 8 + active.x] !== active.element) return 0;
    const restaurado = Math.min(5, active.maxHp - active.hp);
    if (restaurado <= 0) return 0;
    active.hp += restaurado;
    if (typeof showHealEffect === 'function') showHealEffect(active.x, active.y, restaurado);
    if (typeof addLog === 'function') {
        addLog(`✦ ${window.escapeHtmlEntidades(active.name)} recuperou ${restaurado} HP (Bênção Elemental).`);
    }
    pvpRegistrarEvento({
        tipo: 'cura', fonte: 'selo_sume', valor: restaurado,
        x: active.x, y: active.y,
        ator: pvpSnapshot(active), alvo: pvpSnapshot(pvpGetAdversario()),
        em: Date.now(),
    });
    return restaurado;
}

// Curas de fim de turno — mesma regra do coop (coopAplicarCurasFimDeTurno):
// nível (healPerTurn), Anhanga-Mirim abaixo de 50%, Rudá em tile AR e
// amuleto healPerTurn com chance por tier. O amuleto é resolvido na
// hora, então o encanto temático entra no valor e no tier.
function pvpAplicarCurasFimDeTurno(player) {
    if (!player || player.dead || player.hp >= player.maxHp) return 0;

    const levelBonus = typeof getHeroBonusFromLevel === 'function'
        ? (getHeroBonusFromLevel(player.class) || {}) : {};
    const passive = typeof STORY_HERO_CLASSES !== 'undefined'
        ? STORY_HERO_CLASSES[player.class]?.passive : null;
    let cura = Math.max(0, Number(levelBonus.healPerTurn) || 0);

    if ((player.class === 'Anhanga-Mirim' || passive === 'anhanga_mirim_regen')
        && player.hp < Math.floor(player.maxHp * 0.5)) {
        cura += 1;
    }
    if ((player.class === 'Rudá' || passive === 'ruda_ar_regen')
        && grid[player.y * 8 + player.x] === 'AR') {
        cura += 1;
    }

    const amuleto = pvpAmuletoEquipado(player);
    const curaAmuletoBase = Number(amuleto?.efeito?.healPerTurn) || 0;
    if (curaAmuletoBase > 0) {
        const tier = Number(amuleto?.tier)
            || (typeof getTierFromUid === 'function'
                ? getTierFromUid(amuleto?.uid || amuleto?.id) : 0)
            || 0;
        const chance = [0.5, 0.6, 0.7][Math.max(0, Math.min(2, tier))];
        if (Math.random() < chance) cura += curaAmuletoBase;
    }

    const restaurado = Math.min(cura, player.maxHp - player.hp);
    if (restaurado <= 0) return 0;

    player.hp += restaurado;
    if (typeof showHealEffect === 'function') showHealEffect(player.x, player.y, restaurado);
    if (typeof updateHeroCard === 'function') updateHeroCard();
    if (typeof updateVisuals === 'function') updateVisuals();
    if (typeof addLog === 'function') {
        addLog(`💚 ${window.escapeHtmlEntidades(player.name)} recuperou ${restaurado} HP no fim do turno.`);
    }
    pvpRegistrarEvento({
        tipo: 'cura', fonte: 'fim_turno', valor: restaurado,
        x: player.x, y: player.y,
        ator: pvpSnapshot(player), alvo: pvpSnapshot(pvpGetAdversario()),
        em: Date.now(),
    });
    return restaurado;
}

// =================================================================
// PA (Poder Ancestral) dos 27 heróis no adversário
// -----------------------------------------------------------------
// Usa a cadeia da história (triggerBravelyChain) com _storyMode
// temporário e _pvpMode suspenso — sem isso as guardas anti-PvP
// desviam para o PA simplificado antigo e os 24 heróis novos não
// dão o dano de área. Todo dano da cadeia é roteado de applyDmg
// para pvpApplyDmg (passivas + evento + morte), nunca para o
// applyDmg da história (que trata o alvo como boss).
// =================================================================
async function pvpExecutarPA(active, target, totalAtk) {
    const heroData = (typeof STORY_HERO_CLASSES !== 'undefined')
        ? STORY_HERO_CLASSES[active.class] : null;
    const paKey = heroData?.paKey || null;

    const atorDe = { x: active.x, y: active.y };
    const alvoDe = { x: target.x, y: target.y };
    const hpAtorAntes = active.hp;
    const hpAlvoAntes = target.hp;
    const gridAntes = [...grid];

    // Evento entra ANTES do PA (ordem certa no replay: animação →
    // dano) e é preenchido ao final, antes da publicação.
    const evBravely = pvpRegistrarEvento({
        tipo: 'bravely', heroClass: active.class, paKey,
        atorDe, alvoDe, em: Date.now(),
    });

    if (pvpContextoAcao) {
        pvpContextoAcao.fonte = 'pa';
        pvpContextoAcao.danoPA = 0;
        pvpContextoAcao.ataquesPA = 0;
        pvpContextoAcao.reviveuPA = false;
    }
    active.totalAtk = totalAtk; // Pajé Anhanguera dobra usando totalAtk

    // "boss" espelha o adversário para código de PA que lê o global.
    boss.x = target.x; boss.y = target.y;
    boss.hp = target.hp; boss.maxHp = target.maxHp;
    boss.dead = target.dead; boss.type = target.class;

    // Curupira/Rudá escolhem tiles por clique; os demais PAs não
    // podem receber clique no meio da animação.
    const paInterativo = paKey === 'curupira_chuva_flechas' || paKey === 'ruda_flecha_amor';
    const gridEl = document.getElementById('grid');
    if (gridEl && !paInterativo) gridEl.style.pointerEvents = 'none';

    const prevApplyDmg = window.applyDmg;
    window.applyDmg = function (t, amt) {
        if (t === target || t === active) return pvpApplyDmg(t, amt);
        if (typeof boss !== 'undefined' && t === boss) return pvpApplyDmg(target, amt);
        return 0;
    };
    try {
        if (typeof showBravelyAnimation === 'function') {
            await showBravelyAnimation(active.class);
        }
        if (typeof triggerBravelyChain === 'function') {
            await pvpComModoHistoriaAsync(() => triggerBravelyChain(active, target, totalAtk));
        }
    } catch (e) {
        console.error('[pvp] Erro no PA:', e);
    } finally {
        window.applyDmg = prevApplyDmg;
        if (gridEl) gridEl.style.pointerEvents = '';
        if (pvpContextoAcao) pvpContextoAcao.fonte = 'ataque';
    }

    // Empurrão/puxão do PA move o adversário direto (Matinta joga pra
    // borda, Caboclo puxa, Mbaraká salta...). Borda/ocupado bloqueia:
    // se caiu fora do tabuleiro ou sobre o atacante, vai pro tile
    // livre mais próximo — posição final vai no evento e no retrato.
    const alvoSaneado = pvpSanearPosicao(target, active);
    const atorSaneado = pvpSanearPosicao(active, target);

    // PA de cura (Negrinho/Sumé/Mãe da Mata...) cura "aliados" em área;
    // no PvP o adversário NÃO pode ser curado pelo meu PA. Trava o HP
    // dele no máximo em (HP de antes − dano do PA), exceto se reviveu.
    const danoPA = pvpContextoAcao?.danoPA || 0;
    if (!target.dead && !(pvpContextoAcao && pvpContextoAcao.reviveuPA)) {
        const teto = hpAlvoAntes - danoPA;
        if (target.hp > teto) target.hp = Math.max(1, teto);
    }

    // Tiles convertidos pelo PA (diff do grid) para o replay.
    const tiles = [];
    for (let i = 0; i < 64; i++) {
        if (grid[i] !== gridAntes[i]) tiles.push({ idx: i, elemento: grid[i] });
    }

    if (evBravely) {
        evBravely.atorPara = { x: active.x, y: active.y };
        evBravely.alvoPara = { x: target.x, y: target.y };
        evBravely.empurrou = alvoDe.x !== target.x || alvoDe.y !== target.y;
        evBravely.saneado = !!(alvoSaneado || atorSaneado);
        evBravely.dmg = danoPA;
        evBravely.damageCaptured = (pvpContextoAcao?.ataquesPA || 0) > 0;
        evBravely.curaAtor = Math.max(0, active.hp - hpAtorAntes);
        evBravely.tiles = tiles;
        evBravely.ator = pvpSnapshot(active);
        evBravely.alvo = pvpSnapshot(target);
    }

    pvpLog('PA:', active.class, paKey, '| dano no adv:', danoPA,
        '| adv', alvoDe, '→', { x: target.x, y: target.y },
        '| tiles convertidos:', tiles.length);
    pvpRenderTudo();
}

async function pvpExecutarAcaoManual(active) {
    const advIdx = pvpAdversarioIdx();
    const target = players[advIdx];
    if (!target) { pvpLog('Sem alvo.'); return; }

    const info = CLASS_DB[active.class] || { atk: 2, min: 0 };
    const heroData = STORY_HERO_CLASSES[active.class] || { role: 'Guerreiro' };
    const usedPath = [...path];

    // Bônus de nível como no coop: forma, range, threshold de PA e
    // elemento — direto no cálculo, sem mutar CLASS_DB/DOM (o patch
    // V36.3 fazia isso por fora e foi aposentado).
    let levelBonus = { atk: 0, formAtk: 0, paAtk: 0 };
    if (typeof getHeroBonusFromLevel === 'function') {
        levelBonus = getHeroBonusFromLevel(active.class) || levelBonus;
    }
    const minTiles = Math.max(0, (info.min || 0) + (levelBonus.range || 0));
    const baseThreshold = parseInt(document.getElementById('bravely_tiles')?.value) || 9;
    const threshold = Math.max(3, baseThreshold + (levelBonus.paThreshold || 0));
    const isBravely = usedPath.length >= threshold;

    // Passiva do atacante avaliada no início da ação (história).
    const passiva = pvpPassivaAtacante(active, target);
    pvpContextoAcao = {
        active, target, mult: passiva.mult, fonte: 'ataque',
        executor: true, danoPA: 0, ataquesPA: 0, reviveuPA: false,
        mortePendente: null,
    };
    if (passiva.nome && typeof addLog === 'function') addLog(`⭐ ${passiva.nome}!`);

    const btnPlay = document.getElementById('btnPlay');
    const btnSkill = document.getElementById('btnSkill');
    if (btnPlay) btnPlay.disabled = true;
    if (btnSkill) btnSkill.disabled = true;

    try {
        pvpCuraSumeDivina(active);

        // Formas
        let skillAtkBonus = 0;
        const shape = (typeof detectShape === 'function') ? detectShape(usedPath) : null;
        if (shape && RANKING.shapes[shape] !== undefined) RANKING.shapes[shape]++;
        if (shape) {
            if (shape === "LINHA") { skillAtkBonus = 2; }
            if (shape === "ZIGZAG") skillAtkBonus = 3;
            if (shape === "QUADRADO") active.skillUsed = false;
            const curaForma = shape === "LINHA" ? 1 : shape === "L" ? 2 : 0;
            if (curaForma > 0 && !active.dead) {
                const restaurado = Math.min(curaForma, active.maxHp - active.hp);
                if (restaurado > 0) {
                    active.hp += restaurado;
                    if (typeof showHealEffect === 'function') showHealEffect(active.x, active.y, restaurado);
                    pvpRegistrarEvento({
                        tipo: 'cura', fonte: 'forma_' + shape, valor: restaurado,
                        x: active.x, y: active.y,
                        ator: pvpSnapshot(active), alvo: pvpSnapshot(target),
                        em: Date.now(),
                    });
                }
            }
        }

        // Elemento efetivo do meu herói (amuleto incluso), sincronizado
        // para o retrato; tile/arma ANY comparam com ele, não com o
        // element que o updateHeroCard possa ter recalculado.
        const _elemAtivo = pvpElemHeroiLocal(active.class);
        active.element = _elemAtivo;
        active._elemSync = _elemAtivo;
        active._saveElemSync = pvpElemSaveLocal();

        // Arma: elementoBonus lido na hora (encanto temático incluso).
        let weaponElementBonus = 0;
        if (typeof getHeroEquipment === 'function' && typeof getWeaponById === 'function') {
            const eq = getHeroEquipment(active.class);
            if (eq?.arma && usedPath.length > 0) {
                const w = getWeaponById(eq.arma);
                if (w) {
                    const tileEl = grid[usedPath[0]];
                    if (w.elemento === 'ANY') {
                        if (tileEl === _elemAtivo) weaponElementBonus = w.elementoBonus || 0;
                    } else if (tileEl === w.elemento) {
                        weaponElementBonus = w.elementoBonus || 0;
                    }
                }
            }
        }

        const titleAtkBonus = active.titleBonus?.ATK || 0;
        const tileBonus = (usedPath.length > 0 && grid[usedPath[0]] === _elemAtivo) ? 1 : 0;
        const formAtkBonus = shape ? (levelBonus.formAtk || 0) : 0;
        const elementAtkBonus = (usedPath.length > 0 && grid[usedPath[0]] === _elemAtivo)
            ? (levelBonus.bonusElemento || 0) : 0;
        const divinoAtk = pvpBonusDivino(active.class).atk;
        // +1 de ATK: heroi do elemento do jogador (sem debuff).
        const jogadorElemBonus = pvpElemBonusJogador(active);
        const totalAtk = info.atk + (active.bonusAtk || 0) + (levelBonus.atk || 0)
            + tileBonus + skillAtkBonus + formAtkBonus + elementAtkBonus
            + titleAtkBonus + weaponElementBonus + divinoAtk + jogadorElemBonus
            + (typeof window.encantoAmuletoElementoBonus === 'function' && usedPath.length > 0
                ? window.encantoAmuletoElementoBonus(active.class, grid[usedPath[0]], _elemAtivo) : 0);

        pvpLog('Ação:', active.name, '| totalAtk:', totalAtk, '| role:', heroData.role,
            '| minTiles:', minTiles, '| threshold:', threshold, '| passiva:', passiva.nome);

        pvpRegistrarEvento({
            tipo: 'preparar', atk: totalAtk, forma: shape,
            ator: pvpSnapshot(active), alvo: pvpSnapshot(target), em: Date.now(),
        });

        const moverPara = async (idx) => {
            active.x = idx % 8;
            active.y = Math.floor(idx / 8);
            const bonusAntes = active.bonusAtk || 0;
            if (typeof checkAmulet === 'function') checkAmulet(active, active.x, active.y);
            pvpRegistrarEvento({
                tipo: 'move', x: active.x, y: active.y,
                ator: pvpSnapshot(active), alvo: pvpSnapshot(target), em: Date.now(),
            });
            if ((active.bonusAtk || 0) !== bonusAntes) {
                pvpRegistrarEvento({
                    tipo: 'amulet', x: active.x, y: active.y,
                    ator: pvpSnapshot(active), alvo: pvpSnapshot(target), em: Date.now(),
                });
            }
            pvpRenderTudo();
        };

        if (heroData.role === 'Guerreiro') {
            const dealDmg = () => {
                if (target.dead) return;
                if (pvpDistancia(active, target) <= 1) {
                    if (typeof playSfx === 'function') playSfx('atkg');
                    pvpApplyDmg(target, totalAtk);
                    if (typeof spawnSwordEffect === 'function') spawnSwordEffect(target.x, target.y);
                }
            };
            dealDmg();
            for (const idx of usedPath) {
                await moverPara(idx);
                if (typeof isOccupied === 'function' && isOccupied(active.x, active.y, active.id)) break;
                dealDmg();
                await pvpSleep(120);
            }
        } else {
            for (const idx of usedPath) {
                await moverPara(idx);
                if (typeof isOccupied === 'function' && isOccupied(active.x, active.y, active.id)) break;
                await pvpSleep(100);
            }
            if (usedPath.length >= minTiles && !target.dead) {
                const extra = usedPath.length - minTiles;
                if (heroData.role === 'Arqueiro') {
                    if (typeof spawnArrowProjectile === 'function') await spawnArrowProjectile(active, target);
                    if (typeof playSfx === 'function') playSfx('atka');
                } else {
                    if (typeof spawnProjectile === 'function') await spawnProjectile(active, target, 'Magic');
                    if (typeof playSfx === 'function') playSfx('atkm');
                }
                pvpApplyDmg(target, totalAtk + extra);
                // Caipora Selo Divino: 30% de segundo ataque. O gate de
                // modo do herois-divinos.js exclui PvP, então chama em
                // modo história temporário; o dano volta por pvpApplyDmg.
                if (typeof window.seloDivinoAtaqueExtra === 'function' && !target.dead) {
                    pvpContextoAcao.fonte = 'selo_caipora';
                    try {
                        pvpComModoHistoria(() =>
                            window.seloDivinoAtaqueExtra(active, target, totalAtk + extra, pvpApplyDmg));
                    } finally {
                        pvpContextoAcao.fonte = 'ataque';
                    }
                }
            }
        }

        usedPath.forEach(idx => {
            const gridEl = document.getElementById('grid');
            if (gridEl?.childNodes[idx] && typeof createTile === 'function') {
                gridEl.replaceChild(createTile(idx), gridEl.childNodes[idx]);
            }
        });

        // PA só com adversário vivo: se o dano básico matou, a partida
        // acabou — publicar o desfecho com os eventos completos.
        if (isBravely && !target.dead && !active.dead) {
            await pvpExecutarPA(active, target, totalAtk);
        }

        pvpAplicarCurasFimDeTurno(active);

        path = [];
        if (typeof renderPath === 'function') renderPath();
        RANKING.turns++;
        pvpRegistrarEvento({
            tipo: 'fim',
            tilesUsados: usedPath.map(idx => ({ idx, elemento: grid[idx] })),
            ator: pvpSnapshot(active), alvo: pvpSnapshot(target), em: Date.now(),
        });

        const morte = pvpContextoAcao.mortePendente;
        pvpContextoAcao = null;
        if (morte === 'vitoria' && typeof window.pvpProcessarVitoria === 'function') {
            await window.pvpProcessarVitoria();
        } else if (morte === 'derrota') {
            await pvpProcessarMinhaMorte();
        } else {
            await pvpPublicarEstado();
        }
    } finally {
        pvpContextoAcao = null;
    }
}

// =================================================================
// 14. APLICAR DANO
// -----------------------------------------------------------------
// Único caminho de dano no PvP (ataque, PA roteado, Selo, empurrão).
// Aplica passivas, registra o evento com snapshot (replay NÃO
// recalcula nada: só mostra o HP/posição que vieram no evento) e
// trata revive/morte. Retorna o dano final aplicado.
// =================================================================
function pvpApplyDmg(t, amt) {
    if (!t || t.dead) return 0;
    amt = Math.max(0, Math.floor(Number(amt) || 0));
    if (amt <= 0) return 0;

    const ctx = pvpContextoAcao;
    const atacante = ctx?.active || players[pvpMeuIdx()];

    // Passiva do atacante (Curupira/Kianumanka 1,5×) — só contra o
    // adversário, nunca em dano no próprio herói.
    if (ctx && ctx.mult > 1 && t === ctx.target && atacante !== t) {
        amt = Math.floor(amt * ctx.mult);
    }
    // Passivas defensivas do alvo (mínimo 1, como na história):
    //   • Tupinambá: −1 em todo dano recebido
    //   • Matinta Pereira adjacente ao atacante: Aura de Medo −1
    if (t.class === 'Tupinambá') amt = Math.max(1, amt - 1);
    if (t.class === 'Matinta Pereira' && atacante && atacante !== t
        && pvpDistancia(atacante, t) <= 1) {
        amt = Math.max(1, amt - 1);
    }

    // Elemental 30/30 por último, sobre o dano final já com passivas,
    // uma vez, no cliente autoritativo (replay nunca recalcula).
    amt = pvpElemAplicarDano(t, amt);

    const hpAntes = t.hp;
    t.hp = Math.max(0, t.hp - amt);
    if (typeof showDmgEffect === 'function') showDmgEffect(t.x, t.y, amt);

    // Revive de passiva: rolagem só aqui, no cliente de quem joga.
    // O resultado vai no evento/retrato — o outro cliente não rola.
    let reviveu = null;
    if (t.hp <= 0) {
        if (t.class === 'Negrinho do Pastoreio' && !t._negrinhoReviveUsed
            && Math.random() < 0.5) {
            t._negrinhoReviveUsed = true;
            reviveu = 'negrinho_revive';
        } else if (t.class === 'Abya' && !t._abyaEcoUsado
            && Math.random() < 0.6) {
            t._abyaEcoUsado = true;
            reviveu = 'abya_eco';
        }
        if (reviveu) {
            t.hp = 1;
            t.dead = false;
            if (ctx && ctx.fonte === 'pa') ctx.reviveuPA = true;
        } else {
            t.dead = true;
        }
    }

    if (ctx && ctx.fonte === 'pa' && t === ctx.target) {
        ctx.danoPA = (ctx.danoPA || 0) + amt;
        ctx.ataquesPA = (ctx.ataquesPA || 0) + 1;
    }

    pvpRegistrarEvento({
        tipo: 'attack', fonte: ctx?.fonte || 'ataque', dmg: amt,
        alvoX: t.x, alvoY: t.y, alvoId: t.id,
        hpAntes, hpDepois: t.hp, morreu: !!t.dead,
        ator: pvpSnapshot(atacante), alvo: pvpSnapshot(t), em: Date.now(),
    });

    if (reviveu) {
        if (typeof showHealEffect === 'function') showHealEffect(t.x, t.y, 1);
        if (typeof addLog === 'function') {
            addLog(t.class === 'Abya'
                ? '🌟 Abya: ECO ANCESTRAL — sobreviveu com 1 HP!'
                : '💚 Negrinho do Pastoreio reviveu com 1 HP!');
        }
        pvpRegistrarEvento({
            tipo: 'revive', passiva: reviveu, x: t.x, y: t.y,
            ator: pvpSnapshot(atacante), alvo: pvpSnapshot(t), em: Date.now(),
        });
    }

    if (t.dead) {
        const tok = document.getElementById(`tokenP${t.id}`);
        if (tok) tok.classList.add('dead');

        const meuIdx = pvpMeuIdx();
        const advIdx = pvpAdversarioIdx();
        const desfecho = t.id === advIdx ? 'vitoria' : t.id === meuIdx ? 'derrota' : null;
        if (desfecho) {
            // Dentro do executor, a publicação espera o fim da ação
            // para os eventos irem completos; fora dele, publica já.
            // (pvpPartidaConcluida só liga dentro de processar*, que
            // tem guard contra publicação dupla.)
            if (ctx && ctx.executor) {
                ctx.mortePendente = desfecho;
            } else if (desfecho === 'vitoria'
                && typeof window.pvpProcessarVitoria === 'function') {
                window.pvpProcessarVitoria();
            } else if (desfecho === 'derrota') {
                pvpProcessarMinhaMorte();
            }
        }
    }

    if (typeof updateVisuals === 'function') updateVisuals();
    if (typeof updateHeroCard === 'function') updateHeroCard();
    pvpRenderTudo();
    return amt;
}

// =================================================================
// 15. PROCESSAR MINHA MORTE
// =================================================================
async function pvpProcessarMinhaMorte() {
    if (pvpPartidaConcluida) return;
    pvpPartidaConcluida = true;
    pvpProcessandoMorte = true;

    const advIdx = pvpAdversarioIdx();
    const advUid = pvpRole === 'criador'
        ? pvpRoomData?.oponente?.uid
        : pvpRoomData?.criador?.uid;

    if (pvpRoomId) {
        try {
            await pvpFbDb.collection(PVP_ROOMS).doc(pvpRoomId).update({
                status: 'concluida',
                vencedor: advUid || 'unknown',
                vencedorRole: pvpRole === 'criador' ? 'oponente' : 'criador',
                'estadoJogo.grid': [...grid],
                'estadoJogo.amulets': [...amulets],
                'estadoJogo.players': pvpCapturarJogadores(),
                'estadoJogo.eventosTurno': [...pvpEventosTurno],
                'estadoJogo.ultimaAcao': {
                    tipo: 'turno_' + pvpRole,
                    resumo: `${players[pvpMeuIdx()]?.name} jogou`,
                    em: Date.now(),
                },
                atualizadaEm: firebase.firestore.FieldValue.serverTimestamp(),
            });
            pvpEventosTurno = [];
            pvpLog('Minha morte publicada. Vencedor:', advUid);
        } catch (e) {
            console.error('[pvp] Erro ao publicar morte:', e);
        }
    }

    pvpProcessandoMorte = false;
}

// =================================================================
// 16. PUBLICAR ESTADO
// =================================================================
async function pvpPublicarEstado() {
    if (pvpPartidaConcluida) return;
    if (!window._pvpMode || !pvpRole) return;
    if (pvpPublishingLock) return;
    if (pvpAguardandoOponente) return;
    if (!pvpRoomId) return;

    pvpPublishingLock = true;

    try {
        const estado = pvpCapturarEstado();
        const eventos = [...pvpEventosTurno];
        const proximoTurno = pvpRole === 'criador' ? 'oponente' : 'criador';
        const proximoStatus = pvpRole === 'criador' ? 'turno_oponente' : 'turno_criador';

        await pvpFbDb.collection(PVP_ROOMS).doc(pvpRoomId).update({
            'estadoJogo.grid': estado.grid,
            'estadoJogo.amulets': estado.amulets,
            'estadoJogo.players': estado.players,
            'estadoJogo.turnoDe': proximoTurno,
            'estadoJogo.eventosTurno': eventos,
            'estadoJogo.ultimaAcao': {
                tipo: 'turno_' + pvpRole,
                resumo: `${players[pvpMeuIdx()]?.name} jogou`,
                em: Date.now(),
            },
            status: proximoStatus,
            atualizadaEm: firebase.firestore.FieldValue.serverTimestamp(),
        });

        pvpLog('Estado publicado. Próximo turno:', proximoTurno, '| eventos:', eventos.length);
        pvpEventosTurno = [];
        pvpPausar();
    } catch (e) {
        console.error('[pvp] Erro ao publicar:', e);
    } finally {
        pvpPublishingLock = false;
    }
}

// =================================================================
// 17. LISTENER
// =================================================================
function pvpInstalarListener() {
    if (!pvpRoomId) return;
    if (pvpListenerUnsub) { pvpListenerUnsub(); pvpListenerUnsub = null; }

    pvpLog('Instalando listener:', pvpRoomId);

    if (pvpReplayRoomId !== pvpRoomId) {
        pvpReplayRoomId = pvpRoomId;
        pvpUltimoHashReplay = '';
        pvpEventosReproduzidos = new Set();
    }
    // Fila de snapshots + hash no modulo: reinstalar listener nao
    // zera a guarda nem descarta snapshot durante o replay.
    pvpListenerUnsub = pvpFbDb.collection(PVP_ROOMS).doc(pvpRoomId)
        .onSnapshot(doc => {
            pvpListenerFila = pvpListenerFila
                .then(() => pvpProcessarSnapshotSala(doc))
                .catch(e => console.warn('[pvp] snapshot:', e));
        }, err => console.warn('[pvp] Listener err:', err));
}

async function pvpProcessarSnapshotSala(doc) {
            if (!doc.exists) {
                if (window._pvpMode) { uiAviso('Sala cancelada.'); pvpSairParaAldeia(); }
                return;
            }

            const data = doc.data();
            pvpRoomData = { id: doc.id, ...data };
            if (!window._pvpMode) return;

            if (data.status === 'cancelada') {
                uiAviso('O criador cancelou.');
                pvpSairParaAldeia();
                return;
            }

            if (data.status === 'pausada') { pvpPausar(); return; }

            if (data.status === 'concluida') {
                if (!pvpFinalizando && !pvpReplayRodando) {
                    const euVenco = data.vencedor === pvpMeuUid();
                    // Replay do turno que matou + retrato final ANTES
                    // da tela de vitória/derrota.
                    const eventos = data.estadoJogo?.eventosTurno || [];
                    const hash = JSON.stringify(eventos);
                    if (eventos.length > 0 && hash !== pvpUltimoHashReplay) {
                        pvpUltimoHashReplay = hash;
                        await pvpReproduzirEventos(eventos);
                    }
                    pvpAplicarEstadoDoRoom(data);
                    setTimeout(() => pvpFinalizar(euVenco), 500);
                }
                return;
            }

            // ⭐ Oponente entrou (criador detecta)
            if (pvpRole === 'criador' && data.oponente?.heroiClass && pvpAguardandoOponente) {
                pvpAguardandoOponente = false;
                pvpLog('Oponente entrou! Rebuild.');

                // Atualiza players[1] com os stats que o cliente dele
                // publicou no retrato (nível/equipamento/divino dele).
                const p1Data = data.estadoJogo?.players?.[1] || {};
                players[1].class = data.oponente.heroiClass;
                const _elemOponente = pvpElemResolverDaSala(data, 1, data.oponente.heroiClass, null);
                players[1].element = _elemOponente.elem;
                players[1]._elemSync = _elemOponente.elem;
                players[1]._saveElemSync = _elemOponente.save;
                players[1].name = data.oponente.nome;
                players[1].placeholder = false;
                players[1]._nivelSync = p1Data.nivel ?? data.oponente.heroiNivel ?? null;
                players[1]._skinSync = p1Data.skinId ?? data.oponente.skinId ?? null;
                players[1]._auraSync = p1Data.auraId ?? data.oponente.auraId ?? null;
                players[1].element = p1Data.element || players[1].element;
                players[1].maxHp = p1Data.maxHp
                    || STORY_HERO_CLASSES[data.oponente.heroiClass]?.hp || 16;
                players[1].hp = p1Data.hp ?? players[1].maxHp;
                players[1].bonusAtk = p1Data.bonusAtk || 0;
                players[1].statsPublicados = !!p1Data.statsPublicados;
                players[1].divinoHp = p1Data.divinoHp || 0;
                players[1].divinoAtk = p1Data.divinoAtk || 0;
                if (p1Data.x != null) players[1].x = p1Data.x;
                if (p1Data.y != null) players[1].y = p1Data.y;

                // Recria token (hue só se heróis iguais)
                const oldTok = document.getElementById('tokenP1');
                if (oldTok) oldTok.remove();
                const board = document.getElementById('board');
                if (board) {
                    const tok = document.createElement('div');
                    tok.id = 'tokenP1';
                    tok.className = 'token'
                        + (players[0].class === players[1].class ? ' p-hue-1' : '');
                    tok.innerHTML = `
                        <div class="hp-container"><div id="hpBarP1" class="hp-bar"></div></div>
                        <img id="imgP1" src="${SPRITES[players[1].class]}" class="normal">
                    `;
                    board.appendChild(tok);
                }

                if (typeof showToast === 'function') showToast('⚔️', `${data.oponente.nome} entrou!`, '⚔️');

                pvpRenderTudo();

                // Libera o turno do criador
                setTimeout(() => pvpDesbloquear(), 800);
            }

            // Replay
            const eventos = data.estadoJogo?.eventosTurno || [];
            const hash = JSON.stringify(eventos);
            if (eventos.length > 0 && hash !== pvpUltimoHashReplay) {
                pvpUltimoHashReplay = hash;
                const meuUid = pvpMeuUid();
                const outros = eventos.filter(e => e.uid && e.uid !== meuUid);
                if (outros.length > 0) await pvpReproduzirEventos(eventos);
            }

            // Aplica estado (exceto eco da minha própria publicação,
            // que reverteria skill/empurrão ainda não publicados)
            const minhaPublicacao = data.estadoJogo?.ultimaAcao?.tipo === 'turno_' + pvpRole;
            if (!minhaPublicacao) pvpAplicarEstadoDoRoom(data);

            // É meu turno?
            const meuIdx = pvpMeuIdx();
            const euMorri = players[meuIdx]?.dead;

            if (euMorri) { pvpPausar(); return; }
            if (pvpAguardandoOponente) { pvpPausar(); return; }

            if (pvpEhMeuTurno()) {
                pvpLog('É meu turno');
                const ua = data.estadoJogo?.ultimaAcao;
                if (ua?.resumo) {
                    const outroNome = pvpRole === 'criador'
                        ? data.oponente?.nome : data.criador?.nome;
                    pvpMostrarResumoAcao(ua.resumo, outroNome);
                }
                setTimeout(() => pvpDesbloquear(), 500);
            } else {
                pvpPausar();
            }
}

function pvpAplicarEstadoDoRoom(room) {
    if (!room?.estadoJogo) return;

    if (room.estadoJogo.grid) {
        for (let i = 0; i < 64; i++) {
            if (room.estadoJogo.grid[i]) grid[i] = room.estadoJogo.grid[i];
            const tile = document.querySelectorAll('#grid .tile')[i];
            if (tile) {
                tile.className = `tile bg-${grid[i]}`;
                if (room.estadoJogo.amulets?.[i]) {
                    tile.innerHTML = `<img src="${SPRITES.Muiraquita}" class="amulet-img">`;
                } else {
                    tile.innerHTML = '';
                }
            }
        }
        if (room.estadoJogo.amulets) {
            amulets.length = 0;
            room.estadoJogo.amulets.forEach(a => amulets.push(a));
        }
    }

    // Retrato completo: posição, HP, classe, elemento, skill, bônus e
    // flags de revive — nada é recalculado com o save local.
    if (room.estadoJogo.players && players.length >= 2) {
        room.estadoJogo.players.forEach((pData, i) => {
            if (!players[i] || !pData) return;
            if (pData.x != null) players[i].x = pData.x;
            if (pData.y != null) players[i].y = pData.y;
            if (pData.hp != null) players[i].hp = pData.hp;
            if (pData.maxHp != null) players[i].maxHp = pData.maxHp;
            if (pData.class) players[i].class = pData.class;
            if (pData.element) players[i].element = pData.element;
            if (pData.name) players[i].name = pData.name;
            players[i].skillUsed = !!pData.skillUsed;
            players[i].dead = !!pData.dead;
            players[i].bonusAtk = pData.bonusAtk || 0;
            if (pData.saveElement && pvpElemNorm(pData.element)) {
                players[i]._elemSync = pvpElemNorm(pData.element);
                players[i]._saveElemSync = pvpElemNorm(pData.saveElement);
                players[i].element = players[i]._elemSync;
            }
            if (typeof pData.nivel === 'number') players[i]._nivelSync = pData.nivel;
            if ('skinId' in pData) players[i]._skinSync = pData.skinId || null;
            if ('auraId' in pData) players[i]._auraSync = pData.auraId || null;
            players[i].statsPublicados = !!pData.statsPublicados;
            players[i].divinoHp = pData.divinoHp || 0;
            players[i].divinoAtk = pData.divinoAtk || 0;
            players[i]._negrinhoReviveUsed = !!pData.negrinhoReviveUsado;
            players[i]._abyaEcoUsado = !!pData.abyaEcoUsado;
            if (i === 1 && room.oponente?.uid) players[i].placeholder = false;

            const tok = document.getElementById(`tokenP${i}`);
            if (tok) {
                if (pData.dead) tok.classList.add('dead');
                else tok.classList.remove('dead');
                const img = tok.querySelector('img');
                if (img && SPRITES[players[i].class]) img.src = SPRITES[players[i].class];
            }
        });

        const adv = players[pvpAdversarioIdx()];
        if (adv) {
            boss.x = adv.x; boss.y = adv.y;
            boss.hp = adv.hp; boss.maxHp = adv.maxHp;
            boss.dead = adv.dead; boss.type = adv.class;
        }
    }

    pvpRenderTudo();
}

// =================================================================
// 18. REPLAY DE EVENTOS
// =================================================================
async function pvpReproduzirEventos(eventos) {
    if (!eventos || eventos.length === 0) return;
    if (pvpReplayRodando) return;

    const meuUid = pvpMeuUid();
    const outros = eventos.filter(e => {
        if (!(e.uid && e.uid !== meuUid)) return false;
        let chave;
        try { chave = JSON.stringify(e); } catch (_) { return true; }
        if (pvpEventosReproduzidos.has(chave)) return false;
        pvpEventosReproduzidos.add(chave);
        if (pvpEventosReproduzidos.size > 600) {
            pvpEventosReproduzidos.delete(pvpEventosReproduzidos.values().next().value);
        }
        return true;
    });
    if (outros.length === 0) return;

    pvpReplayRodando = true;
    pvpLog('Reproduzindo', outros.length, 'eventos');

    const gridEl = document.getElementById('grid');
    if (gridEl) gridEl.style.pointerEvents = 'none';

    const banner = document.getElementById('pvpBanner');
    if (banner) {
        banner.innerHTML = `
            <span class="coop-banner-icon">🎬</span>
            <span class="coop-banner-text">REPRODUZINDO ADVERSÁRIO</span>
            <span class="coop-banner-hint">Aguarde...</span>
        `;
        banner.classList.add('waiting');
        banner.classList.remove('active');
    }

    const tempCaptura = window._pvpCapturandoEventos;
    window._pvpCapturandoEventos = false;

    try {
        for (const ev of outros) {
            if (!window._pvpMode) break;
            try { await pvpReproduzirEvento(ev); } catch (e) { console.warn('[pvp] Erro replay:', e); }
        }
    } finally {
        window._pvpCapturandoEventos = tempCaptura;
        if (gridEl) gridEl.style.pointerEvents = '';
        pvpReplayRodando = false;
        pvpAtualizarUI();
    }
}

// Replay NÃO recalcula dano/passiva/rolagem: aplica os snapshots de
// HP/posição que vieram no evento. O retrato publicado depois
// confirma o mesmo estado (se divergir, o retrato vence).
function pvpAplicarSnapshotReplay(snap, semHp) {
    if (!snap || snap.id == null || !players[snap.id]) return;
    const p = players[snap.id];
    if (snap.x != null) p.x = snap.x;
    if (snap.y != null) p.y = snap.y;
    if (!semHp && snap.hp != null) p.hp = snap.hp;
    if (snap.maxHp != null) p.maxHp = snap.maxHp;
    p.dead = !!snap.dead;
    p.skillUsed = !!snap.skillUsed;
    p.bonusAtk = snap.bonusAtk || 0;
    const tok = document.getElementById(`tokenP${snap.id}`);
    if (tok) {
        const s = (typeof getStep === 'function') ? getStep() : 59;
        tok.style.transition = 'left 0.15s, top 0.15s';
        tok.style.left = (p.x * s + 8) + 'px';
        tok.style.top = (p.y * s + 8) + 'px';
        if (p.dead) tok.classList.add('dead');
        else tok.classList.remove('dead');
    }
}

function pvpAplicarSnapshotsEvento(ev, semHp) {
    pvpAplicarSnapshotReplay(ev.ator, semHp);
    pvpAplicarSnapshotReplay(ev.alvo, semHp);
    pvpRenderTudo();
}

async function pvpReproduzirEvento(ev) {
    const advIdx = pvpAdversarioIdx();

    switch (ev.tipo) {
        case 'preparar':
            pvpAplicarSnapshotsEvento(ev);
            await pvpSleep(150);
            break;
        case 'move':
            pvpAplicarSnapshotsEvento(ev);
            await pvpSleep(150);
            break;
        case 'amulet': {
            const tile = document.querySelectorAll('#grid .tile')[ev.y * 8 + ev.x];
            if (tile) tile.innerHTML = '';
            if (typeof amulets !== 'undefined') amulets[ev.y * 8 + ev.x] = false;
            pvpAplicarSnapshotsEvento(ev);
            await pvpSleep(250);
            break;
        }
        case 'attack':
            if (typeof showDmgEffect === 'function') showDmgEffect(ev.alvoX, ev.alvoY, ev.dmg);
            if (typeof spawnSwordEffect === 'function') spawnSwordEffect(ev.alvoX, ev.alvoY);
            pvpAplicarSnapshotsEvento(ev);
            await pvpSleep(300);
            break;
        case 'cura':
            if (typeof showHealEffect === 'function') showHealEffect(ev.x, ev.y, ev.valor);
            pvpAplicarSnapshotsEvento(ev);
            await pvpSleep(350);
            break;
        case 'revive':
            if (typeof showHealEffect === 'function') showHealEffect(ev.x, ev.y, 1);
            if (typeof addLog === 'function') {
                addLog(ev.passiva === 'abya_eco'
                    ? '🌟 Abya: ECO ANCESTRAL — sobreviveu com 1 HP!'
                    : '💚 Negrinho do Pastoreio reviveu com 1 HP!');
            }
            pvpAplicarSnapshotsEvento(ev);
            await pvpSleep(500);
            break;
        case 'empurrao':
            if (typeof spawnFxAt === 'function' && ev.para) {
                spawnFxAt('impact', 'fx-impact', ev.para.x, ev.para.y, { duration: 500 });
            }
            pvpAplicarSnapshotsEvento(ev);
            await pvpSleep(400);
            break;
        case 'skill': {
            const idx = ev.y * 8 + ev.x;
            if (ev.elemento) {
                grid[idx] = ev.elemento;
                const tile = document.querySelectorAll('#grid .tile')[idx];
                if (tile) tile.className = `tile bg-${ev.elemento}`;
            }
            const tile = document.querySelectorAll('#grid .tile')[idx];
            if (tile) {
                tile.classList.add('coop-skill-flash');
                setTimeout(() => tile.classList.remove('coop-skill-flash'), 500);
            }
            pvpAplicarSnapshotsEvento(ev);
            await pvpSleep(400);
            break;
        }
        case 'bravely': {
            const heroClass = ev.heroClass || players[advIdx]?.class;
            if (typeof showBravelyAnimation === 'function') {
                await showBravelyAnimation(heroClass);
            }
            if (typeof showPoderAncestralEffect === 'function') {
                showPoderAncestralEffect();
            }
            // Tiles convertidos pelo PA
            (ev.tiles || []).forEach(t => {
                grid[t.idx] = t.elemento;
                const tile = document.querySelectorAll('#grid .tile')[t.idx];
                if (tile) tile.className = `tile bg-${t.elemento}`;
            });
            // Posição final do PA (empurrão/puxão incluso), sem HP:
            // o HP anda nos eventos 'attack'/'cura' seguintes e fecha
            // no snapshot do 'fim'. Número de dano aqui só no legado.
            pvpAplicarSnapshotsEvento(ev, true);
            if (!ev.damageCaptured && Number(ev.dmg) > 0
                && typeof showDmgEffect === 'function' && ev.alvoPara) {
                showDmgEffect(ev.alvoPara.x, ev.alvoPara.y, ev.dmg);
            }
            await pvpSleep(600);
            break;
        }
        case 'fim':
            (ev.tilesUsados || []).forEach(t => {
                grid[t.idx] = t.elemento;
                const tile = document.querySelectorAll('#grid .tile')[t.idx];
                if (tile) tile.className = `tile bg-${t.elemento}`;
            });
            pvpAplicarSnapshotsEvento(ev);
            await pvpSleep(200);
            break;
        default:
            pvpAplicarSnapshotsEvento(ev);
            break;
    }
}

// =================================================================
// 19. HABILITAR / DESBLOQUEAR / PAUSAR
// =================================================================
function pvpHabilitarBotoes() {
    const btnPlay = document.getElementById('btnPlay');
    const btnSkill = document.getElementById('btnSkill');
    const meuIdx = pvpMeuIdx();
    const p = players[meuIdx];

    if (pvpAguardandoOponente || (p && p.dead) || !pvpEhMeuTurno()) {
        if (btnPlay) btnPlay.disabled = true;
        if (btnSkill) btnSkill.disabled = true;
        return;
    }

    if (btnPlay) btnPlay.disabled = false;
    if (btnSkill) {
        if (p && !p.skillUsed) btnSkill.disabled = false;
    }
}

function pvpDesbloquear() {
    if (!window._pvpMode) return;
    if (pvpReplayRodando) return;
    if (pvpAguardandoOponente) return;

    const meuIdx = pvpMeuIdx();
    const p = players[meuIdx];
    if (p?.dead) { pvpAtualizarUI(); return; }

    window.currentPlayerIdx = meuIdx;
    window.editingIdx = meuIdx;

    const gridEl = document.getElementById('grid');
    if (gridEl) { gridEl.style.pointerEvents = ''; gridEl.style.opacity = ''; }

    pvpHabilitarBotoes();
    pvpAtualizarUI();
}

function pvpPausar() {
    if (!window._pvpMode) return;
    if (pvpReplayRodando) return;
    const btnPlay = document.getElementById('btnPlay');
    const btnSkill = document.getElementById('btnSkill');
    if (btnPlay) btnPlay.disabled = true;
    if (btnSkill) btnSkill.disabled = true;
    const gridEl = document.getElementById('grid');
    if (gridEl) gridEl.style.pointerEvents = 'none';
    pvpAtualizarUI();
}

function pvpBloquearTurno() {
    if (!window._pvpMode) return;
    const btnPlay = document.getElementById('btnPlay');
    const btnSkill = document.getElementById('btnSkill');
    if (btnPlay) btnPlay.disabled = true;
    if (btnSkill) btnSkill.disabled = true;
    const gridEl = document.getElementById('grid');
    if (gridEl) gridEl.style.pointerEvents = 'none';
    pvpAtualizarUI();
}

function pvpMostrarResumoAcao(resumo, quem) {
    if (!resumo) return;
    const old = document.getElementById('coopResumo');
    if (old) old.remove();
    const el = document.createElement('div');
    el.id = 'coopResumo';
    el.className = 'coop-resumo';
    el.innerHTML = `
        <span class="coop-resumo-icon">📢</span>
        <div>
            <div class="coop-resumo-quem">${quem ? `<span class="entidades-nao-traduzir">${window.escapeHtmlEntidades(quem)}</span>` : 'Adversário'} jogou</div>
            <div class="coop-resumo-texto">${resumo}</div>
        </div>
    `;
    const main = document.querySelector('.game-main');
    if (main) main.parentNode.insertBefore(el, main);
    setTimeout(() => {
        el.style.transition = 'opacity 0.5s';
        el.style.opacity = '0';
        setTimeout(() => el.remove(), 500);
    }, 4000);
}

// =================================================================
// 20. FINALIZAR
// =================================================================
async function pvpFinalizar(euVenco) {
    if (pvpFinalizando) return;
    pvpFinalizando = true;
    pvpPartidaConcluida = true;

    pvpLog('pvpFinalizar. euVenco =', euVenco);

    if (typeof stopAllAudio === 'function') { try { stopAllAudio(); } catch(e) {} }

    // Aposta
    const aposta = pvpRoomData?.aposta || pvpMinhaAposta || { xp: 0, gold: 0 };
    const apostaXP = aposta.xp || 0;
    const apostaGold = aposta.gold || 0;

    try {
        if (euVenco && (apostaXP > 0 || apostaGold > 0)) {
            pvpCreditar(apostaXP, apostaGold);
            pvpLog(`Prêmio: +${apostaXP} XP, +${apostaGold} gold`);
        } else if (!euVenco && (apostaXP > 0 || apostaGold > 0)) {
            pvpDebitar(apostaXP, apostaGold);
            pvpLog(`Aposta perdida: -${apostaXP} XP, -${apostaGold} gold`);
        }
    } catch(e) { console.error('[pvp] Erro aposta:', e); }

    if (pvpListenerUnsub) { pvpListenerUnsub(); pvpListenerUnsub = null; }

    // Espera replay
    let t = 0;
    while (pvpReplayRodando && t < 20) { await pvpSleep(200); t++; }
    await pvpSleep(1500);

    // Purificação + tela
    try {
        const advIdx = pvpAdversarioIdx();
        const adv = players[advIdx];
        const meuIdx = pvpMeuIdx();
        const eu = players[meuIdx];

        const board = document.getElementById('board');
        if (board) {
            const alvo = euVenco ? adv : eu;
            if (alvo) {
                const s = (typeof getStep === 'function') ? getStep() : 59;
                const ov = document.createElement('div');
                ov.className = 'purificacao-overlay active';
                ov.style.zIndex = '300';
                board.appendChild(ov);
                const cx = alvo.x * s + s / 2 + 8;
                ov.innerHTML = `
                    <div class="purificacao-darken"></div>
                    <div class="purificacao-feixe" style="left:${cx}px;width:${s*2}px;height:100%;"></div>
                    <div class="purificacao-halo" style="left:${cx}px;top:${alvo.y*s+s/2+8}px;animation-duration:2600ms;"></div>
                `;
                try { if (typeof playSfx === 'function') playSfx('skill1'); } catch(e) {}
                await pvpSleep(2800);
                if (ov.parentNode) ov.parentNode.removeChild(ov);
            }
        }

        if (euVenco && typeof showPoderAncestralEffect === 'function') {
            try { showPoderAncestralEffect(); } catch(e) {}
        }
        await pvpSleep(1000);

        try { if (typeof playSfx === 'function') playSfx(euVenco ? 'win' : 'gameover'); } catch(e) {}

        const overlay = document.getElementById('gameOverlay');
        if (!overlay) { uiAviso(euVenco ? '🏆 VITÓRIA!' : '💀 DERROTA...'); pvpFinalizando = false; return; }

        const advNome = adv?.name || 'Adversário';
        const temAposta = apostaXP > 0 || apostaGold > 0;
        const xpFinal = euVenco ? apostaXP : -apostaXP;
        const goldFinal = euVenco ? apostaGold : -apostaGold;

        overlay.innerHTML = `
            <div class="victory-panel ${!euVenco ? 'defeat' : ''}">
                <div class="victory-scroll-top">
                    <h1 class="victory-title ${!euVenco ? 'defeat' : ''}">
                        ${euVenco ? '🏆' : '💀'} ${euVenco ? 'VITÓRIA PVP' : 'DERROTA PVP'}
                    </h1>
                </div>
                <div class="victory-body">
                    <div class="victory-boss-image-wrap">
                        <div class="victory-boss-halo"></div>
                        <img src="${SPRITES[euVenco ? eu.class : adv.class] || ''}" class="victory-boss-image" onerror="this.style.display='none'">
                    </div>
                    <div class="victory-boss-name">${euVenco ? `Você venceu ${advNome}!` : `${advNome} venceu!`}</div>
                    <div class="victory-boss-subtitle">${euVenco ? 'Sua estratégia foi superior.' : 'Melhor sorte na próxima.'}</div>
                    ${temAposta ? `
                        <div class="victory-lore" style="margin-top:16px;">
                            ${euVenco
                                ? `🔥 Você levou a aposta: <b>+${apostaXP} XP</b> e <b>+${apostaGold} ouro</b>`
                                : `💸 Você perdeu a aposta: <b>-${apostaXP} XP</b> e <b>-${apostaGold} ouro</b>`}
                        </div>
                    ` : ''}
                    <div class="victory-stats">
                        <div class="victory-stat">
                            <div class="victory-stat-value">${euVenco ? '🏆' : '💀'}</div>
                            <div class="victory-stat-label">${euVenco ? 'Vitória' : 'Derrota'}</div>
                        </div>
                        ${temAposta ? `
                            <div class="victory-stat">
                                <div class="victory-stat-value">${xpFinal > 0 ? '+' : ''}${xpFinal}</div>
                                <div class="victory-stat-label">XP</div>
                            </div>
                            <div class="victory-stat">
                                <div class="victory-stat-value">${goldFinal > 0 ? '+' : ''}${goldFinal}</div>
                                <div class="victory-stat-label">Ouro</div>
                            </div>
                        ` : ''}
                    </div>
                    <div class="victory-actions">
                        <button class="victory-btn" onclick="pvpSairParaAldeia()">🏠 VOLTAR À ALDEIA</button>
                        <button class="victory-btn secondary" onclick="pvpAbrirPainel()">⚔️ NOVO DUELO</button>
                    </div>
                </div>
            </div>
        `;
        overlay.classList.add('active');
        overlay.style.display = 'flex';
        pvpLog('Tela final exibida.');
    } catch(e) {
        console.error('[pvp] Erro tela final:', e);
        uiAviso(euVenco ? '🏆 VITÓRIA!' : '💀 DERROTA...');
    }

    pvpFinalizando = false;
}

// =================================================================
// 21. SAIR / CONTINUAR / CANCELAR
// =================================================================
async function pvpSairParaAldeia() {
    try { if (typeof stopAllAudio === 'function') stopAllAudio(); } catch(e) {}

    if (pvpRoomId && pvpRole === 'criador' && !pvpPartidaConcluida) {
        try {
            await pvpFbDb.collection(PVP_ROOMS).doc(pvpRoomId).update({
                status: 'pausada',
                atualizadaEm: firebase.firestore.FieldValue.serverTimestamp(),
            });
        } catch(e) {}
    }

    window._pvpMode = false;
    pvpRole = null;
    pvpRoomId = null;
    pvpRoomData = null;
    pvpEventosTurno = [];
    pvpReplayRodando = false;
    pvpAguardandoOponente = false;
    pvpPartidaConcluida = false;
    pvpFinalizando = false;

    if (pvpListenerUnsub) { pvpListenerUnsub(); pvpListenerUnsub = null; }

    ['pvpBanner', 'coopResumo', 'pvpBadge', 'coopOverlay'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.remove();
    });
    document.querySelectorAll('.coop-sair-btn, .pvp-sair-btn').forEach(el => el.remove());
    const _ovFinal = document.getElementById('gameOverlay');
    if (_ovFinal) {
        _ovFinal.classList.remove('active');
        _ovFinal.style.display = 'none';
        _ovFinal.innerHTML = '';
    }
    window._endGameShowing = false;
    const _btnPlaySair = document.getElementById('btnPlay');
    const _btnSkillSair = document.getElementById('btnSkill');
    if (_btnPlaySair) _btnPlaySair.disabled = false;
    if (_btnSkillSair) _btnSkillSair.disabled = false;
    try { skillActive = false; } catch (e) {}

    const bossTitle = document.querySelector('#bossSectionWrapper .status-section-title');
    if (bossTitle) bossTitle.textContent = 'Boss';

    const gridEl = document.getElementById('grid');
    if (gridEl) { gridEl.style.pointerEvents = ''; gridEl.style.opacity = ''; }

    if (typeof showStoryScreen === 'function') {
        showStoryScreen();
        setTimeout(() => {
            if (typeof renderAldeiaScreen === 'function') renderAldeiaScreen();
        }, 100);
    }
}

async function pvpContinuarSala(roomId) {
    try {
        if (!pvpUser) { const ok = await pvpInit(); if (!ok) return; }
        const doc = await pvpFbDb.collection(PVP_ROOMS).doc(roomId).get();
        if (!doc.exists) { uiAviso('Sala não encontrada.'); return; }
        const room = { id: doc.id, ...doc.data() };

        const isC = room.criador?.uid === pvpUser.uid;
        const isO = room.oponente?.uid === pvpUser.uid;
        if (!isC && !isO) { uiAviso('Você não participa.'); return; }

        if (room.status === 'pausada') {
            const turnoDe = room.estadoJogo?.turnoDe || 'criador';
            await pvpFbDb.collection(PVP_ROOMS).doc(roomId).update({
                status: turnoDe === 'criador' ? 'turno_criador' : 'turno_oponente',
                atualizadaEm: firebase.firestore.FieldValue.serverTimestamp(),
            });
        }

        // v267: limpa resquicio de raid/coop/evento antes do PvP.
        if (typeof window._limparOnlineResidual === 'function') window._limparOnlineResidual('pvp');
        window._pvpMode = true;
        pvpRole = isC ? 'criador' : 'oponente';
        pvpRoomId = roomId;
        pvpRoomData = room;
        pvpMeuHeroClass = isC ? room.criador.heroiClass : room.oponente?.heroiClass;
        pvpMeuNome = isC ? room.criador.nome : room.oponente?.nome;
        pvpEventosTurno = [];
        pvpReplayRodando = false;
        pvpFinalizando = false;
        pvpPartidaConcluida = false;
        pvpAguardandoOponente = !room.oponente?.uid;

        try { mode = 'PVP'; } catch(e) {}
        window.mode = 'PVP';
        playerCount = 2;
        playerConfigs[0].active = true;
        playerConfigs[0].class = room.criador.heroiClass;
        playerConfigs[0].name = room.criador.nome;
        playerConfigs[1].active = true;
        playerConfigs[1].class = room.oponente?.heroiClass || room.criador.heroiClass;
        playerConfigs[1].name = room.oponente?.nome || 'aguardando...';

        pvpFecharPainel();
        pvpMostrarGameScreen();

        const _origInitGame = window.initGame;
        window.initGame = async function() {
            const prevStory = window._storyMode;
            window._storyMode = false;
            try {
                await _origInitGame.apply(this, arguments);
            } finally {
                window.initGame = _origInitGame;
                window._storyMode = prevStory;
            }
            await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
            pvpRebuildPlayers();
            pvpInstalarListener();
            setTimeout(() => pvpInjetarUI(), 500);
        };

        if (typeof initGame === 'function') await initGame();
    } catch (e) {
        console.error('[pvp] Erro continuar:', e);
        uiAviso('Erro: ' + e.message);
    }
}

async function pvpCancelarSala(roomId) {
    if (!(await uiConfirm('Cancelar e deletar esta partida?'))) return;
    try {
        await pvpFbDb.collection(PVP_ROOMS).doc(roomId).update({
            status: 'cancelada',
            atualizadaEm: firebase.firestore.FieldValue.serverTimestamp(),
        });
        await pvpSleep(1000);
        await pvpFbDb.collection(PVP_ROOMS).doc(roomId).delete();
        pvpFecharPainel();
        setTimeout(() => pvpAbrirPainel(), 300);
    } catch(e) { uiAviso('Erro: ' + e.message); }
}

// =================================================================
// 22. HOOKS
// =================================================================
(function instalarHooks() {
    const check = setInterval(() => {
        if (typeof window.handleSelect !== 'function') return;
        if (typeof window.executeAction !== 'function') return;
        clearInterval(check);
        if (window._pvpHooksV3) return;
        window._pvpHooksV3 = true;

        const _origHandle = window.handleSelect;
        const _origExec = window.executeAction;
        const _origManage = window.manageTurns;

        window.handleSelect = function(idx) {
            if (window._pvpMode) return pvpHandleSelect(idx);
            return _origHandle.apply(this, arguments);
        };

        window.executeAction = async function() {
            if (window._pvpMode) return pvpExecuteAction();
            return _origExec.apply(this, arguments);
        };

        window.manageTurns = function() {
            if (window._pvpMode) {
                pvpLog('manageTurns bloqueado');
                return;
            }
            return _origManage.apply(this, arguments);
        };

        pvpLog('Hooks V3 instalados.');
    }, 200);
})();

// =================================================================
// 23. BOTÃO NA ALDEIA
// =================================================================
(function botaoNaAldeia() {
    const check = setInterval(() => {
        if (typeof window.renderAldeiaScreen !== 'function') return;
        clearInterval(check);
        if (window._pvpAldeiaBtnV3) return;
        window._pvpAldeiaBtnV3 = true;

        const _orig = window.renderAldeiaScreen;
        window.renderAldeiaScreen = function() {
            _orig.apply(this, arguments);
            const gridEl = document.querySelector('.story-ald-grid');
            if (!gridEl || gridEl.querySelector('.pvp-aldeia-card')) return;

            const card = document.createElement('div');
            card.className = 'story-ald-location pvp-aldeia-card';
            card.onclick = () => pvpAbrirPainel();
            card.innerHTML = `
                <div class="story-ald-loc-icon">⚔️</div>
                <div class="story-ald-loc-info">
                    <div class="story-ald-loc-name">PVP ONLINE</div>
                    <div class="story-ald-loc-desc">Duelo 1v1 online</div>
                </div>
            `;
            gridEl.appendChild(card);
        };
    }, 300);
})();

// =================================================================
// 24. BOOT
// =================================================================
(async function boot() {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => pvpInit());
    } else {
        pvpInit();
    }
    pvpLog('pvp.js V3.0 carregado.');
})();

// =================================================================
// EXPOR
// =================================================================
window.pvpAbrirPainel = pvpAbrirPainel;
window.pvpFecharPainel = pvpFecharPainel;
window.pvpCriarSala = pvpCriarSala;
window.pvpEntrarSala = pvpEntrarSala;
window.pvpContinuarSala = pvpContinuarSala;
window.pvpCancelarSala = pvpCancelarSala;
window.pvpSairParaAldeia = pvpSairParaAldeia;

console.log('✅ pvp.js V3.0 (baseado no coop) carregado.');
// =================================================================
// pvp.js — PATCH V3.1 (CORREÇÃO DO DESFECHO)
// -----------------------------------------------------------------
// Corrige:
//   • Ninguém publicava "concluida" quando o adv morria
//   • Monitor de segurança a cada 1s
//   • Fecha o listener assim que detecta fim
// =================================================================

(function patchPvpV31() {
    if (window._pvpV31) return;
    window._pvpV31 = true;

    // ================================================================
    // FIX 1: pvpApplyDmg — a base já publica vitória/derrota, aplica
    // passivas e registra o evento (paridade). Este wrapper só delega
    // para não duplicar dano nem perder o retorno.
    // ================================================================
    const _origApplyDmg = window.pvpApplyDmg;
    if (typeof _origApplyDmg === 'function') {
        window.pvpApplyDmg = function(t, amt) {
            return _origApplyDmg.apply(this, arguments);
        };
    }

    // ================================================================
    // FIX 2: pvpProcessarVitoria — público, publica "concluida"
    // ================================================================
    window.pvpProcessarVitoria = async function() {
        if (pvpPartidaConcluida) return;
        pvpPartidaConcluida = true;
        pvpProcessandoMorte = true;

        const advIdx = pvpAdversarioIdx();
        const advUid = pvpRole === 'criador'
            ? pvpRoomData?.oponente?.uid
            : pvpRoomData?.criador?.uid;

        // Salva o vencedor no save (só o vencedor recebe)
        const aposta = pvpRoomData?.aposta || pvpMinhaAposta || { xp: 0, gold: 0 };
        if (aposta.xp > 0 || aposta.gold > 0) {
            pvpCreditar(aposta.xp, aposta.gold);
            console.log(`[V3.1] Prêmio creditado: +${aposta.xp} XP, +${aposta.gold} gold`);
        }

        if (pvpRoomId) {
            try {
                await pvpFbDb.collection(PVP_ROOMS).doc(pvpRoomId).update({
                    status: 'concluida',
                    vencedor: pvpMeuUid(),
                    vencedorRole: pvpRole,
                    'estadoJogo.grid': [...grid],
                    'estadoJogo.amulets': [...amulets],
                    'estadoJogo.players': pvpCapturarJogadores(),
                    'estadoJogo.eventosTurno': [...pvpEventosTurno],
                    'estadoJogo.ultimaAcao': {
                        tipo: 'turno_' + pvpRole,
                        resumo: `${players[pvpMeuIdx()]?.name} jogou`,
                        em: Date.now(),
                    },
                    atualizadaEm: firebase.firestore.FieldValue.serverTimestamp(),
                });
                pvpEventosTurno = [];
                console.log('[V3.1] Vitória publicada. Vencedor:', pvpMeuUid());
            } catch (e) {
                console.error('[V3.1] Erro ao publicar vitória:', e);
            }
        }

        pvpProcessandoMorte = false;
    };

    // ================================================================
    // FIX 3: pvpProcessarMinhaMorte — público
    // ================================================================
    window.pvpProcessarMinhaMorte = async function() {
        if (pvpPartidaConcluida) return;
        pvpPartidaConcluida = true;
        pvpProcessandoMorte = true;

        const advUid = pvpRole === 'criador'
            ? pvpRoomData?.oponente?.uid
            : pvpRoomData?.criador?.uid;

        // Salva a derrota no save (só o perdedor paga)
        const aposta = pvpRoomData?.aposta || pvpMinhaAposta || { xp: 0, gold: 0 };
        if (aposta.xp > 0 || aposta.gold > 0) {
            pvpDebitar(aposta.xp, aposta.gold);
            console.log(`[V3.1] Aposta debitada: -${aposta.xp} XP, -${aposta.gold} gold`);
        }

        if (pvpRoomId) {
            try {
                await pvpFbDb.collection(PVP_ROOMS).doc(pvpRoomId).update({
                    status: 'concluida',
                    vencedor: advUid || 'unknown',
                    vencedorRole: pvpRole === 'criador' ? 'oponente' : 'criador',
                    'estadoJogo.grid': [...grid],
                    'estadoJogo.amulets': [...amulets],
                    'estadoJogo.players': pvpCapturarJogadores(),
                    'estadoJogo.eventosTurno': [...pvpEventosTurno],
                    'estadoJogo.ultimaAcao': {
                        tipo: 'turno_' + pvpRole,
                        resumo: `${players[pvpMeuIdx()]?.name} jogou`,
                        em: Date.now(),
                    },
                    atualizadaEm: firebase.firestore.FieldValue.serverTimestamp(),
                });
                pvpEventosTurno = [];
                console.log('[V3.1] Derrota publicada. Vencedor:', advUid);
            } catch (e) {
                console.error('[V3.1] Erro ao publicar derrota:', e);
            }
        }

        pvpProcessandoMorte = false;
    };

    // ================================================================
    // FIX 4: Monitor de segurança — verifica a cada 1s
    // ================================================================
    setInterval(() => {
        if (!window._pvpMode) return;
        if (pvpPartidaConcluida || pvpFinalizando) return;
        if (pvpAguardandoOponente || pvpContextoAcao) return;
        if (!players || players.length < 2) return;

        const meuIdx = pvpMeuIdx();
        const advIdx = pvpAdversarioIdx();
        const eu = players[meuIdx];
        const adv = players[advIdx];

        if (!eu || !adv) return;

        // Se o adv morreu e eu estou vivo → eu venço
        if (adv.dead && !eu.dead && !pvpProcessandoMorte) {
            console.log('[V3.1] Monitor: adv morto. Publicando vitória.');
            pvpProcessarVitoria();
            return;
        }

        // Se eu morri → publico derrota
        if (eu.dead && !pvpProcessandoMorte) {
            console.log('[V3.1] Monitor: eu morri. Publicando derrota.');
            pvpProcessarMinhaMorte();
            return;
        }
    }, 1000);

    // ================================================================
    // FIX 5: listener — fecha imediatamente ao detectar 'concluida'
    // ================================================================
    const _origInstalar = window.pvpInstalarListener;
    // (não precisa mexer — o listener já trata 'concluida')

    // ================================================================
    // FIX 6: Força a aposta ser aplicada só UMA vez
    // ================================================================
    window._pvpApostaAplicada = false;

    const _origFinalizar = window.pvpFinalizar;
    if (typeof _origFinalizar === 'function') {
        window.pvpFinalizar = async function(euVenco) {
            if (window._pvpApostaAplicada) {
                console.log('[V3.1] Finalizar já rodou, ignorando.');
                return;
            }
            window._pvpApostaAplicada = true;

            // A aposta já foi aplicada em pvpProcessarVitoria/Morte
            // Aqui só mostramos a tela

            if (pvpFinalizando) return;
            pvpFinalizando = true;
            pvpPartidaConcluida = true;

            console.log('[V3.1] pvpFinalizar. euVenco =', euVenco);

            if (typeof stopAllAudio === 'function') { try { stopAllAudio(); } catch(e) {} }

            if (pvpListenerUnsub) { pvpListenerUnsub(); pvpListenerUnsub = null; }

            let t = 0;
            while (pvpReplayRodando && t < 20) { await pvpSleep(200); t++; }
            await pvpSleep(1500);

            try {
                const advIdx = pvpAdversarioIdx();
                const adv = players[advIdx];
                const meuIdx = pvpMeuIdx();
                const eu = players[meuIdx];

                const board = document.getElementById('board');
                if (board) {
                    const alvo = euVenco ? adv : eu;
                    if (alvo) {
                        const s = (typeof getStep === 'function') ? getStep() : 59;
                        const ov = document.createElement('div');
                        ov.className = 'purificacao-overlay active';
                        ov.style.zIndex = '300';
                        board.appendChild(ov);
                        const cx = alvo.x * s + s / 2 + 8;
                        ov.innerHTML = `
                            <div class="purificacao-darken"></div>
                            <div class="purificacao-feixe" style="left:${cx}px;width:${s*2}px;height:100%;"></div>
                            <div class="purificacao-halo" style="left:${cx}px;top:${alvo.y*s+s/2+8}px;animation-duration:2600ms;"></div>
                        `;
                        try { if (typeof playSfx === 'function') playSfx('skill1'); } catch(e) {}
                        await pvpSleep(2800);
                        if (ov.parentNode) ov.parentNode.removeChild(ov);
                    }
                }

                if (euVenco && typeof showPoderAncestralEffect === 'function') {
                    try { showPoderAncestralEffect(); } catch(e) {}
                }
                await pvpSleep(1000);

                try { if (typeof playSfx === 'function') playSfx(euVenco ? 'win' : 'gameover'); } catch(e) {}

                const overlay = document.getElementById('gameOverlay');
                if (!overlay) { uiAviso(euVenco ? '🏆 VITÓRIA!' : '💀 DERROTA...'); pvpFinalizando = false; return; }

                const advNome = adv?.name || 'Adversário';
                const aposta = pvpRoomData?.aposta || pvpMinhaAposta || { xp: 0, gold: 0 };
                const apostaXP = aposta.xp || 0;
                const apostaGold = aposta.gold || 0;
                const temAposta = apostaXP > 0 || apostaGold > 0;
                const xpFinal = euVenco ? apostaXP : -apostaXP;
                const goldFinal = euVenco ? apostaGold : -apostaGold;

                overlay.innerHTML = `
                    <div class="victory-panel ${!euVenco ? 'defeat' : ''}">
                        <div class="victory-scroll-top">
                            <h1 class="victory-title ${!euVenco ? 'defeat' : ''}">
                                ${euVenco ? '🏆' : '💀'} ${euVenco ? 'VITÓRIA PVP' : 'DERROTA PVP'}
                            </h1>
                        </div>
                        <div class="victory-body">
                            <div class="victory-boss-image-wrap">
                                <div class="victory-boss-halo"></div>
                                <img src="${SPRITES[euVenco ? eu.class : adv.class] || ''}" class="victory-boss-image" onerror="this.style.display='none'">
                            </div>
                            <div class="victory-boss-name">${euVenco ? `Você venceu ${advNome}!` : `${advNome} venceu!`}</div>
                            <div class="victory-boss-subtitle">${euVenco ? 'Sua estratégia foi superior.' : 'Melhor sorte na próxima.'}</div>
                            ${temAposta ? `
                                <div class="victory-lore" style="margin-top:16px;">
                                    ${euVenco
                                        ? `🔥 Você levou a aposta: <b>+${apostaXP} XP</b> e <b>+${apostaGold} ouro</b>`
                                        : `💸 Você perdeu a aposta: <b>-${apostaXP} XP</b> e <b>-${apostaGold} ouro</b>`}
                                </div>
                            ` : ''}
                            <div class="victory-stats">
                                <div class="victory-stat">
                                    <div class="victory-stat-value">${euVenco ? '🏆' : '💀'}</div>
                                    <div class="victory-stat-label">${euVenco ? 'Vitória' : 'Derrota'}</div>
                                </div>
                                ${temAposta ? `
                                    <div class="victory-stat">
                                        <div class="victory-stat-value">${xpFinal > 0 ? '+' : ''}${xpFinal}</div>
                                        <div class="victory-stat-label">XP</div>
                                    </div>
                                    <div class="victory-stat">
                                        <div class="victory-stat-value">${goldFinal > 0 ? '+' : ''}${goldFinal}</div>
                                        <div class="victory-stat-label">Ouro</div>
                                    </div>
                                ` : ''}
                            </div>
                            <div class="victory-actions">
                                <button class="victory-btn" onclick="pvpSairParaAldeia()">🏠 VOLTAR À ALDEIA</button>
                                <button class="victory-btn secondary" onclick="pvpAbrirPainel()">⚔️ NOVO DUELO</button>
                            </div>
                        </div>
                    </div>
                `;
                overlay.classList.add('active');
                overlay.style.display = 'flex';
                console.log('[V3.1] Tela final exibida.');
            } catch(e) {
                console.error('[V3.1] Erro tela final:', e);
                uiAviso(euVenco ? '🏆 VITÓRIA!' : '💀 DERROTA...');
            }

            pvpFinalizando = false;
        };
    }

    console.log('✅ [pvp] Patch V3.1 (desfecho forçado) instalado.');
    console.log('   • pvpApplyDmg publica quando o ADV morre');
    console.log('   • Monitor a cada 1s força publicação');
    console.log('   • Aposta aplicada só uma vez');
})();
// =================================================================
// pvp.js — PATCH V3.2 (reset de flags entre partidas)
// -----------------------------------------------------------------
// Corrige:
//   • _pvpApostaAplicada não era resetada entre partidas
//     → 2ª partida na mesma aba nunca mostrava a tela final
// =================================================================

(function patchPvpV32() {
    if (window._pvpV32) return;
    window._pvpV32 = true;

    // Função para resetar TODAS as flags entre partidas
    function pvpResetEstadoPartida() {
        window._pvpApostaAplicada = false;
        pvpFinalizando = false;
        pvpPartidaConcluida = false;
        pvpProcessandoMorte = false;
        pvpReplayRodando = false;
        pvpPublishingLock = false;
        pvpAguardandoOponente = false;

        // Fecha o overlay de fim de jogo, se estiver aberto
        const overlay = document.getElementById('gameOverlay');
        if (overlay) {
            overlay.classList.remove('active');
            overlay.style.display = 'none';
            overlay.innerHTML = '';
        }

        // Reseta o winner global
        window._endGameShowing = false;

        console.log('[V3.2] Flags resetadas para nova partida.');
    }

    // ================================================================
    // FIX 1: resetar no criar sala
    // ================================================================
    const _origCriar = window.pvpCriarSala;
    if (typeof _origCriar === 'function') {
        window.pvpCriarSala = async function() {
            pvpResetEstadoPartida();
            return _origCriar.apply(this, arguments);
        };
    }

    // ================================================================
    // FIX 2: resetar no entrar sala
    // ================================================================
    const _origEntrar = window.pvpEntrarSala;
    if (typeof _origEntrar === 'function') {
        window.pvpEntrarSala = async function() {
            pvpResetEstadoPartida();
            return _origEntrar.apply(this, arguments);
        };
    }

    // ================================================================
    // FIX 3: resetar no continuar sala
    // ================================================================
    const _origContinuar = window.pvpContinuarSala;
    if (typeof _origContinuar === 'function') {
        window.pvpContinuarSala = async function() {
            pvpResetEstadoPartida();
            return _origContinuar.apply(this, arguments);
        };
    }

    // ================================================================
    // FIX 4: resetar também no pvpSairParaAldeia
    // ================================================================
    const _origSair = window.pvpSairParaAldeia;
    if (typeof _origSair === 'function') {
        window.pvpSairParaAldeia = async function() {
            const r = await _origSair.apply(this, arguments);
            pvpResetEstadoPartida();
            return r;
        };
    }

    // ================================================================
    // FIX 5: monitor de segurança (se travar por algum motivo)
    // ================================================================
    setInterval(() => {
        if (!window._pvpMode) return;
        if (pvpPartidaConcluida || pvpFinalizando) return;
        if (pvpAguardandoOponente || pvpContextoAcao) return;
        if (!players || players.length < 2) return;

        const meuIdx = pvpMeuIdx();
        const advIdx = pvpAdversarioIdx();
        const eu = players[meuIdx];
        const adv = players[advIdx];
        if (!eu || !adv) return;

        // Se o adv morreu e eu estou vivo → publico vitória (se ainda não publiquei)
        if (adv.dead && !eu.dead && !pvpProcessandoMorte) {
            console.log('[V3.2] Monitor: adv morto sem publicação. Forçando.');
            if (typeof window.pvpProcessarVitoria === 'function') {
                window.pvpProcessarVitoria();
            }
        }

        // Se eu morri → publico derrota
        if (eu.dead && !pvpProcessandoMorte) {
            console.log('[V3.2] Monitor: eu morri. Publicando derrota.');
            if (typeof window.pvpProcessarMinhaMorte === 'function') {
                window.pvpProcessarMinhaMorte();
            }
        }
    }, 1000);

    console.log('✅ [pvp] Patch V3.2 (reset entre partidas) instalado.');
})();
// =================================================================
// pvp.js — PATCH ÚNICO V5.0 (herois novos + estética)
// -----------------------------------------------------------------
// Base: pvp.js V3.0 + patches V3.1 + V3.2
//
// Este patch ÚNICO resolve:
//   ✅ Heróis novos funcionam (CLASS_DB completo)
//   ✅ Sprites dos heróis novos aparecem
//   ✅ Nome do save como identidade
//   ✅ Poder Ancestral NÃO aparece no fim
//   ✅ Hue-rotate só se heróis iguais
//
// NÃO TOCA EM:
//   ❌ pvpPublicarEstado (mantém V3.1/V3.2)
//   ❌ pvpAplicarEstadoDoRoom (mantém V3.1/V3.2)
//   ❌ pvpExecutarAcaoManual (mantém V3.1/V3.2)
//   ❌ pvpProcessarVitoria/Morte (mantém V3.1/V3.2)
//   ❌ pvpFinalizar (mantém V3.1/V3.2)
// =================================================================

(function patchPvpV50() {
    if (window._pvpV50) return;
    window._pvpV50 = true;

    // ================================================================
    // FIX A: Garantir CLASS_DB completo (heróis novos)
    // ================================================================
    function pvpGarantirClassDBCompleto() {
        if (typeof CLASS_DB === 'undefined' || typeof STORY_HERO_CLASSES === 'undefined') {
            return false;
        }

        let adicionados = 0;
        Object.values(STORY_HERO_CLASSES).forEach(hero => {
            if (!hero?.className) return;
            if (CLASS_DB[hero.className]) return;

            CLASS_DB[hero.className] = {
                hp: hero.hp,
                atk: hero.atk,
                min: hero.range || 0,
                role: hero.role,
                element: hero.element,
                spriteKey: hero.spriteKey,
                paKey: hero.paKey,
            };
            adicionados++;
        });

        if (adicionados > 0) {
            console.log(`[V5.0] CLASS_DB: ${adicionados} heróis adicionados. Total: ${Object.keys(CLASS_DB).length}`);
        }
        return true;
    }

    // ================================================================
    // FIX B: Importar sprites dos heróis novos
    // ================================================================
    function pvpImportarSpritesNovos() {
        if (typeof SPRITES === 'undefined' || typeof SPRITES_STORY === 'undefined') return 0;
        if (typeof STORY_HERO_CLASSES === 'undefined') return 0;

        let importados = 0;
        Object.values(STORY_HERO_CLASSES).forEach(hero => {
            if (!hero?.className) return;
            if (SPRITES[hero.className]) return;  // já tem

            let url = null;
            if (hero.spriteKey && SPRITES_STORY[hero.spriteKey]) {
                url = SPRITES_STORY[hero.spriteKey];
            }
            if (!url) {
                const key = 'heroi_' + hero.className;
                if (SPRITES_STORY[key]) url = SPRITES_STORY[key];
            }
            if (url) {
                SPRITES[hero.className] = url;
                importados++;
            }
        });

        if (importados > 0) {
            console.log(`[V5.0] Sprites importados: ${importados}`);
        }
        return importados;
    }

    // ================================================================
    // FIX C: Sincronizar nome do save no localStorage (uma vez)
    // ================================================================
    function pvpSincronizarNomeSave() {
        let nome = null;
        if (typeof STORY_CURRENT_SAVE_NAME !== 'undefined' && STORY_CURRENT_SAVE_NAME) {
            nome = String(STORY_CURRENT_SAVE_NAME).trim();
        } else if (typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS.saveName) {
            nome = String(STORY_PROGRESS.saveName).trim();
        }

        // V293: nome online único registrado no perfil manda; o nome
        // do save não sobrescreve coop_player_name por cima dele.
        try {
            const reg = JSON.parse(localStorage.getItem('entity_nome_online') || 'null');
            if (reg && reg.nome) {
                if (localStorage.getItem('coop_player_name') !== reg.nome) {
                    localStorage.setItem('coop_player_name', reg.nome);
                }
                return;
            }
        } catch (e) {}
        if (nome) {
            const atual = localStorage.getItem('coop_player_name');
            if (atual !== nome) {
                localStorage.setItem('coop_player_name', nome);
                console.log(`[V5.0] Nome do save: "${atual}" → "${nome}"`);
            }
        }
    }

    // ================================================================
    // FIX D: Suprimir Poder Ancestral no fim (flag global)
    // ================================================================
    window._pvpMostrandoFimDeJogo = false;

    const _origShowPA = window.showPoderAncestralEffect;
    if (typeof _origShowPA === 'function' && !window._pvpPAWrappedV50) {
        window._pvpPAWrappedV50 = true;
        window.showPoderAncestralEffect = function() {
            if (window._pvpMostrandoFimDeJogo) {
                return;
            }
            return _origShowPA.apply(this, arguments);
        };
    }

    // Ativa quando fim de jogo começa — intercepta os 2 gatilhos
    const _origProcVit = window.pvpProcessarVitoria;
    if (typeof _origProcVit === 'function' && !window._pvpProcVitV50) {
        window._pvpProcVitV50 = true;
        window.pvpProcessarVitoria = async function() {
            window._pvpMostrandoFimDeJogo = true;
            return _origProcVit.apply(this, arguments);
        };
    }

    const _origProcMorte = window.pvpProcessarMinhaMorte;
    if (typeof _origProcMorte === 'function' && !window._pvpProcMorteV50) {
        window._pvpProcMorteV50 = true;
        window.pvpProcessarMinhaMorte = async function() {
            window._pvpMostrandoFimDeJogo = true;
            return _origProcMorte.apply(this, arguments);
        };
    }

    // Desativa quando nova partida começa
    const _origRebuild = window.pvpRebuildPlayers;
    if (typeof _origRebuild === 'function' && !window._pvpRebuildV50) {
        window._pvpRebuildV50 = true;
        window.pvpRebuildPlayers = function() {
            if (!pvpPartidaConcluida && !pvpFinalizando) {
                window._pvpMostrandoFimDeJogo = false;
            }
            // Garante CLASS_DB completo ANTES de reconstruir players
            pvpGarantirClassDBCompleto();
            pvpImportarSpritesNovos();

            const r = _origRebuild.apply(this, arguments);

            // Ajusta hue-rotate dos tokens (só se heróis iguais)
            setTimeout(() => {
                if (!players || players.length < 2) return;
                const mesmoHeroi = players[0].class === players[1].class;

                players.forEach((p, i) => {
                    const tok = document.getElementById(`tokenP${i}`);
                    if (!tok) return;
                    tok.classList.remove('p-hue-0', 'p-hue-1', 'p-hue-2', 'p-hue-3');
                    if (mesmoHeroi) tok.classList.add(`p-hue-${i}`);

                    // Garante sprite correto
                    const img = tok.querySelector('img');
                    if (img && SPRITES[p.class] && img.src !== SPRITES[p.class]) {
                        img.src = SPRITES[p.class];
                    }
                });
            }, 80);

            return r;
        };
    }

    // ================================================================
    // FIX E: Forçar nome do save nos players (durante rebuild)
    // ================================================================
    function pvpForcarNomeSaveNoPlayerLocal() {
        if (!window._pvpMode) return;
        const nome = localStorage.getItem('coop_player_name');
        if (!nome) return;

        const meuIdx = pvpMeuIdx();
        if (players[meuIdx]) players[meuIdx].name = nome;
        if (playerConfigs[meuIdx]) playerConfigs[meuIdx].name = nome;

        // Só re-renderiza se o nome estiver errado
        const nameEl = document.getElementById('turnDisplayName');
        if (nameEl && !nameEl.textContent.includes(nome)) {
            if (typeof updateHeroCard === 'function') updateHeroCard();
        }
    }

    // Aplica depois do rebuild (com delay pra não interferir no turno)
    const _origRebuild2 = window.pvpRebuildPlayers;
    if (typeof _origRebuild2 === 'function' && !window._pvpRebuild2V50) {
        window._pvpRebuild2V50 = true;
        window.pvpRebuildPlayers = function() {
            const r = _origRebuild2.apply(this, arguments);
            setTimeout(() => pvpForcarNomeSaveNoPlayerLocal(), 200);
            return r;
        };
    }

    // Reforço leve — só quando NÃO está em turno ativo
    setInterval(() => {
        if (!window._pvpMode) return;
        if (pvpPartidaConcluida || pvpFinalizando) return;
        if (typeof path !== 'undefined' && path.length > 0) return;  // não mexer durante movimento

        const gridEl = document.getElementById('grid');
        if (gridEl && gridEl.style.pointerEvents === 'none') return; // replay rolando

        pvpForcarNomeSaveNoPlayerLocal();
    }, 3000);

    // ================================================================
    // FIX F: Blindar pvpCriarSala e pvpEntrarSala contra herói inválido
    // ================================================================
    function pvpSanitizarHeroClass() {
        let cls = pvpMeuHeroClass;
        if (!cls || !CLASS_DB[cls]) {
            cls = (STORY_PROGRESS?.selectedHeroes?.[0]) || 'Tupa';
            if (!CLASS_DB[cls]) cls = 'Tupa';
        }
        pvpMeuHeroClass = cls;
        return cls;
    }

    const _origCriar = window.pvpCriarSala;
    if (typeof _origCriar === 'function' && !window._pvpCriarV50) {
        window._pvpCriarV50 = true;
        window.pvpCriarSala = async function() {
            pvpGarantirClassDBCompleto();
            pvpImportarSpritesNovos();
            pvpSincronizarNomeSave();
            pvpSanitizarHeroClass();
            try {
                return await _origCriar.apply(this, arguments);
            } catch (e) {
                console.error('[V5.0] Erro ao criar:', e);
                uiAviso('Erro: ' + e.message);
            }
        };
    }

    const _origEntrar = window.pvpEntrarSala;
    if (typeof _origEntrar === 'function' && !window._pvpEntrarV50) {
        window._pvpEntrarV50 = true;
        window.pvpEntrarSala = async function(roomId) {
            pvpGarantirClassDBCompleto();
            pvpImportarSpritesNovos();
            pvpSincronizarNomeSave();
            pvpSanitizarHeroClass();
            try {
                return await _origEntrar.apply(this, arguments);
            } catch (e) {
                console.error('[V5.0] Erro ao entrar:', e);
                uiAviso('Erro: ' + e.message);
            }
        };
    }

    // ================================================================
    // Diagnóstico
    // ================================================================
    pvpGarantirClassDBCompleto();
    pvpImportarSpritesNovos();
    pvpSincronizarNomeSave();

    console.log('');
    console.log('═══════════════════════════════════════════════════');
    console.log('✅ [pvp] Patch ÚNICO V5.0 instalado');
    console.log('═══════════════════════════════════════════════════');
    console.log('📊 CLASS_DB: ' + Object.keys(CLASS_DB).length + ' heróis');
    console.log('📊 Nome do jogador: ' + (localStorage.getItem('coop_player_name') || 'Jogador'));
    console.log('📊 Herói selecionado: ' + (pvpMeuHeroClass || '(não definido)'));
    console.log('═══════════════════════════════════════════════════');
})();
// =================================================================
// pvp.js — PATCH V36.3 (Compatibilidade com Stats Nível 11)
// -----------------------------------------------------------------
// APOSENTADO na paridade: pvpExecutarAcaoManual agora calcula
// formAtk/bonusElemento/range/paThreshold direto do bônus de nível
// (como o coop), sem mutar CLASS_DB nem o input de threshold.
// Manter o wrapper antigo duplicaria forma/elemento e range.
// =================================================================
(function compatStat11Pvp() {
    if (window._compatStat11Pvp) return;
    window._compatStat11Pvp = true;
    console.log('✅ [V36.3] Stats Nível 11 nativos no executor PVP (wrapper aposentado).');
})();
// =================================================================
// ⚔️ PVP V10.34 — CORREÇÃO EXCLUSIVA DO HP NO PVP (Anti-Herança)
// -----------------------------------------------------------------
// APOSENTADO na paridade: o P2 publica os próprios stats ao entrar
// na sala e o retrato virou a autoridade de HP/posição nos dois
// clientes. O wrapper antigo resetava o HP do P2 para o valor cheio
// sempre que o Firestore trazia HP diferente — ou seja, apagava o
// dano recebido e dessincronizava a partida. Não reativar.
// =================================================================
(function fixPvpHpV1034() {
    if (window._fixPvpHpV1034) return;
    window._fixPvpHpV1034 = true;
    console.log('✅ [V10.34] Anti-herança nativo via retrato (wrapper aposentado).');
})();



// =================================================================
// ELEMENTAL 30/30 — PVP: funil applyDmg global (PA/passivas)
// -----------------------------------------------------------------
// Poder Ancestral e passivas causam dano pelo applyDmg global, nao
// pelo pvpApplyDmg. Multiplica uma vez quando o alvo e' o
// adversario e e' meu turno autoritativo (HP final publicado em
// seguida). Dano em mim mesmo / replay nao multiplica aqui.
// A fatia historia NAO deve multiplicar applyDmg com _pvpMode
// ligado, senao conta duas vezes.
// =================================================================
(function pvpElementalApplyDmg() {
    if (window._pvpElementalApplyDmg) return;
    window._pvpElementalApplyDmg = true;
    const _origApplyDmgElem = window.applyDmg;
    if (typeof _origApplyDmgElem !== 'function') return;
    window.applyDmg = function(t, amt) {
        if (window._pvpMode && t && Number(amt) > 0 && !pvpReplayRodando
            && Array.isArray(players) && t === players[pvpAdversarioIdx()]
            && pvpEhMeuTurno()) {
            amt = pvpElemAplicarDano(t, amt);
        }
        return _origApplyDmgElem.call(this, t, amt);
    };
    window.applyDmg._pvpElemental = true;
    console.log('[pvp] Elemental 30/30 no applyDmg (PA/passiva) instalado.');
})();

// V264 — Anel vermelho do empurrao do Tupa divino no PvP (ids proprios,
// mesma classe CSS da historia; condicao identica a do clique).
(function pvpAnelEmpurraoV264() {
    if (window._pvpAnelEmpurraoV264) return;
    window._pvpAnelEmpurraoV264 = true;
    function atualizar() {
        let mostrar = false, adv = null;
        try {
            const p = (typeof players !== 'undefined' && Array.isArray(players))
                ? players[pvpMeuIdx()] : null;
            adv = typeof pvpGetAdversario === 'function' ? pvpGetAdversario() : null;
            mostrar = !!(window._pvpMode && !pvpPartidaConcluida && !pvpReplayRodando
                && pvpEhMeuTurno() && p && !p.dead && adv && !adv.dead && !adv.placeholder
                && pvpDistancia(p, adv) === 1
                && p.class === 'Tupa' && pvpSeloLiderAtivo('Tupa')
                && !(typeof skillActive !== 'undefined' && skillActive));
        } catch (e) { mostrar = false; }
        let ring = document.getElementById('pvpBossPushRing');
        let hint = document.getElementById('pvpBossPushHint');
        if (!mostrar) {
            if (ring) ring.style.display = 'none';
            if (hint) hint.remove();
            return;
        }
        const board = document.getElementById('board');
        if (!board) return;
        if (!ring) {
            ring = document.createElement('div');
            ring.id = 'pvpBossPushRing';
            ring.className = 'boss-push-ring';
            board.appendChild(ring);
        }
        const s = (typeof getStep === 'function') ? getStep() : 64;
        ring.style.left = (adv.x * s + 8) + 'px';
        ring.style.top = (adv.y * s + 8) + 'px';
        ring.style.width = s + 'px';
        ring.style.height = s + 'px';
        ring.style.display = 'block';
        if (!hint) {
            hint = document.createElement('div');
            hint.id = 'pvpBossPushHint';
            hint.className = 'boss-push-hint';
            hint.textContent = '👹 Clique no adversário para empurrá-lo!';
            document.body.appendChild(hint);
        }
    }
    setInterval(atualizar, 250);
})();
