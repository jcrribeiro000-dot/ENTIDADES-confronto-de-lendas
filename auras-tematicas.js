/* auras-tematicas.js — item do Calendário + assinatura visual (v358)
 * Aura aplicada em herói nível 11, nunca automática, nunca expira.
 * v358: visível no tabuleiro, painel de status, Oca/seleção, detalhes,
 * aldeia, perfil e coop/PvP (aura verdadeira do retrato da sala).
 * Despertar Ancestral é o centro; a temática é a borda: órbita de 9
 * luzes nos pés, arco nos ombros e 8 partículas do tema (Natal = neve).
 * DESEMPENHO: nenhum observer/timer/varredura próprios. Sincroniza
 * dentro da varredura da aura ancestral, idempotente por assinatura:
 * tela igual = zero nó criado/removido. Uma camada por herói, teto de
 * 17 partículas, só transform/opacity, sem filter animado no sprite.
 * O setInterval de 900ms e os hooks com setTimeout antigos saíram. */
(function () {
    'use strict';
    if (window._aurasTematicasV358) return;
    window._aurasTematicasV358 = true;

    const TEMAS = (typeof window.TEMAS_CALENDARIO === 'object') ? window.TEMAS_CALENDARIO : [];
    const IDS = TEMAS.map(t => t.aura);
    const TEMA_POR_AURA = {};
    TEMAS.forEach(t => { TEMA_POR_AURA[t.aura] = t; });

    const ASSINATURAS = {
        luzes_ano_novo:   { cores: ['#f6d365', '#ffffff', '#ffb300'], forma: 'faisca',  mov: 'subir' },
        carnaval_colorido:{ cores: ['#ff5fa2', '#38e8d0', '#ffdf00'], forma: 'confete', mov: 'cair' },
        iara_aguas:       { cores: ['#7ad7f0', '#ffc0d9', '#ffffff'], forma: 'petala',  mov: 'cair' },
        iara_ondas:       { cores: ['#4fc3f7', '#a5f3fc', '#ffffff'], forma: 'gota',    mov: 'cair' },
        luz_pascal:       { cores: ['#f7d6a0', '#f8bbd0', '#ffffff'], forma: 'petala',  mov: 'cair' },
        guardiao_nacoes:  { cores: ['#66bb6a', '#ffd54f', '#a5d6a7'], forma: 'folha',   mov: 'subir' },
        coracao_mae:      { cores: ['#ff8fa3', '#ffd6a5', '#ffffff'], forma: 'coracao', mov: 'subir' },
        curupira_mata:    { cores: ['#43a047', '#ff7043', '#a5d6a7'], forma: 'folha',   mov: 'cair' },
        coracao_iara:     { cores: ['#ff5e8a', '#ffc1d9', '#ffffff'], forma: 'coracao', mov: 'subir' },
        fogo_sao_joao:    { cores: ['#ff8c1a', '#ffe066', '#ff5722'], forma: 'brasa',   mov: 'subir' },
        boitata_inverno:  { cores: ['#26c6da', '#66bb6a', '#b2ebf2'], forma: 'brasa',   mov: 'subir' },
        escudo_pai:       { cores: ['#e6b325', '#fff3b0', '#ffffff'], forma: 'faisca',  mov: 'subir' },
        anhanga_folclore: { cores: ['#8e5bd0', '#69f0ae', '#d1c4e9'], forma: 'faisca',  mov: 'subir' },
        verde_amarela:    { cores: ['#2e9e4f', '#ffdf00', '#ffffff'], forma: 'faisca',  mov: 'subir' },
        bolhas_anhanga:   { cores: ['#ff7043', '#40c4ff', '#ffdf00'], forma: 'bolha',   mov: 'subir' },
        saci_vermelho:    { cores: ['#d32f2f', '#ff5252', '#ffffff'], forma: 'confete', mov: 'cair' },
        sume_ancestral:   { cores: ['#d4af37', '#fff8e1', '#ffffff'], forma: 'faisca',  mov: 'subir' },
        luzes_natal:      { cores: ['#e53935', '#43a047', '#ffd54f'], forma: 'neve',    mov: 'cair' },
    };
    const ASSINATURA_PADRAO = { cores: ['#ffd54f', '#ffffff', '#ffb300'], forma: 'faisca', mov: 'subir' };

    function auraValida(id) {
        return typeof id === 'string' &&
            Object.prototype.hasOwnProperty.call(TEMA_POR_AURA, id) ? id : null;
    }
    window.auraTematicaValida = auraValida;

    const CSS = `
    <style id="aurasTematicasCSS">
      .tema-aura{position:absolute;inset:-14% -18% -4% -18%;z-index:3;pointer-events:none;overflow:visible;container-type:size}
      .token>.tema-aura{inset:-20% -24% -4% -24%}
      .modern-profile-avatar-wrap>.tema-aura{inset:-22%}
      .profile-big-avatar-wrap>.tema-aura{inset:-13%}
      .hero-walker-wrap>.tema-aura{inset:-16% -20% -2% -20%}
      .hero-walker-badge{z-index:4}
      .modern-profile-element,.profile-big-element{z-index:4}
      .tema-aura::before{content:'';position:absolute;left:13%;right:13%;top:7%;height:58%;
        border-top:2px solid var(--tema-cor1);border-radius:50%;opacity:.5;
        animation:temaArco 2.6s ease-in-out infinite alternate}
      @keyframes temaArco{from{opacity:.28;transform:translateY(2px)}to{opacity:.62;transform:translateY(-2px)}}
      .tema-orbita{position:absolute;width:7px;height:7px;margin:-3px 0 0 -3px;border-radius:50%;
        background:var(--tema-cor);box-shadow:0 0 7px 1px var(--tema-cor);
        animation:temaOrbita 1.5s ease-in-out infinite alternate;animation-delay:var(--tema-atraso,0s)}
      @keyframes temaOrbita{from{transform:translateY(1px) scale(.82);opacity:.65}to{transform:translateY(-4px) scale(1.12);opacity:1}}
      .tema-part{position:absolute;top:-6%;width:8px;height:8px;margin-left:-4px;opacity:0;
        background:var(--tema-cor);box-shadow:0 0 5px var(--tema-cor);
        animation-duration:var(--tema-dur,3.4s);animation-delay:var(--tema-atraso,0s);
        animation-iteration-count:infinite;animation-timing-function:linear}
      .tema-aura[data-mov="cair"] .tema-part{animation-name:temaCair}
      .tema-aura[data-mov="subir"] .tema-part{top:auto;bottom:2%;animation-name:temaSubir}
      @keyframes temaCair{
        0%{opacity:0;transform:translate3d(0,-10px,0) rotate(0deg)}
        14%{opacity:1}
        50%{transform:translate3d(var(--tema-balanco,5px),55cqh,0) rotate(90deg)}
        86%{opacity:1}
        100%{opacity:0;transform:translate3d(0,108cqh,0) rotate(170deg)}}
      @keyframes temaSubir{
        0%{opacity:0;transform:translate3d(0,8px,0) rotate(0deg)}
        14%{opacity:1}
        50%{transform:translate3d(var(--tema-balanco,5px),-52cqh,0) rotate(-90deg)}
        86%{opacity:.9}
        100%{opacity:0;transform:translate3d(0,-104cqh,0) rotate(-170deg)}}
      .tema-part.f-neve{width:9px;height:9px;background:#fff;box-shadow:0 0 6px #cfe8ff;
        clip-path:polygon(50% 0,62% 34%,96% 18%,70% 46%,100% 50%,70% 58%,96% 84%,62% 68%,50% 100%,38% 68%,4% 84%,30% 58%,0 50%,30% 46%,4% 18%,38% 34%)}
      .tema-part.f-confete{width:5px;height:9px;border-radius:1px}
      .tema-part.f-petala{border-radius:90% 4px 90% 4px}
      .tema-part.f-folha{border-radius:90% 4px 90% 4px}
      .tema-part.f-gota{border-radius:50% 50% 60% 60%/72% 72% 38% 38%}
      .tema-part.f-coracao{clip-path:path('M4 8 C1 5 0 3.4 0 2.2 C0 .8 1 0 2.2 0 C3.2 0 3.8.6 4 1.2 C4.2.6 4.8 0 5.8 0 C7 0 8 .8 8 2.2 C8 3.4 7 5 4 8 Z')}
      .tema-part.f-brasa{border-radius:50%;width:6px;height:6px}
      .tema-part.f-bolha{border-radius:50%;background:transparent;border:1.5px solid var(--tema-cor);box-shadow:none}
      .tema-part.f-faisca{clip-path:polygon(50% 0,64% 36%,100% 50%,64% 64%,50% 100%,36% 64%,0 50%,36% 36%)}
      .tema-aura-pausada::before,.tema-aura-pausada .tema-orbita,.tema-aura-pausada .tema-part{animation-play-state:paused!important}
      html.modo-leve .tema-aura::before{animation:none}
      html.modo-leve .tema-orbita{animation:none;opacity:.9}
      html.modo-leve .tema-part{animation:none;opacity:.85;top:var(--tema-top,18%)}
      html.modo-leve .tema-aura[data-mov="subir"] .tema-part{top:var(--tema-top,62%);bottom:auto}
      html.modo-leve .tema-part:nth-of-type(n+14){display:none}
      @media(prefers-reduced-motion:reduce){
        .tema-aura::before{animation:none}
        .tema-orbita{animation:none;opacity:.9}
        .tema-part{animation:none;opacity:.85;top:var(--tema-top,18%)}
        .tema-aura[data-mov="subir"] .tema-part{top:var(--tema-top,62%);bottom:auto}
        .tema-part:nth-of-type(n+14){display:none}
      }
      .profile-aura-seal{display:inline-flex;align-items:center;gap:6px;margin:-8px 0 16px;
        padding:4px 12px;border-radius:20px;font-family:'Cinzel',serif;font-weight:700;font-size:.8rem;
        color:#ffe9a8;background:rgba(20,15,10,.85);border:1px solid var(--tema-cor1,#c9a227);
        box-shadow:0 0 12px rgba(0,0,0,.55)}
      .aura-select-v206{max-width:100%;background:#151a2e;color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:8px;padding:5px 7px;font-size:11px}
      .aura-linha-v206{display:flex;gap:6px;align-items:center;justify-content:space-between;margin:6px 0;font-size:11px}
      .aura-btn-v206{border:0;border-radius:9px;padding:6px 9px;font-weight:800;font-size:10px;cursor:pointer;background:linear-gradient(135deg,#7c4dff,#00e5ff);color:#fff}
      .aura-btn-v206.remover{background:rgba(255,255,255,.12)}
    </style>`;

    function injetarCSS() {
        if (!document.getElementById('aurasTematicasCSS')) document.head.insertAdjacentHTML('beforeend', CSS);
    }
    function garantirAuras() {
        if (typeof window.calendarioGarantir !== 'function') return null;
        const c = window.calendarioGarantir();
        if (!c) return null;
        if (!Array.isArray(c.auras)) c.auras = [];
        return c;
    }
    function salvar() { try { if (typeof saveStoryProgress === 'function') saveStoryProgress(); } catch (e) {} }
    function som(nome) { try { if (typeof playSfx === 'function') playSfx(nome || 'purificacao'); } catch (e) {} }
    function aviso(titulo, texto, icone) {
        try { if (typeof showToast === 'function') showToast(titulo, texto, icone || '✨'); } catch (e) {}
    }
    function isLvl11(heroClass) {
        if (!heroClass) return false;
        try { if (typeof getHeroLevel === 'function') return getHeroLevel(heroClass) >= 11; } catch (e) {}
        const niveis = (typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS.heroLevels) || {};
        return (niveis[heroClass] || 0) >= 11;
    }
    function getAuraAplicada(heroClass) {
        const c = garantirAuras();
        if (!c || !heroClass) return null;
        const item = c.auras.find(a => a.aplicadaEmHeroi === heroClass);
        return item ? auraValida(item.id) : null;
    }
    window.getAuraAplicada = getAuraAplicada;
    function heroisLv11() {
        const niveis = (typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS.heroLevels) || {};
        return Object.keys(niveis).filter(h => isLvl11(h));
    }

    window.aurasResgatar = function (temaId) {
        const tema = (typeof window.getTemaById === 'function') ? window.getTemaById(temaId) : null;
        const c = garantirAuras();
        if (!tema || !c) return false;
        if (!c.auras.some(a => a.id === tema.aura)) {
            c.auras.push({ id: tema.aura, temaId: tema.id, nome: tema.nome, icone: tema.icone, obtidaEm: Date.now(), aplicadaEmHeroi: null });
            salvar(); som(tema.som);
            aviso('✨ AURA RESGATADA', tema.nome + ' — aplicável em herói nível 11', tema.icone);
        }
        sincronizar();
        return true;
    };

    async function aplicar(auraId, heroId) {
        const c = garantirAuras();
        if (!c) return false;
        const item = c.auras.find(a => a.id === auraId);
        if (!item || !heroId || !isLvl11(heroId)) {
            aviso('✨ AURA', 'Escolha um herói nível 11.', '⚠️');
            return false;
        }
        const substitui = c.auras.some(a => a.aplicadaEmHeroi === heroId && a.id !== auraId);
        if (substitui && typeof window.uiConfirm === 'function') {
            const anterior = c.auras.find(a => a.aplicadaEmHeroi === heroId);
            const sim = await window.uiConfirm('A aura "' + (anterior ? anterior.nome : 'atual') + '" será substituída por "' + item.nome + '" no herói ' + heroId + '. Deseja continuar?', {
                titulo: 'Substituir aura temática', ok: 'Substituir', cancelar: 'Cancelar',
            });
            if (!sim) return false;
        }
        c.auras.forEach(a => { if (a.aplicadaEmHeroi === heroId) a.aplicadaEmHeroi = null; });
        item.aplicadaEmHeroi = heroId;
        salvar(); som('purificacao');
        aviso('✨ AURA APLICADA', item.nome + ' → ' + heroId, item.icone || '✨');
        sincronizar();
        if (typeof window.calendarioRenderizar === 'function') window.calendarioRenderizar();
        return true;
    }
    window.aurasAplicar = aplicar;

    function remover(auraId) {
        const c = garantirAuras();
        if (!c) return false;
        const item = c.auras.find(a => a.id === auraId);
        if (!item || !item.aplicadaEmHeroi) return false;
        item.aplicadaEmHeroi = null;
        salvar(); som('click');
        sincronizar();
        if (typeof window.calendarioRenderizar === 'function') window.calendarioRenderizar();
        return true;
    }
    window.aurasRemover = remover;

    const ORBITA = [[10,7],[22,3.5],[34,1.5],[46,.5],[58,.5],[70,1.5],[82,3.5],[92,7],[51,4.5]];
    const COLUNAS = [5, 13, 87, 95, 19, 81, 27, 73];

    function montarCamada(auraId) {
        const tema = TEMA_POR_AURA[auraId] || {};
        const sig = ASSINATURAS[auraId] || ASSINATURA_PADRAO;
        const camada = document.createElement('div');
        camada.className = 'tema-aura tema-aura--' + auraId;
        camada.dataset.aura = auraId;
        camada.dataset.mov = sig.mov;
        camada.setAttribute('aria-hidden', 'true');
        camada.style.setProperty('--tema-cor1', sig.cores[0]);
        const vel = parseFloat(tema.vel) || 1.2;
        camada.style.setProperty('--tema-dur', Math.max(2.6, vel * 3.2).toFixed(2) + 's');
        let html = '';
        ORBITA.forEach((pos, i) => {
            html += '<span class="tema-orbita" style="left:' + pos[0] + '%;bottom:' + pos[1] +
                '%;--tema-cor:' + sig.cores[i % sig.cores.length] +
                ';--tema-atraso:' + (-i * 0.17).toFixed(2) + 's"></span>';
        });
        COLUNAS.forEach((left, i) => {
            const topo = sig.mov === 'cair' ? (10 + (i % 4) * 20) : (78 - (i % 4) * 18);
            html += '<span class="tema-part f-' + sig.forma + '" style="left:' + left +
                '%;--tema-cor:' + sig.cores[i % sig.cores.length] +
                ';--tema-atraso:' + (-i * 0.43).toFixed(2) + 's' +
                ';--tema-balanco:' + (i % 2 ? -6 : 6) + 'px' +
                ';--tema-top:' + topo + '%"></span>';
        });
        camada.innerHTML = html;
        return camada;
    }

    function garantirCamada(host, auraId) {
        let camada = host.querySelector(':scope > .tema-aura');
        if (camada && camada.dataset.aura === auraId) return camada;
        if (camada) camada.remove();
        camada = montarCamada(auraId);
        host.appendChild(camada);
        return camada;
    }

    function classeDoCard(card) {
        const attr = (card && card.getAttribute('onclick')) || '';
        const m = attr.match(/toggleHeroSelection\('((?:\\'|[^'])*)'\)/) ||
            attr.match(/openHeroDetails\('((?:\\'|[^'])*)'\)/);
        return m ? m[1].replace(/\\'/g, "'") : null;
    }
    function classePorAlt(img) {
        const alt = img && img.getAttribute('alt');
        if (!alt || typeof STORY_HERO_CLASSES === 'undefined') return null;
        const chaves = Object.keys(STORY_HERO_CLASSES);
        for (let i = 0; i < chaves.length; i++) {
            const h = STORY_HERO_CLASSES[chaves[i]];
            if (h && (h.displayName === alt || chaves[i] === alt)) return chaves[i];
        }
        return null;
    }
    function listaPlayers() {
        try { if (typeof players !== 'undefined' && Array.isArray(players)) return players; } catch (e) {}
        return Array.isArray(window.players) ? window.players : [];
    }
    function auraDoPlayer(p, online, locais) {
        if (!p || !p.class || p.dead || p.placeholder) return null;
        if (online) {
            return (typeof p._nivelSync === 'number' && p._nivelSync >= 11)
                ? auraValida(p._auraSync) : null;
        }
        return locais.get(p.class) || null;
    }

    function sincronizar() {
        try {
            const c = garantirAuras();
            const locais = new Map();
            if (c) c.auras.forEach(a => {
                const id = auraValida(a.id);
                if (id && a.aplicadaEmHeroi && isLvl11(a.aplicadaEmHeroi)) {
                    locais.set(a.aplicadaEmHeroi, id);
                }
            });
            const online = !!(window._coopMode || window._pvpMode);
            const lista = listaPlayers();
            const onlineTemAura = online && lista.some(p => auraDoPlayer(p, true, locais));
            const existentes = document.querySelectorAll('.tema-aura,.profile-aura-seal');
            if (!locais.size && !onlineTemAura && !existentes.length) return;

            const desejadas = new Map();
            const querer = (host, auraId) => {
                if (host && auraId && !desejadas.has(host)) desejadas.set(host, auraId);
            };

            lista.forEach(p => {
                querer(document.getElementById('tokenP' + (p && p.id)),
                    auraDoPlayer(p, online, locais));
            });
            document.querySelectorAll('.hero-status-row').forEach((row, i) => {
                const img = row.querySelector('.hero-status-sprite');
                const wrap = img && img.parentElement &&
                    img.parentElement.classList.contains('anc-wrap') ? img.parentElement : null;
                querer(wrap, auraDoPlayer(lista[i], online, locais));
            });

            if (locais.size) {
                document.querySelectorAll('img.story-hero-sprite').forEach(img => {
                    const card = img.closest('.story-hero-card') || img.parentElement;
                    if (card && card.classList && card.classList.contains('locked')) return;
                    const heroClass = classeDoCard(card) || classePorAlt(img);
                    const wrap = img.parentElement &&
                        img.parentElement.classList.contains('anc-wrap') ? img.parentElement : null;
                    querer(wrap, heroClass ? locais.get(heroClass) : null);
                });
                document.querySelectorAll('img.hero-details-sprite').forEach(img => {
                    const heroClass = classePorAlt(img);
                    const wrap = img.parentElement &&
                        img.parentElement.classList.contains('anc-wrap') ? img.parentElement : null;
                    querer(wrap, heroClass ? locais.get(heroClass) : null);
                });
                const walker = document.getElementById('aldeiaHeroWalker');
                if (walker) querer(walker, locais.get(walker.getAttribute('data-hero')));
                document.querySelectorAll(
                    '.profile-big-avatar-wrap[data-hero],.modern-profile-avatar-wrap[data-hero]'
                ).forEach(wrap => querer(wrap, locais.get(wrap.getAttribute('data-hero'))));
            }

            const abaEscondida = document.hidden === true;
            desejadas.forEach((auraId, host) => {
                const camada = garantirCamada(host, auraId);
                camada.classList.toggle('tema-aura-pausada',
                    abaEscondida || !host.getClientRects().length);
            });
            existentes.forEach(el => {
                if (el.classList.contains('profile-aura-seal')) return;
                if (!desejadas.has(el.parentElement)) el.remove();
            });
            document.querySelectorAll('img.aura-tema').forEach(img => {
                IDS.forEach(id => img.classList.remove('aura--' + id));
                img.classList.remove('aura-tema');
            });
            sincronizarSeloPerfil(locais);
        } catch (e) {}
    }
    window.aurasTematicasSincronizar = sincronizar;

    function sincronizarSeloPerfil(locais) {
        const wrap = document.querySelector('.profile-big-avatar-wrap[data-hero]');
        const detalhes = document.querySelector('.profile-main-card .profile-details');
        const selo = document.querySelector('.profile-aura-seal');
        const auraId = (wrap && detalhes) ? locais.get(wrap.getAttribute('data-hero')) : null;
        if (!auraId) { if (selo) selo.remove(); return; }
        if (selo && selo.dataset.aura === auraId && selo.parentElement === detalhes) return;
        if (selo) selo.remove();
        const tema = TEMA_POR_AURA[auraId];
        const novo = document.createElement('div');
        novo.className = 'profile-aura-seal';
        novo.dataset.aura = auraId;
        novo.style.setProperty('--tema-cor1',
            (ASSINATURAS[auraId] || ASSINATURA_PADRAO).cores[0]);
        novo.textContent = (tema.icone || '✨') + ' ' + tema.nome;
        const titulo = detalhes.querySelector('.profile-leader-title');
        if (titulo && titulo.nextSibling) detalhes.insertBefore(novo, titulo.nextSibling);
        else detalhes.appendChild(novo);
    }

    document.addEventListener('visibilitychange', sincronizar);

    function painelExtra(c) {
        injetarCSS();
        const auras = (c && Array.isArray(c.auras)) ? c.auras : [];
        let html = '<div class="cal-card"><b>✨ Auras temáticas (item)</b>';
        const heroes = heroisLv11();
        if (!auras.length) {
            html += '<div class="cal-pequeno">Complete 7 missões em 7 dias corridos de uma semana temática para resgatar a aura.</div>';
            return html + '</div>';
        }
        html += '<div class="cal-linha"><span>Herói nível 11</span>';
        if (heroes.length) {
            html += '<select class="aura-select-v206" id="auraHeroV206">';
            heroes.forEach(h => { html += '<option value="' + h + '">' + h + '</option>'; });
            html += '</select>';
        } else {
            html += '<span class="cal-pequeno">nenhum herói nível 11</span>';
        }
        html += '</div>';
        auras.forEach(a => {
            html += '<div class="aura-linha-v206"><span>' + (a.icone || '✨') + ' ' + a.nome +
                (a.aplicadaEmHeroi ? ' → <b>' + a.aplicadaEmHeroi + '</b>' : '') + '</span><span>';
            if (heroes.length) {
                html += '<button class="aura-btn-v206" onclick="window.aurasAplicar(\'' + a.id + '\',document.getElementById(\'auraHeroV206\').value)">APLICAR</button> ';
            }
            if (a.aplicadaEmHeroi) {
                html += '<button class="aura-btn-v206 remover" onclick="window.aurasRemover(\'' + a.id + '\')">REMOVER</button>';
            }
            html += '</span></div>';
        });
        html += '<div class="cal-pequeno">A aura fica aplicada mesmo depois que a semana temática termina. Remover volta à aura clássica.</div>';
        return html + '</div>';
    }
    if (typeof window.calendarioRegistrarExtra === 'function') {
        window.calendarioRegistrarExtra(painelExtra);
    }

    injetarCSS();
    console.log('✅ [V358] ' + IDS.length + ' auras temáticas instaladas (assinatura na borda, sem timer/observer próprio).');
})();
