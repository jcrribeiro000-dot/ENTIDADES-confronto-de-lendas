// =================================================================
// assets.js — Catálogo central de Sprites e Sons (V2)
// -----------------------------------------------------------------
// Carregar depois dos scripts que declaram as tabelas de assets.
//
// REGRAS:
//   ✓  = URL presente (edite para trocar)
//   ⬜  = vazio (usa emoji / fallback do código)
//
// Este arquivo NUNCA redeclara const. Só muta propriedades.
// =================================================================


// ================================================================
// 🦸 A_SPRITES — Base (entidades.js)
// ================================================================
const A_SPRITES = {
    Tupa:    'assets/img/R2WKPky.gif',   // ✓
    Sume:    'assets/img/xXwuVKW.gif',   // ✓
    Caipora: 'assets/img/3bayQJu.gif',   // ✓
    Abya:    'assets/img/3gom0Dy.gif',   // ✓ (Herói / Líder)

    BOITATA:     'assets/img/4PEG3BL.gif',   // ✓
    MAPINGUARI:  'assets/img/oIhDjT8.gif',   // ✓
    SACI:        'assets/img/NTcI6G2.gif',   // ✓
    IARA:        'assets/img/NxMl4Cj.gif',   // ✓
    MULA:        'assets/img/SpEsN9P.gif',   // ✓
    CORPOSECO:   'assets/img/5Tkoqxg.gif',   // ✓
    LOBISOMEM:   'assets/img/EL12OX1.gif',   // ✓
    CUCA:        'assets/img/ubm1PCp.gif',   // ✓
    BOTO:        'assets/img/Soc8uvn.gif',   // ✓
    BOI:         'assets/img/EOLfnHU.gif',   // ✓
    JACI:        'assets/img/h1BTjLU.gif',   // ✓
    GUARACI:     'assets/img/ViX8EKj.gif',   // ✓
    ANHANGA:     'assets/img/q43m2km.gif',   // ✓

    // ---- FX de combate ----
    SwordFX:       'assets/img/pHVNBWZ.png',  // ✓
    ArrowFX:       'assets/img/3Vxt7Ri.png',  // ✓
    MagicFX:       'assets/img/XKRYqtf.png',  // ✓
    BiteFX:        'assets/img/NzruuNb.png',  // ✓
    RockFX:        'assets/img/QPE9w4W.png', // ✓
    FireballFX:    'assets/img/hfFrcgP.png',   // ✓
    ClawFX:        'assets/img/g49gBYb.png',  // ✓
    PotionFX:      'assets/img/1ngilGX.png',  // ✓
    PoisonFX:      'assets/img/1ngilGX.png',  // ✓
    BrokenHeartFX: 'assets/img/GoLjr2u.png',  // ✓
    ScaryFaceFX:   'assets/img/Dcszl1f.png',  // ✓
    MoonFX:        'assets/img/RiNuyUX.png',  // ✓
    SunFX:         'assets/img/xG9F4lW.png',  // ✓
    VortexFX:      'assets/img/sx368z4.png',  // ✓
    Muiraquita:    'assets/img/WAWqKeB.png',  // ✓

    // ---- Bravely (base) ----
    BRAVELY_TUPA:    'assets/img/pa-tupa.webp',  // ✓
    BRAVELY_SUME:    'assets/img/pa-sume.webp',  // ✓
    BRAVELY_CAIPORA: 'assets/img/pa-caipora.webp',  // ✓
};


// ================================================================
// 🐾 A_ANIMAIS — Animais dos Atos 1-12 (SPRITES_STORY)
// ================================================================
const A_ANIMAIS = {
    // Ato 1
    porco_espinho: 'assets/img/vO5J9ft.gif',  // ✓
    jacare:        'assets/img/oTZzXX2.gif',  // ✓
    cervo:         'assets/img/iH2bRRx.gif',  // ✓
    onca_parda:    'assets/img/jN7AuyW.gif',  // ✓

    // Ato 2
    tamandua: 'assets/img/8Breoi9.gif',  // ✓
    anta:     'assets/img/0avAEnD.gif',  // ✓
    queixada: 'assets/img/0fsGkKs.gif',  // ✓
    sucuri:   'assets/img/0dt6Jk2.gif',  // ✓

    // Ato 3
    piranha:  'assets/img/KKOPhc5.gif',  // ✓
    lontra:   'assets/img/wOHYX2a.gif',  // ✓
    ariranha: 'assets/img/7obkFIq.gif',  // ✓
    pirarucu: 'assets/img/4dHWgkT.gif',  // ✓

    // Ato 4
    cascavel: 'assets/img/4QjmPV2.gif',  // ✓
    coral:    'assets/img/8kstFde.gif',  // ✓
    jararaca: 'assets/img/5Ll9B9h.gif',  // ✓
    tartaruga:'assets/img/wr0u1rt.gif',  // ✓

    // Ato 5
    bode:           'assets/img/vknDxdA.gif',  // ✓
    carneiro:       'assets/img/UlmnSrt.gif',  // ✓
    cavalo_selvagem:'assets/img/Y8LuBY1.gif',  // ✓
    touro_bravo:    'assets/img/YAGfZmd.gif',  // ✓

    // Ato 6
    urubu:      'assets/img/h4N8ZzS.gif',  // ✓
    carcaara:   'assets/img/1A2lqg8.gif',  // ✓
    tatu:       'assets/img/5unG9x9.gif',  // ✓
    lobo_guara: 'assets/img/f7KgIRB.gif',  // ✓

    // Ato 7
    cachorro_mato: 'assets/img/easvBrN.gif',  // ✓
    raposa:        'assets/img/rwNleG8.gif',  // ✓
    guaxinim:      'assets/img/pFcDvhd.gif',  // ✓
    jaguatirica:   'assets/img/vNt4HlF.gif',  // ✓

    // Ato 8
    morcego:      'assets/img/rC8e5DI.gif',  // ✓
    coruja:       'assets/img/QQoBAVC.gif',  // ✓
    sapo_cururu:  'assets/img/LyWtqKO.gif',  // ✓
    seriema:      'assets/img/99uSnNa.gif',  // ✓

    // Ato 9
    tucunare: 'assets/img/aczVyaZ.gif',  // ✓
    piraiba:  'assets/img/muGrFBa.gif',  // ✓
    dourada:  'assets/img/4CNoskE.gif',  // ✓
    peixe_boi:'assets/img/7VtvsnP.gif',  // ✓

    // Ato 10
    bufalo:      'assets/img/TX4UTzH.gif',  // ✓
    vaca_louca:  'assets/img/ln3g7es.gif',  // ✓
    cabra_preta: 'assets/img/hEu2mzb.gif',  // ✓
    zebu:        'assets/img/WNzUfc0.gif',  // ✓

    // Ato 11
    gato_mato:        'assets/img/adS0y5o.gif',  // ✓
    mariposa_gigante: 'assets/img/WR5SQ3Z.gif',  // ✓
    quati:            'assets/img/ZoRG8Ng.gif',  // ✓
    sucuarana:        'assets/img/8ym13mq.gif',  // ✓

    // Ato 12
    gaviao:        'assets/img/rVfBySE.gif',  // ✓
    falcao:        'assets/img/9A1dPFJ.gif',  // ✓
    urutau:        'assets/img/M1uYuKk.gif',  // ✓
    aguia_cinzenta:'assets/img/0KCW5k4.gif',  // ✓

    // Ato 13 — Espectros (vazios → usam boss base + spectral-boss)
    espectro_saci:        '',  // ⬜
    espectro_mapinguari:  '',  // ⬜
    espectro_iara:        '',  // ⬜
    espectro_boitata:     '',  // ⬜
    espectro_mula:        '',  // ⬜
    espectro_corposeco:   '',  // ⬜
    espectro_lobisomem:   '',  // ⬜
    espectro_cuca:        '',  // ⬜
    espectro_boto:        '',  // ⬜
    espectro_boi:         '',  // ⬜
    espectro_jaci:        '',  // ⬜
    espectro_guaraci:     '',  // ⬜
};


// ================================================================
// 🦸 A_HEROIS — Heróis da História (SPRITES_STORY)
// ================================================================
const A_HEROIS = {
    heroi_Kanarott:        'assets/img/6Y2qBQh.gif',  // ✓
    heroi_Jurua:           'assets/img/R8Tf3nI.gif',  // ✓
    heroi_BichoFolharal:   'assets/img/NCbRRFK.gif',  // ✓
    heroi_Eru:             'assets/img/WJZUsKI.gif',  // ✓
    heroi_Teperesik:       'assets/img/SzgasL5.gif',  // ✓
    heroi_Andure:          'assets/img/XKsY67z.gif',  // ✓
    heroi_PajeAnhanguera:  'assets/img/gpb5vvQ.gif',  // ✓
    heroi_MaeDaMata:       'assets/img/MjcLAzy.gif',  // ✓
    heroi_Araci:           'assets/img/x8gAPJH.gif',  // ✓
    heroi_Tapyrayawara:    'assets/img/m0tdSWA.gif',  // ✓
    heroi_Curupira:        'assets/img/x47LlSn.gif',  // ✓
    heroi_Kianumanka:      'assets/img/khzS8ap.gif',  // ✓
    heroi_AnhangaMirim:    'assets/img/2IvBU2b.gif',  // ✓
    heroi_Matinta:         'assets/img/1czUJ9V.gif',  // ✓
    heroi_Naia:            'assets/img/pOWy6qU.gif',  // ✓
    heroi_Kuati:           'assets/img/LrS3Pl8.gif',  // ✓
    heroi_CabocloAgua:     'assets/img/e8HyuJQ.gif',  // ✓
    heroi_Tupinamba:       'assets/img/wunRaOG.gif',  // ✓
    heroi_Mbaraka:         'assets/img/XbG8CIV.gif',  // ✓
    heroi_MaeDoOuro:       'assets/img/2W8jVZS.gif',  // ✓
    heroi_PajeAcu:         'assets/img/bpt2idM.gif',  // ✓
    heroi_Negrinho:        'assets/img/TD6Wz71.gif',  // ✓
    heroi_Ruda:            'assets/img/fCvtKEx.gif',  // ✓
    heroi_Abya:            'assets/img/3gom0Dy.gif',  // ✓
};


// ================================================================
// 🎨 A_SKINS — Skins dos heróis (skins.js, v280)
// ----------------------------------------------------------------
// Samaúma: arte final aprovada (27 GIFs animados 128x128). Sprite vazio = o jogo mostra
// o sprite original (fallback). Quando a arte for aprovada, preencher
// o caminho do GIF de cada herói, ex.:
//   'Tupa': 'assets/img/skin-samauma-tupa.gif',
// e trocar arteStatus para 'pronta'. Nada mais precisa mudar:
// desbloqueio/equipar já ficam salvos no save do jogador.
// ================================================================
const A_SKINS = {
    samauma: {
        id: 'samauma',
        nome: 'Samaúma',
        descricao: 'Vestimenta da grande mãe da mata: raízes, copa e luz filtrada.',
        arteStatus: 'pronta',
        sprites: {
            'Tupa': 'assets/img/skin-samauma-tupa.gif',
            'Sume': 'assets/img/skin-samauma-sume.gif',
            'Caipora': 'assets/img/skin-samauma-caipora.gif',
            'Kanarott': 'assets/img/skin-samauma-kanarott.gif',
            'Teperesik': 'assets/img/skin-samauma-teperesik.gif',
            'Eru': 'assets/img/skin-samauma-eru.gif',
            'Anduré': 'assets/img/skin-samauma-andure.gif',
            'Mãe da Mata': 'assets/img/skin-samauma-maedamata.gif',
            'Pajé Anhanguera': 'assets/img/skin-samauma-pajeanhanguera.gif',
            'Juruá': 'assets/img/skin-samauma-jurua.gif',
            'Araci': 'assets/img/skin-samauma-araci.gif',
            'Bicho Folharal': 'assets/img/skin-samauma-bichofolharal.gif',
            'Tapyra-Yawara': 'assets/img/skin-samauma-tapyrayawara.gif',
            'Curupira': 'assets/img/skin-samauma-curupira.gif',
            'Kianumanka-Manã': 'assets/img/skin-samauma-kianumanka.gif',
            'Anhanga-Mirim': 'assets/img/skin-samauma-anhangamirim.gif',
            'Matinta Pereira': 'assets/img/skin-samauma-matinta.gif',
            'Naiá': 'assets/img/skin-samauma-naia.gif',
            'Kuatí': 'assets/img/skin-samauma-kuati.gif',
            'Caboclo d Água': 'assets/img/skin-samauma-cabocloagua.gif',
            'Tupinambá': 'assets/img/skin-samauma-tupinamba.gif',
            'Mbaraká': 'assets/img/skin-samauma-mbaraka.gif',
            'Mãe-do-Ouro': 'assets/img/skin-samauma-maedoouro.gif',
            'Pajé-Açu': 'assets/img/skin-samauma-pajeacu.gif',
            'Negrinho do Pastoreio': 'assets/img/skin-samauma-negrinho.gif',
            'Rudá': 'assets/img/skin-samauma-ruda.gif',
            'Abya': 'assets/img/skin-samauma-abya.gif',
        },
    },
};

