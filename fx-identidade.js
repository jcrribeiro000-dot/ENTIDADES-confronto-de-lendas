// =================================================================
// fx-identidade.js — V1 — Identidade visual temática de PAs e skills
// -----------------------------------------------------------------
// Camada SOMENTE VISUAL/SOM. Não altera dano, turno, IA, atos nem inimigos.
//
// Regras de ouro:
//   • Nunca chamar triggerElementalFX() por tile (bug do redemoinho global).
//   • 1 sprite por tile, no máximo 16 nós por skill.
//   • Intro global (showPoderAncestralEffect) continua; o FX temático é local.
//   • Tupã / Sumé / Caipora e Curupira seguem fluxos próprios e não são tocados.
//   • Desligar com ?skillFx=0
// =================================================================
(function instalarIdentidadeFX() {
    if (window._skillFxIdentityV1) return;

    const desligado = (function () {
        try { return new URLSearchParams(location.search).get('skillFx') === '0'; }
        catch (e) { return false; }
    })();

    if (desligado) {
        window._skillFxIdentityV1 = 'off';
        window.SKILL_FX_ENABLED = false;
        console.log('[FX-ID] Desligado por ?skillFx=0');
        return;
    }
    window._skillFxIdentityV1 = true;
    window.SKILL_FX_ENABLED = true;

    // ═══════════════════════════════════════════════════════════
    // 0. TABELAS REAIS DO PROJETO
    // ═══════════════════════════════════════════════════════════
    const T = {
        sprites: (typeof SPRITES !== 'undefined' && SPRITES) || {},
        story: (typeof SPRITES_STORY !== 'undefined' && SPRITES_STORY) || {},
        matsStory: (typeof STORY_MATERIAL_SPRITES !== 'undefined' && STORY_MATERIAL_SPRITES) || {},
        baseSprites: (typeof A_SPRITES !== 'undefined' && A_SPRITES) || {},
        baseMats: (typeof A_MATERIALS !== 'undefined' && A_MATERIALS) || {},
        cenarios: (typeof A_CENARIOS !== 'undefined' && A_CENARIOS) || {},
        evento: (typeof A_EVENTO !== 'undefined' && A_EVENTO) || {},
        nacao: window.NACAO_SPRITES || (typeof A_NACAO_SPRITES !== 'undefined' ? A_NACAO_SPRITES : {}),
        raid: (typeof A_RAID_ASSETS !== 'undefined' && A_RAID_ASSETS) || window.A_RAID_ASSETS || {},
    };

    function pick() {
        for (let i = 0; i < arguments.length; i++) {
            const v = arguments[i];
            if (!v) continue;
            if (typeof v === 'string') {
                if (v.trim()) return v.trim();
                continue;
            }
            if (typeof v === 'object') {
                const u = v.sprite || v.url || v.src;
                if (typeof u === 'string' && u.trim()) return u.trim();
            }
        }
        return '';
    }

    // SLOTS NOVOS DE STORY_FX_SPRITES — reaproveitando o que já existe.
    const SLOTS = {
        rock_fx: pick(T.baseSprites.RockFX, T.sprites.RockFX),
        vortex_fx: pick(T.baseSprites.VortexFX, T.sprites.VortexFX),
        claw_fx: pick(T.baseSprites.ClawFX, T.sprites.ClawFX),
        fireball_fx: pick(T.baseSprites.FireballFX, T.sprites.FireballFX),
        arrow_fx: pick(T.baseSprites.ArrowFX, T.sprites.ArrowFX),
        magic_fx: pick(T.baseSprites.MagicFX, T.sprites.MagicFX),
        poison_fx: pick(T.baseSprites.PoisonFX, T.sprites.PoisonFX),
        moon_fx: pick(T.baseSprites.MoonFX, T.sprites.MoonFX),
        sun_fx: pick(T.baseSprites.SunFX, T.sprites.SunFX),
        scary_face_fx: pick(T.baseSprites.ScaryFaceFX, T.sprites.ScaryFaceFX),
        potion_fx: pick(T.baseSprites.PotionFX, T.sprites.PotionFX),
        sword_fx: pick(T.baseSprites.SwordFX, T.sprites.SwordFX),
        muiraquita: pick(T.baseSprites.Muiraquita, T.sprites.Muiraquita),

        elem_fogo: pick(T.cenarios.elem_fogo, T.story.elem_fogo),
        elem_agua: pick(T.cenarios.elem_agua, T.story.elem_agua),
        elem_terra: pick(T.cenarios.elem_terra, T.story.elem_terra),
        elem_ar: pick(T.cenarios.elem_ar, T.story.elem_ar),

        chifre_ancestral: pick(T.baseMats.chifre_ancestral, T.matsStory.chifre_ancestral),
        garra_onca: pick(T.baseMats.garra_onca, T.matsStory.garra_onca),
        asa_morcego: pick(T.baseMats.asa_morcego, T.matsStory.asa_morcego),
        asa_mariposa: pick(T.baseMats.asa_mariposa, T.matsStory.asa_mariposa),
        veneno_sapo: pick(T.baseMats.veneno_sapo, T.matsStory.veneno_sapo),
        coroa_solar: pick(T.baseMats.coroa_solar, T.matsStory.coroa_solar),
        raio_lunar: pick(T.baseMats.raio_lunar, T.matsStory.raio_lunar),
        essencia_anhanga: pick(T.baseMats.essencia_anhanga, T.matsStory.essencia_anhanga),
        fragmento_abismo: pick(T.baseMats.fragmento_abismo, T.matsStory.fragmento_abismo),

        fragmento_teju: pick(T.evento.fragmento_teju, T.baseMats.fragmento_teju),
        fragmento_mboi: pick(T.evento.fragmento_mboi, T.baseMats.fragmento_mboi),
        fragmento_kurupi: pick(T.evento.fragmento_kurupi, T.baseMats.fragmento_kurupi),
        ao_ao: pick(T.evento.ao_ao),
        luison: pick(T.evento.luison),
        heroi_bicho: pick(T.story.heroi_BichoFolharal),
        nacao_spiderwoman: pick(T.nacao.nacao_spiderwoman),
        pombero_assobio: pick(T.raid.skills && T.raid.skills.pombero_assobio),
        espinho: pick(T.baseMats.espinho, T.matsStory.espinho),
        chocalho_cascavel: pick(T.baseMats.chocalho_cascavel, T.matsStory.chocalho_cascavel),
        flor_boto: pick(T.baseMats.flor_boto, T.matsStory.flor_boto),
        gorro_saci: pick(T.baseMats.gorro_saci, T.matsStory.gorro_saci),
        broken_heart_fx: pick(T.baseSprites.BrokenHeartFX, T.sprites.BrokenHeartFX),
        lampiao_peixeira: pick(T.raid.skills && T.raid.skills.lampiao_peixeira),
    };

    if (typeof STORY_FX_SPRITES !== 'undefined' && STORY_FX_SPRITES) {
        Object.keys(SLOTS).forEach(k => {
            if (SLOTS[k] && !String(STORY_FX_SPRITES[k] || '').trim()) {
                STORY_FX_SPRITES[k] = SLOTS[k];
            }
        });
    }
    // v279: slots de identidade também entram na pré-carga de FX.
    if (typeof window.preloadStoryFxSprites === 'function' && document.readyState === 'complete') {
        window._storyFxPreloadFeito = false;
        window.preloadStoryFxSprites();
    }

    // ═══════════════════════════════════════════════════════════
    // 1. CSS CINEMATOGRÁFICO (leve)
    // ═══════════════════════════════════════════════════════════
    (function injectCSS() {
        if (document.getElementById('skillFxIdentityCSS')) return;
        const style = document.createElement('style');
        style.id = 'skillFxIdentityCSS';
        style.textContent = `
            .fx-id {
                position:absolute; pointer-events:none; z-index:55;
                object-fit:contain; animation-fill-mode:both;
                filter:drop-shadow(0 0 6px rgba(255,255,255,.35));
                will-change:transform,opacity;
            }
            .fx-id-burst { animation:fxIdBurst var(--id-dur,520ms) cubic-bezier(.2,.9,.2,1) both; }
            @keyframes fxIdBurst { 0%{transform:scale(.35);opacity:0} 45%{transform:scale(1.15);opacity:1} 100%{transform:scale(1.5);opacity:0} }

            .fx-id-pulse { animation:fxIdPulse var(--id-dur,480ms) ease-out both; }
            @keyframes fxIdPulse { 0%{transform:scale(.4);opacity:0} 50%{transform:scale(1.1);opacity:1} 100%{transform:scale(1.35);opacity:0} }

            .fx-id-sweep { animation:fxIdSweep var(--id-dur,460ms) ease-out both; transform-origin:left center; }
            @keyframes fxIdSweep { 0%{transform:scaleX(.2);opacity:0} 40%{transform:scaleX(1.1);opacity:1} 100%{transform:scaleX(1.35) translateX(8%);opacity:0} }

            .fx-id-fall { animation:fxIdFall var(--id-dur,540ms) cubic-bezier(.4,0,.6,1) both; }
            @keyframes fxIdFall { 0%{transform:translateY(-34px) scale(.6);opacity:0} 55%{transform:translateY(0) scale(1.1);opacity:1} 100%{transform:translateY(6px) scale(1.25);opacity:0} }

            .fx-id-wave { animation:fxIdWave var(--id-dur,560ms) ease-out both; transform-origin:bottom center; }
            @keyframes fxIdWave { 0%{transform:scaleY(.35) translateY(12px);opacity:0} 45%{transform:scaleY(1.15) translateY(0);opacity:1} 100%{transform:scaleY(1.4) translateY(-6px);opacity:0} }

            .fx-id-swirl { animation:fxIdSwirl var(--id-dur,580ms) linear both; }
            @keyframes fxIdSwirl { 0%{transform:rotate(0deg) scale(.55);opacity:0} 45%{transform:rotate(180deg) scale(1.05);opacity:1} 100%{transform:rotate(320deg) scale(.9);opacity:0} }

            .fx-id-veil { animation:fxIdVeil var(--id-dur,620ms) ease-out both; filter:blur(1px) saturate(1.25); }
            @keyframes fxIdVeil { 0%{transform:scale(.5);opacity:0} 45%{transform:scale(1.1);opacity:.95} 100%{transform:scale(1.4);opacity:0} }

            .fx-id-heal { animation:fxIdHeal var(--id-dur,620ms) ease-out both; }
            @keyframes fxIdHeal { 0%{transform:translateY(18px) scale(.45);opacity:0} 45%{transform:translateY(0) scale(1.08);opacity:1} 100%{transform:translateY(-18px) scale(.85);opacity:0} }

            .fx-id-telegraph { animation:fxIdTelegraph var(--id-dur,300ms) ease-in-out both; border:2px solid currentColor; border-radius:50%; }
            @keyframes fxIdTelegraph { 0%{transform:scale(.8);opacity:.25} 50%{transform:scale(1.1);opacity:.85} 100%{transform:scale(1);opacity:.35} }

            .fx-id-signature {
                position:absolute; z-index:70; display:flex; align-items:center; gap:6px;
                padding:3px 8px 3px 3px; border-radius:999px; pointer-events:none;
                background:linear-gradient(90deg,rgba(12,14,22,.94),rgba(12,14,22,.55));
                border:1px solid rgba(232,185,35,.85); box-shadow:0 0 14px rgba(232,185,35,.45);
                animation:fxIdSig 1050ms ease-out both; will-change:transform,opacity;
            }
            .fx-id-signature img { width:30px; height:30px; object-fit:contain; border-radius:50%; }
            .fx-id-signature-text { display:flex; flex-direction:column; line-height:1.05; color:#fff5dc; text-shadow:0 1px 2px #000; font-size:10px; }
            .fx-id-signature-text b { font-size:11px; }
            .fx-id-signature-text small { display:flex; align-items:center; gap:3px; font-size:8px; letter-spacing:.08em; color:#e8b923; }
            .fx-id-signature-el { width:12px !important; height:12px !important; }
            .fx-id-signature-el-txt { font-size:8px; color:#e8b923; }
            @keyframes fxIdSig { 0%{transform:translateY(8px) scale(.85);opacity:0} 18%{transform:translateY(0) scale(1);opacity:1} 75%{opacity:1} 100%{transform:translateY(-10px) scale(.96);opacity:0} }

            .fx-id-leaf { animation:fxIdLeaf var(--id-dur,620ms) ease-out both; }
            @keyframes fxIdLeaf { 0%{transform:translateY(14px) rotate(-18deg) scale(.45);opacity:0} 45%{transform:translateY(-4px) rotate(10deg) scale(1.08);opacity:1} 100%{transform:translateY(-18px) rotate(28deg) scale(.9);opacity:0} }
            .fx-id-residue { animation:fxIdResidue 900ms ease-out both; }
            @keyframes fxIdResidue { 0%{transform:scale(.6);opacity:0} 25%{transform:scale(1);opacity:.75} 100%{transform:scale(1.18);opacity:0} }

            .fx-boi-nevoa { position:absolute; inset:0; z-index:58; pointer-events:none;
                background:radial-gradient(ellipse at center, rgba(10,8,18,.28), rgba(5,4,12,.78) 78%);
                animation:fxBoiNevoa 1100ms ease-out both; }
            @keyframes fxBoiNevoa { 0%{opacity:0} 25%{opacity:1} 75%{opacity:.92} 100%{opacity:0} }
            .fx-anhanga-esfera { position:absolute; z-index:74; width:18px; height:18px; border-radius:50%;
                pointer-events:none; background:radial-gradient(circle,#d8b4fe,#7e22ce 55%,rgba(30,0,60,0));
                box-shadow:0 0 14px #a855f7,0 0 28px rgba(126,34,206,.7);
                animation:fxAnhangaSuga 850ms cubic-bezier(.3,.7,.4,1) both; }
            @keyframes fxAnhangaSuga { 0%{transform:translate(0,0) scale(.55);opacity:0}
                20%{opacity:1} 100%{transform:translate(var(--dx),var(--dy)) scale(1.25);opacity:0} }
            .fx-anhanga-coluna { position:absolute; top:0; height:100%; z-index:57; pointer-events:none;
                background:linear-gradient(90deg,transparent,rgba(126,34,206,.55),rgba(46,16,101,.92) 45%,rgba(216,180,254,.85) 50%,rgba(46,16,101,.92) 55%,rgba(126,34,206,.55),transparent);
                box-shadow:0 0 24px rgba(126,34,206,.75) inset; animation:fxBoiNevoa 900ms ease-out both; }

            /* v342 — Meteoro do Kianumanka: 1 meteoro grande caindo do
               céu na diagonal + sombra de mira + impacto + brasas.
               Poucos nós (3 + brasas), transform/opacity apenas. */
            .fx-meteoro-sombra { position:absolute; z-index:54; pointer-events:none;
                border-radius:50%; border:2px solid rgba(255,140,40,.85);
                background:radial-gradient(ellipse at center, rgba(20,8,0,.55), rgba(255,90,0,.18) 62%, transparent 75%);
                animation:fxMeteoroSombra var(--met-dur,560ms) ease-in both; will-change:transform,opacity; }
            @keyframes fxMeteoroSombra { 0%{transform:scale(.35);opacity:0}
                30%{opacity:.9} 78%{transform:scale(1);opacity:1} 100%{transform:scale(1.08);opacity:0} }
            .fx-meteoro { position:absolute; z-index:73; pointer-events:none; object-fit:contain;
                filter:drop-shadow(0 0 14px rgba(255,110,0,.9)) drop-shadow(-18px -26px 18px rgba(255,80,0,.45));
                animation:fxMeteoroQueda var(--met-dur,560ms) cubic-bezier(.55,.06,.85,.5) both;
                will-change:transform,opacity; }
            @keyframes fxMeteoroQueda {
                0%{transform:translate(var(--met-dx,120px),var(--met-dy,-260px)) rotate(-38deg) scale(.7);opacity:0}
                12%{opacity:1}
                78%{transform:translate(0,0) rotate(-38deg) scale(1.12);opacity:1}
                86%{transform:translate(0,4px) rotate(-38deg) scale(1.3);opacity:.95}
                100%{transform:translate(0,6px) rotate(-38deg) scale(1.55);opacity:0} }
            .fx-meteoro-impacto { position:absolute; z-index:72; pointer-events:none; border-radius:50%;
                background:radial-gradient(circle,#fff7e0 0%,#ffb03a 26%,#ff5a00 52%,rgba(160,30,0,.55) 68%,transparent 78%);
                box-shadow:0 0 34px rgba(255,110,0,.85),0 0 70px rgba(255,60,0,.45);
                animation:fxMeteoroImpacto 520ms ease-out both; will-change:transform,opacity; }
            @keyframes fxMeteoroImpacto { 0%{transform:scale(.25);opacity:0}
                18%{transform:scale(1);opacity:1} 100%{transform:scale(1.35);opacity:0} }
            /* v343 — rastro alongado atrás do meteoro + anel de choque */
            .fx-meteoro-rastro { position:absolute; pointer-events:none; border-radius:999px;
                background:linear-gradient(90deg,transparent,rgba(255,90,0,.35) 45%,rgba(255,170,40,.75) 82%,rgba(255,240,200,.9));
                filter:blur(2px); animation:fxMeteoroQueda var(--met-dur,560ms) cubic-bezier(.55,.06,.85,.5) both;
                will-change:transform,opacity; }
            .fx-meteoro-anel { position:absolute; pointer-events:none; border-radius:50%;
                border:5px solid rgba(255,150,40,.95);
                box-shadow:0 0 26px rgba(255,110,0,.9),inset 0 0 26px rgba(255,90,0,.55);
                animation:fxMeteoroAnel 560ms ease-out both; will-change:transform,opacity; }
            @keyframes fxMeteoroAnel { 0%{transform:scale(.22);opacity:0}
                16%{opacity:1} 100%{transform:scale(1.55);opacity:0} }

            /* v343 — CAMADAS (causa do meteoro discreto na v342):
               a regra #board > [class*="fx-"] da atmosfera capa todo FX
               em z50, e a vinheta/texto do Poder Ancestral fica em z150
               !important por 2,2s — o meteoro caía ATRÁS da vinheta
               escura. FX de PA sobe pra cima da vinheta (160, abaixo do
               GIF bravely 200 e da purificação 300); o meteoro e o
               impacto ficam acima de tudo no tabuleiro. */
            #board > .fx-id, #board > .fx-id-signature,
            #board > .fx-boi-nevoa, #board > .fx-anhanga-esfera,
            #board > .fx-anhanga-coluna { z-index:160 !important; }
            #board > .fx-meteoro-sombra { z-index:320 !important; }
            #board > .fx-meteoro-rastro { z-index:335 !important; }
            #board > .fx-meteoro-impacto { z-index:338 !important; }
            #board > .fx-meteoro-anel { z-index:339 !important; }
            #board > .fx-meteoro { z-index:340 !important; }

            @media (max-width:600px){
                .fx-id { filter:none; }
                .fx-meteoro { filter:drop-shadow(0 0 8px rgba(255,110,0,.8)); }
                .fx-id-burst,.fx-id-fall,.fx-id-wave,.fx-id-swirl,.fx-id-veil,.fx-id-heal { animation-duration:420ms; }
                .fx-id-sweep { animation-duration:360ms; }
            }
            @media (prefers-reduced-motion:reduce){
                .fx-id { animation:fxIdFadeSimple 260ms ease-out both !important; filter:none !important; }
                .fx-id-signature { animation:fxIdFadeSimple 260ms ease-out both !important; }
                @keyframes fxIdFadeSimple { 0%{opacity:0} 50%{opacity:.8} 100%{opacity:0} }
            }
        `;
        document.head.appendChild(style);
    })();

    // ═══════════════════════════════════════════════════════════
    // 2. CONTRATO skillId → { sprite, motion, sound, ... }
    // ═══════════════════════════════════════════════════════════
    function mk(sprite, motion, sound, extra) {
        return Object.assign({
            sprite: sprite || 'impact',
            motion: motion || 'pulse',
            sound: sound || '',
            lead: 0,
            stagger: 25,
            duration: 520,
            maxTiles: 16,
            accent: '',
            playSound: true,
        }, extra || {});
    }

    const ARCH = {
        terra: mk('rock_fx', 'burst', 'coice', { stagger: 30, duration: 560, accent: 'chifre_ancestral' }),
        vento: mk('vortex_fx', 'swirl', 'asas', { stagger: 22, duration: 580, accent: 'asa_mariposa' }),
        garra: mk('claw_fx', 'pulse', 'garras', { stagger: 24, duration: 480, accent: 'garra_onca' }),
        fogo: mk('fireball_fx', 'fall', 'urro', { stagger: 28, duration: 540, accent: 'elem_fogo' }),
        agua: mk('elem_agua', 'wave', 'splash', { stagger: 26, duration: 560 }),
        flecha: mk('arrow_fx', 'sweep', 'asas', { stagger: 16, duration: 460 }),
        cura: mk('potion_fx', 'heal', 'purificacao', { stagger: 30, duration: 620, accent: 'sun_fx' }),
        sol: mk('sun_fx', 'burst', 'guaraci_skill2', { stagger: 25, duration: 560, accent: 'coroa_solar' }),
        sombra: mk('scary_face_fx', 'veil', 'rosnado', { stagger: 30, duration: 640, accent: 'essencia_anhanga' }),
        magia: mk('magic_fx', 'veil', 'chocalho', { stagger: 26, duration: 580 }),
        veneno: mk('poison_fx', 'pulse', 'chocalho', { stagger: 24, duration: 560, accent: 'veneno_sapo' }),
        lua: mk('moon_fx', 'heal', 'purificacao', { stagger: 28, duration: 600, accent: 'raio_lunar' }),
        relampago: mk('elem_ar', 'burst', 'chifre', { stagger: 18, duration: 460, accent: 'sword_fx' }),
        pedra: mk('chifre_ancestral', 'burst', 'bote', { stagger: 30, duration: 560 }),
    };

    const PA_FX = {
        kanarott_cruz_empurra: mk('rock_fx', 'burst', 'coice', { stagger: 30, duration: 560, accent: 'chifre_ancestral' }),
        teperesik_area2x2: mk('chifre_ancestral', 'burst', 'urro', { stagger: 28, duration: 540 }),
        eru_linha_horizontal: mk('arrow_fx', 'sweep', 'asas', { stagger: 16, duration: 460 }),
        araci_linha_horizontal: mk('arrow_fx', 'sweep', 'asas', { stagger: 16, duration: 460 }),
        pajeacu_linha: mk('elem_ar', 'sweep', 'skill1', { stagger: 16, duration: 460 }),
        andure_area2x2_cura: mk('potion_fx', 'heal', 'purificacao', { stagger: 30, duration: 620 }),
        maedamata_area3x3_cura: mk('flor_boto', 'leaf', 'purificacao', { stagger: 24, duration: 680, accent: 'muiraquita', maxTiles: 16 }),
        paje_coluna_fogo: mk('fireball_fx', 'fall', 'skill1', { stagger: 28, duration: 540, accent: 'elem_fogo' }),
        jurua_area_alvo_3x3: mk('claw_fx', 'pulse', 'felino', { stagger: 24, duration: 480, accent: 'garra_onca' }),
        // Prova conceitual: redemoinho LOCAL, só nos 15 tiles da cruz.
        bicho_cruz_completa: mk('vortex_fx', 'swirl', 'mariposa', { stagger: 22, duration: 580, accent: 'asa_mariposa', maxTiles: 15 }),
        tapyra_coluna_alvo: mk('rock_fx', 'burst', 'coice', { stagger: 28, duration: 560 }),
        anhanga_mirim_raio: mk('scary_face_fx', 'veil', 'rosnado', { stagger: 26, duration: 640, accent: 'essencia_anhanga' }),
        matinta_rajada: mk('asa_morcego', 'sweep', 'asas', { stagger: 18, duration: 480 }),
        maedouro_caminho: mk('sun_fx', 'heal', 'purificacao', { stagger: 26, duration: 580, accent: 'coroa_solar' }),
        kianumanka_meteoro: mk('fireball_fx', 'fall', 'urro', { stagger: 28, duration: 560, accent: 'elem_fogo' }),
        naia_apaga_fogo: mk('elem_agua', 'wave', 'splash', { stagger: 24, duration: 560 }),
        kuati_explosao: mk('claw_fx', 'burst', 'garras', { stagger: 24, duration: 520, accent: 'garra_onca' }),
        caboclo_mare: mk('elem_agua', 'wave', 'splash', { stagger: 26, duration: 600 }),
        tupinamba_avalanche: mk('rock_fx', 'burst', 'bote', { stagger: 28, duration: 560, accent: 'chifre_ancestral' }),
        mbaraka_salto_raio: mk('magic_fx', 'veil', 'chocalho', { stagger: 24, duration: 560, accent: 'elem_ar' }),
        negrinho_cruz_cura: mk('potion_fx', 'heal', 'purificacao', { stagger: 26, duration: 620, accent: 'sun_fx' }),
        ruda_flecha_amor: mk('arrow_fx', 'sweep', 'asas', { stagger: 22, duration: 480, accent: 'muiraquita', maxTiles: 15 }),
        curupira_chuva_flechas: mk('arrow_fx', 'fall', 'asas', { stagger: 18, duration: 560, accent: 'espinho', maxTiles: 16 }),
        abya_chamado_sete: mk('magic_fx', 'burst', 'purificacao', { stagger: 20, duration: 640, accent: 'muiraquita', maxTiles: 15 }),
        base_coluna: mk('elem_terra', 'burst', 'skill1', { stagger: 20, duration: 560 }),
        base_linha_cura: mk('potion_fx', 'heal', 'purificacao', { stagger: 24, duration: 620 }),
        base_area_alvo: mk('arrow_fx', 'fall', 'asas', { stagger: 20, duration: 560 }),
    };

    const EVENTO_FX = {
        evento_teju_sete_cabecas: mk('fragmento_teju', 'fall', '', { stagger: 30, duration: 600, accent: 'fireball_fx' }),
        evento_teju_ima_almas: mk('magic_fx', 'veil', '', { stagger: 26, duration: 580, accent: 'pull_chain' }),
        evento_mboi_bico_arco_iris: mk('fragmento_mboi', 'wave', '', { stagger: 24, duration: 560 }),
        evento_mboi_inundacao: mk('elem_agua', 'wave', '', { stagger: 26, duration: 600 }),
        evento_monai_voo_rasante: mk('vortex_fx', 'sweep', '', { stagger: 18, duration: 480, accent: 'asa_morcego' }),
        evento_monai_sopro_tempestade: mk('vortex_fx', 'swirl', '', { stagger: 24, duration: 620 }),
        evento_jasy_salto_solar: mk('sun_fx', 'fall', '', { stagger: 26, duration: 560, accent: 'coroa_solar' }),
        evento_jasy_clarao_cegante: mk('sun_fx', 'burst', '', { stagger: 22, duration: 520 }),
        evento_kurupi_raizes: mk('coil_wrap', 'pulse', '', { stagger: 28, duration: 640, accent: 'fragmento_kurupi' }),
        evento_kurupi_chamado: mk('fragmento_kurupi', 'veil', '', { stagger: 30, duration: 640 }),
        evento_aoao_investida: mk('claw_fx', 'pulse', '', { stagger: 24, duration: 480 }),
        evento_aoao_la: mk('ao_ao', 'wave', '', { stagger: 26, duration: 600 }),
        evento_luison_colheita: mk('moon_fx', 'veil', '', { stagger: 28, duration: 620, accent: 'essencia_anhanga' }),
        evento_luison_legado: mk('luison', 'veil', '', { stagger: 30, duration: 660, accent: 'raio_lunar' }),
        evento_pesadelo_skill: mk('scary_face_fx', 'veil', '', { stagger: 26, duration: 660, accent: 'essencia_anhanga' }),
    };

    const RAID_FX = {
        raid_teju_sete_cabecas: mk('fragmento_teju', 'fall', '', { stagger: 28, duration: 560, accent: 'fireball_fx' }),
        raid_teju_ima_almas: mk('magic_fx', 'veil', '', { stagger: 26, duration: 580 }),
        raid_mboi_bico_arco_iris: mk('fragmento_mboi', 'wave', '', { stagger: 24, duration: 540 }),
        raid_mboi_inundacao: mk('elem_agua', 'wave', '', { stagger: 26, duration: 580 }),
        raid_monai_voo_rasante: mk('vortex_fx', 'sweep', '', { stagger: 18, duration: 460 }),
        raid_monai_sopro_tempestade: mk('vortex_fx', 'swirl', '', { stagger: 24, duration: 600, accent: 'asa_morcego' }),
        raid_jasy_salto_solar: mk('sun_fx', 'fall', '', { stagger: 26, duration: 540, accent: 'coroa_solar' }),
        raid_jasy_clarao_cegante: mk('sun_fx', 'burst', '', { stagger: 22, duration: 500 }),
        raid_kurupi_raizes_estranguladoras: mk('coil_wrap', 'pulse', '', { stagger: 28, duration: 620 }),
        raid_kurupi_chamado_mata: mk('fragmento_kurupi', 'veil', '', { stagger: 30, duration: 620 }),
        raid_aoao_investida_diagonal: mk('claw_fx', 'pulse', '', { stagger: 22, duration: 460 }),
        raid_aoao_la_energizada: mk('ao_ao', 'wave', '', { stagger: 24, duration: 580 }),
        raid_luison_colheita_sombria: mk('moon_fx', 'veil', '', { stagger: 28, duration: 620 }),
        raid_luison_legado_filhos: mk('luison', 'veil', '', { stagger: 30, duration: 640, accent: 'raio_lunar' }),
        raid_lampiao_tiro: mk('arrow_fx', 'burst', '', { stagger: 20, duration: 460, accent: 'fireball_fx' }),
        raid_lampiao_peixeira: mk('lampiao_peixeira', 'pulse', '', { stagger: 22, duration: 480, accent: 'claw_fx' }),
    };

    const NACAO_TEMA = {
        nacao_yucahu: 'terra', nacao_atabey: 'agua', nacao_juracan: 'vento',
        nacao_quetzalcoatl: 'vento', nacao_tezcatlipoca: 'sombra',
        nacao_huitzilopochtli: 'fogo', nacao_kukulkan: 'sombra',
        nacao_chaac: 'relampago', nacao_ixchel: 'lua', nacao_illapa: 'relampago',
        nacao_mamaquilla: 'lua', nacao_supay: 'sombra', nacao_antu: 'sol',
        nacao_pillan: 'fogo', nacao_wekufe: 'sombra', nacao_bochica: 'magia',
        nacao_bachue: 'agua', nacao_chibchacum: 'terra', nacao_maii: 'garra',
        nacao_spiderwoman: 'veneno', nacao_hashchelti: 'sol',
    };

    // Assinatura da história: bosses e inimigos comuns, só visual.
    const HISTORIA_FX = {
        aguia_garras: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        aguia_mergulho: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        anhanga_devora: mk('scary_face_fx', 'veil', '', { stagger: 20, duration: 560, accent: 'fragmento_abismo' }),
        anhanga_fogo: mk('scary_face_fx', 'fall', '', { stagger: 20, duration: 560, accent: 'essencia_anhanga' }),
        anta_atropelamento: mk('chifre_ancestral', 'sweep', '', { stagger: 20, duration: 560, accent: 'rock_fx' }),
        anta_pisada: mk('rock_fx', 'burst', '', { stagger: 20, duration: 560 }),
        ariranha_bote: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        ariranha_matilha: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        bode_cornada: mk('chifre_ancestral', 'sweep', '', { stagger: 20, duration: 560, accent: 'rock_fx' }),
        bode_marrada: mk('chifre_ancestral', 'sweep', '', { stagger: 20, duration: 560, accent: 'rock_fx' }),
        boi_empurrao: mk('rock_fx', 'sweep', '', { stagger: 20, duration: 560, accent: 'chifre_ancestral' }),
        boi_face: mk('scary_face_fx', 'veil', '', { stagger: 20, duration: 560, accent: 'chifre_ancestral' }),
        boitata_colunas: mk('fireball_fx', 'fall', '', { stagger: 20, duration: 560, accent: 'elem_fogo' }),
        boitata_explosoes: mk('fireball_fx', 'burst', '', { stagger: 20, duration: 560, accent: 'elem_fogo' }),
        boto_coracoes: mk('broken_heart_fx', 'leaf', '', { stagger: 20, duration: 560, accent: 'flor_boto' }),
        boto_jatos: mk('elem_agua', 'burst', '', { stagger: 20, duration: 560, accent: 'flor_boto' }),
        bufalo_marrada: mk('chifre_ancestral', 'sweep', '', { stagger: 20, duration: 560, accent: 'rock_fx' }),
        bufalo_pisoteada: mk('rock_fx', 'burst', '', { stagger: 20, duration: 560 }),
        cabra_bote: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        cabra_cornada: mk('chifre_ancestral', 'sweep', '', { stagger: 20, duration: 560, accent: 'rock_fx' }),
        cachorro_mordida: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        cachorro_rosnado: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        carcara_garras: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        carcara_mergulho: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        carneiro_pisada: mk('rock_fx', 'burst', '', { stagger: 20, duration: 560 }),
        carneiro_trombada: mk('chifre_ancestral', 'sweep', '', { stagger: 20, duration: 560, accent: 'rock_fx' }),
        cascavel_bote: mk('poison_fx', 'sweep', '', { stagger: 20, duration: 560, accent: 'chocalho_cascavel' }),
        cascavel_chocalho: mk('chocalho_cascavel', 'pulse', '', { stagger: 20, duration: 560 }),
        cavalo_coice: mk('rock_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        cavalo_relincho: mk('vortex_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        cervo_chifrada: mk('chifre_ancestral', 'sweep', '', { stagger: 20, duration: 560, accent: 'rock_fx' }),
        cervo_investida: mk('chifre_ancestral', 'sweep', '', { stagger: 20, duration: 560, accent: 'rock_fx' }),
        coral_aneis: mk('poison_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        coral_peconha: mk('poison_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        corpo_seco_garras: mk('claw_fx', 'sweep', '', { stagger: 20, duration: 560, accent: 'essencia_anhanga' }),
        corpo_seco_vapor: mk('scary_face_fx', 'veil', '', { stagger: 20, duration: 560, accent: 'essencia_anhanga' }),
        coruja_garras: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        coruja_voo: mk('asa_mariposa', 'sweep', '', { stagger: 20, duration: 560, accent: 'moon_fx' }),
        cuca_cura: mk('potion_fx', 'heal', '', { stagger: 20, duration: 560, accent: 'muiraquita' }),
        cuca_pocao: mk('poison_fx', 'fall', '', { stagger: 20, duration: 560, accent: 'potion_fx' }),
        dourada_escamas: mk('elem_agua', 'pulse', '', { stagger: 20, duration: 560, accent: 'muiraquita' }),
        dourada_nado: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        falcao_garras: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        falcao_mergulho: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        gato_mato_garras: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        gato_mato_salto: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        gaviao_garras: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        gaviao_voo: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        guaraci_onda: mk('sun_fx', 'wave', '', { stagger: 20, duration: 560, accent: 'coroa_solar' }),
        guaraci_sol: mk('sun_fx', 'burst', '', { stagger: 20, duration: 560, accent: 'coroa_solar' }),
        guaxinim_garras: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        guaxinim_surpresa: mk('scary_face_fx', 'veil', '', { stagger: 20, duration: 560 }),
        iara_jatos: mk('elem_agua', 'burst', '', { stagger: 20, duration: 560, accent: 'muiraquita' }),
        iara_tsunami: mk('elem_agua', 'wave', '', { stagger: 20, duration: 560, accent: 'flor_boto' }),
        jacare_bocada: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        jacare_giro: mk('elem_agua', 'wave', '', { stagger: 20, duration: 560 }),
        jaci_lua: mk('moon_fx', 'heal', '', { stagger: 20, duration: 560, accent: 'raio_lunar' }),
        jaci_tempestade: mk('moon_fx', 'fall', '', { stagger: 20, duration: 560, accent: 'raio_lunar' }),
        jaguatirica_garras: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        jaguatirica_salto: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        jararaca_bote: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        jararaca_enrolar: mk('poison_fx', 'swirl', '', { stagger: 20, duration: 560 }),
        lobisomem_garras: mk('claw_fx', 'sweep', '', { stagger: 20, duration: 560, accent: 'moon_fx' }),
        lobisomem_tremor: mk('rock_fx', 'burst', '', { stagger: 20, duration: 560, accent: 'moon_fx' }),
        lobo_guara_bote: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        lobo_guara_uivo: mk('vortex_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        lontra_garras: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        lontra_nado: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        mapinguari_mordida: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560, accent: 'rock_fx' }),
        mapinguari_pedras: mk('rock_fx', 'fall', '', { stagger: 20, duration: 560, accent: 'chifre_ancestral' }),
        mariposa_po: mk('asa_mariposa', 'leaf', '', { stagger: 20, duration: 560, accent: 'moon_fx' }),
        mariposa_voo: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        morcego_eco: mk('asa_morcego', 'pulse', '', { stagger: 20, duration: 560, accent: 'scary_face_fx' }),
        morcego_voo: mk('asa_morcego', 'sweep', '', { stagger: 20, duration: 560 }),
        mula_bolas: mk('fireball_fx', 'fall', '', { stagger: 20, duration: 560, accent: 'elem_fogo' }),
        mula_relincho: mk('fireball_fx', 'wave', '', { stagger: 20, duration: 560, accent: 'elem_fogo' }),
        onca_garra_dupla: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        onca_salto: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        peixe_boi_corpulencia: mk('rock_fx', 'burst', '', { stagger: 20, duration: 560 }),
        peixe_boi_pancada: mk('rock_fx', 'burst', '', { stagger: 20, duration: 560 }),
        piraiba_bocarra: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        piraiba_caudada: mk('elem_agua', 'wave', '', { stagger: 20, duration: 560 }),
        piranha_cardume: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        piranha_frenesi: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        pirarucu_bocarra: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        pirarucu_caudada: mk('elem_agua', 'wave', '', { stagger: 20, duration: 560 }),
        porco_espinho_bote: mk('espinho', 'sweep', '', { stagger: 20, duration: 560 }),
        porco_espinho_espinhos: mk('espinho', 'burst', '', { stagger: 20, duration: 560 }),
        quati_bote: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        quati_garras: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        queixada_estouro: mk('chifre_ancestral', 'sweep', '', { stagger: 20, duration: 560, accent: 'rock_fx' }),
        queixada_mordida: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        raposa_astucia: mk('scary_face_fx', 'veil', '', { stagger: 20, duration: 560 }),
        raposa_bote: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        saci_diagonais: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560, accent: 'gorro_saci' }),
        saci_vortices: mk('vortex_fx', 'swirl', '', { stagger: 20, duration: 560, accent: 'gorro_saci' }),
        sapo_lingua: mk('poison_fx', 'sweep', '', { stagger: 20, duration: 560, accent: 'veneno_sapo' }),
        sapo_veneno: mk('veneno_sapo', 'burst', '', { stagger: 20, duration: 560 }),
        seriema_bicada: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        seriema_grito: mk('vortex_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        sucuarana_garra: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        sucuarana_salto: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        sucuri_bocarra: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        sucuri_caudada: mk('elem_agua', 'wave', '', { stagger: 20, duration: 560 }),
        tamandua_bicada: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        tamandua_garras: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        tartaruga_casco: mk('rock_fx', 'burst', '', { stagger: 20, duration: 560 }),
        tartaruga_pancada: mk('rock_fx', 'burst', '', { stagger: 20, duration: 560 }),
        tatu_casco: mk('rock_fx', 'burst', '', { stagger: 20, duration: 560 }),
        tatu_cavar: mk('rock_fx', 'burst', '', { stagger: 20, duration: 560 }),
        touro_cornada: mk('chifre_ancestral', 'sweep', '', { stagger: 20, duration: 560, accent: 'rock_fx' }),
        touro_pisoteada: mk('rock_fx', 'burst', '', { stagger: 20, duration: 560 }),
        tucunare_bote: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        tucunare_cardume: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        urubu_bicada: mk('claw_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        urubu_voo: mk('vortex_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        urutau_canto: mk('moon_fx', 'veil', '', { stagger: 20, duration: 560, accent: 'scary_face_fx' }),
        urutau_voo: mk('asa_morcego', 'veil', '', { stagger: 20, duration: 560, accent: 'moon_fx' }),
        vaca_coice: mk('rock_fx', 'sweep', '', { stagger: 20, duration: 560 }),
        vaca_mugido: mk('vortex_fx', 'pulse', '', { stagger: 20, duration: 560 }),
        zebu_marrada: mk('chifre_ancestral', 'sweep', '', { stagger: 20, duration: 560, accent: 'rock_fx' }),
        zebu_pisada: mk('rock_fx', 'burst', '', { stagger: 20, duration: 560 }),
    };

    const SKILL_FX = Object.assign({}, ARCH, PA_FX, EVENTO_FX, RAID_FX, HISTORIA_FX);

    // 42 skills das Nações herdam o arquétipo do deus — sem 42 animações novas.
    const handlersNacao = window.NACAO_SKILL_HANDLERS || {};
    Object.keys(handlersNacao).forEach(id => {
        const prefixo = String(id).split('_').slice(0, 2).join('_'); // nacao + deus
        const tema = NACAO_TEMA[prefixo] || 'pulse';
        SKILL_FX[id] = ARCH[tema] || mk('magic_fx', 'pulse', 'chocalho');
    });

    window.SKILL_FX = SKILL_FX;

    // ═══════════════════════════════════════════════════════════
    // 3. PLAYER / RESOLVER
    // ═══════════════════════════════════════════════════════════
    window.getSkillFx = function (id) {
        if (!id) return null;
        return SKILL_FX[id] || null;
    };

    function normalizeTiles(tiles) {
        if (!Array.isArray(tiles)) return [];
        const out = [];
        tiles.forEach(t => {
            let x, y;
            if (typeof t === 'number') { x = t % 8; y = Math.floor(t / 8); }
            else if (t && typeof t === 'object') { x = t.x; y = t.y; }
            if (Number.isInteger(x) && Number.isInteger(y) && x >= 0 && x < 8 && y >= 0 && y < 8) {
                if (!out.some(o => o.x === x && o.y === y)) out.push({ x, y });
            }
        });
        return out;
    }

    function spawnTileFx(fx, tile, delay, opts) {
        if (typeof spawnFxAt !== 'function') return null;
        let el = null;
        try {
            el = spawnFxAt(fx.sprite, `fx-${fx.motion}`, tile.x, tile.y, {
                duration: fx.duration + delay + 120,
                delay,
                extraClass: `fx-id fx-id-${fx.motion}`,
            });
        } catch (e) {
            // fallback CSS puro: não quebra o combate nunca
            try {
                el = spawnFxAt('impact', `fx-${fx.motion}`, tile.x, tile.y, {
                    duration: fx.duration + delay + 120,
                    delay,
                    extraClass: `fx-id fx-id-${fx.motion}`,
                });
            } catch (e2) { return null; }
        }
        if (el) {
            try { el.style.setProperty('--id-dur', fx.duration + 'ms'); } catch (e) {}
            if (opts && opts.tint) el.style.color = opts.tint;
        }
        return el;
    }

    // Um tile só — usado pelos rediretores de evento/nação.
    window.playSkillFxTile = function (id, x, y, opts) {
        const fx = getSkillFx(id);
        if (!fx) return null;
        return spawnTileFx(fx, { x, y }, 0, opts || {});
    };

    // ═══════════════════════════════════════════════════════════
    // v342 — METEORO DO KIANUMANKA (PA kianumanka_meteoro)
    // Concepção: um meteoro caindo do céu no tile do alvo, impacto
    // na área 3x3. Antes eram 9 bolinhas caindo 34px (lia como
    // troca de cor dos tiles). Este é o caminho único do PA:
    // solo/eventos/raid/torre (historia-combate) e coop/PvP/replay
    // (dispararAssinaturaPA) chamam playSkillCinematic.
    // Só visual/som: dano e conversão seguem no executor do PA.
    // Leve p/ Moto G10: 3 nós + brasas (modo leve: sem brasas).
    // ═══════════════════════════════════════════════════════════
    function playMeteoroKianumanka(fx, lista, opts) {
        const board = document.getElementById('board');
        if (!board || !lista.length) return 0;
        const leve = typeof window.modoLeveAtivo === 'function' && window.modoLeveAtivo();

        // Centro: alvo quando válido; senão o tile central da área.
        let cx = null, cy = null;
        if (opts.target && Number.isInteger(opts.target.x) && Number.isInteger(opts.target.y)) {
            cx = opts.target.x; cy = opts.target.y;
        } else {
            const xs = lista.map(t => t.x), ys = lista.map(t => t.y);
            cx = Math.round((Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2);
            cy = Math.round((Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2);
        }

        const pos = (typeof fxPos === 'function') ? fxPos(cx, cy) : null;
        const step = pos ? pos.step : Math.max(24, board.clientWidth / 8);
        const left = pos ? pos.left : cx * step;
        const top = pos ? pos.top : cy * step;
        const dur = leve ? 440 : 560;          // impacto a 78% ≈ 437ms (leve 343ms)
        const impactoEm = Math.round(dur * 0.78);

        // Sombra de mira sobre a área 3x3 (telegraph do impacto)
        const sombra = document.createElement('div');
        sombra.className = 'fx-meteoro-sombra';
        sombra.style.left = (left - step) + 'px';
        sombra.style.top = (top - step * 0.72) + 'px';
        sombra.style.width = (step * 3) + 'px';
        sombra.style.height = (step * 2.45) + 'px';
        sombra.style.setProperty('--met-dur', dur + 'ms');
        board.appendChild(sombra);
        setTimeout(() => { if (sombra.parentNode) sombra.remove(); }, dur + 80);

        // O meteoro: sprite fireball_fx grande, vindo do céu na diagonal
        const url = (typeof STORY_FX_SPRITES !== 'undefined' && STORY_FX_SPRITES.fireball_fx) || '';
        const met = document.createElement(url ? 'img' : 'div');
        if (url) { met.src = url; met.alt = ''; }
        met.className = 'fx-meteoro';
        const tam = step * 3.1; // v343: grande, lê como meteoro
        met.style.left = (left + step / 2 - tam / 2) + 'px';
        met.style.top = (top + step / 2 - tam / 2) + 'px';
        met.style.width = tam + 'px';
        met.style.height = tam + 'px';
        // Origem no céu: acima e à direita, sem sair demais do quadro
        met.style.setProperty('--met-dx', Math.round(step * 2.2) + 'px');
        met.style.setProperty('--met-dy', Math.round(-step * 4.6) + 'px');
        met.style.setProperty('--met-dur', dur + 'ms');
        // Rastro de fogo alongado atrás do meteoro (mesma queda)
        const rastro = document.createElement('div');
        rastro.className = 'fx-meteoro-rastro';
        rastro.style.left = (left + step / 2 - step * 1.7 + step * 0.85) + 'px';
        rastro.style.top = (top + step / 2 - step * 0.45 - step * 0.62) + 'px';
        rastro.style.width = (step * 3.4) + 'px';
        rastro.style.height = (step * 0.9) + 'px';
        rastro.style.setProperty('--met-dx', Math.round(step * 2.2) + 'px');
        rastro.style.setProperty('--met-dy', Math.round(-step * 4.6) + 'px');
        rastro.style.setProperty('--met-dur', dur + 'ms');
        board.appendChild(rastro);
        setTimeout(() => { if (rastro.parentNode) rastro.remove(); }, dur + 80);

        board.appendChild(met);
        setTimeout(() => { if (met.parentNode) met.remove(); }, dur + 80);

        // Impacto + som de batida + brasas nos tiles da área
        setTimeout(() => {
            try { if (typeof playSfx === 'function') playSfx('coice'); } catch (e) {}
            const imp = document.createElement('div');
            imp.className = 'fx-meteoro-impacto';
            const tamImp = step * 4.4; // v343: clarão cobre a área e além
            imp.style.left = (left + step / 2 - tamImp / 2) + 'px';
            imp.style.top = (top + step / 2 - tamImp / 2) + 'px';
            imp.style.width = tamImp + 'px';
            imp.style.height = tamImp + 'px';
            board.appendChild(imp);
            setTimeout(() => { if (imp.parentNode) imp.remove(); }, 600);
            const anel = document.createElement('div');
            anel.className = 'fx-meteoro-anel';
            const tamAnel = step * 3.6;
            anel.style.left = (left + step / 2 - tamAnel / 2) + 'px';
            anel.style.top = (top + step / 2 - tamAnel / 2) + 'px';
            anel.style.width = tamAnel + 'px';
            anel.style.height = tamAnel + 'px';
            board.appendChild(anel);
            setTimeout(() => { if (anel.parentNode) anel.remove(); }, 640);
            if (!leve) {
                const brasa = Object.assign({}, fx, { sprite: 'flame_short', motion: 'burst', duration: 460 });
                lista.slice(0, 9).forEach((tile, i) => {
                    const el = spawnTileFx(brasa, tile, (i % 3) * 45, opts);
                    // v343: brasa acima da vinheta do PA (story-fx é z50 !important)
                    if (el && el.style) el.style.setProperty('z-index', '330', 'important');
                });
            }
        }, impactoEm);

        return lista.length;
    }

    // Sequência completa — usada por PA e raid (que já recebem a área).
    window.playSkillCinematic = function (id, tiles, opts) {
        opts = opts || {};
        const fx = getSkillFx(id);
        if (!fx) return 0;

        let lista = normalizeTiles(tiles);
        if (!lista.length) {
            // v344: nunca sair em silêncio — se quem chamou não
            // calculou a área (cópia incompleta de tiles já fez o
            // meteoro do Kianumanka sumir), o FX cai no tile do
            // alvo/origem em vez de não existir.
            const t = (opts.target && Number.isInteger(opts.target.x) && Number.isInteger(opts.target.y))
                ? opts.target
                : (opts.origin && Number.isInteger(opts.origin.x) && Number.isInteger(opts.origin.y))
                    ? opts.origin : null;
            if (!t) return 0;
            lista = [{ x: t.x, y: t.y }];
        }

        if (opts.playSound !== false && fx.sound && typeof playSfx === 'function') {
            try { playSfx(fx.sound); } catch (e) {}
        }

        // v342: PA do Kianumanka é um meteoro só, não 9 bolinhas.
        if (id === 'kianumanka_meteoro') {
            try { return playMeteoroKianumanka(fx, lista, opts); }
            catch (e) { /* cai no fluxo por tile abaixo */ }
        }

        const max = Math.min(fx.maxTiles || 16, 16);
        let alvo = lista;
        if (lista.length > max) {
            const passo = Math.ceil(lista.length / max);
            alvo = lista.filter((_, i) => i % passo === 0).slice(0, max);
        }

        alvo.forEach((tile, i) => {
            const delay = Math.min(i * (fx.stagger || 25), 400);
            spawnTileFx(fx, tile, delay, opts);
        });

        if (fx.accent && typeof STORY_FX_SPRITES !== 'undefined' && STORY_FX_SPRITES[fx.accent]) {
            const orig = (opts.target && typeof opts.target === 'object')
                ? opts.target
                : (opts.origin && typeof opts.origin === 'object')
                    ? opts.origin
                    : alvo[0];
            if (orig && Number.isInteger(orig.x) && Number.isInteger(orig.y)) {
                const ac = Object.assign({}, fx, { sprite: fx.accent, duration: 460 });
                spawnTileFx(ac, { x: orig.x, y: orig.y }, 0, opts);
            }
        }

        return alvo.length;
    };

    // ═══════════════════════════════════════════════════════════
    // 4. CONTEXTO COMPARTILHADO (evento / nações)
    // ═══════════════════════════════════════════════════════════
    let _token = 0;
    window._skillFxBegin = function (id) {
        _token++;
        window._skillFxIdentityCurrent = id || null;
        return _token;
    };
    window._skillFxEnd = function (tok) {
        if (tok === _token) window._skillFxIdentityCurrent = null;
    };

    // Protótipo história: troca impacto genérico pela assinatura da skill.
    (function prototipoHistoria() {
        const origApply = window.applyStorySkill;
        const origSpawn = window.spawnFxAt;
        if (typeof origApply !== 'function' || typeof origSpawn !== 'function') return;
        if (origApply._fxProtoHistoria) return;
        let atual = null;
        let acentoUsado = 0;
        function assinatura(x, y) {
            const fx = atual && SKILL_FX[atual];
            if (!fx || acentoUsado >= 8 || !fx.accent) return;
            if (typeof STORY_FX_SPRITES === 'undefined' || !STORY_FX_SPRITES[fx.accent]) return;
            acentoUsado++;
            const el = origSpawn.call(window, fx.accent, 'fx-pulse', x, y,
                { duration: 1000, scale: acentoUsado === 1 ? 1.35 : 1.05, extraClass: 'fx-id fx-id-residue' });
            if (el && el.style) el.style.zIndex = '72';
        }
        window.spawnFxAt = function (fxKey, cssClass, x, y, opts) {
            const fx = atual && SKILL_FX[atual];
            if (fx && !(fxKey === 'impact' || fxKey === 'element_pulse' || fxKey === 'element')) assinatura(x, y);
            if (fx && (fxKey === 'impact' || fxKey === 'element_pulse' || fxKey === 'element')) {
                const el = origSpawn.call(this, fx.sprite, `fx-${fx.motion}`, x, y,
                    Object.assign({}, opts || {}, { duration: fx.duration + 120, extraClass: `fx-id fx-id-${fx.motion}` }));
                if (el && el.style) el.style.setProperty('--id-dur', fx.duration + 'ms');
                if (fx.accent && acentoUsado < 8 && typeof STORY_FX_SPRITES !== 'undefined' && STORY_FX_SPRITES[fx.accent]) {
                    acentoUsado++;
                    origSpawn.call(this, fx.accent, 'fx-pulse', x, y,
                        { duration: 900, extraClass: 'fx-id fx-id-residue' });
                }
                return el;
            }
            return origSpawn.apply(this, arguments);
        };
        // Bosses clássicos usam trigger* próprio e não passam por spawnFxAt.
        // A assinatura entra por cima, sem trocar o efeito original.
        const nomesTrigger = ['triggerVortex','triggerBite','triggerRocks','triggerTsunami',
            'triggerWaterJet','triggerFireColumn','triggerFlare','triggerFireball',
            'triggerPoisonGas','triggerClawSpin','triggerEarthquake','triggerPotion',
            'triggerBrokenHeart','triggerScaryFace','triggerMoon','triggerMoonRay',
            'triggerStorm','triggerSun','triggerSunRay','triggerHeatWave'];
        nomesTrigger.forEach(nome => {
            const orig = window[nome];
            if (typeof orig !== 'function' || orig._fxAssinatura) return;
            window[nome] = function () {
                if (atual === 'boto_jatos' && nome === 'triggerWaterJet') {
                    if (window._fxBotoJatoFeito) return;
                    window._fxBotoJatoFeito = true;
                    const bx = (typeof boss !== 'undefined' && boss) ? boss.x : arguments[0];
                    const by = (typeof boss !== 'undefined' && boss) ? boss.y : arguments[1];
                    assinatura(bx, by);
                    return orig.call(this, bx, by);
                }
                if (atual === 'anhanga_devora' && nome === 'triggerPotion') return;
                if (atual === 'anhanga_fogo' && nome === 'triggerFireColumn') {
                    colunaAnhanga(arguments[0]);
                    for (let y = 0; y < 8; y += 2) assinatura(arguments[0], y);
                    return;
                }
                if (atual) {
                    try {
                        const a = arguments;
                        let x = (typeof boss !== 'undefined' && boss) ? boss.x : 3;
                        let y = (typeof boss !== 'undefined' && boss) ? boss.y : 3;
                        if (nome === 'triggerFireColumn') { x = a[0]; }
                        else if (nome === 'triggerFireball') { x = a[2]; y = a[3]; }
                        else if (Number.isInteger(a[0]) && Number.isInteger(a[1])) { x = a[0]; y = a[1]; }
                        assinatura(x, y);
                    } catch (e) {}
                }
                return orig.apply(this, arguments);
            };
            window[nome]._fxAssinatura = true;
        });
        function nevoaBoi() {
            const board = document.getElementById('board'); if (!board) return;
            const el = document.createElement('div'); el.className = 'fx-boi-nevoa';
            board.appendChild(el); setTimeout(() => el.remove(), 1150);
        }
        function sugarAnhanga() {
            const board = document.getElementById('board');
            if (!board || typeof boss === 'undefined' || !boss || typeof getStep !== 'function') return;
            const step = getStep();
            for (let i = 0; i < 16; i++) {
                const x = Math.floor(Math.random() * 8), y = Math.floor(Math.random() * 8);
                const el = document.createElement('div'); el.className = 'fx-anhanga-esfera';
                el.style.left = (x * step + step / 2) + 'px';
                el.style.top = (y * step + step / 2) + 'px';
                el.style.setProperty('--dx', ((boss.x - x) * step) + 'px');
                el.style.setProperty('--dy', ((boss.y - y) * step) + 'px');
                el.style.animationDelay = (i * 35) + 'ms';
                board.appendChild(el); setTimeout(() => el.remove(), 1500);
            }
        }
        function colunaAnhanga(col) {
            const board = document.getElementById('board');
            if (!board || typeof getStep !== 'function') return;
            const el = document.createElement('div'); el.className = 'fx-anhanga-coluna';
            el.style.left = (col * getStep() + 8) + 'px'; el.style.width = getStep() + 'px';
            board.appendChild(el); setTimeout(() => el.remove(), 950);
        }
        // Som do Boi: toca direto do arquivo, sem depender da tabela sfx.
        const origPlaySfx = window.playSfx;
        if (typeof origPlaySfx === 'function' && !origPlaySfx._fxBoi) {
            window.playSfx = function (nome) {
                if (nome === 'boi_skill1' || nome === 'boi_skill2') {
                    try { const a = new Audio(nome + '.mp3'); a.volume = 0.75; a.play().catch(() => {}); return; }
                    catch (e) {}
                }
                return origPlaySfx.apply(this, arguments);
            };
            window.playSfx._fxBoi = true;
        }
        window.applyStorySkill = async function (enemy, skill) {
            atual = skill && skill.handler && SKILL_FX[skill.handler] ? skill.handler : null;
            acentoUsado = 0;
            window._fxBotoJatoFeito = false;
            if (atual === 'boi_empurrao') nevoaBoi();
            if (atual === 'anhanga_devora') sugarAnhanga();
            try { return await origApply.apply(this, arguments); }
            finally { atual = null; }
        };
        window.applyStorySkill._fxProtoHistoria = true;

        // Boss de evento/nação ao vivo NÃO passa por applyStorySkill:
        // vai por eventoAplicarSkill. Sem armar `atual` aqui, handlers
        // que chamam spawnFxAt direto ficavam no impacto genérico
        // (o replay já armava; a tela de quem roda o boss, não).
        const origEventoAplicar = window.eventoAplicarSkill;
        if (typeof origEventoAplicar === 'function' && !origEventoAplicar._fxEvento) {
            window.eventoAplicarSkill = async function (enemy, skill) {
                const anterior = atual;
                atual = skill && skill.handler && SKILL_FX[skill.handler] ? skill.handler : anterior;
                if (atual !== anterior) {
                    acentoUsado = 0;
                    window._fxBotoJatoFeito = false;
                }
                try { return await origEventoAplicar.apply(this, arguments); }
                finally { atual = anterior; }
            };
            window.eventoAplicarSkill._fxEvento = true;
        }

        // ═══════════════════════════════════════════════════════
        // PARIDADE COOP/PvP (só visual/som, sem tocar dano/estado)
        // • Boss ao vivo já passa por applyStorySkill acima.
        // • Boss no replay chama o handler direto (sem
        //   applyStorySkill): aqui o contexto `atual` é armado
        //   em volta do replay p/ spawnFxAt/trigger* ganharem a
        //   assinatura 1x, igual ao cliente que jogou.
        // • PA do herói ao vivo: triggerBravelyChain em coop/PvP
        //   cai no fluxo base (sem assinatura); dispara cartão +
        //   cinemática e delega o resto (dano/tiles) ao original.
        // • PA no replay: evento 'bravely' só mostrava animação;
        //   dispara a mesma assinatura 1x no cliente que assiste.
        // Sem duplicar: replay filtra eventos do próprio UID, e o
        // PA ao vivo é barrado durante replay (flags abaixo).
        // ═══════════════════════════════════════════════════════
        function emReplayCoopPvp() {
            return !!window._coopReplaySkillActive
                || (typeof coopReplayRodando !== 'undefined' && !!coopReplayRodando)
                || (typeof pvpReplayRodando !== 'undefined' && !!pvpReplayRodando);
        }
        function dispararAssinaturaPA(activeLike, targetLike) {
            try {
                if (!activeLike || !activeLike.class) return;
                const heroData = (typeof STORY_HERO_CLASSES !== 'undefined'
                    && STORY_HERO_CLASSES[activeLike.class]) || null;
                const paKey = heroData && heroData.paKey;
                if (!paKey || !SKILL_FX[paKey]) return;
                const element = activeLike.element || 'FOGO';
                if (typeof window.showSkillSignature === 'function') {
                    window.showSkillSignature(activeLike, paKey, element);
                }
                let tiles = [];
                if (typeof window.getStoryPATiles === 'function') {
                    tiles = window.getStoryPATiles(activeLike, paKey,
                        targetLike ? { x: targetLike.x, y: targetLike.y } : null) || [];
                }
                if (!tiles.length) {
                    const t = (targetLike && Number.isInteger(targetLike.x)
                        && Number.isInteger(targetLike.y)) ? targetLike : activeLike;
                    if (Number.isInteger(t.x) && Number.isInteger(t.y)) {
                        tiles = [t.y * 8 + t.x];
                    }
                }
                if (tiles.length && typeof window.playSkillCinematic === 'function') {
                    window.playSkillCinematic(paKey, tiles, {
                        element,
                        origin: { x: activeLike.x, y: activeLike.y },
                        target: targetLike || null,
                    });
                }
            } catch (e) { /* FX nunca quebra o combate */ }
        }

        // PA ao vivo em coop/PvP
        const origBravely = window.triggerBravelyChain;
        if (typeof origBravely === 'function' && !origBravely._fxCoopPvp) {
            window.triggerBravelyChain = async function (active, target, totalAtk) {
                if ((window._coopMode || window._pvpMode) && !emReplayCoopPvp()) {
                    dispararAssinaturaPA(active, target);
                }
                return origBravely.apply(this, arguments);
            };
            window.triggerBravelyChain._fxCoopPvp = true;
        }

        // Replay coop: boss_skill (contexto) + bravely (assinatura)
        const origReproCoop = window.coopReproduzirEventoIndividual;
        if (typeof origReproCoop === 'function' && !origReproCoop._fxCoopPvp) {
            window.coopReproduzirEventoIndividual = async function (evento) {
                if (evento && evento.tipo === 'boss_skill') {
                    const handler = evento.skill;
                    atual = handler && SKILL_FX[handler] ? handler : null;
                    acentoUsado = 0;
                    window._fxBotoJatoFeito = false;
                    if (atual === 'boi_empurrao') nevoaBoi();
                    if (atual === 'anhanga_devora') sugarAnhanga();
                    try { return await origReproCoop.apply(this, arguments); }
                    finally { atual = null; }
                }
                if (evento && evento.tipo === 'bravely') {
                    const idx = evento.role === 'criador' ? 0 : 1;
                    const dono = (typeof players !== 'undefined' && players[idx]) || {};
                    dispararAssinaturaPA(
                        { class: evento.heroClass || dono.class,
                          element: dono.element,
                          x: Number.isInteger(evento.sourceX) ? evento.sourceX : dono.x,
                          y: Number.isInteger(evento.sourceY) ? evento.sourceY : dono.y },
                        { x: evento.targetX, y: evento.targetY });
                }
                return origReproCoop.apply(this, arguments);
            };
            window.coopReproduzirEventoIndividual._fxCoopPvp = true;
        }

        // Replay PvP: bravely (evento não traz heroClass; o dono é
        // o adversário local, alvo sou eu)
        const origReproPvp = window.pvpReproduzirEvento;
        if (typeof origReproPvp === 'function' && !origReproPvp._fxCoopPvp) {
            window.pvpReproduzirEvento = async function (ev) {
                if (ev && ev.tipo === 'bravely'
                    && typeof players !== 'undefined' && Array.isArray(players)) {
                    const meuIdx = Number.isInteger(window.currentPlayerIdx)
                        ? window.currentPlayerIdx : 0;
                    const adv = players[1 - meuIdx] || players[1];
                    const eu = players[meuIdx];
                    if (adv) dispararAssinaturaPA(adv, eu || null);
                }
                return origReproPvp.apply(this, arguments);
            };
            window.pvpReproduzirEvento._fxCoopPvp = true;
        }
    })();

    // ═══════════════════════════════════════════════════════════
    // 5. DEBUG / TESTE
    // ═══════════════════════════════════════════════════════════
    window._debugSkillFx = function () {
        console.group('=== [FX-ID] Identidade visual ===');
        console.log('Ativo:', window._skillFxIdentityV1 === true);
        console.log('Skills mapeadas:', Object.keys(SKILL_FX).length);
        console.log('Slots com sprite:', Object.keys(SLOTS).filter(k => SLOTS[k]).length, '/', Object.keys(SLOTS).length);
        const bicho = SKILL_FX.bicho_cruz_completa;
        console.log('Bicho Folharal:', bicho ? `${bicho.sprite} / ${bicho.motion} / max ${bicho.maxTiles}` : 'sem mapa');
        console.groupEnd();
    };

    window._testSkillFx = function (id, quantidade) {
        const fx = getSkillFx(id);
        if (!fx) { console.warn('[FX-ID] skill sem mapa:', id); return; }
        const n = Math.min(quantidade || (fx.maxTiles || 15), 16);
        const tiles = [];
        for (let i = 0; i < n; i++) {
            const idx = Math.floor(Math.random() * 64);
            tiles.push(idx);
        }
        const criados = window.playSkillCinematic(id, tiles, { playSound: false });
        console.log(`[FX-ID] ${id}: ${criados} nó(s), sprite=${fx.sprite}, motion=${fx.motion}`);
        return criados;
    };

    window._skillFxNodeCount = function () {
        return document.querySelectorAll('.fx-id').length;
    };

    // Assinatura curta do PA: retrato do herói + elemento, sem GIF novo.
    window.showSkillSignature = function (active, paKey, element) {
        if (!getSkillFx(paKey) || !active) return;
        const board = document.getElementById('board');
        if (!board) return;

        const antigo = document.getElementById('fxIdSignature');
        if (antigo && antigo.parentNode) antigo.parentNode.removeChild(antigo);

        const heroData = (typeof STORY_HERO_CLASSES !== 'undefined' && STORY_HERO_CLASSES[active.class]) || {};
        const spriteKey = heroData.spriteKey;
        const heroSrc = (spriteKey && typeof SPRITES_STORY !== 'undefined' && SPRITES_STORY[spriteKey]) || '';

        const elKey = { FOGO: 'elem_fogo', AGUA: 'elem_agua', TERRA: 'elem_terra', AR: 'elem_ar' }[element];
        const elSrc = (elKey && typeof STORY_FX_SPRITES !== 'undefined' && STORY_FX_SPRITES[elKey]) || '';
        const elBadge = elSrc
            ? `<img class="fx-id-signature-el" src="${elSrc}" alt="">`
            : `<span class="fx-id-signature-el-txt">${element || ''}</span>`;

        const el = document.createElement('div');
        el.id = 'fxIdSignature';
        el.className = 'fx-id-signature';
        el.innerHTML =
            (heroSrc ? `<img src="${heroSrc}" alt="">` : '') +
            `<span class="fx-id-signature-text"><b>${heroData.displayName || active.class || 'Herói'}</b>` +
            `<small>${elBadge} PODER ANCESTRAL</small></span>`;

        const p = (typeof fxPos === 'function') ? fxPos(active.x, active.y) : { left: 0, top: 0 };
        el.style.left = (p.left + 4) + 'px';
        el.style.top = (p.top - 18) + 'px';
        board.appendChild(el);
        setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 1050);
    };

    // Telegraph temático das raids — aviso fraco antes do impacto.
    window.playSkillTelegraph = function (id, tiles) {
        const fx = getSkillFx(id);
        if (!fx) return 0;
        const lista = normalizeTiles(tiles).slice(0, 16);
        lista.forEach((t, i) => {
            try {
                spawnFxAt(fx.sprite, `fx-${fx.motion}`, t.x, t.y, {
                    duration: 900 + i * 15,
                    delay: i * 15,
                    extraClass: 'fx-id fx-id-telegraph',
                });
            } catch (e) {}
        });
        return lista.length;
    };

    console.log('');
    console.log('═══════════════════════════════════════════════════');
    console.log('✅ [FX-ID] Identidade visual V1 instalada');
    console.log('• PA, Evento, Nações e Raids com sprite+som+CSS por skill');
    console.log('• Nunca usa triggerElementalFX por tile');
    console.log('• Máx. 16 nós por skill; mobile/reduced-motion respeitados');
    console.log('• Debug: _debugSkillFx() / _testSkillFx("bicho_cruz_completa",15)');
    console.log('═══════════════════════════════════════════════════');
})();

// ================================================================
// ANHANGÁ — transformação 2×2 aos 50% de vida
// Empurrão incondicional + 1 de dano, ATK 8 mantido, aura roxa
// ondulante e energia drenada de cada tile do tabuleiro.
// ================================================================
(function () {
    if (window.__anhangaForma2) return;
    window.__anhangaForma2 = true;
    const style = document.createElement('style');
    style.textContent = `
        .fx-anhanga-aura { position:absolute; inset:-18% -12% -6% -12%; z-index:3; pointer-events:none;
            mix-blend-mode:screen; overflow:visible; }
        .fx-anhanga-chama { position:absolute; bottom:2%; width:26%; height:78%;
            border-radius:50% 50% 50% 50% / 72% 72% 28% 28%;
            background:radial-gradient(ellipse at 50% 82%, rgba(255,255,255,.95) 0%,
                rgba(216,180,254,.95) 22%, rgba(168,85,247,.82) 48%,
                rgba(88,28,135,.42) 72%, transparent 92%);
            filter:blur(1.5px) drop-shadow(0 0 10px rgba(168,85,247,.9));
            transform-origin:50% 100%; opacity:.85;
            animation:fxAnhangaChama 900ms ease-in-out infinite alternate; }
        @keyframes fxAnhangaChama {
            0%{transform:translateY(4%) scaleY(.82) skewX(-5deg);opacity:.62}
            35%{transform:translateY(-3%) scaleY(1.08) skewX(4deg);opacity:.95}
            65%{transform:translateY(-7%) scaleY(1.22) skewX(-3deg);opacity:.82}
            100%{transform:translateY(-2%) scaleY(.96) skewX(6deg);opacity:1} }
        .fx-tile-treme { animation:fxTileTreme 1500ms ease-in-out both; box-shadow:inset 0 0 22px rgba(168,85,247,.95), 0 4px 10px rgba(0,0,0,.55) !important; position:relative; z-index:5; }
        @keyframes fxTileTreme { 0%,100%{transform:translate(0,0) rotate(0)}
            8%{transform:translate(3px,-4px) rotate(1.6deg)} 16%{transform:translate(-4px,3px) rotate(-1.8deg)}
            24%{transform:translate(4px,2px) rotate(1.2deg)} 32%{transform:translate(-3px,-4px) rotate(-1.4deg)}
            42%{transform:translate(3px,4px) rotate(1.8deg)} 52%{transform:translate(-4px,-2px) rotate(-1.2deg)}
            62%{transform:translate(2px,-3px) rotate(1deg)} 72%{transform:translate(-3px,3px) rotate(-.8deg)}
            84%{transform:translate(2px,1px) rotate(.5deg)} }
        .fx-board-terremoto { animation:fxBoardTerremoto 1500ms ease-in-out both; }
        @keyframes fxBoardTerremoto { 0%,100%{transform:translate(0,0)} 10%{transform:translate(2px,-3px)}
            20%{transform:translate(-3px,2px)} 30%{transform:translate(3px,2px)} 40%{transform:translate(-2px,-3px)}
            55%{transform:translate(2px,3px)} 70%{transform:translate(-2px,1px)} 85%{transform:translate(1px,-1px)} }
        #tokenBoss.fx-anhanga-2x2 { z-index:40; transition:left .35s ease, top .35s ease; }
        #tokenBoss.fx-anhanga-2x2 #imgBoss { width:100% !important; height:100% !important;
            filter:drop-shadow(0 0 18px rgba(168,85,247,.95)) saturate(1.25); }`;
    document.head.appendChild(style);

    function ehAnhanga() {
        if (typeof boss === 'undefined' || !boss || boss.dead) return false;
        const tipo = (boss.type || '').toString().toUpperCase();
        const nome = (boss.nome || boss.name || '').toString();
        return tipo === 'ANHANGA' || /anhang/i.test(nome) ||
            (Array.isArray(window.storyEnemiesRemaining) && window.storyEnemiesRemaining[0] === 'anhanga');
    }
    function tilesBoss() {
        const t = [];
        for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) t.push({ x: boss.x + dx, y: boss.y + dy });
        return t;
    }
    function livre(x, y, self) {
        if (x < 0 || x > 7 || y < 0 || y > 7) return false;
        if (tilesBoss().some(t => t.x === x && t.y === y)) return false;
        return !players.some(p => p !== self && !p.dead && p.x === x && p.y === y);
    }
    function empurrar(comDano) {
        players.forEach(p => {
            if (p.dead || !tilesBoss().some(t => t.x === p.x && t.y === p.y)) return;
            let melhor = null, dist = 99;
            for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) {
                if (!livre(x, y, p)) continue;
                const d = Math.abs(x - p.x) + Math.abs(y - p.y);
                if (d < dist) { dist = d; melhor = { x, y }; }
            }
            if (melhor) { p.x = melhor.x; p.y = melhor.y; }
            if (comDano && typeof applyDmg === 'function') applyDmg(p, window.valorSkillBossPorDificuldade(1));
        });
    }
    function aplicarTamanho() {
        const tok = document.getElementById('tokenBoss');
        if (!tok || typeof getStep !== 'function') return;
        const s = getStep();
        tok.classList.add('fx-anhanga-2x2');
        tok.style.width = (s * 2) + 'px'; tok.style.height = (s * 2) + 'px';
        tok.style.left = (boss.x * s + 8) + 'px'; tok.style.top = (boss.y * s + 8) + 'px';
        if (!tok.querySelector('.fx-anhanga-aura')) {
            const aura = document.createElement('div'); aura.className = 'fx-anhanga-aura';
            for (let i = 0; i < 9; i++) {
                const chama = document.createElement('div'); chama.className = 'fx-anhanga-chama';
                chama.style.left = (2 + i * 10.5) + '%';
                chama.style.height = (58 + ((i * 37) % 42)) + '%';
                chama.style.animationDelay = (-i * 130) + 'ms';
                chama.style.animationDuration = (720 + ((i * 53) % 420)) + 'ms';
                aura.appendChild(chama);
            }
            tok.appendChild(aura);
        }
    }
    async function transformar() {
        boss._forma2x2 = true; boss.size = 2; boss.sizeH = 2; boss.sizeV = 2;
        // Nas bordas ele cresce para dentro: o tile original continua
        // fazendo parte do corpo 2x2 e nada sai do tabuleiro.
        boss.x = boss.x >= 7 ? 6 : Math.max(0, boss.x);
        boss.y = boss.y >= 7 ? 6 : Math.max(0, boss.y);
        const board = document.getElementById('board');
        const tiles = document.querySelectorAll('#grid .tile');
        tiles.forEach((tile, i) => {
            const x = i % 8, y = Math.floor(i / 8);
            const d = Math.abs(x - boss.x) + Math.abs(y - boss.y);
            setTimeout(() => { tile.classList.add('fx-tile-treme'); setTimeout(() => tile.classList.remove('fx-tile-treme'), 1550); }, d * 35);
        });
        if (board && typeof getStep === 'function') {
            const s = getStep();
            for (let i = 0; i < 64; i++) {
                const x = i % 8, y = Math.floor(i / 8);
                const el = document.createElement('div'); el.className = 'fx-anhanga-esfera';
                el.style.left = (x * s + s / 2) + 'px'; el.style.top = (y * s + s / 2) + 'px';
                el.style.setProperty('--dx', ((boss.x + 0.5 - x) * s) + 'px');
                el.style.setProperty('--dy', ((boss.y + 0.5 - y) * s) + 'px');
                el.style.animationDelay = ((Math.abs(x - boss.x) + Math.abs(y - boss.y)) * 45) + 'ms';
                board.appendChild(el); setTimeout(() => el.remove(), 1900);
            }
        }
        if (board) { board.classList.add('fx-board-terremoto'); setTimeout(() => board.classList.remove('fx-board-terremoto'), 1550); }
        try { const grito = new Audio('anhanga_grito.mp3'); grito.volume = 0.9; grito.play().catch(() => {}); } catch (e) {}
        if (typeof addLog === 'function') addLog('👹 ANHANGÁ DRENA A MATA E SE TRANSFORMA!');
        await new Promise(r => setTimeout(r, 1600));
        empurrar(true);
        aplicarTamanho();
        if (typeof updateVisuals === 'function') updateVisuals();
        aplicarTamanho();
    }
    // O objeto boss é reutilizado entre batalhas: sem reset, a forma
    // 2×2 vazaria para a próxima luta (rejogar a 13-4 já nasceria 2×2
    // com HP cheio) e para coop/PvP/raid. Limpa flag, tamanho e aura.
    function resetarForma() {
        if (typeof boss !== 'undefined' && boss) {
            boss._forma2x2 = false; boss.size = 1; boss.sizeH = 1; boss.sizeV = 1;
            boss._transformando = false;
        }
        const tok = document.getElementById('tokenBoss');
        if (tok) {
            tok.classList.remove('fx-anhanga-2x2');
            tok.style.width = ''; tok.style.height = '';
            const aura = tok.querySelector('.fx-anhanga-aura');
            if (aura) aura.remove();
        }
    }
    function emBatalhaValida() {
        // v341: torre entra pelo motor da história (_storyMode) e marca
        // _torreAtivo; reconhecer os dois para a forma 2x2 valer lá.
        return (window._storyMode || window._eventoAtivo || window._torreAtivo) &&
            !window._pvpMode && !window._coopMode;
    }
    // Toda batalha de história/evento passa por applyStoryEnemyToBoss
    // (início de fase e troca de inimigo): é o ponto de reset.
    const origApplyEnemy = window.applyStoryEnemyToBoss;
    if (typeof origApplyEnemy === 'function') {
        window.applyStoryEnemyToBoss = function () {
            resetarForma();
            return origApplyEnemy.apply(this, arguments);
        };
    }
    // Ocupação 2×2 para movimento dos heróis
    const origIsOccupied = window.isOccupied;
    if (typeof origIsOccupied === 'function') {
        window.isOccupied = function (nx, ny, excludeId) {
            if (emBatalhaValida() && ehAnhanga() && boss._forma2x2 && tilesBoss().some(t => t.x === nx && t.y === ny)) return true;
            return origIsOccupied.apply(this, arguments);
        };
    }
    const origUpdate = window.updateVisuals;
    if (typeof origUpdate === 'function') {
        window.updateVisuals = function () {
            const r = origUpdate.apply(this, arguments);
            if (emBatalhaValida() && ehAnhanga() && boss._forma2x2) aplicarTamanho();
            return r;
        };
    }
    setInterval(() => {
        if (!window._storyMode && !window._eventoAtivo && !window._torreAtivo) return;
        if (window._pvpMode || window._coopMode) return;
        if (!ehAnhanga() || boss._forma2x2 || boss._transformando) return;
        if (!boss.maxHp || boss.hp > boss.maxHp * 0.5) return;
        // Espera diálogos e efeitos de tabuleiro terminarem
        if (document.getElementById('corruptionWarning') ||
            document.getElementById('anhangaFase2Warning') ||
            document.querySelector('.dialog-overlay, .story-dialog, #dialogBox:not([style*="display: none"])')) return;
        boss._transformando = true;
        transformar().catch(() => {}).finally(() => { boss._transformando = false; });
    }, 400);
    // Mantém a âncora 2×2 dentro do tabuleiro e empurra quem ficar embaixo
    setInterval(() => {
        if (typeof boss === 'undefined' || !boss || !boss._forma2x2) return;
        if (!emBatalhaValida() || (boss.maxHp && boss.hp >= boss.maxHp)) {
            resetarForma();
            if (typeof updateVisuals === 'function') updateVisuals();
            return;
        }
        if (!ehAnhanga()) return;
        boss.x = Math.max(0, Math.min(6, boss.x));
        boss.y = Math.max(0, Math.min(6, boss.y));
        if (players.some(p => !p.dead && tilesBoss().some(t => t.x === p.x && t.y === p.y))) {
            empurrar(); aplicarTamanho();
            if (typeof updateVisuals === 'function') updateVisuals();
        }
    }, 500);
})();