// ================================================================
// 🖼️ A_CENARIOS — BGs, capas, aldeia, UI, elementos (SPRITES_STORY)
// ================================================================
const A_CENARIOS = {
    // ---- BGs (fundos das fases) ----
    bg_1_1:   'assets/img/OWIsmOc.png',  // ✓
    bg_1_2:   'assets/img/XBd9za6.png',  // ✓
    bg_1_3:   'assets/img/iNDxFfh.png',  // ✓
    bg_1_4:   'assets/img/A25ehvZ.png',  // ✓
    bg_1_boss:'assets/img/s6xi6kN.png',  // ✓

    bg_2_1:'assets/img/kSyUim6.webp', bg_2_2:'assets/img/FR75Ki7.webp', bg_2_3:'assets/img/xSxokwA.webp', bg_2_4:'assets/img/ai1sF2j.webp', bg_2_boss:'assets/img/GZDfSUE.webp', // ⬜
    bg_3_1:'assets/img/APJZ3H5.webp', bg_3_2:'assets/img/NIZjVp9.webp', bg_3_3:'assets/img/AKpmxZP.webp', bg_3_4:'assets/img/i3RazUV.webp', bg_3_boss:'assets/img/Z6neiCK.webp', // ⬜
    bg_4_1:'assets/img/XSzRFKS.webp', bg_4_2:'assets/img/qoRT3Ow.webp', bg_4_3:'assets/img/Q7JffSc.webp', bg_4_4:'assets/img/5jKzAMz.webp', bg_4_boss:'assets/img/uReOh8Y.webp', // ⬜
    bg_5_1:'assets/img/xB12YG4.webp', bg_5_2:'assets/img/OELqKGH.webp', bg_5_3:'assets/img/zl13TEE.webp', bg_5_4:'', bg_5_boss:'', // ⬜
    bg_6_1:'assets/img/0uA0EmJ.webp', bg_6_2:'assets/img/TNiYIOW.webp', bg_6_3:'assets/img/R7dy3l1.webp', bg_6_4:'', bg_6_boss:'assets/img/PM2X03k.webp', // ⬜
    bg_7_1:'assets/img/2V5Vade.webp', bg_7_2:'assets/img/vFYrS6u.webp', bg_7_3:'assets/img/uuwebc7.webp', bg_7_4:'assets/img/c5v6Xhq.webp', bg_7_boss:'assets/img/3jcyTxM.webp', // ⬜
    bg_8_1:'assets/img/LjK6iRf.webp', bg_8_2:'assets/img/cJnBgr2.webp', bg_8_3:'assets/img/i8I1DX9.webp', bg_8_4:'assets/img/yeBRVQS.webp', bg_8_boss:'assets/img/h5tOZTg.webp', // ⬜
    bg_9_1:'assets/img/ps4lpmO.webp', bg_9_2:'assets/img/CcGDrP3.webp', bg_9_3:'assets/img/bffYrxS.webp', bg_9_4:'assets/img/GOn5cq2.webp', bg_9_boss:'assets/img/Hxuk4D7.webp', // ⬜
    bg_10_1:'assets/img/uk6orEA.webp', bg_10_2:'assets/img/oKSFTrj.webp', bg_10_3:'assets/img/xESwVbd.webp', bg_10_4:'assets/img/H6nMV0a.webp', bg_10_boss:'assets/img/Q4b15ha.webp', // ⬜
    bg_11_1:'assets/img/ng5p9I9.webp', bg_11_2:'assets/img/mpjAdwu.webp', bg_11_3:'', bg_11_4:'assets/img/ZcGX6EM.webp', bg_11_boss:'assets/img/ON12mrt.webp', // ⬜
    bg_12_1:'assets/img/0uA0EmJ.webp', bg_12_2:'assets/img/TNiYIOW.webp', bg_12_3:'assets/img/DVpLGlv.webp', bg_12_4:'assets/img/Z2m51qR.webp', bg_12_boss:'assets/img/uU42bT0.webp', // ⬜
    bg_13_1:'assets/img/rkJEdJp.webp', bg_13_2:'assets/img/S5eE3KZ.webp', bg_13_3:'assets/img/WBaIVqS.webp', bg_13_4:'assets/img/Ch1ScWr.webp', // ⬜
    anhanga_fase2: 'assets/img/y3owdBe.gif',

    // ---- Capas (Atos) ----
    capa_ato1: 'assets/img/pEXoYe0.jpeg',  // ✓
    capa_ato2: 'assets/img/tkn3w1A.jpeg',  // ✓
    capa_ato3: 'assets/img/enf4Ffa.jpeg',  // ✓
    capa_ato4: 'assets/img/BNl5IGf.jpeg',  // ✓
    capa_ato5: 'assets/img/TCeWp2u.jpeg',  // ✓
    capa_ato6: 'assets/img/1hsYJGY.jpeg',  // ✓
    capa_ato7: 'assets/img/Ajkb19b.jpeg',  // ✓
    capa_ato8: 'assets/img/clamKCi.jpeg',  // ✓
    capa_ato9: 'assets/img/N2a1yXT.jpeg',  // ✓
    capa_ato10:'assets/img/13DFRys.jpeg',  // ✓
    capa_ato11:'assets/img/wAdrEXH.jpeg',  // ✓
    capa_ato12:'assets/img/cFTni7W.jpeg',  // ✓
    capa_ato13:'assets/img/J3lDlLS.jpeg',  // ✓

    // ---- Aldeia ----
    aldeia_bg:         'assets/img/ld3V2eD.png',  // ✓
    aldeia_atos:       'assets/img/BrloIjF.png',  // ✓
    aldeia_oca:        'assets/img/419FdCx.png',  // ✓
    aldeia_loja:       'assets/img/dFSunKa.png',  // ✓
    aldeia_ritual:     'assets/img/wb2Nu4l.png',  // ✓
    aldeia_bestiario:  'assets/img/RQn91EK.png',  // ✓
    aldeia_tesouraria: 'assets/img/vrurP0D.png',  // ✓
    aldeia_eventos:    '',                                 // Fundo tela de Eventos (opcional em A_CENARIOS)

    // ---- Armas (ícones) ----
    arma_cajado:  'assets/img/gPTB4uf.png',  // ✓
    arma_arco:    'assets/img/gc0JbJn.png',  // ✓
    arma_manopla: 'assets/img/zWnVhxt.png',  // ✓

    // ---- UI ----
    ui_gold:       'assets/img/eot4lpq.png',  // ✓
    ui_xp:         'assets/img/gDpWAVD.png',  // ✓
    ui_swap:       'assets/img/12PFW5I.png',  // ✓
    ui_home:       'assets/img/ld3V2eD.png',  // ✓
    ui_play:       'assets/img/zX6fo9T.png',  // ✓
    ui_gift:       'assets/img/a5t2pWl.png',  // ✓
    ui_crown:      'assets/img/Ejd2WD1.png',  // ✓
    ui_skull:      'assets/img/GPSPBly.png',  // ✓
    ui_lock:       'assets/img/wGgq9l7.png',  // ✓
    ui_check:      'assets/img/f9OAlJd.png',  // ✓
    ui_arrow:      'assets/img/zX6fo9T.png',  // ✓
    ui_warn:       'assets/img/p1w8rbr.png',  // ✓
    ui_medal:      'assets/img/hjkcQaX.png',  // ✓
    ui_star:       'assets/img/2sAWf9l.png',  // ✓
    ui_star_empty: 'assets/img/E2pcuI7.png',  // ✓
    ui_sparkle:    '',  // ⬜

    // ---- Elementos ----
    elem_fogo:  'assets/img/JouEZbM.png',  // ✓
    elem_agua:  'assets/img/tMRUv48.png',  // ✓
    elem_terra: 'assets/img/ZVPQ9iH.png',  // ✓
    elem_ar:    'assets/img/HLqTdbd.png',  // ✓

    // ---- Ícones auxiliares ----
    icon_story:   'assets/img/aL5KByZ.png',  // ✓
    icon_locked:  'assets/img/wGgq9l7.png',  // ✓
    icon_unlocked:'',  // ⬜
    icon_skull:   'assets/img/GPSPBly.png',  // ✓
    icon_drop:    'assets/img/a5t2pWl.png',  // ✓
    icon_gold:    'assets/img/LIfKWB8.png',  // ✓
};


// ================================================================
// 🔔 A_ICONS — Sistema ICONS do entidades.js
// ================================================================
const A_ICONS = {
    tutorial:        'assets/img/CLLlmsL.png',  // ✓
    jogar_turno:     'assets/img/EFtaaXG.png',  // ✓
    continuar:       'assets/img/EFtaaXG.png',  // ✓
    fechar:          'assets/img/dSAFF6Z.png',  // ✓
    menu:            'assets/img/aRBr7IW.png',  // ✓
    mecanicas:       'assets/img/YZvjiau.png',  // ✓
    modo_boss:       'assets/img/MNJszBU.png',  // ✓
    modo_pvp:        'assets/img/sl0XfJ0.png',  // ✓
    poder_ancestral: 'assets/img/2IMTxPN.png',  // ✓
    elem_fogo:       'assets/img/C83hieX.png',  // ✓
    elem_agua:       'assets/img/HkngnNK.png',  // ✓
    elem_terra:      'assets/img/mI0GiX5.png',  // ✓
    elem_ar:         'assets/img/f1iVHmr.png',  // ✓
    turno:           'assets/img/IxwGkhV.png',  // ✓
    vitoria:         'assets/img/XiWkjxX.png',  // ✓
    derrota:         'assets/img/gsGOKMB.png',  // ✓
    muiraquita:      'assets/img/WAWqKeB.png',  // ✓
};


// ================================================================
// ⚔️ A_WEAPONS — 39 armas (STORY_WEAPON_SPRITES)
// ================================================================
const A_WEAPONS = {
    // ---- Tacapes ----
    tacape_1:  'assets/img/JeMUGif.png',  // ✓
    tacape_2:  'assets/img/bonFE6Q.png',  // ✓
    tacape_3:  'assets/img/CKbLG63.png',  // ✓
    tacape_4:  'assets/img/vDTc5ET.png',  // ✓
    tacape_5:  'assets/img/0KV05fS.png',  // ✓
    tacape_6:  'assets/img/7FI3hyM.png',  // ✓
    tacape_7:  'assets/img/fc432IH.png',  // ✓
    tacape_8:  'assets/img/60239w2.png',  // ✓
    tacape_9:  'assets/img/o0wTy1Q.png',  // ✓
    tacape_10: 'assets/img/iMlw6g5.png',  // ✓
    tacape_11: 'assets/img/JO3VQKP.png',  // ✓
    tacape_12: 'assets/img/yXW92BI.png',  // ✓
    tacape_13: 'assets/img/AFY5TpJ.png',  // ✓

    // ---- Flechas ----
    flecha_1:  'assets/img/W1SWNIm.png',  // ✓
    flecha_2:  'assets/img/brvmlds.png',  // ✓
    flecha_3:  'assets/img/s6UQFIB.png',  // ✓
    flecha_4:  'assets/img/UZogzVw.png',  // ✓
    flecha_5:  'assets/img/9RHZmRc.png',  // ✓
    flecha_6:  'assets/img/V32dqsu.png',  // ✓
    flecha_7:  'assets/img/V32dqsu.png',  // ✓
    flecha_8:  'assets/img/gB6NQb6.png',  // ✓
    flecha_9:  'assets/img/QEKCFfr.png',  // ✓
    flecha_10: 'assets/img/lr6637l.png',  // ✓
    flecha_11: 'assets/img/7e4xi88.png',  // ✓
    flecha_12: 'assets/img/TlFeeUD.png',  // ✓
    flecha_13: 'assets/img/jIrYoSM.png',  // ✓

    // ---- Cajados ----
    cajado_1:  'assets/img/ektoPWs.png',  // ✓
    cajado_2:  'assets/img/ghogsnB.png',  // ✓
    cajado_3:  'assets/img/mncGqpv.png',  // ✓
    cajado_4:  'assets/img/e8R6ily.png',  // ✓
    cajado_5:  'assets/img/vtgLK9Y.png',  // ✓
    cajado_6:  'assets/img/bfRaJq1.png',  // ✓
    cajado_7:  'assets/img/aE7lwvY.png',  // ✓
    cajado_8:  'assets/img/aKOdqRJ.png',  // ✓
    cajado_9:  'assets/img/IoEtQGB.png',  // ✓
    cajado_10: 'assets/img/0uKsLbe.png',  // ✓
    cajado_11: 'assets/img/xzLYPZQ.png',  // ✓
    cajado_12: 'assets/img/M7tBX5E.png',  // ✓
    cajado_13: 'assets/img/uzAOiFu.png',  // ✓
};


// ================================================================
// 🧿 A_AMULETS — 13 amuletos (STORY_AMULET_SPRITES)
// ================================================================
const A_AMULETS = {
    amuleto_1:  'assets/img/wZNdnfe.png',  // ✓
    amuleto_2:  'assets/img/grxwdL7.png',  // ✓
    amuleto_3:  'assets/img/1Au85vR.png',  // ✓
    amuleto_4:  'assets/img/cBaWgUV.png',  // ✓
    amuleto_5:  'assets/img/NCSB2In.png',  // ✓
    amuleto_6:  'assets/img/nbWin30.png',  // ✓
    amuleto_7:  'assets/img/SdrNTgW.png',  // ✓
    amuleto_8:  'assets/img/MZqecGu.png',  // ✓
    amuleto_9:  'assets/img/60PhZcr.png',  // ✓
    amuleto_10: 'assets/img/GhVUlJ8.png',  // ✓
    amuleto_11: 'assets/img/Ugx2s1z.png',  // ✓
    amuleto_12: 'assets/img/rRwaKTH.png',  // ✓
    amuleto_13: 'assets/img/oDtZdxA.png',  // ✓
};


// ================================================================
// 💎 A_MATERIALS — Materiais (STORY_MATERIAL_SPRITES)
// ================================================================
const A_MATERIALS = {
    // ---- Ato 1 ----
    espinho:          'assets/img/lEnuaey.png',  // ✓
    espinho_raro:     'assets/img/YNUNntc.png',  // ✓
    pele_jacare:      'assets/img/BG6eT8i.png',  // ✓
    escama_brilhante: 'assets/img/FKvYzZ3.png',  // ✓
    chifre_cervo:     'assets/img/I41gtiJ.png',  // ✓
    chifre_ancestral: 'assets/img/8kPnUtX.png',  // ✓
    garra_onca:       'assets/img/TLwSsmn.png',  // ✓
    garra_lendaria:   'assets/img/8yK7V89.png',  // ✓
    gorro_saci:       'assets/img/5KCdWWZ.png',  // ✓
    amuleto_saci:     'assets/img/wZNdnfe.png',  // ✓

    // ---- Ato 2 ----
    pelo_tamandua:      'assets/img/nkvQ3EG.png',  // ✓
    garra_tamandua:     'assets/img/g8MZYeu.png',  // ✓
    couro_anta:         'assets/img/WDIf5e7.png',  // ✓
    chifre_anta:        'assets/img/DUAD1UB.png',  // ✓
    cera_queixada:      'assets/img/lp2iykt.png',  // ✓
    presa_queixada:     'assets/img/yi9oRFy.png',  // ✓
    escama_sucuri:      'assets/img/ITchbmQ.png',  // ✓
    pele_sucuri:        'assets/img/TQAUp0L.png',  // ✓
    pelo_mapinguari:    'assets/img/Mgy0IG8.png',  // ✓
    amuleto_mapinguari: 'assets/img/grxwdL7.png',  // ✓
    semente_vento: 'assets/img/iGSbGX6.png',

    // ---- Ato 3 ----
    escama_piranha:  'assets/img/kgoUTpU.png',  // ✓
    dente_piranha:   'assets/img/3zk4fmC.png',  // ✓
    pelo_lontra:     'assets/img/kI3a2zX.png',  // ✓
    garra_lontra:    'assets/img/kNdKrkP.png',  // ✓
    pelo_ariranha:   'assets/img/zCM98NX.png',  // ✓
    dente_ariranha:  'assets/img/EdSUqjg.png',  // ✓
    escama_pirarucu: 'assets/img/XpUjh4G.png',  // ✓
    lingua_pirarucu: 'assets/img/DRTmmiT.png',  // ✓
    joia_iara:       'assets/img/j2zjNYG.png',  // ✓
    amuleto_iara:    'assets/img/1Au85vR.png',  // ✓

    // ---- Ato 4 ----
    pele_cascavel:     'assets/img/l8tPijz.png',  // ✓
    chocalho_cascavel: 'assets/img/HpZIXLn.png',  // ✓
    anel_coral:        'assets/img/ecZV4QI.png',  // ✓
    veneno_coral:      'assets/img/ItUix5K.png',  // ✓
    pele_jararaca:     'assets/img/hOJwfmd.png',  // ✓
    presa_jararaca:    'assets/img/4MBzwuX.png',  // ✓
    casco_tartaruga:   'assets/img/O4HKJzr.png',  // ✓
    ovo_tartaruga:     'assets/img/4Rtovom.png',  // ✓
    escama_boitata:    'assets/img/9NBxzxu.png',  // ✓
    amuleto_boitata:   'assets/img/cBaWgUV.png',  // ✓

    // ---- Ato 5 ----
    chifre_bode:     'assets/img/PEUng6v.png',  // ✓
    pelo_bode:       'assets/img/K1iK21s.png',  // ✓
    la_carneiro:     'assets/img/RDgvubw.png',  // ✓
    chifre_carneiro: 'assets/img/akmk5Rc.png',  // ✓
    crina_cavalo:    'assets/img/4YV8EKn.png',  // ✓
    casco_cavalo:    'assets/img/ZowdhMC.png',  // ✓
    chifre_touro:    'assets/img/YRtPJ8l.png',  // ✓
    couro_touro:     'assets/img/gZeLGoE.png',  // ✓
    ferradura_mula:  'assets/img/j0KDfvl.png',  // ✓
    amuleto_mula:    'assets/img/NCSB2In.png',  // ✓

    // ---- Ato 6 ----
    pena_urubu:      'assets/img/rXrxotX.png',  // ✓
    bico_urubu:      'assets/img/5taPpjh.png',  // ✓
    pena_carcara:    'assets/img/WZ6M71Z.png',  // ✓
    garra_carcara:   'assets/img/mnVsZ8c.png',  // ✓
    placa_tatu:      'assets/img/PWN8WJN.png',  // ✓
    garra_tatu:      'assets/img/0GVyG4N.png',  // ✓
    pelo_lobo_guara: 'assets/img/SACZHLY.png',  // ✓
    presa_lobo_guara:'assets/img/4xBtg0m.png',  // ✓
    osso_corpo_seco: 'assets/img/yCGLbk6.png',  // ✓
    amuleto_corpo_seco: 'assets/img/nbWin30.png', // ✓

    // ---- Ato 7 ----
    pelo_cachorro_mato: 'assets/img/CzuZlmm.png',  // ✓
    presa_cachorro_mato:'assets/img/OKvf39t.png',  // ✓
    cauda_raposa:       'assets/img/VA8rW74.png',  // ✓
    pelo_raposa:        'assets/img/whEu4si.png',  // ✓
    mascara_guaxinim:   'assets/img/hpcbhjV.png',  // ✓
    garra_guaxinim:     'assets/img/vlxB7Zf.png',  // ✓
    pelo_jaguatirica:   'assets/img/PJpgkA5.png',  // ✓
    garra_jaguatirica:  'assets/img/BJbRLkT.png',  // ✓
    pelo_lobisomem:     'assets/img/Q6GTFIi.png',  // ✓
    amuleto_lobisomem:  'assets/img/SdrNTgW.png',  // ✓

    // ---- Ato 8 ----
    asa_morcego:    'assets/img/ZGi0F9K.png',  // ✓
    presa_morcego:  'assets/img/rlTYIxR.png',  // ✓
    pena_coruja:    'assets/img/5vpxoKa.png',  // ✓
    olho_coruja:    'assets/img/Y7A1wW9.png',  // ✓
    pele_sapo:      'assets/img/Oug9mNH.png',  // ✓
    veneno_sapo:    'assets/img/1AZH1rO.png',  // ✓
    pena_seriema:   'assets/img/udfo4lA.png',  // ✓
    bico_seriema:   'assets/img/2Pu8FLf.png',  // ✓
    caldeirao_cuca: 'assets/img/D73xfFj.png',  // ✓
    amuleto_cuca:   'assets/img/MZqecGu.png',  // ✓

    // ---- Ato 9 ----
    escama_tucunare:  'assets/img/ATGdiol.png',  // ✓
    dente_tucunare:   'assets/img/mnVsZ8c.png',  // ✓
    escama_piraiba:   'assets/img/ow8TFQ9.png',  // ✓
    lingua_piraiba:   'assets/img/TNMkNZH.png',  // ✓
    escama_dourada:   'assets/img/oJEjSCR.png',  // ✓
    barbatana_dourada:'assets/img/M0yxEz8.png',  // ✓
    couro_peixe_boi:  'assets/img/hMxADzR.png',  // ✓
    osso_peixe_boi:   'assets/img/wpLp3Fz.png',  // ✓
    flor_boto:        'assets/img/VjU6qOb.png',  // ✓
    amuleto_boto:     'assets/img/60PhZcr.png',  // ✓

    // ---- Ato 10 ----
    chifre_bufalo: 'assets/img/81JTkR3.png',  // ✓
    couro_bufalo:  'assets/img/ZNeUIi9.png',  // ✓
    sino_vaca:     'assets/img/eC6RONh.png',  // ✓
    chifre_vaca:   'assets/img/8mLj2H3.png',  // ✓
    chifre_cabra:  'assets/img/2Ef2uzL.png',  // ✓
    pelo_cabra:    'assets/img/jZuInjs.png',  // ✓
    corcova_zebu:  'assets/img/ricPmaF.png',  // ✓
    chifre_zebu:   'assets/img/QdR6ZbI.png',  // ✓
    chifre_boi:    'assets/img/HaNOyts.png',  // ✓
    amuleto_boi:   'assets/img/GhVUlJ8.png',  // ✓

    // ---- Ato 11 ----
    pelo_gato_mato:  'assets/img/KKWzAjN.png',  // ✓
    garra_gato_mato: 'assets/img/OVzXdR7.png',  // ✓
    asa_mariposa:    'assets/img/tVh2HIp.png',  // ✓
    po_mariposa:     'assets/img/eHR7wl4.png',  // ✓
    mascara_quati:   'assets/img/u3u0t9f.png',  // ✓
    cauda_quati:     'assets/img/4YSOwAo.png',  // ✓
    pelo_sucuarana:  'assets/img/VxUQeoh.png',  // ✓
    garra_sucuarana: 'assets/img/baOFA8X.png',  // ✓
    raio_lunar:      'assets/img/rRMX5zO.png',  // ✓
    amuleto_jaci:    'assets/img/Ugx2s1z.png',  // ✓

    // ---- Ato 12 ----
    pena_gaviao:  'assets/img/uKsKkCO.png',  // ✓
    garra_gaviao: 'assets/img/pAcExMf.png',  // ✓
    pena_falcao:  'assets/img/e0Jl4m6.png',  // ✓
    garra_falcao: 'assets/img/OVzXdR7.png',  // ✓
    pena_urutau:  'assets/img/RJ5R30X.png',  // ✓
    olho_urutau:  'assets/img/MXv4iR4.png',  // ✓
    pena_aguia:   'assets/img/Voa3glg.png',  // ✓
    garra_aguia:  'assets/img/mnVsZ8c.png',  // ✓
    coroa_solar:  'assets/img/eU5rrOA.png',  // ✓
    amuleto_guaraci: 'assets/img/rRwaKTH.png', // ✓

    // ---- Ato 13 ----
    fragmento_abismo: 'assets/img/mEsrwkS.png',  // ✓
    essencia_anhanga: 'assets/img/cfBkyLL.png',  // ✓

    // ---- V10.80 — NOVOS (vazios → usa emoji) ----
    coracao_vazio:    '',  // ⬜ 🖤
    essencia_sombria: '',  // ⬜ 🌑
    nucleo_abismo:    '',  // ⬜ 💀
    fragmento_teju:   'assets/img/KZLVehp.png',  // ⬜ 🔥 (ver A_EVENTO)
    fragmento_mboi:   'assets/img/UbqoKLo.png',  // ⬜ 💧 (ver A_EVENTO)
    fragmento_monai:  'assets/img/tsb1S32.png',  // ⬜ 🌪️ (ver A_EVENTO)
    fragmento_jasy:   'assets/img/eHA6G7Y.png',  // ⬜ ☀️ (ver A_EVENTO)
    fragmento_kurupi: 'assets/img/lZUTJtt.png',  // ⬜ 🌱 (ver A_EVENTO)
    fragmento_aoao:   'assets/img/kFp1ZU4.png',  // ⬜ 🐾 (ver A_EVENTO)
    fragmento_luison: 'assets/img/khrbQlR.png',  // ⬜ 🌑 (ver A_EVENTO)
};


// ================================================================
// 🎉 A_EVENTO — Bosses + Armas + Fragmentos (EVENTO_SPRITES)
// ================================================================
const A_EVENTO = {
    // ---- Bosses do Evento ----
    teju_jagua:  'assets/img/0atgaFe.gif',  // ✓
    mboi_tui:    'assets/img/69aaS7o.gif',  // ✓
    monai:       'assets/img/iJl1nlQ.gif',  // ✓
    jasy_jatere: 'assets/img/sAeJs3R.gif',  // ✓
    kurupi:      'assets/img/gMVyzEk.gif',  // ✓
    ao_ao:       'assets/img/CxdJ0y5.gif',  // ✓
    luison:      'assets/img/PRdbFLR.gif',  // ✓
    pesadelo:    'assets/img/L43Dzl2.gif',  // ✓

    // ---- Armas do Evento (27) ----
    arma_teju_tacape:   'assets/img/lLVprTE.png',  // ✓
    arma_teju_flecha:   'assets/img/zuBrBm1.png',  // ✓
    arma_teju_cajado:   'assets/img/Z5fZdzT.png',  // ✓
    arma_mboi_tacape:   'assets/img/yG0vaOB.png',  // ✓
    arma_mboi_flecha:   'assets/img/quiGqux.png',  // ✓
    arma_mboi_cajado:   'assets/img/TmWTowF.png',  // ✓
    arma_monai_tacape:  'assets/img/6wI2Ctu.png',  // ✓
    arma_monai_flecha:  'assets/img/AtwwLRj.png',  // ✓
    arma_monai_cajado:  'assets/img/yIazf0k.png',  // ✓
    arma_jasy_tacape:   'assets/img/JiE579L.png',  // ✓
    arma_jasy_flecha:   'assets/img/VY6BuM3.png',  // ✓
    arma_jasy_cajado:   'assets/img/t3gPgqF.png',  // ✓
    arma_kurupi_tacape: 'assets/img/OfTmKyD.png',  // ✓
    arma_kurupi_flecha: 'assets/img/PICIZDe.png',  // ✓
    arma_kurupi_cajado: 'assets/img/S55ogba.png',  // ✓
    arma_aoao_tacape:   'assets/img/vcd54H6.png',  // ✓
    arma_aoao_flecha:   'assets/img/Hb9fKsR.png',  // ✓
    arma_aoao_cajado:   'assets/img/BVMs4O9.png',  // ✓
    arma_luison_tacape: 'assets/img/3gfyDqQ.png',  // ✓
    arma_luison_flecha: 'assets/img/xmJQr2B.png',  // ✓
    arma_luison_cajado: 'assets/img/IUL7382.png',  // ✓
    arma_pesadelo_tacape: 'assets/img/arma-pesadelo-tacape.png',  // ✓ v337
    arma_pesadelo_flecha: 'assets/img/arma-pesadelo-flecha.png',  // ✓ v337
    arma_pesadelo_cajado: 'assets/img/arma-pesadelo-cajado.png',  // ✓ v337
    arma_lampiao_tacape: 'assets/img/jjgVWxa.png',  // ✓ peixeira do cangaço
    arma_lampiao_flecha: 'assets/img/arma-lampiao-flecha.png',  // ✓ v337
    arma_lampiao_cajado: 'assets/img/arma-lampiao-cajado.png',  // ✓ v337

    // ---- Fragmentos Divinos (7) ----
    fragmento_teju:   'assets/img/KZLVehp.png',  // ✓
    fragmento_mboi:   'assets/img/UbqoKLo.png',  // ✓
    fragmento_monai:  'assets/img/tsb1S32.png',  // ✓
    fragmento_jasy:   'assets/img/eHA6G7Y.png',  // ✓
    fragmento_kurupi: 'assets/img/lZUTJtt.png',  // ✓
    fragmento_aoao:   'assets/img/kFp1ZU4.png',  // ✓
    fragmento_luison: 'assets/img/khrbQlR.png',  // ✓
};


// ================================================================
// 🛠️ A_RAID_CRAFT_WEAPONS — Ícones das 27 armas de craft da raid
// ----------------------------------------------------------------
// v337: as armas que entraram na Forja no v335 têm id de craft
// (tacape_teju, flecha_luison...) diferente do id de evento
// (arma_teju_tacape...), então getWeaponIcon não achava sprite e
// caía no emoji genérico do tipo. Este mapa liga id de craft ->
// sprite temático do boss (21 reaproveitados de A_EVENTO, que já
// existiam no projeto; Pesadelo 3 + Lampião flecha/cajado novos).
// O aplicador abaixo grava em STORY_WEAPON_SPRITES e no .sprite
// do item em STORY_WEAPONS (registrado pelo raid.js no v335).
// ================================================================
const A_RAID_CRAFT_WEAPONS = {
    tacape_teju: A_EVENTO.arma_teju_tacape, flecha_teju: A_EVENTO.arma_teju_flecha, cajado_teju: A_EVENTO.arma_teju_cajado,
    tacape_mboi: A_EVENTO.arma_mboi_tacape, flecha_mboi: A_EVENTO.arma_mboi_flecha, cajado_mboi: A_EVENTO.arma_mboi_cajado,
    tacape_monai: A_EVENTO.arma_monai_tacape, flecha_monai: A_EVENTO.arma_monai_flecha, cajado_monai: A_EVENTO.arma_monai_cajado,
    tacape_jasy: A_EVENTO.arma_jasy_tacape, flecha_jasy: A_EVENTO.arma_jasy_flecha, cajado_jasy: A_EVENTO.arma_jasy_cajado,
    tacape_kurupi: A_EVENTO.arma_kurupi_tacape, flecha_kurupi: A_EVENTO.arma_kurupi_flecha, cajado_kurupi: A_EVENTO.arma_kurupi_cajado,
    tacape_aoao: A_EVENTO.arma_aoao_tacape, flecha_aoao: A_EVENTO.arma_aoao_flecha, cajado_aoao: A_EVENTO.arma_aoao_cajado,
    tacape_luison: A_EVENTO.arma_luison_tacape, flecha_luison: A_EVENTO.arma_luison_flecha, cajado_luison: A_EVENTO.arma_luison_cajado,
    tacape_pesadelo: A_EVENTO.arma_pesadelo_tacape, flecha_pesadelo: A_EVENTO.arma_pesadelo_flecha, cajado_pesadelo: A_EVENTO.arma_pesadelo_cajado,
    tacape_lampiao: A_EVENTO.arma_lampiao_tacape, flecha_lampiao: A_EVENTO.arma_lampiao_flecha, cajado_lampiao: A_EVENTO.arma_lampiao_cajado,
};
window.A_RAID_CRAFT_WEAPONS = A_RAID_CRAFT_WEAPONS;

// ================================================================
// ⚔️ A_RAID_ASSETS — Chefes, habilidades e equipamentos das Raids
// ----------------------------------------------------------------
// Sprites vazios usam os emojis configurados aqui como fallback.
// Sons aceitam uma chave existente em A_SFX ou uma URL/caminho.
// ================================================================
const A_RAID_ASSETS = {
    bosses: {
        cobra_norato:      { sprite: 'assets/img/3payBIK.gif', emoji: '🐍' },
        cabeca_cuia:       { sprite: 'assets/img/btYl0rM.gif', emoji: '🏺' },
        besta_fera:        { sprite: 'assets/img/9g8PrXW.gif', emoji: '🐗' },
        pombero:           { sprite: 'assets/img/2uZJgtD.gif', emoji: '🌿' },
        minhocao_pantanal: { sprite: 'assets/img/1XqeIii.gif', emoji: '🐉' },
        minuano:           { sprite: 'assets/img/NxWduZB.gif', emoji: '🌬️' },
        guajara:           { sprite: 'assets/img/1UY6U3A.gif', emoji: '🦀' },
        lampiao:           { sprite: 'assets/img/IGuB1mp.gif', emoji: '🤠' },
    },
    skills: {
        norato_correnteza: { sprite: '', emoji: '🌊', sound: 'iara1' },
        norato_redemoinho: { sprite: '', emoji: '🌀', sound: 'iara2' },
        cuia_fenda:        { sprite: '', emoji: '🔥', sound: 'urro' },
        cuia_turbilhao:    { sprite: '', emoji: '🌪️', sound: 'splash' },
        besta_varredura:   { sprite: '', emoji: '🌵', sound: 'urro' },
        besta_investida:   { sprite: '', emoji: '💥', sound: 'bote' },
        pombero_assobio:   { sprite: 'assets/img/icone-assobio-pombero.png', emoji: '🍃', sound: 'asas' },
        pombero_raizes:    { sprite: '', emoji: '🌱', sound: 'garras' },
        minhocao_cheia:    { sprite: '', emoji: '🌊', sound: 'splash' },
        minhocao_fundo:    { sprite: '', emoji: '🪨', sound: 'bote' },
        minuano_frente:    { sprite: '', emoji: '❄️', sound: 'asas' },
        minuano_geada:     { sprite: '', emoji: '🌨️', sound: 'minoa2' },
        guajara_mare:      { sprite: '', emoji: '🌊', sound: 'splash' },
        guajara_voragem:   { sprite: '', emoji: '🌀', sound: 'iara2' },
        lampiao_tiro:      { sprite: '', emoji: '🔫', sound: 'bote' },
        lampiao_peixeira:  { sprite: 'assets/img/jjgVWxa.png', emoji: '🔪', sound: 'bote' },
    },
    // 🔮 Invocações (aliados do chefe). Sprite vazio usa o emoji.
    summons: {
        pombero_cabure: { sprite: 'assets/img/2j6GUqw.gif', emoji: '🦉' },
    },
    weapons: {
        raid_cobra_norato_tacape: 'assets/img/hzZfkA7.png', raid_cobra_norato_flecha: 'assets/img/G0EFliK.png', raid_cobra_norato_cajado: 'assets/img/XrAqHbY.png',
        raid_cabeca_cuia_tacape: 'assets/img/frMT8BW.png', raid_cabeca_cuia_flecha: 'assets/img/0Fo4LQA.png', raid_cabeca_cuia_cajado: 'assets/img/wmr6YeR.png',
        raid_besta_fera_tacape: 'assets/img/MtCp0sK.png', raid_besta_fera_flecha: 'assets/img/GDzZO1f.png', raid_besta_fera_cajado: 'assets/img/XngcSjx.png',
        raid_pombero_tacape: 'assets/img/Q6gqShy.png', raid_pombero_flecha: 'assets/img/0Lch2xX.png', raid_pombero_cajado: 'assets/img/dkqn197.png',
        raid_minhocao_pantanal_tacape: 'assets/img/PA8Brlb.png', raid_minhocao_pantanal_flecha: 'assets/img/7FtWwqe.png', raid_minhocao_pantanal_cajado: 'assets/img/lzfRf3d.png',
        raid_minuano_tacape: 'assets/img/dhuOCzv.png', raid_minuano_flecha: 'assets/img/DgYf48H.png', raid_minuano_cajado: 'assets/img/F6kSc9f.png',
        raid_guajara_tacape: 'assets/img/plDmA0K.png', raid_guajara_flecha: 'assets/img/S0Wb5BJ.png', raid_guajara_cajado: 'assets/img/gNQ2ah6.png',
        raid_lampiao_tacape: 'assets/img/jjgVWxa.png', raid_lampiao_flecha: 'assets/img/arma-lampiao-flecha.png', raid_lampiao_cajado: 'assets/img/arma-lampiao-cajado.png',
    },
    amulets: {
        raid_cobra_norato_amuleto: 'assets/img/OgT1407.png',
        raid_cabeca_cuia_amuleto: 'assets/img/fcCvR2s.png',
        raid_besta_fera_amuleto: 'assets/img/MSAIZVn.png',
        raid_pombero_amuleto: 'assets/img/URmk2i8.png',
        raid_minhocao_pantanal_amuleto: 'assets/img/gIcTGes.png',
        raid_minuano_amuleto: 'assets/img/MsnHrqO.png',
        raid_guajara_amuleto: 'assets/img/u8COBgP.png',
        raid_lampiao_amuleto: '',
    },
};
window.A_RAID_ASSETS = A_RAID_ASSETS;

// ================================================================
// 🎬 A_BRAVELY — GIFs dos PAs dos heróis novos
// -----------------------------------------------------------------
// Vazios → usam fallback por arquétipo (BRAVELY_TUPA/SUME/CAIPORA)
// ================================================================
const A_BRAVELY = {
    Kanarott:         'assets/img/pa-kanarott.webp',  // ✓ PA novo
    'Juruá':          'assets/img/pa-jurua.webp',  // ✓ PA novo
    'Bicho Folharal': 'assets/img/pa-bicho-folharal.webp',  // ✓ PA novo
    Eru:              'assets/img/pa-eru.webp',  // ✓ PA novo
    Teperesik:        'assets/img/pa-teperesik.webp',  // ✓ PA novo
    'Anduré':         'assets/img/pa-andure.webp',  // ✓ PA novo
    'Pajé Anhanguera':'assets/img/pa-paje-anhanguera.webp',  // ✓ PA novo
    'Mãe da Mata':    'assets/img/pa-mae-da-mata.webp',  // ✓ PA novo
    Araci:            'assets/img/pa-araci.webp',  // ✓ PA novo
    "Tapyra'yawara":  'assets/img/pa-tapyrayawara.webp',  // ✓ PA novo
    'Curupira':       'assets/img/pa-curupira.webp',  // ✓ PA novo
    'Kianumanka-Manã':'assets/img/pa-kianumanka.webp',  // ✓ PA novo
    'Anhanga-Mirim':  'assets/img/pa-anhanga-mirim.webp',  // ✓ PA novo
    'Matinta Pereira':'assets/img/pa-matinta-pereira.webp',  // ✓ PA novo
    'Naiá':           'assets/img/pa-naia.webp',  // ✓ PA novo
    'Kuatí':          'assets/img/pa-kuati.webp',  // ✓ PA novo
    "Caboclo d'Água": 'assets/img/pa-caboclo-dagua.webp',  // ✓ PA novo
    'Tupinambá':      'assets/img/pa-tupinamba.webp',  // ✓ PA novo
    'Mbaraká':        'assets/img/pa-mbaraka.webp',  // ✓ PA novo
    'Mãe-do-Ouro':    'assets/img/pa-mae-do-ouro.webp',  // ✓ PA novo
    'Pajé-Açu':       'assets/img/pa-paje-acu.webp',  // ✓ PA novo
    'Negrinho do Pastoreio': 'assets/img/pa-negrinho-do-pastoreio.webp',  // ✓ PA novo
    'Rudá':           'assets/img/pa-ruda.webp',  // ✓ PA novo
    Abya:             'assets/img/pa-abya.webp',  // ✓ PA novo
};


// ================================================================
// 🖼️ A_HERO_PA_IMAGES — Imagens reais do PA (opcional)
// ================================================================
// Vazio = o painel "?" da Oca desenha o mini-grid da área do PA.
// NUNCA preencher com sprite/skin do herói (skin-samauma-*): imagem
// aqui SUBSTITUI o grid no painel. Skin mora só em A_SKINS acima.
// (v330: Juruá, Bicho Folharal, Anduré, Mãe da Mata e Pajé
// Anhanguera estavam com a skin Samaúma aqui e o "?" mostrava a
// skin em vez do grid de PA.)

const A_HERO_PA_IMAGES = {
    Tupa: '', Sume: '', Caipora: '',
    Kanarott: '', 'Juruá': '', 'Bicho Folharal': '', Eru: '', Teperesik: '',
    'Anduré': '', 'Mãe da Mata': '', 'Pajé Anhanguera': '', Araci: '',
    "Tapyra'yawara": '',
};

const A_STORY_FX = {
    spike_burst: 'assets/img/tJ3dO1s.png',
    spike_roll: 'assets/img/QttcQrj.png',
    jaw_snap: 'assets/img/xSvWvNx.png',
    tail_whip: 'assets/img/KkzGAY1.png',
    antler_charge: 'assets/img/jSLWgto.png',
    hoof_stomp: 'assets/img/bbViaiw.png',
    pounce_arc: 'assets/img/r3KQ85p.png',
    claw_slash: 'assets/img/r3KQ85p.png',
    fang_bite: 'assets/img/LGPJ1nD.png',
    wing_gust: 'assets/img/ZLoFtuS.png',
    peck_beak: 'assets/img/7DnDATC.png',
    coil_wrap: 'assets/img/CR7b6qJ.png',
    sting_venom: 'assets/img/WDr1mko.png',
    splash_wave: 'assets/img/s6lL5PM.png',
    fin_slash: 'assets/img/HbejI8O.png',
    ground_crack: 'assets/img/vKBQ0EW.png',
    shockwave: 'assets/img/ASN5fHQ.png',
    fog_cloud: 'assets/img/VKFJ2j6.png',
    swarm_cloud: 'assets/img/9btzF9A.png',
    heal_orb: 'assets/img/bD8E4Z2.png',
    element_pulse: 'assets/img/9Zxsavx.png',
    flame_short: 'assets/img/V1MTCcM.png',
    impact: 'assets/img/JRRftVF.png',
    heavy_slash: 'assets/img/pHVNBWZ.png',
};

const A_SEMENTE_VENTO = {
    sprite: 'assets/img/iGSbGX6.png',
    button: 'assets/img/l3S6ixw.png',
};

const A_STORY_ASSETS = {
    anhangaImage: 'https://i.ibb.co/cSr7cZG2/anhanga.png',
};

const A_INTRO_ASSETS = {
    logo: 'assets/img/LbVLpE8.png',
    devWide: 'dev16.jpg',
    devMobile: 'dev9.jpg',
    videoWide: 'intro16.mp4',
    videoMobile: 'intro9.mp4',
};

const A_EXPLORATION_BGM = {
    aldeia: 'faldeia.mp3',
    menu: 'fmenu.wav',
};

const A_ALDEIA_MOBILE_BACKGROUND = 'assets/img/OtQ6odm.png';

const A_RAID_SPRITES = {
    tacape_lampiao: 'assets/img/jjgVWxa.png',
    flecha_lampiao: 'assets/img/arma-lampiao-flecha.png',
    cajado_lampiao: 'assets/img/arma-lampiao-cajado.png',
};

const A_RAID_TEMA_SPRITES = {
    curupira: 'assets/img/OOwIHgB.gif',
    natal: 'assets/img/8yfJYHW.gif',
};


// ================================================================
// 🔊 A_SFX — Sons curtos (via CUSTOM_SFX)
// -----------------------------------------------------------------
// Valores atuais são NOMES DE ARQUIVO (não URLs).
// Você pode colocar caminho local ("meus_sons/x.mp3") ou URL.
// Aliases (boto_skill2 = iara2) são tratados separadamente:
// customizar "boto_skill2" NÃO afeta "iara2".
// ================================================================
const A_SFX = {
    // ---- Combate ----
    skill1:  'dramatic-synth-echo-43970.mp3',  // ✓
    atkg:    'atkg.mp3',                       // ✓
    atkm:    'atkm.mp3',                       // ✓
    atka:    'atka.mp3',                       // ✓
    click:   'click.mp3',                      // ✓
    garras:  'garras.mp3',                     // ✓
    bote:    'bote.mp3',                       // ✓
    chifre:  'chifre.mp3',                     // ✓
    coice:   'coice.mp3',                      // ✓
    splash:  'splash.mp3',                     // ✓
    felino:  'felino.mp3',                     // ✓
    asas:    'asas.mp3',                       // ✓
    aguia:   'aguia.mp3',                      // ✓
    mariposa:'mariposa.mp3',                   // ✓
    rosnado: 'rosnado.mp3',                    // ✓
    urro:    'urro.mp3',                       // ✓
    chocalho:'chocalho.mp3',                   // ✓
    horse:   'horse.mp3',                      // ✓

    // ---- Habilidades de boss (base) ----
    saci1:   'saci1.mp3',                      // ✓
    saci:    'saci.mp3',                       // ✓
    iara1:   'iara1.mp3',                      // ✓
    iara2:   'iara2.mp3',                      // ✓
    minoa1:  'minoa1.mp3',                     // ✓
    minoa2:  'minoa2.mp3',                     // ✓
    cucask1: 'cucask1.mp3',                    // ✓
    cucask2: 'cucask2.mp3',                    // ✓
    boto_skill1: 'boto_skill1.mp3',            // ✓
    boto_skill2: 'iara2.mp3',                  // ✓ (alias)
    boi_skill1:  'boi_skill1.mp3',             // ✓
    boi_skill2:  'boi_skill2.mp3',             // ✓
    jaci_skill1: 'saci1.mp3',                  // ✓ (alias)
    jaci_skill2: 'jaciskill2.mp3',             // ✓
    guaraci_skill1: 'dramatic-synth-echo-43970.mp3', // ✓ (alias)
    guaraci_skill2: 'guaraciskill2.mp3',       // ✓
    anhanga_skill1: 'dramatic-synth-echo-43970.mp3', // ✓ (alias)
    anhanga_skill2: 'cucask2.mp3',             // ✓ (alias)

    // ---- Fim / UI ----
    win:      'win.mp3',                       // ✓
    gameover: 'gameover.mp3',                  // ✓
    purificacao: 'purificacao.mp3',            // ✓
    forja:    'forja.mp3',                     // ✓
    coin:     'coin.mp3',                      // ✓ (v313: compras)
    up:       'up.mp3',                        // ✓ (v318: upgrade de herói)
    intro:    'intro.mp3',                     // ✓
};


// ================================================================
// 🎵 A_BGM — Temas de boss (mutação de sfx[k].src)
// ================================================================
const A_BGM = {
    bgm:             'fundoboss.mp3',           // ✓
    sacitema:        'sacitema.mp3',            // ✓
    mapinguaritema:  'mapinguariteme.mp3',      // ✓
    boitatatema:     'boitatatema.mp3',         // ✓
    iaratema:        'iarateme.mp3',            // ✓
    mulatema:        'mulasemcabeca.mp3',       // ✓
    corposecotema:   'corposeco.mp3',           // ✓
    lobisomemtema:   'lobisomem.mp3',           // ✓
    cucatema:        'cuca.mp3',                // ✓
    bototema:        'boto.mp3',                // ✓
    boitema:         'boi.mp3',                 // ✓
    jacitema:        'jaci.mp3',                // ✓
    guaracitema:     'guaraci.mp3',             // ✓
    anhangatema:     'anhanga.mp3',             // ✓
};


// ================================================================
// A_EMOJIS — MAPA DE SUBSTITUIÇÃO DE EMOJIS POR SPRITE
// ----------------------------------------------------------------
// USO:  A_EMOJIS['🌎'] = 'https://.../icone-nacoes.png';
//       Onde o código chama getAssetEmojiHTML('🌎'), sai o <img>.
//       Valor vazio '' (padrão) = mantém o emoji original.
//
// ⚠️ As chaves abaixo já existem todas com ''. Elas formam o catálogo
//    que o getAssetEmojiHTML consulta — se um emoji não estiver aqui,
//    ele NUNCA será substituído, mesmo que você adicione a chave depois.
//    Ao criar emojis novos no jogo, adicione-os a estes grupos.
//
// 📌 A substituição acontece em DOIS caminhos:
//    1) Onde o código chama getAssetEmojiHTML() (Aldeia, Conhecimento, Ajuda).
//    2) EM TODAS AS OUTRAS TELAS pela varredura automática do fim deste
//       arquivo (iniciarEmojisGlobais). Ela troca qualquer emoji que
//       tenha URL em A_EMOJIS_SPRITES — inclusive títulos de tela.
//       Para desligar essa varredura: A_EMOJIS_GLOBAIS_ATIVO = false.
//
// ⚠️ Use PNG quadrado com fundo transparente. NÃO aponte para
//    screenshots da tela: eles são espremidos no tamanho do ícone.
//
// 🆕 V10.81 — Varredura completa (07/11): 7 emojis usados no jogo
//    estavam FORA do catálogo (☠️ 🌈 🌬️ 💜 🛠️ 🦀 🧶 — drops e telas
//    de Raid). Já foram adicionados abaixo, no fim de cada grupo.
// ================================================================
const A_EMOJIS = {};
[
    // Navegação, tempo e estado
    '↔|↗|◀|▶|▶️|⏰|⏱|⏳|⏸️|🔄|🔆|🔇|🔊|🔍|🔔|🚪|🚶|🚀|💾',
    // Alertas, controles e símbolos
    '♻️|⚖️|⚗️|⚙️|⚠️|⚪|⚫|⛔|✅|✔|❌|❓|➕|⬆️|⬜|🆕|🆘|🚧|🚨|🚫|❤️|⭐',
    // Elementos, clima e natureza
    '☀️|☁️|☄️|⛈️|❄️|🌀|🌊|🌋|🌌|🌍|🌎|🌐|🌑|🌕|🌙|🌟|🌪️|🌫️|🌱|🌲|🌳|🌵|🌸|🌾|🌿|🍄|🍯|🕯️|🕳️|🕷️|🕸️|🗺️|🗿|🪨|🪶|🌈|🌬️',
    // Animais e criaturas
    '🐂|🐃|🐄|🐆|🐈|🐉|🐊|🐍|🐎|🐏|🐐|🐑|🐕|🐗|🐚|🐛|🐜|🐟|🐠|🐢|🐦|🐬|🐲|🐴|🐸|🐺|🐻|🐾|🐿️|🦅|🦇|🦉|🦊|🦋|🦌|🦏|🦔|🦛|🦜|🦝|🦥|🦦|🦭|🦴|🦷|🦀|👹|👺|👻|👾|😈|🙈|🥚',
    // Heróis, pessoas e relações
    '👁️|👅|👑|👣|👤|👥|🦸|🧙|🧙‍♀️|🧜‍♀️|🤝|💬',
    // Combate, magia e recompensas
    '⚔️|⚡|✨|💀|💊|💎|💔|💖|💚|💡|💧|💨|💫|💰|💸|🔥|🔮|🔴|🔵|🔷|🖤|🗡️|🛡️|🥇|🥈|🥉|🪄|🪓|🪙|🪬|🧿|☠️|💜',
    // Interface, mapas, itens e comunicação
    '⛩️|⛰️|⛺|🎁|🎉|🎒|🎓|🎖️|🎨|🎬|🎭|🎮|🎯|🎲|🎵|🏅|🏆|🏔️|🏘️|🏚️|🏛️|🏜️|🏞️|🏠|🏪|🏷️|🏹|🏺|📅|📆|📊|📋|📌|📒|📓|📔|📕|📖|📗|📘|📙|📚|📜|📝|📢|📦|📱|📸|📿|🔑|🔒|🔤|🔧|🔨|🖼️|🗂️|🗑️|🧠|🧣|🧪|🧭|🧲|🩹|🪞|🛒|🛠️|🧶|🟠|🟡|🟢|🟣|🟤|🟦|🟨|🟩|🟪|🟫',
    // Sazonais, temas e interface nova (mapeados aqui mesmo sem ícone ainda)
    '💗|🍃|🎈|🎆|💘|🇧🇷|🎄|🐰|🎊|🌸|🌷|🎺|🫧|🍂|🤠|🔪|🎩|🔫|🧍|💥|📍|🏁|🔶|🧜',
].forEach(group => {
    group.split('|').forEach(emoji => {
        A_EMOJIS[emoji] = '';
    });
});

// URLs de emoji são mantidas aqui; assets-emojis.js só preenche lacunas.
const A_EMOJIS_SPRITES = {
    '⏳': 'assets/img/ATHrjVR.png',
    '🔍': 'assets/img/A91jk8B.png',
    '🔔': 'assets/img/Pjn8ZfV.png',
    '💾': 'assets/img/1fBwYMZ.png',
    '♻️': 'assets/img/12PFW5I.png',
    '⚙️': 'assets/img/ZhRNrZt.png',
    '⚠️': 'assets/img/p1w8rbr.png',
    '✅': 'assets/img/f9OAlJd.png',
    '❌': 'assets/img/F72M8JW.png',
    '⬆️': 'assets/img/5dAVu7r.png',
    '🚨': 'assets/img/p1w8rbr.png',
    '🚫': 'assets/img/ADdK8fY.png',
    '⭐': 'assets/img/2sAWf9l.png',
    '🌎': 'assets/img/xHkPS6Y.png',
    '🌑': 'assets/img/TqmooRN.png',
    '🌪️': 'assets/img/f1iVHmr.png',
    '🗺️': 'assets/img/1XbKc43.png',
    '👑': 'assets/img/Ejd2WD1.png',
    '👤': 'assets/img/kGN9Nc2.png',
    '👥': 'assets/img/aGXYS03.png',
    '🦸': 'assets/img/sEHq1wH.png',
    '🧙‍♀️': 'assets/img/emoji-mago.png',
    '⚔️': 'assets/img/ez6BPlh.png',
    '✨': 'assets/img/ksXPDMa.png',
    '💀': 'assets/img/gsGOKMB.png',
    '🔥': 'assets/img/V1MTCcM.png',
    '🔮': 'assets/img/In94p8v.png',
    '🪄': 'assets/img/ektoPWs.png',
    '🪓': 'assets/img/JeMUGif.png',
    '🧿': 'assets/img/9BRRudo.png',
    '☠️': 'assets/img/gsGOKMB.png',
    '⛩️': 'assets/img/CE4tweu.png',
    '🎉': 'assets/img/xHkPS6Y.png',
    '🎒': 'assets/img/9p9bEqx.png',
    '🎖️': 'assets/img/hjkcQaX.png',
    '🎮': 'assets/img/4mQ21Ne.png',
    '🏅': 'assets/img/hjkcQaX.png',
    '🏆': 'assets/img/2OX9sYX.png',
    '🏚️': 'assets/img/0fanUU2.png',
    '🏛️': 'assets/img/F5cRhqX.png',
    '🏜️': 'assets/img/pTFfiKi.png',
    '🏠': 'assets/img/0fanUU2.png',
    '🏹': 'assets/img/6GlUJ3S.png',
    '🏺': 'assets/img/dtnbWnN.png',
    '📅': 'assets/img/Vbb4ZoZ.png',
    '📕': 'assets/img/CwEbMiO.png',
    '📖': 'assets/img/6RhjpOb.png',
    '📗': 'assets/img/51r8JZl.png',
    '📦': 'assets/img/YFdu3bf.png',
    '🔑': 'assets/img/Y4OvSQc.png',
    '🔒': 'assets/img/7udy5E7.png',
    // ---- Grupo A/B/C aprovado em 13/12/2026: direcionamento, ícones novos e criaturas ----
    '💰': 'assets/img/eot4lpq.png',
    '🪙': 'assets/img/LIfKWB8.png',
    '🎁': 'assets/img/a5t2pWl.png',
    '▶': 'assets/img/EFtaaXG.png',
    '▶️': 'assets/img/EFtaaXG.png',
    '🔄': 'assets/img/12PFW5I.png',
    '💎': 'assets/img/WAWqKeB.png',
    '🌟': 'assets/img/Rigf9eE.png',
    '🎯': 'assets/img/2IMTxPN.png',
    '🎓': 'assets/img/CLLlmsL.png',
    '❓': 'assets/img/YZvjiau.png',
    '💧': 'assets/img/HkngnNK.png',
    '⛰️': 'assets/img/mI0GiX5.png',
    '⛺': 'assets/img/419FdCx.png',
    '🧠': 'assets/img/RQn91EK.png',
    '📜': 'assets/img/RQn91EK.png',
    '👹': 'assets/img/emoji-ogro.png',
    '👾': 'assets/img/MNJszBU.png',
    '⚡': 'assets/img/emoji-impacto.png',
    '🛡️': 'assets/img/emoji-escudo.png',
    '💡': 'assets/img/emoji-dica.png',
    '🔨': 'assets/img/emoji-forja.png',
    '💬': 'assets/img/emoji-dialogo.png',
    '🛒': 'assets/img/emoji-loja.png',
    '📊': 'assets/img/emoji-atributos.png',
    '🎬': 'assets/img/emoji-animacoes.png',
    '🔊': 'assets/img/emoji-audio.png',
    '🚪': 'assets/img/emoji-sair.png',
    '🗑️': 'assets/img/emoji-descartar.png',
    '⏰': 'assets/img/emoji-tempo.png',
    '🎲': 'assets/img/emoji-dado.png',
    '🌀': 'assets/img/emoji-redemoinho.png',
    '❤️': 'assets/img/emoji-coracao.png',
    '💚': 'assets/img/emoji-coracao-verde.png',
    '🖤': 'assets/img/emoji-coracao-negro.png',
    '💔': 'assets/img/emoji-coracao-partido.png',
    '🥇': 'assets/img/emoji-medalha-ouro.png',
    '🥈': 'assets/img/emoji-medalha-prata.png',
    '🥉': 'assets/img/emoji-medalha-bronze.png',
    '🆕': 'assets/img/emoji-novidade.png',
    '📆': 'assets/img/emoji-calendario.png',
    '📍': 'assets/img/emoji-local.png',
    '🏁': 'assets/img/emoji-chegada.png',
    '🔶': 'assets/img/emoji-forma.png',
    '💥': 'assets/img/emoji-impacto.png',
    '🐍': 'assets/img/0dt6Jk2.gif',
    '🦅': 'assets/img/0KCW5k4.gif',
    '🐟': 'assets/img/KKOPhc5.gif',
    '🦉': 'assets/img/QQoBAVC.gif',
    '🐺': 'assets/img/f7KgIRB.gif',
    '🐆': 'assets/img/jN7AuyW.gif',
    '🐂': 'assets/img/YAGfZmd.gif',
    '🐑': 'assets/img/UlmnSrt.gif',
    '🦔': 'assets/img/vO5J9ft.gif',
    '🦦': 'assets/img/wOHYX2a.gif',
    '🐐': 'assets/img/vknDxdA.gif',
    '🦝': 'assets/img/pFcDvhd.gif',
    '🌊': 'assets/img/emoji-onda.png',
    '☀️': 'assets/img/xG9F4lW.png',
    '🌙': 'assets/img/RiNuyUX.png',
    '🌱': 'assets/img/emoji-broto.png',
    '🧙': 'assets/img/emoji-mago.png',
    '🐊': 'assets/img/oTZzXX2.gif',
    '🦌': 'assets/img/iH2bRRx.gif',
    '💨': 'assets/img/emoji-redemoinho.png',
    '🐜': 'assets/img/emoji-formiga.png',
    '🦛': 'assets/img/emoji-hipopotamo.png',
    '🐗': 'assets/img/0fsGkKs.gif',
    '🦥': 'assets/img/emoji-preguica.png',
    '🐠': 'assets/img/4dHWgkT.gif',
    '🐢': 'assets/img/wr0u1rt.gif',
    '🐏': 'assets/img/UlmnSrt.gif',
    '🐎': 'assets/img/Y8LuBY1.gif',
    '🐴': 'assets/img/Y8LuBY1.gif',
    '🐕': 'assets/img/easvBrN.gif',
    '🦊': 'assets/img/rwNleG8.gif',
    '🦇': 'assets/img/rC8e5DI.gif',
    '🐸': 'assets/img/LyWtqKO.gif',
    '🐦': 'assets/img/99uSnNa.gif',
    '🦭': 'assets/img/emoji-foca.png',
    '🐬': 'assets/img/Soc8uvn.gif',
    '🐃': 'assets/img/TX4UTzH.gif',
    '🐄': 'assets/img/ln3g7es.gif',
    '🐈': 'assets/img/adS0y5o.gif',
    '🦋': 'assets/img/WR5SQ3Z.gif',
    '🐉': 'assets/img/emoji-dragao.png',
    '🌳': 'assets/img/emoji-arvore.png',
    '🌋': 'assets/img/emoji-vulcao.png',
    '🌕': 'assets/img/RiNuyUX.png',
    '👻': 'assets/img/emoji-espirito.png',
    '🏔️': 'assets/img/mI0GiX5.png',
    '🕷️': 'assets/img/emoji-aranha.png',
    '🪞': 'assets/img/emoji-espelho.png',
    '🐚': 'assets/img/AeYbqVo.png',
    '🪶': 'assets/img/rXrxotX.png',
    '🦷': 'assets/img/yi9oRFy.png',
    '🐾': 'assets/img/TLwSsmn.png',
    '🦴': 'assets/img/yCGLbk6.png',
    '🧜‍♀️': 'assets/img/emoji-sereia.png',
    '🧜': 'assets/img/emoji-sereia.png',
    '🌿': 'assets/img/emoji-ervas.png',
    '🍄': 'assets/img/emoji-cogumelo.png',
    '🌲': 'assets/img/emoji-pinheiro.png',
};

// assets.js é soberano: assets-emojis.js é apenas legado e não preenche nem sobrescreve esta tabela.

// Aplica as substituições sobre o catálogo (chaves inexistentes são
// adicionadas, então um emoji novo também funciona).
Object.keys(A_EMOJIS_SPRITES).forEach(emoji => {
    const url = A_EMOJIS_SPRITES[emoji];
    if (url && String(url).trim() !== '') {
        A_EMOJIS[emoji] = String(url).trim();
    }
});

window.A_EMOJIS_SPRITES = A_EMOJIS_SPRITES;

// ================================================================
// 🌎 A_NACAO_* — Assets próprios de Nações (nacoes.js)
// ================================================================
const A_NACAO_SPRITES = {
    nacao_yucahu: 'assets/img/X2UY7TU.gif',
    nacao_atabey: 'assets/img/I5G3k9X.gif',
    nacao_juracan: 'assets/img/KLFzINl.gif',
    nacao_quetzalcoatl: 'assets/img/AcQkgO1.gif',
    nacao_tezcatlipoca: 'assets/img/BPObfz2.gif',
    nacao_huitzilopochtli: 'assets/img/C3kd9mB.gif',
    nacao_kukulkan: 'assets/img/V3XmBYU.gif',
    nacao_chaac: 'assets/img/uT6TKbb.gif',
    nacao_ixchel: 'assets/img/I5G3k9X.gif',
    nacao_illapa: 'assets/img/9ICAqQE.gif',
    nacao_mamaquilla: 'assets/img/u2JCJgU.gif',
    nacao_supay: 'assets/img/kg1U6nB.gif',
    nacao_antu: 'assets/img/9qt8HIv.gif',
    nacao_pillan: 'assets/img/LRRy8eM.gif',
    nacao_wekufe: 'assets/img/I1cQwNe.gif',
    nacao_bochica: 'assets/img/Y0pwmcj.gif',
    nacao_bachue: 'assets/img/YlGSDD8.gif',
    nacao_chibchacum: 'assets/img/ZrD5m4C.gif',
    nacao_maii: 'assets/img/Ot6f7hV.gif',
    nacao_spiderwoman: 'assets/img/arKbQji.gif',
    nacao_hashchelti: 'assets/img/H5kJgxj.gif',
    heroi_Abya: 'assets/img/3gom0Dy.gif',
    essencia_ancestral: 'assets/img/Rigf9eE.png',
};

const A_NACAO_EMOJIS = {
    nacao_yucahu: '🌱', nacao_atabey: '💧', nacao_juracan: '🌪️',
    nacao_quetzalcoatl: '🐍', nacao_tezcatlipoca: '🪞', nacao_huitzilopochtli: '☀️',
    nacao_kukulkan: '🐉', nacao_chaac: '⚡', nacao_ixchel: '🌙',
    nacao_illapa: '⛈️', nacao_mamaquilla: '🌕', nacao_supay: '💀',
    nacao_antu: '🔆', nacao_pillan: '🌋', nacao_wekufe: '👻',
    nacao_bochica: '🪄', nacao_bachue: '🌊', nacao_chibchacum: '🏔️',
    nacao_maii: '🐺', nacao_spiderwoman: '🕷️', nacao_hashchelti: '⭐',
    heroi_Abya: '🌎', essencia_ancestral: '🌎',
    fragmento_nacao_tainos: '🌊', fragmento_nacao_astecas: '🔥',
    fragmento_nacao_maias: '🏺', fragmento_nacao_incas: '☀️',
    fragmento_nacao_mapuches: '🌋', fragmento_nacao_chibchas: '🏔️',
    fragmento_nacao_navajos: '🌵',
    amuleto_nacao_tainos: '🐚', amuleto_nacao_astecas: '🪞',
    amuleto_nacao_maias: '🟢', amuleto_nacao_incas: '🥇',
    amuleto_nacao_mapuches: '🔥', amuleto_nacao_chibchas: '🎭',
    amuleto_nacao_navajos: '🪶',
};

const A_NACAO_WEAPONS = {
    arma_nacao_tainos_tacape: 'assets/img/jErejeH.png',
    arma_nacao_tainos_flecha: 'assets/img/fyTE2si.png',
    arma_nacao_tainos_cajado: 'assets/img/9rqMiYf.png',
    arma_nacao_astecas_tacape: 'assets/img/puIbGum.png',
    arma_nacao_astecas_flecha: 'assets/img/OjgXWc9.png',
    arma_nacao_astecas_cajado: 'assets/img/gQVADc9.png',
    arma_nacao_maias_tacape: 'assets/img/TrczXWd.png',
    arma_nacao_maias_flecha: 'assets/img/3Bt2XT6.png',
    arma_nacao_maias_cajado: 'assets/img/Y4g01dH.png',
    arma_nacao_incas_tacape: 'assets/img/WdogafC.png',
    arma_nacao_incas_flecha: 'assets/img/3vYTTye.png',
    arma_nacao_incas_cajado: 'assets/img/6yDdSKQ.png',
    arma_nacao_mapuches_tacape: 'assets/img/IhASPgP.png',
    arma_nacao_mapuches_flecha: 'assets/img/4P0uVY7.png',
    arma_nacao_mapuches_cajado: 'assets/img/qO3zx01.png',
    arma_nacao_chibchas_tacape: 'assets/img/OhKNR9r.png',
    arma_nacao_chibchas_flecha: 'assets/img/xVjn59A.png',
    arma_nacao_chibchas_cajado: 'assets/img/r0imITh.png',
    arma_nacao_navajos_tacape: 'assets/img/UAth7wr.png',
    arma_nacao_navajos_flecha: 'assets/img/qPURHtr.png',
    arma_nacao_navajos_cajado: 'assets/img/CyoKDTg.png',
};

const A_NACAO_AMULETS = {
    amuleto_nacao_tainos: 'assets/img/AeYbqVo.png',
    amuleto_nacao_astecas: 'assets/img/2jW3wj3.png',
    amuleto_nacao_maias: 'assets/img/BdlqNlg.png',
    amuleto_nacao_incas: 'assets/img/nZOkx6G.png',
    amuleto_nacao_mapuches: 'assets/img/hue6wua.png',
    amuleto_nacao_chibchas: 'assets/img/isHRv2k.png',
    amuleto_nacao_navajos: 'assets/img/Yea7J8a.png',
};

const A_NACAO_FRAGMENTS = {
    fragmento_nacao_tainos: 'assets/img/K9fBYSO.png',
    fragmento_nacao_astecas: 'assets/img/CzyoCDQ.png',
    fragmento_nacao_maias: 'assets/img/iTFUNac.png',
    fragmento_nacao_incas: 'assets/img/v1R5JOA.png',
    fragmento_nacao_mapuches: 'assets/img/CVlMP9R.png',
    fragmento_nacao_chibchas: 'assets/img/AiXAuyL.png',
    fragmento_nacao_navajos: 'assets/img/N70E8gG.png',
};

const A_NACAO_BACKGROUNDS = {
    evento: { desktop: 'assets/img/T1TsRdi.webp', mobile: 'assets/img/c3ToOWA.webp' },
    tainos: { desktop: 'assets/img/4AcwFkH.webp', mobile: 'assets/img/e6gWJAl.webp' },
    astecas: { desktop: 'assets/img/jPVCZqh.webp', mobile: 'assets/img/iWk1dGR.webp' },
    maias: { desktop: 'assets/img/XjIC7Qc.webp', mobile: 'assets/img/OIGo51j.webp' },
    incas: { desktop: 'assets/img/3N81mN4.webp', mobile: 'assets/img/p1M0Gbz.webp' },
    mapuches: { desktop: 'assets/img/5EMgV8I.webp', mobile: 'assets/img/P183zrN.webp' },
    chibchas: { desktop: 'assets/img/KqlUmqT.webp', mobile: 'assets/img/ubOUWzH.webp' },
    navajos: { desktop: 'assets/img/6AwL4WC.webp', mobile: 'assets/img/oKBPTmA.webp' },
};

// These icons already accept either an emoji or an image URL.
const A_CONQUISTA_ICONS = {
    trophy: 'assets/img/2OX9sYX.png',
    icone_bloqueada: 'assets/img/7udy5E7.png',
    icone_desbloqueada: 'assets/img/f9OAlJd.png',
    cat_jornada: 'assets/img/BrloIjF.png',
    cat_herois: 'assets/img/Ejd2WD1.png',
    cat_colecao: 'assets/img/vrurP0D.png',
    cat_combate: 'assets/img/ez6BPlh.png',
    cat_selados: 'assets/img/TqmooRN.png',
    cat_nacoes: 'assets/img/OfTg5Zu.png',
    cat_social: 'assets/img/4mQ21Ne.png',
    cat_raids: 'assets/img/qW4nfB8.png', // ícone já usado no hub de Eventos / Raids
    cat_secretas: 'assets/img/2IMTxPN.png',
    recompensa_ouro: 'assets/img/eot4lpq.png',
    recompensa_xp: 'assets/img/gDpWAVD.png',
    recompensa_ancestral: '🌟',
    recompensa_sombria: '💎',
    titulo_purificador: '🗿',
    titulo_estrelado: 'assets/img/2sAWf9l.png',
    titulo_filho_sete: '🧙',
    titulo_filho_vento: 'assets/img/f1iVHmr.png',
    titulo_domador: 'assets/img/gsGOKMB.png',
    titulo_lenda_coliseu: 'assets/img/sl0XfJ0.png',
    titulo_sete_das_sete: '🎉',
    // Substitua esta URL se criar um emblema próprio para Guardião das Provações.
    titulo_guardiao_provacoes: 'assets/img/emblema-guardiao-provacoes.png', // sprite Cobra Norato da A_RAID_ASSETS.bosses
};

const A_ACHIEVEMENT_SOUNDS = {
    comum: 'win',
    raro: 'win',
    lendario: 'win',
};

// ================================================================
// 🏘️ A_ALDEIA_* — Ícones e fundos das telas da Aldeia
// ================================================================
const A_ALDEIA_SPRITES = {
    evento: 'assets/img/xHkPS6Y.png', coop: 'assets/img/4mQ21Ne.png', pvp: 'assets/img/ez6BPlh.png', tesouraria: 'assets/img/F5cRhqX.png', ritual: 'assets/img/CE4tweu.png',
    bestiario: 'assets/img/6RhjpOb.png', atos: 'assets/img/1XbKc43.png', loja: 'assets/img/PMv9L5h.png', oca: 'assets/img/0fanUU2.png',
};

const A_ALDEIA_EMOJIS = {
    evento: '🎉', coop: '🎮', pvp: '⚔️', tesouraria: '🏛️',
    ritual: '⛩️', bestiario: '📖', atos: '🗺️', loja: '🧙', oca: '🏠',
};

const A_ALDEIA_BACKGROUND = 'assets/img/zE5VIwh.png';

const A_INTERFACE_BACKGROUNDS = {
    oca:        { wide: 'assets/img/HB9c4ao.webp', mobile: 'assets/img/LaoJuyF.webp' },
    atos:       { wide: 'assets/img/R2AyONo.webp', mobile: 'assets/img/Nvz8pVj.webp' },
    tesouraria: { wide: 'assets/img/Z8D5wpO.webp', mobile: 'assets/img/dTXPHi4.webp' },
    loja:       { wide: 'assets/img/EZjkZGq.webp', mobile: 'assets/img/lbR77Ta.webp' },
    evento:     { wide: 'assets/img/lpUg7TX.webp', mobile: 'assets/img/cCB8qX5.webp' },
    pvp:        { wide: 'assets/img/4NjlozW.webp', mobile: 'assets/img/MLbXoQj.webp' },
    coop:       { wide: 'assets/img/uSImbPP.webp', mobile: 'assets/img/4Lo60gV.webp' },
    ritual:     { wide: 'assets/img/PbCqOwg.webp', mobile: 'assets/img/rbiOooI.webp' },
    bestiario:  { wide: 'assets/img/cjAclBV.webp', mobile: 'assets/img/7qrW4Bh.webp' },
    eventos:    { wide: 'assets/img/lpUg7TX.webp', mobile: 'assets/img/cCB8qX5.webp' }, // 🌟 TELA PRINCIPAL DE EVENTOS (Hub da Aldeia)
    perfil:     { wide: '', mobile: '' }, // 👤 TELA DE PERFIL DO JOGADOR (Cole a URL: wide = desktop, mobile = vertical)
};

// ================================================================
// 🎉 A_EVENTOS_HUB — Personalização da tela principal de EVENTOS
// -----------------------------------------------------------------
// Tela "🎉 EVENTOS" (hub com Sete Nações / Sete Selados / Raids).
//   • sprite por card  (vazio '' → usa o emoji abaixo)
//   • emoji por card   (fallback quando não tem sprite)
//   • fundo da tela    (wide = desktop, mobile = vertical)
// Basta substituir as URLs de "background". Vazio = fallback.
// ================================================================
const A_EVENTOS_HUB = {
    // ---- Ícone/emoji de cada card ----
    sprites: {
        nacoes:  'assets/img/OfTg5Zu.png',   // ← sprite do card SETE NAÇÕES (ex: 'https://i.imgur.com/xxxx.png')
        selados: 'assets/img/TqmooRN.png',   // ← sprite do card SETE SELADOS
        raids:   'assets/img/qW4nfB8.png',   // ← sprite do card RAIDS
        torre:   'assets/img/icone-torre-samauma.png', // ← sprite do card SAMAÚMA ANCESTRAL (torre em Eventos)
    },
    emojis: {
        nacoes:  '🌎',
        selados: '🌑',
        raids:   '⚔️',
        torre:   '🌳',
    },
    // ---- Fundo da tela principal de EVENTOS ----
    background: {
        wide:   'assets/img/lpUg7TX.webp',   // ← fundo desktop da tela principal de eventos
        mobile: 'assets/img/cCB8qX5.webp',   // ← fundo mobile da tela principal de eventos
    },
};
window.A_EVENTOS_HUB = A_EVENTOS_HUB;

// 🌳 A_TORRE — Menus da Samaúma Ancestral (torre.js, v288)
// Fundo dos menus da torre (wide desktop, mobile vertical).
// Vazio = gradiente de reserva do torre.js.
const A_TORRE = {
    background: {
        wide:   'assets/img/fundo-torre-samauma.webp',
        mobile: 'assets/img/fundo-torre-samauma-mobile.webp',
    },
    icone: 'assets/img/icone-torre-samauma.png',
};
window.A_TORRE = A_TORRE;
// 🪵 A_IDENTIDADE — Identidade visual (identidade-visual.js, v297)
// Só visual: artes dos cards do hub e fundos de contexto.
// Samaúma segue exclusiva da torre (A_TORRE acima).
const A_IDENTIDADE = {
    // v297: arte de cada evento = fundo do próprio evento.
    // Nações usa o mapa já existente; Selados e Raids ganharam
    // fundo próprio (não tinham); torre usa o fundo da samaúma.
    arteNacoes: A_NACAO_BACKGROUNDS.evento.desktop,
    arteSelados: 'assets/img/fundo-selados.webp',
    arteRaids: 'assets/img/fundo-raids.webp',
    fundoSelados: 'assets/img/fundo-selados.webp',
    fundoSeladosMobile: 'assets/img/fundo-selados-mobile.webp',
    fundoRaids: 'assets/img/fundo-raids.webp',
    fundoRaidsMobile: 'assets/img/fundo-raids-mobile.webp',
    texturaMadeira: 'assets/img/textura-madeira.webp',
    fundoCoop: 'assets/img/fundo-coop-clareira.webp',
    fundoPvp: 'assets/img/fundo-pvp-arena.webp',
    fundoVitoriaMata: 'assets/img/fundo-vitoria-mata.webp',
    fundoVitoriaEvento: 'assets/img/fundo-vitoria-evento.webp',
    fundoDerrota: 'assets/img/fundo-derrota-vermelha.webp',
};
window.A_IDENTIDADE = A_IDENTIDADE;


const A_INDEX_IMAGES = {
    logo: A_INTRO_ASSETS.logo,
    arrowFx: 'assets/img/95460.png',
    muiraquita: A_SPRITES.Muiraquita,
    bossCard: A_SPRITES.BOITATA,
    bestiaryBosses: {
        SACI: A_SPRITES.SACI,
        MAPINGUARI: A_SPRITES.MAPINGUARI,
        IARA: A_SPRITES.IARA,
        BOITATA: A_SPRITES.BOITATA,
        MULA: A_SPRITES.MULA,
        CORPOSECO: A_SPRITES.CORPOSECO,
        LOBISOMEM: A_SPRITES.LOBISOMEM,
        CUCA: A_SPRITES.CUCA,
        BOTO: A_SPRITES.BOTO,
        BOI: A_SPRITES.BOI,
        JACI: A_SPRITES.JACI,
        GUARACI: A_SPRITES.GUARACI,
    },
};

window.A_SKINS = A_SKINS;
window.A_EMOJIS = A_EMOJIS;
window.A_INDEX_IMAGES = A_INDEX_IMAGES;
window.A_NACAO_BACKGROUNDS = A_NACAO_BACKGROUNDS;
window.A_NACAO_SPRITES = A_NACAO_SPRITES;
window.A_NACAO_EMOJIS = A_NACAO_EMOJIS;
window.A_NACAO_WEAPONS = A_NACAO_WEAPONS;
window.A_NACAO_AMULETS = A_NACAO_AMULETS;
window.A_NACAO_FRAGMENTS = A_NACAO_FRAGMENTS;
window.A_CONQUISTA_ICONS = A_CONQUISTA_ICONS;
window.A_ACHIEVEMENT_SOUNDS = A_ACHIEVEMENT_SOUNDS;
window.A_ALDEIA_SPRITES = A_ALDEIA_SPRITES;
window.A_ALDEIA_EMOJIS = A_ALDEIA_EMOJIS;
window.A_ALDEIA_BACKGROUND = A_ALDEIA_BACKGROUND;
window.A_INTERFACE_BACKGROUNDS = A_INTERFACE_BACKGROUNDS;
window.A_SEMENTE_VENTO = A_SEMENTE_VENTO;
window.A_STORY_FX = A_STORY_FX;
window.getAssetEmojiHTML = function(emoji, className) {
    const chave = Object.prototype.hasOwnProperty.call(A_EMOJIS, emoji)
        ? emoji
        : (Object.prototype.hasOwnProperty.call(A_EMOJIS, String(emoji).replace(/\uFE0F/g, ''))
            ? String(emoji).replace(/\uFE0F/g, '')
            : emoji + '\uFE0F');
    const sprite = Object.prototype.hasOwnProperty.call(A_EMOJIS, chave)
        ? A_EMOJIS[chave]
        : '';
    if (!sprite || !String(sprite).trim()) return emoji;

    const escapeAttribute = value => String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
    })[char]);
    const classValue = className ? ` class="${escapeAttribute(className)}"` : '';
    return `<img${classValue} src="${escapeAttribute(sprite)}" alt="${escapeAttribute(emoji)}" style="width:1em;height:1em;object-fit:contain;vertical-align:-0.15em;">`;
};

window.getRewardIconHTML = function(id, fallback, size) {
    const sources = [
        window.EVENTO_SPRITES,
        window.NACAO_SPRITES,
        window.STORY_AMULET_SPRITES,
        window.STORY_MATERIAL_SPRITES,
        window.SPRITES_STORY,
    ];
    let url = '';
    for (const source of sources) {
        if (source && source[id]) {
            url = source[id];
            break;
        }
    }

    if (!url || !String(url).trim()) return fallback || '🎁';
    const dimension = size === 'large' ? '56px' : '40px';
    const safeUrl = String(url).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
    })[char]);
    const safeFallback = String(fallback || '🎁').replace(/['\\]/g, '\\$&');
    return `<img src="${safeUrl}" alt="${fallback || id}" style="width:${dimension};height:${dimension};object-fit:contain" onerror="this.outerHTML='${safeFallback}'">`;
};

window.showLootNotification = function(title, items) {
    if (!Array.isArray(items) || items.length === 0) return;

    let notice = document.getElementById('lootNotification');
    if (!notice) {
        notice = document.createElement('section');
        notice.id = 'lootNotification';
        notice.setAttribute('role', 'status');
        notice.setAttribute('aria-live', 'polite');
        notice.innerHTML = `
            <button type="button" class="loot-notification-close" aria-label="Fechar aviso">×</button>
            <div class="loot-notification-title"></div>
            <div class="loot-notification-items"></div>
        `;
        document.body.appendChild(notice);

        const style = document.createElement('style');
        style.id = 'lootNotificationStyles';
        style.textContent = `
            #lootNotification {
                position: fixed; top: max(12px, env(safe-area-inset-top)); left: 50%;
                transform: translateX(-50%); z-index: 30000; width: min(460px, calc(100vw - 24px));
                max-height: min(45vh, 360px); overflow-y: auto; box-sizing: border-box;
                padding: 16px 42px 16px 16px; color: #fff5dc; text-align: center;
                background: linear-gradient(145deg, rgba(42,31,16,.98), rgba(10,6,2,.98));
                border: 2px solid #e8b923; border-radius: 12px;
                box-shadow: 0 8px 32px rgba(0,0,0,.75), 0 0 22px rgba(232,185,35,.4);
                animation: lootNoticeIn .25s ease-out;
            }
            #lootNotification[hidden] { display: none; }
            .loot-notification-title {
                margin-bottom: 10px; color: #f5d875; font: 700 1rem 'Cinzel', serif;
                letter-spacing: 1px; text-shadow: 0 0 8px rgba(232,185,35,.6);
            }
            .loot-notification-items { display: grid; gap: 8px; }
            .loot-notification-item {
                display: flex; align-items: center; gap: 12px; min-height: 48px;
                padding: 8px 10px; text-align: left;
                background: rgba(255,255,255,.07); border: 1px solid rgba(232,185,35,.35);
                border-radius: 8px;
            }
            .loot-notification-icon {
                display: grid; place-items: center; flex: 0 0 48px; height: 48px;
                font-size: 2rem; line-height: 1;
            }
            .loot-notification-icon img { max-width: 100%; max-height: 100%; object-fit: contain; }
            .loot-notification-name { flex: 1; font: 600 1rem 'EB Garamond', serif; }
            .loot-notification-qty { color: #f5d875; font: 700 1rem 'Cinzel', serif; white-space: nowrap; }
            .loot-notification-close {
                position: absolute; top: 5px; right: 8px; width: 32px; height: 32px;
                border: 0; background: transparent; color: #fff5dc; font-size: 1.7rem;
                cursor: pointer;
            }
            @keyframes lootNoticeIn {
                from { opacity: 0; transform: translate(-50%, -12px); }
                to { opacity: 1; transform: translate(-50%, 0); }
            }
        `;
        document.head.appendChild(style);
        notice.querySelector('.loot-notification-close').addEventListener('click', () => {
            notice.hidden = true;
        });
    }

    notice.querySelector('.loot-notification-title').textContent = title || 'RECOMPENSAS OBTIDAS';
    const list = notice.querySelector('.loot-notification-items');
    list.replaceChildren();
    items.forEach(item => {
        const row = document.createElement('div');
        row.className = 'loot-notification-item';
        const icon = document.createElement('span');
        icon.className = 'loot-notification-icon';
        icon.innerHTML = item.iconHTML || '🎁';
        const name = document.createElement('span');
        name.className = 'loot-notification-name';
        name.textContent = item.name || 'Recompensa';
        row.append(icon, name);
        if (item.quantity) {
            const quantity = document.createElement('span');
            quantity.className = 'loot-notification-qty';
            quantity.textContent = item.quantity;
            row.appendChild(quantity);
        }
        list.appendChild(row);
    });

    notice.hidden = false;
    clearTimeout(window._lootNotificationTimer);
    window._lootNotificationTimer = setTimeout(() => {
        notice.hidden = true;
    }, 15000);
};


// ================================================================
// 🔊 v320 — REDE DE SEGURANÇA DO 'up' (independente do aplicador)
// ----------------------------------------------------------------
// O aplicador acima marca _assetsAplicados=true ANTES de rodar as
// seções; se qualquer seção anterior lançar erro, CUSTOM_SFX, o
// hook playSfx e o bloco do 'up' nunca rodam — e nunca tentam de
// novo. Este bloco roda sempre, direto no carregamento do
// assets.js: garante CUSTOM_SFX.up, sfx.up, hook do Ritual e
// _testarUp mesmo se o aplicador morrer no meio. Se o aplicador
// rodou inteiro, as flags _assetsUp/_assetsUpAscend impedem
// camada duplicada (nada de som em dobro).
// ================================================================
(function garantirUpAssets() {
    try {
        window.CUSTOM_SFX = window.CUSTOM_SFX || {};
        if (!window.CUSTOM_SFX.up) window.CUSTOM_SFX.up = A_SFX.up;
        if (typeof sfx !== 'undefined' && sfx && !sfx.up) {
            sfx.up = new Audio(A_SFX.up);
            sfx.up.preload = 'auto';
        }
        if (typeof window._testarUp !== 'function') {
            var ultimo = -10000;
            window._testarUp = function () {
                var agora = Date.now();
                if (agora - ultimo < 900) return;
                ultimo = agora;
                try {
                    var mult = (typeof window._sfxVolumeMultiplier === 'number')
                        ? window._sfxVolumeMultiplier : 1;
                    if (mult <= 0) return;
                    var a = new Audio(A_SFX.up);
                    a.volume = 0.6 * mult;
                    var pr = a.play();
                    if (pr && pr.catch) pr.catch(function () {});
                } catch (e) {}
            };
        }
        var nivel = function (heroClass) {
            try {
                var p = (typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS)
                    ? STORY_PROGRESS : window.STORY_PROGRESS;
                if (!p || !p.heroLevels) return -1;
                return Number(p.heroLevels[heroClass]) || 1;
            } catch (e) { return -1; }
        };
        var instalar = function () {
            [['handleRitualAscend', '_assetsUp'],
             ['ascendHero', '_assetsUpAscend']].forEach(function (par) {
                var atual = window[par[0]];
                if (typeof atual !== 'function' || atual[par[1]]) return;
                var original = atual, flag = par[1];
                var wrapped = function (heroClass) {
                    var antes = nivel(heroClass);
                    window._assetsSilenciandoWin = true;
                    var r;
                    try { r = original.apply(this, arguments); }
                    catch (e) { window._assetsSilenciandoWin = false; throw e; }
                    var concluir = function (resultado) {
                        window._assetsSilenciandoWin = false;
                        var depois = nivel(heroClass);
                        if ((antes >= 0 && depois > antes) ||
                            (resultado && resultado.ok)) {
                            window._assetsSilencioWinAte = Date.now() + 600;
                            window._testarUp();
                        }
                    };
                    if (r && typeof r.then === 'function') {
                        return r.then(function (v) { concluir(v); return v; },
                                      function (e) { concluir(null); throw e; });
                    }
                    concluir(r);
                    return r;
                };
                try { Object.assign(wrapped, original); } catch (e) {}
                wrapped[flag] = true;
                window[par[0]] = wrapped;
            });
        };
        instalar();
        setInterval(instalar, 2000);
        // silêncio do 'win' interno mesmo se o hook playSfx do
        // aplicador nunca instalar (aplicador quebrado no meio)
        var instalarSilencio = function () {
            var atual = window.playSfx;
            if (typeof atual !== 'function' || atual._assetsSilencioHook) return;
            var original = atual;
            var wrapped = function (name) {
                if ((name === 'win' || name === 'atkg') &&
                    (window._assetsSilenciandoWin ||
                     Date.now() < (window._assetsSilencioWinAte || 0))) return;
                return original.apply(this, arguments);
            };
            try { Object.assign(wrapped, original); } catch (e) {}
            wrapped._assetsSilencioHook = true;
            window.playSfx = wrapped;
        };
        instalarSilencio();
        setInterval(instalarSilencio, 2000);
    } catch (e) { /* som nunca quebra o carregamento */ }
})();


// ================================================================
// 🔧 APLICADOR
// ================================================================
(function aplicarAssets() {
    if (window._assetsAplicados) return;

    // Aguarda tabelas existirem
    if (typeof SPRITES === 'undefined' || typeof sfx === 'undefined') {
        setTimeout(aplicarAssets, 500);
        return;
    }
    window._assetsAplicados = true;

    let count = 0;

    const aplicarObj = (src, dst) => {
        if (!src || !dst) return;
        for (const k in src) {
            const v = src[k];
            if (v && String(v).trim() !== '') {
                dst[k] = v;
                count++;
            }
        }
    };
    const aplicarConfiguracao = (src, dst) => {
        if (!src || !dst) return;
        Object.keys(src).forEach(key => {
            dst[key] = src[key];
            count++;
        });
    };

    // ---- Sprites ----
    aplicarObj(A_SPRITES, typeof SPRITES !== 'undefined' ? SPRITES : null);
    aplicarObj(A_ANIMAIS, typeof SPRITES_STORY !== 'undefined' ? SPRITES_STORY : null);
    aplicarObj(A_HEROIS, typeof SPRITES_STORY !== 'undefined' ? SPRITES_STORY : null);
    aplicarObj(A_CENARIOS, typeof SPRITES_STORY !== 'undefined' ? SPRITES_STORY : null);
    aplicarObj(A_ICONS, typeof ICONS !== 'undefined' ? ICONS : null);
    aplicarObj(A_WEAPONS, typeof STORY_WEAPON_SPRITES !== 'undefined' ? STORY_WEAPON_SPRITES : null);
    aplicarObj(A_AMULETS, typeof STORY_AMULET_SPRITES !== 'undefined' ? STORY_AMULET_SPRITES : null);
    aplicarObj(A_MATERIALS, typeof STORY_MATERIAL_SPRITES !== 'undefined' ? STORY_MATERIAL_SPRITES : null);
    aplicarObj(A_EVENTO, window.EVENTO_SPRITES);
    aplicarObj(A_BRAVELY, typeof STORY_BRAVELY_GIFS !== 'undefined' ? STORY_BRAVELY_GIFS : null);
    // v330: imagem de PA nunca é skin/sprite do herói — se alguém
    // preencher A_HERO_PA_IMAGES com skin-samauma-*, ignora e o
    // painel "?" da Oca volta a desenhar o mini-grid do PA.
    aplicarObj(Object.fromEntries(Object.entries(A_HERO_PA_IMAGES)
        .filter(([, v]) => !String(v).includes('skin-samauma-'))),
        typeof STORY_HERO_PA_IMAGES !== 'undefined' ? STORY_HERO_PA_IMAGES : null);
    aplicarObj(A_STORY_FX, typeof STORY_FX_SPRITES !== 'undefined' ? STORY_FX_SPRITES : null);
    aplicarConfiguracao(A_SEMENTE_VENTO, window.SEMENTE_VENTO_ASSETS);
    aplicarConfiguracao(A_EXPLORATION_BGM, window.EXPEDITION_AUDIO_ASSETS);
    if (window.INTRO_ASSETS) Object.assign(window.INTRO_ASSETS, A_INTRO_ASSETS);
    if (window.LORE) Object.assign(window.LORE, A_STORY_ASSETS);
    if (window.ALDEIA_CONFIG) window.ALDEIA_CONFIG.mobileBgImage = A_ALDEIA_MOBILE_BACKGROUND;
    if (window.NACAO_BACKGROUNDS) {
        Object.keys(A_NACAO_BACKGROUNDS).forEach(key => {
            const target = window.NACAO_BACKGROUNDS[key] || (window.NACAO_BACKGROUNDS[key] = {});
            Object.assign(target, A_NACAO_BACKGROUNDS[key]);
        });
    }

    if (window.RAID_SPRITES) {
        Object.assign(window.RAID_SPRITES, A_RAID_SPRITES);
        Object.keys(A_RAID_ASSETS.bosses).forEach(key => {
            const asset = A_RAID_ASSETS.bosses[key];
            if (!asset || !asset.sprite || !String(asset.sprite).trim()) return;
            window.RAID_SPRITES[key] = asset.sprite;
        });
    }
    if (window.RAID_EMOJIS) {
        Object.keys(A_RAID_ASSETS.bosses).forEach(key => {
            const asset = A_RAID_ASSETS.bosses[key];
            if (asset && asset.emoji) window.RAID_EMOJIS[key] = asset.emoji;
        });
    }
    if (window.STORY_RAID_CONFIG) {
        Object.keys(A_RAID_ASSETS.bosses).forEach(key => {
            const asset = A_RAID_ASSETS.bosses[key];
            const config = window.STORY_RAID_CONFIG[key];
            if (asset && asset.sprite && String(asset.sprite).trim() && config) {
                config.spriteUrl = asset.sprite;
            }
        });
    }
    if (window.STORY_WEAPONS) {
        Object.keys(A_RAID_ASSETS.weapons).forEach(key => {
            const sprite = A_RAID_ASSETS.weapons[key];
            if (sprite && String(sprite).trim() && window.STORY_WEAPONS[key]) {
                window.STORY_WEAPONS[key].sprite = sprite;
            }
        });
    }
    // v337: ícones das 27 armas de craft da raid (id de craft != id
    // de evento; sem isto a Forja/Oca caíam no emoji genérico).
    aplicarObj(A_RAID_CRAFT_WEAPONS, typeof STORY_WEAPON_SPRITES !== 'undefined' ? STORY_WEAPON_SPRITES : null);
    if (window.STORY_WEAPONS) {
        Object.keys(A_RAID_CRAFT_WEAPONS).forEach(key => {
            const sprite = A_RAID_CRAFT_WEAPONS[key];
            if (sprite && String(sprite).trim() && window.STORY_WEAPONS[key]) {
                window.STORY_WEAPONS[key].sprite = sprite;
            }
        });
    }
    if (window.STORY_AMULETS) {
        Object.keys(A_RAID_ASSETS.amulets).forEach(key => {
            const sprite = A_RAID_ASSETS.amulets[key];
            if (sprite && String(sprite).trim() && window.STORY_AMULETS[key]) {
                window.STORY_AMULETS[key].sprite = sprite;
            }
        });
    }
    if (Array.isArray(window.RAIDS_TEMATICAS)) {
        window.RAIDS_TEMATICAS.forEach(theme => {
            const sprite = A_RAID_TEMA_SPRITES[theme.id];
            if (!sprite) return;
            theme.spriteUrl = sprite;
            if (window.RAID_SPRITES) window.RAID_SPRITES['tema_' + theme.id] = sprite;
            if (window.STORY_RAID_CONFIG && window.STORY_RAID_CONFIG['tema_' + theme.id]) {
                window.STORY_RAID_CONFIG['tema_' + theme.id].spriteUrl = sprite;
            }
        });
    }

    document.querySelectorAll('link[rel="icon"]').forEach(icon => {
        icon.href = A_INDEX_IMAGES.logo;
    });
    document.querySelectorAll('.intro-logo, .title-logo-image, .challenge-boss-image').forEach(image => {
        image.src = A_INDEX_IMAGES.logo;
    });
    const muiraquitaIcon = document.querySelector('.mechanic-icon-inline');
    if (muiraquitaIcon) muiraquitaIcon.src = A_INDEX_IMAGES.muiraquita;
    const bossCardImage = document.getElementById('bossCardSprite');
    if (bossCardImage) bossCardImage.src = A_INDEX_IMAGES.bossCard;
    document.querySelectorAll('.bestiary-boss-image').forEach((image, index) => {
        const sprite = Object.values(A_INDEX_IMAGES.bestiaryBosses)[index];
        if (sprite) image.src = sprite;
    });
    document.documentElement.style.setProperty('--asset-arrow-fx', `url("${A_INDEX_IMAGES.arrowFx}")`);

    // RAID_ASSETS nunca é criado em outro arquivo (o que existe é A_RAID_ASSETS).
    // Sem isso, o bloco abaixo nunca rodava e as armas/amuletos de raid
    // continuavam sem sprite nas tabelas usadas por getWeaponIcon/getAmuletIcon.
    if (!window.RAID_ASSETS) {
        window.RAID_ASSETS = { bosses: {}, skills: {}, summons: {}, weapons: {}, amulets: {} };
    }
    if (window.RAID_ASSETS) {
        ['bosses', 'skills', 'summons', 'weapons', 'amulets'].forEach(section => {
            const target = window.RAID_ASSETS[section] || (window.RAID_ASSETS[section] = {});
            Object.keys(A_RAID_ASSETS[section]).forEach(key => {
                const value = A_RAID_ASSETS[section][key];
                target[key] = value && typeof value === 'object'
                    ? Object.assign(target[key] || {}, value)
                    : value;
            });
        });
        if (typeof STORY_WEAPON_SPRITES !== 'undefined') {
            Object.assign(STORY_WEAPON_SPRITES, A_RAID_ASSETS.weapons);
        }
        if (typeof STORY_AMULET_SPRITES !== 'undefined') {
            Object.assign(STORY_AMULET_SPRITES, A_RAID_ASSETS.amulets);
        }
    }

    // ---- Nações ----
    aplicarConfiguracao(A_NACAO_SPRITES, window.NACAO_SPRITES);
    aplicarConfiguracao(A_NACAO_SPRITES, typeof SPRITES_STORY !== 'undefined' ? SPRITES_STORY : null);
    aplicarConfiguracao(A_NACAO_EMOJIS, window.NACAO_EMOJIS);
    aplicarConfiguracao(A_NACAO_WEAPONS, window.EVENTO_SPRITES);
    aplicarConfiguracao(A_NACAO_AMULETS, typeof STORY_AMULET_SPRITES !== 'undefined' ? STORY_AMULET_SPRITES : null);
    aplicarConfiguracao(A_NACAO_FRAGMENTS, typeof STORY_MATERIAL_SPRITES !== 'undefined' ? STORY_MATERIAL_SPRITES : null);
    aplicarConfiguracao(A_NACAO_FRAGMENTS, typeof SPRITES_STORY !== 'undefined' ? SPRITES_STORY : null);

    // ---- Conquistas ----
    aplicarConfiguracao(A_CONQUISTA_ICONS, window.SPRITES_CONQUISTAS);
    aplicarConfiguracao(A_ACHIEVEMENT_SOUNDS, window.ACHIEVEMENT_SOUNDS);

    // ---- Aldeia e fundos das telas ----
    if (window.ALDEIA_CONFIG) window.ALDEIA_CONFIG.bgImage = A_ALDEIA_BACKGROUND;
    // Sincroniza background de Eventos entre A_INTERFACE_BACKGROUNDS e A_EVENTOS_HUB
    if (A_INTERFACE_BACKGROUNDS.eventos && typeof A_EVENTOS_HUB !== 'undefined' && A_EVENTOS_HUB.background) {
        if (A_INTERFACE_BACKGROUNDS.eventos.wide && !A_EVENTOS_HUB.background.wide) {
            A_EVENTOS_HUB.background.wide = A_INTERFACE_BACKGROUNDS.eventos.wide;
        }
        if (A_INTERFACE_BACKGROUNDS.eventos.mobile && !A_EVENTOS_HUB.background.mobile) {
            A_EVENTOS_HUB.background.mobile = A_INTERFACE_BACKGROUNDS.eventos.mobile;
        }
        if (A_EVENTOS_HUB.background.wide) {
            A_INTERFACE_BACKGROUNDS.eventos.wide = A_EVENTOS_HUB.background.wide;
        }
        if (A_EVENTOS_HUB.background.mobile) {
            A_INTERFACE_BACKGROUNDS.eventos.mobile = A_EVENTOS_HUB.background.mobile;
        }
    }
    aplicarConfiguracao(A_INTERFACE_BACKGROUNDS, window.INTERFACE_BACKGROUNDS);
    if (window.A_EVENTOS_HUB && A_EVENTOS_HUB.background) {
        window.A_EVENTOS_HUB.background = Object.assign({}, A_EVENTOS_HUB.background);
    }
    if (typeof SPRITES !== 'undefined' && A_NACAO_SPRITES?.heroi_Abya) {
        SPRITES['Abya'] = A_NACAO_SPRITES.heroi_Abya;
        SPRITES['heroi_Abya'] = A_NACAO_SPRITES.heroi_Abya;
    }

    // ---- SFX via CUSTOM_SFX ----
    window.CUSTOM_SFX = window.CUSTOM_SFX || {};
    for (const k in A_SFX) {
        if (A_SFX[k] && String(A_SFX[k]).trim() !== '') {
            window.CUSTOM_SFX[k] = A_SFX[k];
            count++;
        }
    }

    // ---- BGM via sfx[k].src ----
    for (const k in A_BGM) {
        if (A_BGM[k] && String(A_BGM[k]).trim() !== '' && sfx[k]) {
            try { sfx[k].src = A_BGM[k]; count++; } catch(e) {}
        }
    }

    // ---- Hook playSfx (usa CUSTOM_SFX) ----
    const _orig = window.playSfx;
    if (typeof _orig === 'function' && !_orig._assetsHook) {
        window.playSfx = function(name) {
            // v320: durante o upgrade de herói, o 'win' que o
            // Ritual pede por dentro é silenciado aqui, na
            // biblioteca — sobra só o 'up' (ver bloco abaixo).
            if ((name === 'win' || name === 'atkg') &&
                (window._assetsSilenciandoWin ||
                 Date.now() < (window._assetsSilencioWinAte || 0))) return;
            const custom = window.CUSTOM_SFX?.[name];
            if (custom && String(custom).trim() !== '') {
                if (typeof audioUnlocked !== 'undefined' && !audioUnlocked) return;
                try {
                    const a = new Audio(custom);
                    a.volume = 0.6 * (window._sfxVolumeMultiplier || 1);
                    a.play().catch(() => {});
                } catch (e) { console.warn('[assets] SFX falhou:', name, e); }
                return;
            }
            return _orig.apply(this, arguments);
        };
        window.playSfx._assetsHook = true;
    }


    // ================================================================
    // 🔊 v320 — SOM 'up' NATIVO NA BIBLIOTECA (upgrade de herói)
    // ----------------------------------------------------------------
    // O 'up' nasceu no v318 como camada do polimento.js e ficou
    // mudo no teste local (v318 e v319). A partir do v320 ele mora
    // AQUI, no caminho nativo da biblioteca, sem depender do
    // polimento:
    //   1) chave 'up' na tabela A_SFX (acima) -> CUSTOM_SFX.up;
    //   2) sfx.up registrado, para o playSfx clássico (que exige
    //      sfx[name]) também enxergar o som;
    //   3) hook do Ritual instalado neste arquivo, que carrega
    //      DEPOIS de historia-progresso/sistemas/combate/expedicoes
    //      (todos os wrappers do Ritual já existem quando ele roda)
    //      e ANTES do polimento;
    //   4) reprodução direta do arquivo da tabela (A_SFX.up),
    //      respeitando o volume de efeitos, uma vez só por upgrade
    //      e só se o nível realmente subiu (ou result.ok);
    //   5) o 'win' interno do Ritual é silenciado no hook playSfx
    //      acima — sobra só o 'up'.
    // Teste manual no console: _testarUp() tem que tocar o som.
    // Se _testarUp() tocar e o Ritual não, o problema é o fluxo;
    // se nem _testarUp() tocar, é arquivo/volume/autoplay.
    // ================================================================
    try {
        if (typeof sfx !== 'undefined' && sfx && !sfx.up) {
            sfx.up = new Audio(A_SFX.up);
            sfx.up.preload = 'auto';
        }
    } catch (e) {}
    var _ultimoUpAssets = -10000;
    function tocarUpAssets() {
        var agora = Date.now();
        if (agora - _ultimoUpAssets < 900) return; // um upgrade, um 'up'
        _ultimoUpAssets = agora;
        try {
            var mult = (typeof window._sfxVolumeMultiplier === 'number')
                ? window._sfxVolumeMultiplier : 1;
            if (mult <= 0) return; // efeitos desligados nas configurações
            var a = new Audio(A_SFX.up);
            a.volume = 0.6 * mult;
            var pr = a.play();
            if (pr && pr.catch) pr.catch(function () {});
        } catch (e) { /* som nunca quebra a tela */ }
    }
    window._testarUp = tocarUpAssets;
    function nivelHeroiAssets(heroClass) {
        try {
            var p = (typeof STORY_PROGRESS !== 'undefined' && STORY_PROGRESS)
                ? STORY_PROGRESS : window.STORY_PROGRESS;
            if (!p || !p.heroLevels) return -1;
            return Number(p.heroLevels[heroClass]) || 1;
        } catch (e) { return -1; }
    }
    function instalarUpAssets() {
        [['handleRitualAscend', '_assetsUp'],
         ['ascendHero', '_assetsUpAscend']].forEach(function (par) {
            var atual = window[par[0]];
            if (typeof atual !== 'function' || atual[par[1]]) return;
            var original = atual, flag = par[1];
            var wrapped = function (heroClass) {
                var antes = nivelHeroiAssets(heroClass);
                window._assetsSilenciandoWin = true;
                var r;
                try { r = original.apply(this, arguments); }
                catch (e) { window._assetsSilenciandoWin = false; throw e; }
                var concluir = function (resultado) {
                    window._assetsSilenciandoWin = false;
                    var depois = nivelHeroiAssets(heroClass);
                    if ((antes >= 0 && depois > antes) ||
                        (resultado && resultado.ok)) {
                        window._assetsSilencioWinAte = Date.now() + 600;
                        tocarUpAssets();
                    }
                };
                if (r && typeof r.then === 'function') {
                    return r.then(function (v) { concluir(v); return v; },
                                  function (e) { concluir(null); throw e; });
                }
                concluir(r);
                return r;
            };
            // preserva flags (_conqHooked etc.): reinstalador de
            // hooks de outra camada não empilha camada nova
            try { Object.assign(wrapped, original); } catch (e) {}
            wrapped[flag] = true;
            window[par[0]] = wrapped;
        });
    }
    instalarUpAssets();
    setInterval(instalarUpAssets, 2000);

    console.log(`✅ [assets.js] ${count} valor(es) aplicado(s).`);
})();


// ================================================================
// 🐛 DEBUG
// ================================================================
window._debugAssets = function() {
    console.log('═══ [assets.js] Catálogo ═══');
    const tabelas = {
        'A_SPRITES': A_SPRITES,
        'A_ANIMAIS': A_ANIMAIS,
        'A_HEROIS': A_HEROIS,
        'A_CENARIOS': A_CENARIOS,
        'A_ICONS': A_ICONS,
        'A_WEAPONS': A_WEAPONS,
        'A_AMULETS': A_AMULETS,
        'A_MATERIALS': A_MATERIALS,
        'A_EVENTO': A_EVENTO,
        'A_RAID_ASSETS': A_RAID_ASSETS,
        'A_RAID_SPRITES': A_RAID_SPRITES,
        'A_RAID_TEMA_SPRITES': A_RAID_TEMA_SPRITES,
        'A_STORY_FX': A_STORY_FX,
        'A_SEMENTE_VENTO': A_SEMENTE_VENTO,
        'A_STORY_ASSETS': A_STORY_ASSETS,
        'A_INTRO_ASSETS': A_INTRO_ASSETS,
        'A_EXPLORATION_BGM': A_EXPLORATION_BGM,
        'A_BRAVELY': A_BRAVELY,
        'A_HERO_PA_IMAGES': A_HERO_PA_IMAGES,
        'A_SFX': A_SFX,
        'A_BGM': A_BGM,
        'A_EMOJIS': A_EMOJIS,
        'A_EMOJIS_SPRITES': A_EMOJIS_SPRITES,
        'A_NACAO_SPRITES': A_NACAO_SPRITES,
        'A_NACAO_EMOJIS': A_NACAO_EMOJIS,
        'A_NACAO_WEAPONS': A_NACAO_WEAPONS,
        'A_NACAO_AMULETS': A_NACAO_AMULETS,
        'A_NACAO_FRAGMENTS': A_NACAO_FRAGMENTS,
        'A_NACAO_BACKGROUNDS': A_NACAO_BACKGROUNDS,
        'A_CONQUISTA_ICONS': A_CONQUISTA_ICONS,
        'A_ACHIEVEMENT_SOUNDS': A_ACHIEVEMENT_SOUNDS,
        'A_ALDEIA_SPRITES': A_ALDEIA_SPRITES,
        'A_ALDEIA_EMOJIS': A_ALDEIA_EMOJIS,
        'A_INTERFACE_BACKGROUNDS': A_INTERFACE_BACKGROUNDS,
        'A_INDEX_IMAGES': A_INDEX_IMAGES,
    };
    let totalGeral = 0, totalVazios = 0;
    for (const [nome, obj] of Object.entries(tabelas)) {
        const total = Object.keys(obj).length;
        const preenchidos = Object.values(obj).filter(v => v && String(v).trim() !== '').length;
        const vazios = total - preenchidos;
        totalGeral += preenchidos;
        totalVazios += vazios;
        console.log(`${nome}: ${preenchidos}/${total} preenchido(s) · ${vazios} vazio(s)`);
    }
    console.log('─────────────────────────────────────');
    console.log(`TOTAL: ${totalGeral} preenchidos · ${totalVazios} vazios`);
    console.log('═══════════════════════════════════');
};

console.log('');
console.log('═══════════════════════════════════════════════════');
console.log('📦 assets.js V2 carregado');
console.log('═══════════════════════════════════════════════════');
console.log('• Catálogo carregado; links vazios usam fallback');
console.log('• Edite qualquer linha para trocar o asset');
console.log('• Slots ⬜ usam emoji/fallback do código');
console.log(`• A_EMOJIS: ${Object.keys(A_EMOJIS).length} emojis catalogados`);
console.log('• Debug: window._debugAssets()');
console.log('═══════════════════════════════════════════════════');

// ================================================================
// 🖼️ V10.81 — SUBSTITUIÇÃO AUTOMÁTICA DE EMOJIS (todas as telas)
// ----------------------------------------------------------------
// PROBLEMA QUE ISTO RESOLVE:
//   Só a Aldeia, o Conhecimento e a Ajuda chamavam getAssetEmojiHTML().
//   Todo o resto do jogo (títulos das telas, cabeçalhos das salas,
//   listas de drops, cartas, badges) escrevia o emoji direto no HTML.
//   Resultado: você trocava o sprite na Aldeia e o emoji continuava
//   aparecendo dentro da sala (ex.: "🎉 EVENTOS" no cabeçalho).
//
// COMO FUNCIONA:
//   Varre o texto de qualquer elemento que aparecer na tela e troca
//   cada emoji que TENHA URL em A_EMOJIS_SPRITES por <img>.
//   Emoji sem URL continua emoji, exatamente como antes.
//
// ⚠️ NÃO afeta os emojis de dados que usam A_ALDEIA_EMOJIS /
//    A_NACAO_EMOJIS / A_CONQUISTA_ICONS como fallback de sprite
//    próprio (esses já têm o caminho deles e não são tocados).
//
// ✅ Basta preencher A_EMOJIS_SPRITES (lá em cima). Nada mais.
// ================================================================
const A_EMOJIS_GLOBAIS_ATIVO = true;
function iniciarEmojisGlobais() {
    if (!A_EMOJIS_GLOBAIS_ATIVO) return;
    if (window._emojisGlobaisAtivos) return;
    // ⚠️ Lê a tabela GLOBAL (window.A_EMOJIS_SPRITES). Se alguém trocar a
    // tabela depois (ex.: carregar o assets-emojis.js de novo), o motor
    // enxerga a nova, porque o mapa é lido na hora de montar a regex.
    const mapa = () => window.A_EMOJIS_SPRITES || {};
    const renderer = window.getAssetEmojiHTML;
    if (!window.A_EMOJIS_SPRITES || typeof renderer !== 'function') return;
    window._emojisGlobaisAtivos = true;

    // Regex de reserva: qualquer emoji (usada quando a tabela ainda está vazia)
    const REGEX_GENERICO = /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*|\p{Regional_Indicator}{2})/gu;
    let lista = [];
    let regex = REGEX_GENERICO;

    function montarRegex() {
        // Só os emojis que TÊM URL, dos mais longos para os mais curtos
        // (senão '❤' comeria o começo de '❤️').
        const atual = mapa();
        lista = Object.keys(atual)
            .filter(e => atual[e] && String(atual[e]).trim() !== '')
            .sort((a, b) => b.length - a.length);
        if (!lista.length) {
            regex = REGEX_GENERICO;
            return;
        }
        const EMOJI_ALT = '(?:\\uFE0F|\\u200D|\\u20E3|[\\u{1F3FB}-\\u{1F3FF}])*';
        regex = new RegExp(
            lista.map(e => e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + EMOJI_ALT,
            'gu'
        );
    }
    montarRegex();

    // Se o emoji não tem sprite, devolve o próprio texto (não muda nada)
    const temSprite = emoji => {
        const atual = mapa();
        const semVS = String(emoji).replace(/\uFE0F/g, '');
        return !!((atual[emoji] && String(atual[emoji]).trim())
            || (atual[semVS] && String(atual[semVS]).trim())
            || (atual[semVS + '\uFE0F'] && String(atual[semVS + '\uFE0F']).trim()));
    };

    // Tags onde trocar o emoji quebraria o HTML
    const PULAR = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'NOSCRIPT', 'IMG', 'SVG', 'CODE', 'PRE']);

    function trocarNoTexto(no) {
        const textoOriginal = (typeof window.getVisualStats10xSourceText === 'function')
            ? window.getVisualStats10xSourceText(no)
            : (no.__vs10xOriginal || no.nodeValue);
        const texto = textoOriginal;
        if (!texto || !texto.trim()) return;
        regex.lastIndex = 0;
        if (!regex.test(texto)) return;
        regex.lastIndex = 0;

        const frag = document.createDocumentFragment();
        let pos = 0;
        let achou = false;
        let m;
        while ((m = regex.exec(texto)) !== null) {
            if (!temSprite(m[0])) {           // emoji sem sprite: fica como está
                if (m[0].length === 0) regex.lastIndex++;
                continue;
            }
            achou = true;
            if (m.index > pos) frag.appendChild(document.createTextNode(texto.slice(pos, m.index)));
            const molde = document.createElement('span');
            molde.innerHTML = renderer(m[0], 'emoji-sprite');
            while (molde.firstChild) frag.appendChild(molde.firstChild);
            pos = m.index + m[0].length;
        }
        if (!achou) return;
        if (pos < texto.length) frag.appendChild(document.createTextNode(texto.slice(pos)));
        no.parentNode && no.parentNode.replaceChild(frag, no);
    }

    function varrer(raiz) {
        if (!raiz) return;
        if (raiz.nodeType === 3) { trocarNoTexto(raiz); return; }
        if (raiz.nodeType !== 1) return;
        if (PULAR.has(raiz.tagName)) return;

        const walker = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
            acceptNode: no => (no.parentNode && PULAR.has(no.parentNode.tagName))
                ? NodeFilter.FILTER_REJECT
                : NodeFilter.FILTER_ACCEPT,
        });
        const alvos = [];
        while (walker.nextNode()) alvos.push(walker.currentNode);
        alvos.forEach(trocarNoTexto);
    }

    // ---- 1. Varre o que já está na tela ----
    varrer(document.body);

    // ---- 2. Observa telas montadas depois (innerHTML) ----
    let pendente = null;
    const fila = new Set();
    const observer = new MutationObserver(mutacoes => {
        mutacoes.forEach(m => {
            if (m.type === 'characterData') fila.add(m.target);
            else m.addedNodes.forEach(no => fila.add(no));
        });
        if (!fila.size || pendente) return;
        pendente = setTimeout(() => {
            pendente = null;
            const lote = Array.from(fila);
            fila.clear();
            lote.forEach(no => {
                if (!no.isConnected) return;
                if (no.nodeType === 3) trocarNoTexto(no);
                else if (no.nodeType === 1) varrer(no);
            });
        }, 16);
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    // ---- 3. API para o console ----
    window.reaplicarEmojis = function () {
        montarRegex();
        varrer(document.body);
        const n = lista.length;
        console.log(n
            ? `[emojis] ${n} emoji(s) com sprite — aplicados na tela.`
            : '[emojis] Nenhum sprite em A_EMOJIS_SPRITES ainda — os emojis continuam como emoji.');
    };
    const qtd = lista.length;
    console.log(qtd
        ? `[emojis] Substituição global ativa — ${qtd} emoji(s) com sprite.`
        : '[emojis] Vigia ativo. Nenhum sprite configurado ainda — preencha A_EMOJIS_SPRITES e rode window.reaplicarEmojis().');
}

// Aplica no jogo. Para DESLIGAR tudo: troque A_EMOJIS_GLOBAIS_ATIVO para false.
iniciarEmojisGlobais();

// Sem recarregar assets-emojis.js: a tabela soberana é a deste arquivo.

// Rede de segurança: se a tabela chegar DEPOIS do assets.js (ordem trocada
// no index.html ou carregamento atrasado), religa o motor sozinho.
window.addEventListener('load', () => {
    if (!window._emojisGlobaisAtivos) iniciarEmojisGlobais();
    else if (typeof window.reaplicarEmojis === 'function') window.reaplicarEmojis();
});
setTimeout(() => {
    if (typeof window.reaplicarEmojis === 'function') window.reaplicarEmojis();
}, 1500);
