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
    Tupa:    'https://i.imgur.com/R2WKPky.gif',   // ✓
    Sume:    'https://i.imgur.com/xXwuVKW.gif',   // ✓
    Caipora: 'https://i.imgur.com/3bayQJu.gif',   // ✓
    Abya:    'https://i.imgur.com/3gom0Dy.gif',   // ✓ (Herói / Líder)

    BOITATA:     'https://i.imgur.com/4PEG3BL.gif',   // ✓
    MAPINGUARI:  'https://i.imgur.com/oIhDjT8.gif',   // ✓
    SACI:        'https://i.imgur.com/NTcI6G2.gif',   // ✓
    IARA:        'https://i.imgur.com/NxMl4Cj.gif',   // ✓
    MULA:        'https://i.imgur.com/SpEsN9P.gif',   // ✓
    CORPOSECO:   'https://i.imgur.com/5Tkoqxg.gif',   // ✓
    LOBISOMEM:   'https://i.imgur.com/EL12OX1.gif',   // ✓
    CUCA:        'https://i.imgur.com/ubm1PCp.gif',   // ✓
    BOTO:        'https://i.imgur.com/Soc8uvn.gif',   // ✓
    BOI:         'https://i.imgur.com/EOLfnHU.gif',   // ✓
    JACI:        'https://i.imgur.com/h1BTjLU.gif',   // ✓
    GUARACI:     'https://i.imgur.com/ViX8EKj.gif',   // ✓
    ANHANGA:     'https://i.imgur.com/q43m2km.gif',   // ✓

    // ---- FX de combate ----
    SwordFX:       'https://i.imgur.com/pHVNBWZ.png',  // ✓
    ArrowFX:       'https://i.imgur.com/3Vxt7Ri.png',  // ✓
    MagicFX:       'https://i.imgur.com/XKRYqtf.png',  // ✓
    BiteFX:        'https://i.imgur.com/NzruuNb.png',  // ✓
    RockFX:        'https://i.imgur.com/QPE9w4W.png', // ✓
    FireballFX:    'https://i.imgur.com/hfFrcgP.png',   // ✓
    ClawFX:        'https://i.imgur.com/g49gBYb.png',  // ✓
    PotionFX:      'https://i.imgur.com/1ngilGX.png',  // ✓
    PoisonFX:      'https://i.imgur.com/1ngilGX.png',  // ✓
    BrokenHeartFX: 'https://i.imgur.com/GoLjr2u.png',  // ✓
    ScaryFaceFX:   'https://i.imgur.com/Dcszl1f.png',  // ✓
    MoonFX:        'https://i.imgur.com/RiNuyUX.png',  // ✓
    SunFX:         'https://i.imgur.com/xG9F4lW.png',  // ✓
    VortexFX:      'https://i.imgur.com/sx368z4.png',  // ✓
    Muiraquita:    'https://i.imgur.com/WAWqKeB.png',  // ✓

    // ---- Bravely (base) ----
    BRAVELY_TUPA:    'https://i.imgur.com/pCrboAh.gif',  // ✓
    BRAVELY_SUME:    'https://i.imgur.com/jDxEk8j.gif',  // ✓
    BRAVELY_CAIPORA: 'https://i.imgur.com/xPUhbKG.gif',  // ✓
};


// ================================================================
// 🐾 A_ANIMAIS — Animais dos Atos 1-12 (SPRITES_STORY)
// ================================================================
const A_ANIMAIS = {
    // Ato 1
    porco_espinho: 'https://i.imgur.com/vO5J9ft.gif',  // ✓
    jacare:        'https://i.imgur.com/oTZzXX2.gif',  // ✓
    cervo:         'https://i.imgur.com/iH2bRRx.gif',  // ✓
    onca_parda:    'https://i.imgur.com/jN7AuyW.gif',  // ✓

    // Ato 2
    tamandua: 'https://i.imgur.com/8Breoi9.gif',  // ✓
    anta:     'https://i.imgur.com/0avAEnD.gif',  // ✓
    queixada: 'https://i.imgur.com/0fsGkKs.gif',  // ✓
    sucuri:   'https://i.imgur.com/0dt6Jk2.gif',  // ✓

    // Ato 3
    piranha:  'https://i.imgur.com/KKOPhc5.gif',  // ✓
    lontra:   'https://i.imgur.com/wOHYX2a.gif',  // ✓
    ariranha: 'https://i.imgur.com/7obkFIq.gif',  // ✓
    pirarucu: 'https://i.imgur.com/4dHWgkT.gif',  // ✓

    // Ato 4
    cascavel: 'https://i.imgur.com/4QjmPV2.gif',  // ✓
    coral:    'https://i.imgur.com/8kstFde.gif',  // ✓
    jararaca: 'https://i.imgur.com/5Ll9B9h.gif',  // ✓
    tartaruga:'https://i.imgur.com/wr0u1rt.gif',  // ✓

    // Ato 5
    bode:           'https://i.imgur.com/vknDxdA.gif',  // ✓
    carneiro:       'https://i.imgur.com/UlmnSrt.gif',  // ✓
    cavalo_selvagem:'https://i.imgur.com/Y8LuBY1.gif',  // ✓
    touro_bravo:    'https://i.imgur.com/YAGfZmd.gif',  // ✓

    // Ato 6
    urubu:      'https://i.imgur.com/h4N8ZzS.gif',  // ✓
    carcaara:   'https://i.imgur.com/1A2lqg8.gif',  // ✓
    tatu:       'https://i.imgur.com/5unG9x9.gif',  // ✓
    lobo_guara: 'https://i.imgur.com/f7KgIRB.gif',  // ✓

    // Ato 7
    cachorro_mato: 'https://i.imgur.com/easvBrN.gif',  // ✓
    raposa:        'https://i.imgur.com/rwNleG8.gif',  // ✓
    guaxinim:      'https://i.imgur.com/pFcDvhd.gif',  // ✓
    jaguatirica:   'https://i.imgur.com/vNt4HlF.gif',  // ✓

    // Ato 8
    morcego:      'https://i.imgur.com/rC8e5DI.gif',  // ✓
    coruja:       'https://i.imgur.com/QQoBAVC.gif',  // ✓
    sapo_cururu:  'https://i.imgur.com/LyWtqKO.gif',  // ✓
    seriema:      'https://i.imgur.com/99uSnNa.gif',  // ✓

    // Ato 9
    tucunare: 'https://i.imgur.com/aczVyaZ.gif',  // ✓
    piraiba:  'https://i.imgur.com/muGrFBa.gif',  // ✓
    dourada:  'https://i.imgur.com/4CNoskE.gif',  // ✓
    peixe_boi:'https://i.imgur.com/7VtvsnP.gif',  // ✓

    // Ato 10
    bufalo:      'https://i.imgur.com/TX4UTzH.gif',  // ✓
    vaca_louca:  'https://i.imgur.com/ln3g7es.gif',  // ✓
    cabra_preta: 'https://i.imgur.com/hEu2mzb.gif',  // ✓
    zebu:        'https://i.imgur.com/WNzUfc0.gif',  // ✓

    // Ato 11
    gato_mato:        'https://i.imgur.com/adS0y5o.gif',  // ✓
    mariposa_gigante: 'https://i.imgur.com/WR5SQ3Z.gif',  // ✓
    quati:            'https://i.imgur.com/ZoRG8Ng.gif',  // ✓
    sucuarana:        'https://i.imgur.com/8ym13mq.gif',  // ✓

    // Ato 12
    gaviao:        'https://i.imgur.com/rVfBySE.gif',  // ✓
    falcao:        'https://i.imgur.com/9A1dPFJ.gif',  // ✓
    urutau:        'https://i.imgur.com/M1uYuKk.gif',  // ✓
    aguia_cinzenta:'https://i.imgur.com/0KCW5k4.gif',  // ✓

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
    heroi_Kanarott:        'https://i.imgur.com/6Y2qBQh.gif',  // ✓
    heroi_Jurua:           'https://i.imgur.com/R8Tf3nI.gif',  // ✓
    heroi_BichoFolharal:   'https://i.imgur.com/NCbRRFK.gif',  // ✓
    heroi_Eru:             'https://i.imgur.com/WJZUsKI.gif',  // ✓
    heroi_Teperesik:       'https://i.imgur.com/SzgasL5.gif',  // ✓
    heroi_Andure:          'https://i.imgur.com/XKsY67z.gif',  // ✓
    heroi_PajeAnhanguera:  'https://i.imgur.com/gpb5vvQ.gif',  // ✓
    heroi_MaeDaMata:       'https://i.imgur.com/MjcLAzy.gif',  // ✓
    heroi_Araci:           'https://i.imgur.com/x8gAPJH.gif',  // ✓
    heroi_Tapyrayawara:    'https://i.imgur.com/m0tdSWA.gif',  // ✓
    heroi_Curupira:        'https://i.imgur.com/x47LlSn.gif',  // ✓
    heroi_Kianumanka:      'https://i.imgur.com/khzS8ap.gif',  // ✓
    heroi_AnhangaMirim:    'https://i.imgur.com/2IvBU2b.gif',  // ✓
    heroi_Matinta:         'https://i.imgur.com/1czUJ9V.gif',  // ✓
    heroi_Naia:            'https://i.imgur.com/pOWy6qU.gif',  // ✓
    heroi_Kuati:           'https://i.imgur.com/LrS3Pl8.gif',  // ✓
    heroi_CabocloAgua:     'https://i.imgur.com/e8HyuJQ.gif',  // ✓
    heroi_Tupinamba:       'https://i.imgur.com/wunRaOG.gif',  // ✓
    heroi_Mbaraka:         'https://i.imgur.com/XbG8CIV.gif',  // ✓
    heroi_MaeDoOuro:       'https://i.imgur.com/2W8jVZS.gif',  // ✓
    heroi_PajeAcu:         'https://i.imgur.com/bpt2idM.gif',  // ✓
    heroi_Negrinho:        'https://i.imgur.com/TD6Wz71.gif',  // ✓
    heroi_Ruda:            'https://i.imgur.com/fCvtKEx.gif',  // ✓
    heroi_Abya:            'https://i.imgur.com/3gom0Dy.gif',  // ✓
};


// ================================================================
// 🖼️ A_CENARIOS — BGs, capas, aldeia, UI, elementos (SPRITES_STORY)
// ================================================================
const A_CENARIOS = {
    // ---- BGs (fundos das fases) ----
    bg_1_1:   'https://i.imgur.com/OWIsmOc.png',  // ✓
    bg_1_2:   'https://i.imgur.com/XBd9za6.png',  // ✓
    bg_1_3:   'https://i.imgur.com/iNDxFfh.png',  // ✓
    bg_1_4:   'https://i.imgur.com/A25ehvZ.png',  // ✓
    bg_1_boss:'https://i.imgur.com/s6xi6kN.png',  // ✓

    bg_2_1:'https://i.imgur.com/kSyUim6.jpeg', bg_2_2:'https://i.imgur.com/FR75Ki7.jpeg', bg_2_3:'https://i.imgur.com/xSxokwA.jpeg', bg_2_4:'https://i.imgur.com/ai1sF2j.jpeg', bg_2_boss:'https://i.imgur.com/GZDfSUE.jpeg', // ⬜
    bg_3_1:'https://i.imgur.com/APJZ3H5.jpeg', bg_3_2:'https://i.imgur.com/NIZjVp9.jpeg', bg_3_3:'https://i.imgur.com/AKpmxZP.jpeg', bg_3_4:'https://i.imgur.com/i3RazUV.jpeg', bg_3_boss:'https://i.imgur.com/Z6neiCK.jpeg', // ⬜
    bg_4_1:'https://i.imgur.com/XSzRFKS.jpeg', bg_4_2:'https://i.imgur.com/qoRT3Ow.jpeg', bg_4_3:'https://i.imgur.com/Q7JffSc.jpeg', bg_4_4:'https://i.imgur.com/5jKzAMz.jpeg', bg_4_boss:'https://i.imgur.com/uReOh8Y.jpeg', // ⬜
    bg_5_1:'https://i.imgur.com/xB12YG4.jpeg', bg_5_2:'https://i.imgur.com/OELqKGH.jpeg', bg_5_3:'https://i.imgur.com/zl13TEE.jpeg', bg_5_4:'', bg_5_boss:'', // ⬜
    bg_6_1:'https://i.imgur.com/0uA0EmJ.jpeg', bg_6_2:'https://i.imgur.com/TNiYIOW.jpeg', bg_6_3:'https://i.imgur.com/R7dy3l1.jpeg', bg_6_4:'', bg_6_boss:'https://i.imgur.com/PM2X03k.jpeg', // ⬜
    bg_7_1:'https://i.imgur.com/2V5Vade.jpeg', bg_7_2:'https://i.imgur.com/vFYrS6u.jpeg', bg_7_3:'https://i.imgur.com/uuwebc7.jpeg', bg_7_4:'https://i.imgur.com/c5v6Xhq.jpeg', bg_7_boss:'https://i.imgur.com/3jcyTxM.jpeg', // ⬜
    bg_8_1:'https://i.imgur.com/LjK6iRf.jpeg', bg_8_2:'https://i.imgur.com/cJnBgr2.jpeg', bg_8_3:'https://i.imgur.com/i8I1DX9.jpeg', bg_8_4:'https://i.imgur.com/yeBRVQS.jpeg', bg_8_boss:'https://i.imgur.com/h5tOZTg.jpeg', // ⬜
    bg_9_1:'https://i.imgur.com/ps4lpmO.jpeg', bg_9_2:'https://i.imgur.com/CcGDrP3.jpeg', bg_9_3:'https://i.imgur.com/bffYrxS.jpeg', bg_9_4:'https://i.imgur.com/GOn5cq2.jpeg', bg_9_boss:'https://i.imgur.com/Hxuk4D7.jpeg', // ⬜
    bg_10_1:'https://i.imgur.com/uk6orEA.jpeg', bg_10_2:'https://i.imgur.com/oKSFTrj.jpeg', bg_10_3:'https://i.imgur.com/xESwVbd.jpeg', bg_10_4:'https://i.imgur.com/H6nMV0a.jpeg', bg_10_boss:'blob:https://imgur.com/c5d6c510-8a7e-4c76-9e4d-e9951bfecac7', // ⬜
    bg_11_1:'https://i.imgur.com/ng5p9I9.jpeg', bg_11_2:'https://i.imgur.com/mpjAdwu.jpeg', bg_11_3:'', bg_11_4:'https://i.imgur.com/ZcGX6EM.jpeg', bg_11_boss:'https://i.imgur.com/ON12mrt.jpeg', // ⬜
    bg_12_1:'https://i.imgur.com/0uA0EmJ.jpeg', bg_12_2:'https://i.imgur.com/TNiYIOW.jpeg', bg_12_3:'https://i.imgur.com/DVpLGlv.jpeg', bg_12_4:'https://i.imgur.com/Z2m51qR.jpeg', bg_12_boss:'https://i.imgur.com/uU42bT0.jpeg', // ⬜
    bg_13_1:'https://i.imgur.com/rkJEdJp.jpeg', bg_13_2:'https://i.imgur.com/S5eE3KZ.jpeg', bg_13_3:'https://i.imgur.com/WBaIVqS.jpeg', bg_13_4:'https://i.imgur.com/Ch1ScWr.jpeg', // ⬜
    anhanga_fase2: 'https://i.imgur.com/y3owdBe.gif',

    // ---- Capas (Atos) ----
    capa_ato1: 'https://i.imgur.com/pEXoYe0.jpeg',  // ✓
    capa_ato2: 'https://i.imgur.com/tkn3w1A.jpeg',  // ✓
    capa_ato3: 'https://i.imgur.com/enf4Ffa.jpeg',  // ✓
    capa_ato4: 'https://i.imgur.com/BNl5IGf.jpeg',  // ✓
    capa_ato5: 'https://i.imgur.com/TCeWp2u.jpeg',  // ✓
    capa_ato6: 'https://i.imgur.com/1hsYJGY.jpeg',  // ✓
    capa_ato7: 'https://i.imgur.com/Ajkb19b.jpeg',  // ✓
    capa_ato8: 'https://i.imgur.com/clamKCi.jpeg',  // ✓
    capa_ato9: 'https://i.imgur.com/N2a1yXT.jpeg',  // ✓
    capa_ato10:'https://i.imgur.com/13DFRys.jpeg',  // ✓
    capa_ato11:'https://i.imgur.com/wAdrEXH.jpeg',  // ✓
    capa_ato12:'https://i.imgur.com/cFTni7W.jpeg',  // ✓
    capa_ato13:'https://i.imgur.com/J3lDlLS.jpeg',  // ✓

    // ---- Aldeia ----
    aldeia_bg:         'https://i.imgur.com/ld3V2eD.png',  // ✓
    aldeia_atos:       'https://i.imgur.com/BrloIjF.png',  // ✓
    aldeia_oca:        'https://i.imgur.com/419FdCx.png',  // ✓
    aldeia_loja:       'https://i.imgur.com/dFSunKa.png',  // ✓
    aldeia_ritual:     'https://i.imgur.com/wb2Nu4l.png',  // ✓
    aldeia_bestiario:  'https://i.imgur.com/RQn91EK.png',  // ✓
    aldeia_tesouraria: 'https://i.imgur.com/vrurP0D.png',  // ✓
    aldeia_eventos:    '',                                 // Fundo tela de Eventos (opcional em A_CENARIOS)

    // ---- Armas (ícones) ----
    arma_cajado:  'https://i.imgur.com/gPTB4uf.png',  // ✓
    arma_arco:    'https://i.imgur.com/gc0JbJn.png',  // ✓
    arma_manopla: 'https://i.imgur.com/zWnVhxt.png',  // ✓

    // ---- UI ----
    ui_gold:       'https://i.imgur.com/eot4lpq.png',  // ✓
    ui_xp:         'https://i.imgur.com/gDpWAVD.png',  // ✓
    ui_swap:       'https://i.imgur.com/12PFW5I.png',  // ✓
    ui_home:       'https://i.imgur.com/ld3V2eD.png',  // ✓
    ui_play:       'https://i.imgur.com/zX6fo9T.png',  // ✓
    ui_gift:       'https://i.imgur.com/a5t2pWl.png',  // ✓
    ui_crown:      'https://i.imgur.com/Ejd2WD1.png',  // ✓
    ui_skull:      'https://i.imgur.com/GPSPBly.png',  // ✓
    ui_lock:       'https://i.imgur.com/wGgq9l7.png',  // ✓
    ui_check:      'https://i.imgur.com/f9OAlJd.png',  // ✓
    ui_arrow:      'https://i.imgur.com/zX6fo9T.png',  // ✓
    ui_warn:       'https://i.imgur.com/p1w8rbr.png',  // ✓
    ui_medal:      'https://i.imgur.com/hjkcQaX.png',  // ✓
    ui_star:       'https://i.imgur.com/2sAWf9l.png',  // ✓
    ui_star_empty: 'https://i.imgur.com/E2pcuI7.png',  // ✓
    ui_sparkle:    '',  // ⬜

    // ---- Elementos ----
    elem_fogo:  'https://i.imgur.com/JouEZbM.png',  // ✓
    elem_agua:  'https://i.imgur.com/tMRUv48.png',  // ✓
    elem_terra: 'https://i.imgur.com/ZVPQ9iH.png',  // ✓
    elem_ar:    'https://i.imgur.com/HLqTdbd.png',  // ✓

    // ---- Ícones auxiliares ----
    icon_story:   'https://i.imgur.com/aL5KByZ.png',  // ✓
    icon_locked:  'https://i.imgur.com/wGgq9l7.png',  // ✓
    icon_unlocked:'',  // ⬜
    icon_skull:   'https://i.imgur.com/GPSPBly.png',  // ✓
    icon_drop:    'https://i.imgur.com/a5t2pWl.png',  // ✓
    icon_gold:    'https://i.imgur.com/LIfKWB8.png',  // ✓
};


// ================================================================
// 🔔 A_ICONS — Sistema ICONS do entidades.js
// ================================================================
const A_ICONS = {
    tutorial:        'https://i.imgur.com/CLLlmsL.png',  // ✓
    jogar_turno:     'https://i.imgur.com/EFtaaXG.png',  // ✓
    continuar:       'https://i.imgur.com/EFtaaXG.png',  // ✓
    fechar:          'https://i.imgur.com/dSAFF6Z.png',  // ✓
    menu:            'https://i.imgur.com/aRBr7IW.png',  // ✓
    mecanicas:       'https://i.imgur.com/YZvjiau.png',  // ✓
    modo_boss:       'https://i.imgur.com/MNJszBU.png',  // ✓
    modo_pvp:        'https://i.imgur.com/sl0XfJ0.png',  // ✓
    poder_ancestral: 'https://i.imgur.com/2IMTxPN.png',  // ✓
    elem_fogo:       'https://i.imgur.com/C83hieX.png',  // ✓
    elem_agua:       'https://i.imgur.com/HkngnNK.png',  // ✓
    elem_terra:      'https://i.imgur.com/mI0GiX5.png',  // ✓
    elem_ar:         'https://i.imgur.com/f1iVHmr.png',  // ✓
    turno:           'https://i.imgur.com/IxwGkhV.png',  // ✓
    vitoria:         'https://i.imgur.com/XiWkjxX.png',  // ✓
    derrota:         'https://i.imgur.com/gsGOKMB.png',  // ✓
    muiraquita:      'https://i.imgur.com/WAWqKeB.png',  // ✓
};


// ================================================================
// ⚔️ A_WEAPONS — 39 armas (STORY_WEAPON_SPRITES)
// ================================================================
const A_WEAPONS = {
    // ---- Tacapes ----
    tacape_1:  'https://i.imgur.com/JeMUGif.png',  // ✓
    tacape_2:  'https://i.imgur.com/bonFE6Q.png',  // ✓
    tacape_3:  'https://i.imgur.com/CKbLG63.png',  // ✓
    tacape_4:  'https://i.imgur.com/vDTc5ET.png',  // ✓
    tacape_5:  'https://i.imgur.com/0KV05fS.png',  // ✓
    tacape_6:  'https://i.imgur.com/7FI3hyM.png',  // ✓
    tacape_7:  'https://i.imgur.com/fc432IH.png',  // ✓
    tacape_8:  'https://i.imgur.com/60239w2.png',  // ✓
    tacape_9:  'https://i.imgur.com/o0wTy1Q.png',  // ✓
    tacape_10: 'https://i.imgur.com/iMlw6g5.png',  // ✓
    tacape_11: 'https://i.imgur.com/JO3VQKP.png',  // ✓
    tacape_12: 'https://i.imgur.com/yXW92BI.png',  // ✓
    tacape_13: 'https://i.imgur.com/AFY5TpJ.png',  // ✓

    // ---- Flechas ----
    flecha_1:  'https://i.imgur.com/W1SWNIm.png',  // ✓
    flecha_2:  'https://i.imgur.com/brvmlds.png',  // ✓
    flecha_3:  'https://i.imgur.com/s6UQFIB.png',  // ✓
    flecha_4:  'https://i.imgur.com/UZogzVw.png',  // ✓
    flecha_5:  'https://i.imgur.com/9RHZmRc.png',  // ✓
    flecha_6:  'https://i.imgur.com/V32dqsu.png',  // ✓
    flecha_7:  'https://i.imgur.com/V32dqsu.png',  // ✓
    flecha_8:  'https://i.imgur.com/gB6NQb6.png',  // ✓
    flecha_9:  'https://i.imgur.com/QEKCFfr.png',  // ✓
    flecha_10: 'https://i.imgur.com/lr6637l.png',  // ✓
    flecha_11: 'https://i.imgur.com/7e4xi88.png',  // ✓
    flecha_12: 'https://i.imgur.com/TlFeeUD.png',  // ✓
    flecha_13: 'https://i.imgur.com/jIrYoSM.png',  // ✓

    // ---- Cajados ----
    cajado_1:  'https://i.imgur.com/ektoPWs.png',  // ✓
    cajado_2:  'https://i.imgur.com/ghogsnB.png',  // ✓
    cajado_3:  'https://i.imgur.com/mncGqpv.png',  // ✓
    cajado_4:  'https://i.imgur.com/e8R6ily.png',  // ✓
    cajado_5:  'https://i.imgur.com/vtgLK9Y.png',  // ✓
    cajado_6:  'https://i.imgur.com/bfRaJq1.png',  // ✓
    cajado_7:  'https://i.imgur.com/aE7lwvY.png',  // ✓
    cajado_8:  'https://i.imgur.com/aKOdqRJ.png',  // ✓
    cajado_9:  'https://i.imgur.com/IoEtQGB.png',  // ✓
    cajado_10: 'https://i.imgur.com/0uKsLbe.png',  // ✓
    cajado_11: 'https://i.imgur.com/xzLYPZQ.png',  // ✓
    cajado_12: 'https://i.imgur.com/M7tBX5E.png',  // ✓
    cajado_13: 'https://i.imgur.com/uzAOiFu.png',  // ✓
};


// ================================================================
// 🧿 A_AMULETS — 13 amuletos (STORY_AMULET_SPRITES)
// ================================================================
const A_AMULETS = {
    amuleto_1:  'https://i.imgur.com/wZNdnfe.png',  // ✓
    amuleto_2:  'https://i.imgur.com/grxwdL7.png',  // ✓
    amuleto_3:  'https://i.imgur.com/1Au85vR.png',  // ✓
    amuleto_4:  'https://i.imgur.com/cBaWgUV.png',  // ✓
    amuleto_5:  'https://i.imgur.com/NCSB2In.png',  // ✓
    amuleto_6:  'https://i.imgur.com/nbWin30.png',  // ✓
    amuleto_7:  'https://i.imgur.com/SdrNTgW.png',  // ✓
    amuleto_8:  'https://i.imgur.com/MZqecGu.png',  // ✓
    amuleto_9:  'https://i.imgur.com/60PhZcr.png',  // ✓
    amuleto_10: 'https://i.imgur.com/GhVUlJ8.png',  // ✓
    amuleto_11: 'https://i.imgur.com/Ugx2s1z.png',  // ✓
    amuleto_12: 'https://i.imgur.com/rRwaKTH.png',  // ✓
    amuleto_13: 'https://i.imgur.com/oDtZdxA.png',  // ✓
};


// ================================================================
// 💎 A_MATERIALS — Materiais (STORY_MATERIAL_SPRITES)
// ================================================================
const A_MATERIALS = {
    // ---- Ato 1 ----
    espinho:          'https://i.imgur.com/lEnuaey.png',  // ✓
    espinho_raro:     'https://i.imgur.com/YNUNntc.png',  // ✓
    pele_jacare:      'https://i.imgur.com/BG6eT8i.png',  // ✓
    escama_brilhante: 'https://i.imgur.com/FKvYzZ3.png',  // ✓
    chifre_cervo:     'https://i.imgur.com/I41gtiJ.png',  // ✓
    chifre_ancestral: 'https://i.imgur.com/8kPnUtX.png',  // ✓
    garra_onca:       'https://i.imgur.com/TLwSsmn.png',  // ✓
    garra_lendaria:   'https://i.imgur.com/8yK7V89.png',  // ✓
    gorro_saci:       'https://i.imgur.com/5KCdWWZ.png',  // ✓
    amuleto_saci:     'https://i.imgur.com/wZNdnfe.png',  // ✓

    // ---- Ato 2 ----
    pelo_tamandua:      'https://i.imgur.com/nkvQ3EG.png',  // ✓
    garra_tamandua:     'https://i.imgur.com/g8MZYeu.png',  // ✓
    couro_anta:         'https://i.imgur.com/WDIf5e7.png',  // ✓
    chifre_anta:        'https://i.imgur.com/DUAD1UB.png',  // ✓
    cera_queixada:      'https://i.imgur.com/lp2iykt.png',  // ✓
    presa_queixada:     'https://i.imgur.com/yi9oRFy.png',  // ✓
    escama_sucuri:      'https://i.imgur.com/ITchbmQ.png',  // ✓
    pele_sucuri:        'https://i.imgur.com/TQAUp0L.png',  // ✓
    pelo_mapinguari:    'https://i.imgur.com/Mgy0IG8.png',  // ✓
    amuleto_mapinguari: 'https://i.imgur.com/grxwdL7.png',  // ✓
    semente_vento: 'https://i.imgur.com/iGSbGX6.png',

    // ---- Ato 3 ----
    escama_piranha:  'https://i.imgur.com/kgoUTpU.png',  // ✓
    dente_piranha:   'https://i.imgur.com/3zk4fmC.png',  // ✓
    pelo_lontra:     'https://i.imgur.com/kI3a2zX.png',  // ✓
    garra_lontra:    'https://i.imgur.com/kNdKrkP.png',  // ✓
    pelo_ariranha:   'https://i.imgur.com/zCM98NX.png',  // ✓
    dente_ariranha:  'https://i.imgur.com/EdSUqjg.png',  // ✓
    escama_pirarucu: 'https://i.imgur.com/XpUjh4G.png',  // ✓
    lingua_pirarucu: 'https://i.imgur.com/DRTmmiT.png',  // ✓
    joia_iara:       'https://i.imgur.com/j2zjNYG.png',  // ✓
    amuleto_iara:    'https://i.imgur.com/1Au85vR.png',  // ✓

    // ---- Ato 4 ----
    pele_cascavel:     'https://i.imgur.com/l8tPijz.png',  // ✓
    chocalho_cascavel: 'https://i.imgur.com/HpZIXLn.png',  // ✓
    anel_coral:        'https://i.imgur.com/ecZV4QI.png',  // ✓
    veneno_coral:      'https://i.imgur.com/ItUix5K.png',  // ✓
    pele_jararaca:     'https://i.imgur.com/hOJwfmd.png',  // ✓
    presa_jararaca:    'https://i.imgur.com/4MBzwuX.png',  // ✓
    casco_tartaruga:   'https://i.imgur.com/O4HKJzr.png',  // ✓
    ovo_tartaruga:     'https://i.imgur.com/4Rtovom.png',  // ✓
    escama_boitata:    'https://i.imgur.com/9NBxzxu.png',  // ✓
    amuleto_boitata:   'https://i.imgur.com/cBaWgUV.png',  // ✓

    // ---- Ato 5 ----
    chifre_bode:     'https://i.imgur.com/PEUng6v.png',  // ✓
    pelo_bode:       'https://i.imgur.com/K1iK21s.png',  // ✓
    la_carneiro:     'https://i.imgur.com/RDgvubw.png',  // ✓
    chifre_carneiro: 'https://i.imgur.com/akmk5Rc.png',  // ✓
    crina_cavalo:    'https://i.imgur.com/4YV8EKn.png',  // ✓
    casco_cavalo:    'https://i.imgur.com/ZowdhMC.png',  // ✓
    chifre_touro:    'https://i.imgur.com/YRtPJ8l.png',  // ✓
    couro_touro:     'https://i.imgur.com/gZeLGoE.png',  // ✓
    ferradura_mula:  'https://i.imgur.com/j0KDfvl.png',  // ✓
    amuleto_mula:    'https://i.imgur.com/NCSB2In.png',  // ✓

    // ---- Ato 6 ----
    pena_urubu:      'https://i.imgur.com/rXrxotX.png',  // ✓
    bico_urubu:      'https://i.imgur.com/5taPpjh.png',  // ✓
    pena_carcara:    'https://i.imgur.com/WZ6M71Z.png',  // ✓
    garra_carcara:   'https://i.imgur.com/mnVsZ8c.png',  // ✓
    placa_tatu:      'https://i.imgur.com/PWN8WJN.png',  // ✓
    garra_tatu:      'https://i.imgur.com/0GVyG4N.png',  // ✓
    pelo_lobo_guara: 'https://i.imgur.com/SACZHLY.png',  // ✓
    presa_lobo_guara:'https://i.imgur.com/4xBtg0m.png',  // ✓
    osso_corpo_seco: 'https://i.imgur.com/yCGLbk6.png',  // ✓
    amuleto_corpo_seco: 'https://i.imgur.com/nbWin30.png', // ✓

    // ---- Ato 7 ----
    pelo_cachorro_mato: 'https://i.imgur.com/CzuZlmm.png',  // ✓
    presa_cachorro_mato:'https://i.imgur.com/OKvf39t.png',  // ✓
    cauda_raposa:       'https://i.imgur.com/VA8rW74.png',  // ✓
    pelo_raposa:        'https://i.imgur.com/whEu4si.png',  // ✓
    mascara_guaxinim:   'https://i.imgur.com/hpcbhjV.png',  // ✓
    garra_guaxinim:     'https://i.imgur.com/vlxB7Zf.png',  // ✓
    pelo_jaguatirica:   'https://i.imgur.com/PJpgkA5.png',  // ✓
    garra_jaguatirica:  'https://i.imgur.com/BJbRLkT.png',  // ✓
    pelo_lobisomem:     'https://i.imgur.com/Q6GTFIi.png',  // ✓
    amuleto_lobisomem:  'https://i.imgur.com/SdrNTgW.png',  // ✓

    // ---- Ato 8 ----
    asa_morcego:    'https://i.imgur.com/ZGi0F9K.png',  // ✓
    presa_morcego:  'https://i.imgur.com/rlTYIxR.png',  // ✓
    pena_coruja:    'https://i.imgur.com/5vpxoKa.png',  // ✓
    olho_coruja:    'https://i.imgur.com/Y7A1wW9.png',  // ✓
    pele_sapo:      'https://i.imgur.com/Oug9mNH.png',  // ✓
    veneno_sapo:    'https://i.imgur.com/1AZH1rO.png',  // ✓
    pena_seriema:   'https://i.imgur.com/udfo4lA.png',  // ✓
    bico_seriema:   'https://i.imgur.com/2Pu8FLf.png',  // ✓
    caldeirao_cuca: 'https://i.imgur.com/D73xfFj.png',  // ✓
    amuleto_cuca:   'https://i.imgur.com/MZqecGu.png',  // ✓

    // ---- Ato 9 ----
    escama_tucunare:  'https://i.imgur.com/ATGdiol.png',  // ✓
    dente_tucunare:   'https://i.imgur.com/mnVsZ8c.png',  // ✓
    escama_piraiba:   'https://i.imgur.com/ow8TFQ9.png',  // ✓
    lingua_piraiba:   'https://i.imgur.com/TNMkNZH.png',  // ✓
    escama_dourada:   'https://i.imgur.com/oJEjSCR.png',  // ✓
    barbatana_dourada:'https://i.imgur.com/M0yxEz8.png',  // ✓
    couro_peixe_boi:  'https://i.imgur.com/hMxADzR.png',  // ✓
    osso_peixe_boi:   'https://i.imgur.com/wpLp3Fz.png',  // ✓
    flor_boto:        'https://i.imgur.com/VjU6qOb.png',  // ✓
    amuleto_boto:     'https://i.imgur.com/60PhZcr.png',  // ✓

    // ---- Ato 10 ----
    chifre_bufalo: 'https://i.imgur.com/81JTkR3.png',  // ✓
    couro_bufalo:  'https://i.imgur.com/ZNeUIi9.png',  // ✓
    sino_vaca:     'https://i.imgur.com/eC6RONh.png',  // ✓
    chifre_vaca:   'https://i.imgur.com/8mLj2H3.png',  // ✓
    chifre_cabra:  'https://i.imgur.com/2Ef2uzL.png',  // ✓
    pelo_cabra:    'https://i.imgur.com/jZuInjs.png',  // ✓
    corcova_zebu:  'https://i.imgur.com/ricPmaF.png',  // ✓
    chifre_zebu:   'https://i.imgur.com/QdR6ZbI.png',  // ✓
    chifre_boi:    'https://i.imgur.com/HaNOyts.png',  // ✓
    amuleto_boi:   'https://i.imgur.com/GhVUlJ8.png',  // ✓

    // ---- Ato 11 ----
    pelo_gato_mato:  'https://i.imgur.com/KKWzAjN.png',  // ✓
    garra_gato_mato: 'https://i.imgur.com/OVzXdR7.png',  // ✓
    asa_mariposa:    'https://i.imgur.com/tVh2HIp.png',  // ✓
    po_mariposa:     'https://i.imgur.com/eHR7wl4.png',  // ✓
    mascara_quati:   'https://i.imgur.com/u3u0t9f.png',  // ✓
    cauda_quati:     'https://i.imgur.com/4YSOwAo.png',  // ✓
    pelo_sucuarana:  'https://i.imgur.com/VxUQeoh.png',  // ✓
    garra_sucuarana: 'https://i.imgur.com/baOFA8X.png',  // ✓
    raio_lunar:      'https://i.imgur.com/rRMX5zO.png',  // ✓
    amuleto_jaci:    'https://i.imgur.com/Ugx2s1z.png',  // ✓

    // ---- Ato 12 ----
    pena_gaviao:  'https://i.imgur.com/uKsKkCO.png',  // ✓
    garra_gaviao: 'https://i.imgur.com/pAcExMf.png',  // ✓
    pena_falcao:  'https://i.imgur.com/e0Jl4m6.png',  // ✓
    garra_falcao: 'https://i.imgur.com/OVzXdR7.png',  // ✓
    pena_urutau:  'https://i.imgur.com/RJ5R30X.png',  // ✓
    olho_urutau:  'https://i.imgur.com/MXv4iR4.png',  // ✓
    pena_aguia:   'https://i.imgur.com/Voa3glg.png',  // ✓
    garra_aguia:  'https://i.imgur.com/mnVsZ8c.png',  // ✓
    coroa_solar:  'https://i.imgur.com/eU5rrOA.png',  // ✓
    amuleto_guaraci: 'https://i.imgur.com/rRwaKTH.png', // ✓

    // ---- Ato 13 ----
    fragmento_abismo: 'https://i.imgur.com/mEsrwkS.png',  // ✓
    essencia_anhanga: 'https://i.imgur.com/cfBkyLL.png',  // ✓

    // ---- V10.80 — NOVOS (vazios → usa emoji) ----
    coracao_vazio:    '',  // ⬜ 🖤
    essencia_sombria: '',  // ⬜ 🌑
    nucleo_abismo:    '',  // ⬜ 💀
    fragmento_teju:   'https://i.imgur.com/KZLVehp.png',  // ⬜ 🔥 (ver A_EVENTO)
    fragmento_mboi:   'https://i.imgur.com/UbqoKLo.png',  // ⬜ 💧 (ver A_EVENTO)
    fragmento_monai:  'https://i.imgur.com/tsb1S32.png',  // ⬜ 🌪️ (ver A_EVENTO)
    fragmento_jasy:   'https://i.imgur.com/eHA6G7Y.png',  // ⬜ ☀️ (ver A_EVENTO)
    fragmento_kurupi: 'https://i.imgur.com/lZUTJtt.png',  // ⬜ 🌱 (ver A_EVENTO)
    fragmento_aoao:   'https://i.imgur.com/kFp1ZU4.png',  // ⬜ 🐾 (ver A_EVENTO)
    fragmento_luison: 'https://i.imgur.com/khrbQlR.png',  // ⬜ 🌑 (ver A_EVENTO)
};


// ================================================================
// 🎉 A_EVENTO — Bosses + Armas + Fragmentos (EVENTO_SPRITES)
// ================================================================
const A_EVENTO = {
    // ---- Bosses do Evento ----
    teju_jagua:  'https://i.imgur.com/0atgaFe.gif',  // ✓
    mboi_tui:    'https://i.imgur.com/69aaS7o.gif',  // ✓
    monai:       'https://i.imgur.com/iJl1nlQ.gif',  // ✓
    jasy_jatere: 'https://i.imgur.com/sAeJs3R.gif',  // ✓
    kurupi:      'https://i.imgur.com/gMVyzEk.gif',  // ✓
    ao_ao:       'https://i.imgur.com/CxdJ0y5.gif',  // ✓
    luison:      'https://i.imgur.com/PRdbFLR.gif',  // ✓
    pesadelo:    'https://i.imgur.com/L43Dzl2.gif',  // ✓

    // ---- Armas do Evento (21) ----
    arma_teju_tacape:   'https://i.imgur.com/lLVprTE.png',  // ✓
    arma_teju_flecha:   'https://i.imgur.com/zuBrBm1.png',  // ✓
    arma_teju_cajado:   'https://i.imgur.com/Z5fZdzT.png',  // ✓
    arma_mboi_tacape:   'https://i.imgur.com/yG0vaOB.png',  // ✓
    arma_mboi_flecha:   'https://i.imgur.com/quiGqux.png',  // ✓
    arma_mboi_cajado:   'https://i.imgur.com/TmWTowF.png',  // ✓
    arma_monai_tacape:  'https://i.imgur.com/6wI2Ctu.png',  // ✓
    arma_monai_flecha:  'https://i.imgur.com/AtwwLRj.png',  // ✓
    arma_monai_cajado:  'https://i.imgur.com/yIazf0k.png',  // ✓
    arma_jasy_tacape:   'https://i.imgur.com/JiE579L.png',  // ✓
    arma_jasy_flecha:   'https://i.imgur.com/VY6BuM3.png',  // ✓
    arma_jasy_cajado:   'https://i.imgur.com/t3gPgqF.png',  // ✓
    arma_kurupi_tacape: 'https://i.imgur.com/OfTmKyD.png',  // ✓
    arma_kurupi_flecha: 'https://i.imgur.com/PICIZDe.png',  // ✓
    arma_kurupi_cajado: 'https://i.imgur.com/S55ogba.png',  // ✓
    arma_aoao_tacape:   'https://i.imgur.com/vcd54H6.png',  // ✓
    arma_aoao_flecha:   'https://i.imgur.com/Hb9fKsR.png',  // ✓
    arma_aoao_cajado:   'https://i.imgur.com/BVMs4O9.png',  // ✓
    arma_luison_tacape: 'https://i.imgur.com/3gfyDqQ.png',  // ✓
    arma_luison_flecha: 'https://i.imgur.com/xmJQr2B.png',  // ✓
    arma_luison_cajado: 'https://i.imgur.com/IUL7382.png',  // ✓

    // ---- Fragmentos Divinos (7) ----
    fragmento_teju:   'https://i.imgur.com/KZLVehp.png',  // ✓
    fragmento_mboi:   'https://i.imgur.com/UbqoKLo.png',  // ✓
    fragmento_monai:  'https://i.imgur.com/tsb1S32.png',  // ✓
    fragmento_jasy:   'https://i.imgur.com/eHA6G7Y.png',  // ✓
    fragmento_kurupi: 'https://i.imgur.com/lZUTJtt.png',  // ✓
    fragmento_aoao:   'https://i.imgur.com/kFp1ZU4.png',  // ✓
    fragmento_luison: 'https://i.imgur.com/khrbQlR.png',  // ✓
};


// ================================================================
// ⚔️ A_RAID_ASSETS — Chefes, habilidades e equipamentos das Raids
// ----------------------------------------------------------------
// Sprites vazios usam os emojis configurados aqui como fallback.
// Sons aceitam uma chave existente em A_SFX ou uma URL/caminho.
// ================================================================
const A_RAID_ASSETS = {
    bosses: {
        cobra_norato:      { sprite: 'https://i.imgur.com/3payBIK.gif', emoji: '🐍' },
        cabeca_cuia:       { sprite: 'https://i.imgur.com/btYl0rM.gif', emoji: '🏺' },
        besta_fera:        { sprite: 'https://i.imgur.com/9g8PrXW.gif', emoji: '🐗' },
        pombero:           { sprite: 'https://i.imgur.com/2uZJgtD.gif', emoji: '🌿' },
        minhocao_pantanal: { sprite: 'https://i.imgur.com/1XqeIii.gif', emoji: '🐉' },
        minuano:           { sprite: 'https://i.imgur.com/NxWduZB.gif', emoji: '🌬️' },
        guajara:           { sprite: 'https://i.imgur.com/1UY6U3A.gif', emoji: '🦀' },
        lampiao:           { sprite: 'https://i.imgur.com/IGuB1mp.gif', emoji: '🤠' },
    },
    skills: {
        norato_correnteza: { sprite: '', emoji: '🌊', sound: 'iara1' },
        norato_redemoinho: { sprite: '', emoji: '🌀', sound: 'iara2' },
        cuia_fenda:        { sprite: '', emoji: '🔥', sound: 'urro' },
        cuia_turbilhao:    { sprite: '', emoji: '🌪️', sound: 'splash' },
        besta_varredura:   { sprite: '', emoji: '🌵', sound: 'urro' },
        besta_investida:   { sprite: '', emoji: '💥', sound: 'bote' },
        pombero_assobio:   { sprite: 'https://i.imgur.com/2j6GUqw.gif', emoji: '🍃', sound: 'asas' },
        pombero_raizes:    { sprite: '', emoji: '🌱', sound: 'garras' },
        minhocao_cheia:    { sprite: '', emoji: '🌊', sound: 'splash' },
        minhocao_fundo:    { sprite: '', emoji: '🪨', sound: 'bote' },
        minuano_frente:    { sprite: '', emoji: '❄️', sound: 'asas' },
        minuano_geada:     { sprite: '', emoji: '🌨️', sound: 'minoa2' },
        guajara_mare:      { sprite: '', emoji: '🌊', sound: 'splash' },
        guajara_voragem:   { sprite: '', emoji: '🌀', sound: 'iara2' },
        lampiao_tiro:      { sprite: '', emoji: '🔫', sound: 'bote' },
        lampiao_peixeira:  { sprite: 'https://i.imgur.com/jjgVWxa.png', emoji: '🔪', sound: 'bote' },
    },
    // 🔮 Invocações (aliados do chefe). Sprite vazio usa o emoji.
    summons: {
        pombero_cabure: { sprite: 'https://i.imgur.com/2j6GUqw.gif', emoji: '🦉' },
    },
    weapons: {
        raid_cobra_norato_tacape: 'https://i.imgur.com/hzZfkA7.png', raid_cobra_norato_flecha: 'https://i.imgur.com/G0EFliK.png', raid_cobra_norato_cajado: 'https://i.imgur.com/XrAqHbY.png',
        raid_cabeca_cuia_tacape: 'https://i.imgur.com/frMT8BW.png', raid_cabeca_cuia_flecha: 'https://i.imgur.com/0Fo4LQA.png', raid_cabeca_cuia_cajado: 'https://i.imgur.com/wmr6YeR.png',
        raid_besta_fera_tacape: 'https://i.imgur.com/MtCp0sK.png', raid_besta_fera_flecha: 'https://i.imgur.com/GDzZO1f.png', raid_besta_fera_cajado: 'https://i.imgur.com/XngcSjx.png',
        raid_pombero_tacape: 'https://i.imgur.com/Q6gqShy.png', raid_pombero_flecha: 'https://i.imgur.com/0Lch2xX.png', raid_pombero_cajado: 'https://i.imgur.com/dkqn197.png',
        raid_minhocao_pantanal_tacape: 'https://i.imgur.com/PA8Brlb.png', raid_minhocao_pantanal_flecha: 'https://i.imgur.com/7FtWwqe.png', raid_minhocao_pantanal_cajado: 'https://i.imgur.com/lzfRf3d.png',
        raid_minuano_tacape: 'https://i.imgur.com/dhuOCzv.png', raid_minuano_flecha: 'https://i.imgur.com/DgYf48H.png', raid_minuano_cajado: 'https://i.imgur.com/F6kSc9f.png',
        raid_guajara_tacape: 'https://i.imgur.com/plDmA0K.png', raid_guajara_flecha: 'https://i.imgur.com/S0Wb5BJ.png', raid_guajara_cajado: 'https://i.imgur.com/gNQ2ah6.png',
        raid_lampiao_tacape: '', raid_lampiao_flecha: '', raid_lampiao_cajado: '',
    },
    amulets: {
        raid_cobra_norato_amuleto: 'https://i.imgur.com/OgT1407.png',
        raid_cabeca_cuia_amuleto: 'https://i.imgur.com/fcCvR2s.png',
        raid_besta_fera_amuleto: 'https://i.imgur.com/MSAIZVn.png',
        raid_pombero_amuleto: 'https://i.imgur.com/URmk2i8.png',
        raid_minhocao_pantanal_amuleto: 'https://i.imgur.com/gIcTGes.png',
        raid_minuano_amuleto: 'https://i.imgur.com/MsnHrqO.png',
        raid_guajara_amuleto: 'https://i.imgur.com/u8COBgP.png',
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
    Kanarott:         '',  // ⬜
    'Juruá':          '',  // ⬜
    'Bicho Folharal': '',  // ⬜
    Eru:              '',  // ⬜
    Teperesik:        '',  // ⬜
    'Anduré':         '',  // ⬜
    'Pajé Anhanguera':'',  // ⬜
    'Mãe da Mata':    '',  // ⬜
    Araci:            '',  // ⬜
    "Tapyra'yawara":  '',  // ⬜
    'Curupira':       '',  // ⬜
    'Kianumanka-Manã':'',  // ⬜
    'Anhanga-Mirim':  '',  // ⬜
    'Matinta Pereira':'',  // ⬜
    'Naiá':           '',  // ⬜
    'Kuatí':          '',  // ⬜
    "Caboclo d'Água": '',  // ⬜
    'Tupinambá':      '',  // ⬜
    'Mbaraká':        '',  // ⬜
    'Mãe-do-Ouro':    '',  // ⬜
    'Pajé-Açu':       '',  // ⬜
    'Negrinho do Pastoreio': '', // ⬜
    'Rudá':           '',  // ⬜
};


// ================================================================
// 🖼️ A_HERO_PA_IMAGES — Imagens reais do PA (opcional)
// ================================================================
const A_HERO_PA_IMAGES = {
    Tupa: '', Sume: '', Caipora: '',
    Kanarott: '', 'Juruá': '', 'Bicho Folharal': '', Eru: '', Teperesik: '',
    'Anduré': '', 'Mãe da Mata': '', 'Pajé Anhanguera': '', Araci: '',
    "Tapyra'yawara": '',
};

const A_STORY_FX = {
    spike_burst: 'https://i.imgur.com/tJ3dO1s.png',
    spike_roll: 'https://i.imgur.com/QttcQrj.png',
    jaw_snap: 'https://i.imgur.com/xSvWvNx.png',
    tail_whip: 'https://i.imgur.com/KkzGAY1.png',
    antler_charge: 'https://i.imgur.com/jSLWgto.png',
    hoof_stomp: 'https://i.imgur.com/bbViaiw.png',
    pounce_arc: 'https://i.imgur.com/r3KQ85p.png',
    claw_slash: 'https://i.imgur.com/r3KQ85p.png',
    fang_bite: 'https://i.imgur.com/LGPJ1nD.png',
    wing_gust: 'https://i.imgur.com/ZLoFtuS.png',
    peck_beak: 'https://i.imgur.com/7DnDATC.png',
    coil_wrap: 'https://i.imgur.com/CR7b6qJ.png',
    sting_venom: 'https://i.imgur.com/WDr1mko.png',
    splash_wave: 'https://i.imgur.com/s6lL5PM.png',
    fin_slash: 'https://i.imgur.com/HbejI8O.png',
    ground_crack: 'https://i.imgur.com/vKBQ0EW.png',
    shockwave: 'https://i.imgur.com/ASN5fHQ.png',
    fog_cloud: 'https://i.imgur.com/VKFJ2j6.png',
    swarm_cloud: 'https://i.imgur.com/9btzF9A.png',
    heal_orb: 'https://i.imgur.com/bD8E4Z2.png',
    element_pulse: 'https://i.imgur.com/9Zxsavx.png',
    flame_short: 'https://i.imgur.com/V1MTCcM.png',
    impact: 'https://i.imgur.com/JRRftVF.png',
    heavy_slash: 'https://i.imgur.com/pHVNBWZ.png',
};

const A_SEMENTE_VENTO = {
    sprite: 'https://i.imgur.com/iGSbGX6.png',
    button: 'https://i.imgur.com/l3S6ixw.png',
};

const A_STORY_ASSETS = {
    anhangaImage: 'https://i.ibb.co/cSr7cZG2/anhanga.png',
};

const A_INTRO_ASSETS = {
    logo: 'https://i.imgur.com/LbVLpE8.png',
    devWide: 'dev16.jpg',
    devMobile: 'dev9.jpg',
    videoWide: 'intro16.mp4',
    videoMobile: 'intro9.mp4',
};

const A_EXPLORATION_BGM = {
    aldeia: 'faldeia.mp3',
    menu: 'fmenu.wav',
};

const A_ALDEIA_MOBILE_BACKGROUND = 'https://i.imgur.com/OtQ6odm.png';

const A_RAID_SPRITES = {
    tacape_lampiao: 'https://i.imgur.com/jjgVWxa.png',
    flecha_lampiao: 'https://i.imgur.com/g97eCH4.png',
    cajado_lampiao: 'https://i.imgur.com/g97eCH4.png',
};

const A_RAID_TEMA_SPRITES = {
    curupira: 'https://i.imgur.com/OOwIHgB.gif',
    natal: 'https://i.imgur.com/8yfJYHW.gif',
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
].forEach(group => {
    group.split('|').forEach(emoji => {
        A_EMOJIS[emoji] = '';
    });
});

// URLs de emoji são mantidas aqui; assets-emojis.js só preenche lacunas.
const A_EMOJIS_SPRITES = {
    '⏳': 'https://i.imgur.com/ATHrjVR.png',
    '🔍': 'https://i.imgur.com/A91jk8B.png',
    '🔔': 'https://i.imgur.com/Pjn8ZfV.png',
    '💾': 'https://i.imgur.com/1fBwYMZ.png',
    '♻️': 'https://i.imgur.com/12PFW5I.png',
    '⚙️': 'https://i.imgur.com/ZhRNrZt.png',
    '⚠️': 'https://i.imgur.com/p1w8rbr.png',
    '✅': 'https://i.imgur.com/f9OAlJd.png',
    '❌': 'https://i.imgur.com/F72M8JW.png',
    '⬆️': 'https://i.imgur.com/5dAVu7r.png',
    '🚨': 'https://i.imgur.com/p1w8rbr.png',
    '🚫': 'https://i.imgur.com/ADdK8fY.png',
    '⭐': 'https://i.imgur.com/2sAWf9l.png',
    '🌎': 'https://i.imgur.com/xHkPS6Y.png',
    '🌑': 'https://i.imgur.com/TqmooRN.png',
    '🌪️': 'https://i.imgur.com/f1iVHmr.png',
    '🗺️': 'https://i.imgur.com/1XbKc43.png',
    '👑': 'https://i.imgur.com/Ejd2WD1.png',
    '👤': 'https://i.imgur.com/kGN9Nc2.png',
    '👥': 'https://i.imgur.com/aGXYS03.png',
    '🦸': 'https://i.imgur.com/sEHq1wH.png',
    '🧙‍♀️': 'https://i.imgur.com/PMv9L5h.png',
    '⚔️': 'https://i.imgur.com/ez6BPlh.png',
    '✨': 'https://i.imgur.com/ksXPDMa.png',
    '💀': 'https://i.imgur.com/gsGOKMB.png',
    '🔥': 'https://i.imgur.com/V1MTCcM.png',
    '🔮': 'https://i.imgur.com/In94p8v.png',
    '🪄': 'https://i.imgur.com/ektoPWs.png',
    '🪓': 'https://i.imgur.com/JeMUGif.png',
    '🧿': 'https://i.imgur.com/9BRRudo.png',
    '☠️': 'https://i.imgur.com/gsGOKMB.png',
    '⛩️': 'https://i.imgur.com/CE4tweu.png',
    '🎉': 'https://i.imgur.com/xHkPS6Y.png',
    '🎒': 'https://i.imgur.com/9p9bEqx.png',
    '🎖️': 'https://i.imgur.com/hjkcQaX.png',
    '🎮': 'https://i.imgur.com/4mQ21Ne.png',
    '🏅': 'https://i.imgur.com/hjkcQaX.png',
    '🏆': 'https://i.imgur.com/2OX9sYX.png',
    '🏚️': 'https://i.imgur.com/0fanUU2.png',
    '🏛️': 'https://i.imgur.com/F5cRhqX.png',
    '🏜️': 'https://i.imgur.com/pTFfiKi.png',
    '🏠': 'https://i.imgur.com/0fanUU2.png',
    '🏹': 'https://i.imgur.com/6GlUJ3S.png',
    '🏺': 'https://i.imgur.com/dtnbWnN.png',
    '📅': 'https://i.imgur.com/Vbb4ZoZ.png',
    '📕': 'https://i.imgur.com/CwEbMiO.png',
    '📖': 'https://i.imgur.com/6RhjpOb.png',
    '📗': 'https://i.imgur.com/51r8JZl.png',
    '📦': 'https://i.imgur.com/YFdu3bf.png',
    '🔑': 'https://i.imgur.com/Y4OvSQc.png',
    '🔒': 'https://i.imgur.com/7udy5E7.png',
};

// Preenche apenas lacunas com o catálogo legado; URLs definidas aqui prevalecem.
(function importarEmojisLegados() {
    const tabelaDoEspelho = window.A_EMOJIS_SPRITES || {};
    Object.keys(tabelaDoEspelho).forEach(emoji => {
        const url = tabelaDoEspelho[emoji];
        if (!A_EMOJIS_SPRITES[emoji] && url && String(url).trim() !== '') {
            A_EMOJIS_SPRITES[emoji] = String(url).trim();
        }
    });
})();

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
    nacao_yucahu: 'https://i.imgur.com/X2UY7TU.gif',
    nacao_atabey: 'https://i.imgur.com/I5G3k9X.gif',
    nacao_juracan: 'https://i.imgur.com/KLFzINl.gif',
    nacao_quetzalcoatl: 'https://i.imgur.com/AcQkgO1.gif',
    nacao_tezcatlipoca: 'https://i.imgur.com/BPObfz2.gif',
    nacao_huitzilopochtli: 'https://i.imgur.com/C3kd9mB.gif',
    nacao_kukulkan: 'https://i.imgur.com/V3XmBYU.gif',
    nacao_chaac: 'https://i.imgur.com/uT6TKbb.gif',
    nacao_ixchel: 'https://i.imgur.com/I5G3k9X.gif',
    nacao_illapa: 'https://i.imgur.com/9ICAqQE.gif',
    nacao_mamaquilla: 'https://i.imgur.com/u2JCJgU.gif',
    nacao_supay: 'https://i.imgur.com/kg1U6nB.gif',
    nacao_antu: 'https://i.imgur.com/9qt8HIv.gif',
    nacao_pillan: 'https://i.imgur.com/LRRy8eM.gif',
    nacao_wekufe: 'https://i.imgur.com/I1cQwNe.gif',
    nacao_bochica: 'https://i.imgur.com/Y0pwmcj.gif',
    nacao_bachue: 'https://i.imgur.com/YlGSDD8.gif',
    nacao_chibchacum: 'https://i.imgur.com/ZrD5m4C.gif',
    nacao_maii: 'https://i.imgur.com/Ot6f7hV.gif',
    nacao_spiderwoman: 'https://i.imgur.com/arKbQji.gif',
    nacao_hashchelti: 'https://i.imgur.com/H5kJgxj.gif',
    heroi_Abya: 'https://i.imgur.com/3gom0Dy.gif',
    essencia_ancestral: 'https://i.imgur.com/Rigf9eE.png',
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
    arma_nacao_tainos_tacape: 'https://i.imgur.com/jErejeH.png',
    arma_nacao_tainos_flecha: 'https://i.imgur.com/fyTE2si.png',
    arma_nacao_tainos_cajado: 'https://i.imgur.com/9rqMiYf.png',
    arma_nacao_astecas_tacape: 'https://i.imgur.com/puIbGum.png',
    arma_nacao_astecas_flecha: 'https://i.imgur.com/OjgXWc9.png',
    arma_nacao_astecas_cajado: 'https://i.imgur.com/gQVADc9.png',
    arma_nacao_maias_tacape: 'https://i.imgur.com/TrczXWd.png',
    arma_nacao_maias_flecha: 'https://i.imgur.com/3Bt2XT6.png',
    arma_nacao_maias_cajado: 'https://i.imgur.com/Y4g01dH.png',
    arma_nacao_incas_tacape: 'https://i.imgur.com/WdogafC.png',
    arma_nacao_incas_flecha: 'https://i.imgur.com/3vYTTye.png',
    arma_nacao_incas_cajado: 'https://i.imgur.com/6yDdSKQ.png',
    arma_nacao_mapuches_tacape: 'https://i.imgur.com/IhASPgP.png',
    arma_nacao_mapuches_flecha: 'https://i.imgur.com/4P0uVY7.png',
    arma_nacao_mapuches_cajado: 'https://i.imgur.com/qO3zx01.png',
    arma_nacao_chibchas_tacape: 'https://i.imgur.com/OhKNR9r.png',
    arma_nacao_chibchas_flecha: 'https://i.imgur.com/xVjn59A.png',
    arma_nacao_chibchas_cajado: 'https://i.imgur.com/r0imITh.png',
    arma_nacao_navajos_tacape: 'https://i.imgur.com/UAth7wr.png',
    arma_nacao_navajos_flecha: 'https://i.imgur.com/qPURHtr.png',
    arma_nacao_navajos_cajado: 'https://i.imgur.com/CyoKDTg.png',
};

const A_NACAO_AMULETS = {
    amuleto_nacao_tainos: 'https://i.imgur.com/AeYbqVo.png',
    amuleto_nacao_astecas: 'https://i.imgur.com/2jW3wj3.png',
    amuleto_nacao_maias: 'https://i.imgur.com/BdlqNlg.png',
    amuleto_nacao_incas: 'https://i.imgur.com/nZOkx6G.png',
    amuleto_nacao_mapuches: 'https://i.imgur.com/hue6wua.png',
    amuleto_nacao_chibchas: 'https://i.imgur.com/isHRv2k.png',
    amuleto_nacao_navajos: 'https://i.imgur.com/Yea7J8a.png',
};

const A_NACAO_FRAGMENTS = {
    fragmento_nacao_tainos: 'https://i.imgur.com/K9fBYSO.png',
    fragmento_nacao_astecas: 'https://i.imgur.com/CzyoCDQ.png',
    fragmento_nacao_maias: 'https://i.imgur.com/iTFUNac.png',
    fragmento_nacao_incas: 'https://i.imgur.com/v1R5JOA.png',
    fragmento_nacao_mapuches: 'https://i.imgur.com/CVlMP9R.png',
    fragmento_nacao_chibchas: 'https://i.imgur.com/AiXAuyL.png',
    fragmento_nacao_navajos: 'https://i.imgur.com/N70E8gG.png',
};

const A_NACAO_BACKGROUNDS = {
    evento: { desktop: 'https://i.imgur.com/T1TsRdi.jpeg', mobile: 'https://i.imgur.com/c3ToOWA.jpeg' },
    tainos: { desktop: 'https://i.imgur.com/4AcwFkH.jpeg', mobile: 'https://i.imgur.com/e6gWJAl.jpeg' },
    astecas: { desktop: 'https://i.imgur.com/jPVCZqh.jpeg', mobile: 'https://i.imgur.com/iWk1dGR.jpeg' },
    maias: { desktop: 'https://i.imgur.com/XjIC7Qc.jpeg', mobile: 'https://i.imgur.com/OIGo51j.jpeg' },
    incas: { desktop: 'https://i.imgur.com/3N81mN4.jpeg', mobile: 'https://i.imgur.com/p1M0Gbz.jpeg' },
    mapuches: { desktop: 'https://i.imgur.com/5EMgV8I.jpeg', mobile: 'https://i.imgur.com/P183zrN.jpeg' },
    chibchas: { desktop: 'https://i.imgur.com/KqlUmqT.jpeg', mobile: 'https://i.imgur.com/ubOUWzH.jpeg' },
    navajos: { desktop: 'https://i.imgur.com/6AwL4WC.jpeg', mobile: 'https://i.imgur.com/oKBPTmA.jpeg' },
};

// These icons already accept either an emoji or an image URL.
const A_CONQUISTA_ICONS = {
    trophy: 'https://i.imgur.com/2OX9sYX.png',
    icone_bloqueada: 'https://i.imgur.com/7udy5E7.png',
    icone_desbloqueada: 'https://i.imgur.com/f9OAlJd.png',
    cat_jornada: 'https://i.imgur.com/BrloIjF.png',
    cat_herois: 'https://i.imgur.com/Ejd2WD1.png',
    cat_colecao: 'https://i.imgur.com/vrurP0D.png',
    cat_combate: 'https://i.imgur.com/ez6BPlh.png',
    cat_selados: 'https://i.imgur.com/TqmooRN.png',
    cat_nacoes: 'https://i.imgur.com/OfTg5Zu.png',
    cat_social: 'https://i.imgur.com/4mQ21Ne.png',
    cat_raids: 'https://i.imgur.com/qW4nfB8.png', // ícone já usado no hub de Eventos / Raids
    cat_secretas: 'https://i.imgur.com/2IMTxPN.png',
    recompensa_ouro: 'https://i.imgur.com/eot4lpq.png',
    recompensa_xp: 'https://i.imgur.com/gDpWAVD.png',
    recompensa_ancestral: '🌟',
    recompensa_sombria: '💎',
    titulo_purificador: '🗿',
    titulo_estrelado: 'https://i.imgur.com/2sAWf9l.png',
    titulo_filho_sete: '🧙',
    titulo_filho_vento: 'https://i.imgur.com/f1iVHmr.png',
    titulo_domador: 'https://i.imgur.com/gsGOKMB.png',
    titulo_lenda_coliseu: 'https://i.imgur.com/sl0XfJ0.png',
    titulo_sete_das_sete: '🎉',
    // Substitua esta URL se criar um emblema próprio para Guardião das Provações.
    titulo_guardiao_provacoes: 'https://i.imgur.com/3payBIK.gif', // sprite Cobra Norato da A_RAID_ASSETS.bosses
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
    evento: 'https://i.imgur.com/xHkPS6Y.png', coop: 'https://i.imgur.com/4mQ21Ne.png', pvp: 'https://i.imgur.com/ez6BPlh.png', tesouraria: 'https://i.imgur.com/F5cRhqX.png', ritual: 'https://i.imgur.com/CE4tweu.png',
    bestiario: 'https://i.imgur.com/6RhjpOb.png', atos: 'https://i.imgur.com/1XbKc43.png', loja: 'https://i.imgur.com/PMv9L5h.png', oca: 'https://i.imgur.com/0fanUU2.png',
};

const A_ALDEIA_EMOJIS = {
    evento: '🎉', coop: '🎮', pvp: '⚔️', tesouraria: '🏛️',
    ritual: '⛩️', bestiario: '📖', atos: '🗺️', loja: '🧙', oca: '🏠',
};

const A_ALDEIA_BACKGROUND = 'https://i.imgur.com/zE5VIwh.png';

const A_INTERFACE_BACKGROUNDS = {
    oca:        { wide: 'https://i.imgur.com/HB9c4ao.jpeg', mobile: 'https://i.imgur.com/LaoJuyF.jpeg' },
    atos:       { wide: 'https://i.imgur.com/R2AyONo.jpeg', mobile: 'https://i.imgur.com/Nvz8pVj.jpeg' },
    tesouraria: { wide: 'https://i.imgur.com/Z8D5wpO.jpeg', mobile: 'https://i.imgur.com/dTXPHi4.jpeg' },
    loja:       { wide: 'https://i.imgur.com/EZjkZGq.jpeg', mobile: 'https://i.imgur.com/lbR77Ta.jpeg' },
    evento:     { wide: 'https://i.imgur.com/lpUg7TX.jpeg', mobile: 'https://i.imgur.com/cCB8qX5.jpeg' },
    pvp:        { wide: 'https://i.imgur.com/4NjlozW.jpeg', mobile: 'https://i.imgur.com/MLbXoQj.jpeg' },
    coop:       { wide: 'https://i.imgur.com/uSImbPP.jpeg', mobile: 'https://i.imgur.com/4Lo60gV.jpeg' },
    ritual:     { wide: 'https://i.imgur.com/PbCqOwg.jpeg', mobile: 'https://i.imgur.com/rbiOooI.jpeg' },
    bestiario:  { wide: 'https://i.imgur.com/cjAclBV.jpeg', mobile: 'https://i.imgur.com/7qrW4Bh.jpeg' },
    eventos:    { wide: 'https://i.imgur.com/lpUg7TX.jpeg', mobile: 'https://i.imgur.com/cCB8qX5.jpeg' }, // 🌟 TELA PRINCIPAL DE EVENTOS (Hub da Aldeia)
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
        nacoes:  'https://i.imgur.com/OfTg5Zu.png',   // ← sprite do card SETE NAÇÕES (ex: 'https://i.imgur.com/xxxx.png')
        selados: 'https://i.imgur.com/TqmooRN.png',   // ← sprite do card SETE SELADOS
        raids:   'https://i.imgur.com/qW4nfB8.png',   // ← sprite do card RAIDS
    },
    emojis: {
        nacoes:  '🌎',
        selados: '🌑',
        raids:   '⚔️',
    },
    // ---- Fundo da tela principal de EVENTOS ----
    background: {
        wide:   'https://i.imgur.com/lpUg7TX.jpeg',   // ← fundo desktop da tela principal de eventos
        mobile: 'https://i.imgur.com/cCB8qX5.jpeg',   // ← fundo mobile da tela principal de eventos
    },
};
window.A_EVENTOS_HUB = A_EVENTOS_HUB;

const A_INDEX_IMAGES = {
    logo: A_INTRO_ASSETS.logo,
    arrowFx: 'https://cdn-icons-png.flaticon.com/512/95/95460.png',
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
    const sprite = Object.prototype.hasOwnProperty.call(A_EMOJIS, emoji)
        ? A_EMOJIS[emoji]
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
    aplicarObj(A_HERO_PA_IMAGES, typeof STORY_HERO_PA_IMAGES !== 'undefined' ? STORY_HERO_PA_IMAGES : null);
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
        return !!(atual[emoji] && String(atual[emoji]).trim());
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
    const observer = new MutationObserver(mutacoes => {
        let temTexto = false;
        for (const m of mutacoes) {
            if (m.type === 'childList' && m.addedNodes.length) { temTexto = true; break; }
            if (m.type === 'characterData') { temTexto = true; break; }
        }
        if (!temTexto) return;
        clearTimeout(pendente);
        pendente = setTimeout(() => {
            mutacoes.forEach(m => {
                if (m.type === 'characterData') { trocarNoTexto(m.target); return; }
                m.addedNodes.forEach(no => {
                    if (no.nodeType === 3) trocarNoTexto(no);
                    else if (no.nodeType === 1) varrer(no);
                });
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

// Rede de segurança 1: se a tabela do assets-emojis.js não chegou
// (arquivo não encontrado, cache velho, ordem errada), busca e aplica na mão.
(function garantirTabelaDeEmojis() {
    if (window._tabelaEmojisRecebida) return;
    const carregar = () => {
        if (window._tabelaEmojisRecebida) return;
        const tag = document.createElement('script');
        tag.src = 'assets-emojis.js?v=' + Date.now();
        tag.onload = () => {
            window._tabelaEmojisRecebida = 1;
            Object.keys(window.A_EMOJIS_SPRITES || {}).forEach(e => {
                const u = window.A_EMOJIS_SPRITES[e];
                if (!A_EMOJIS_SPRITES[e] && u && String(u).trim()) {
                    A_EMOJIS_SPRITES[e] = String(u).trim();
                }
            });
            window.A_EMOJIS_SPRITES = A_EMOJIS_SPRITES;
            Object.keys(A_EMOJIS_SPRITES).forEach(e => {
                if (A_EMOJIS_SPRITES[e]) A_EMOJIS[e] = A_EMOJIS_SPRITES[e];
            });
            if (typeof window.reaplicarEmojis === 'function') window.reaplicarEmojis();
        };
        tag.onerror = () => console.warn('[emojis] assets-emojis.js não carregou — usando só o catálogo do assets.js');
        document.body.appendChild(tag);
    };
    if (document.readyState === 'complete') setTimeout(carregar, 0);
    else window.addEventListener('load', carregar, { once: true });
})();

// Rede de segurança 2: se a tabela chegar DEPOIS do assets.js (ordem trocada
// no index.html ou carregamento atrasado), religa o motor sozinho.
window.addEventListener('load', () => {
    if (!window._emojisGlobaisAtivos) iniciarEmojisGlobais();
    else if (typeof window.reaplicarEmojis === 'function') window.reaplicarEmojis();
});
setTimeout(() => {
    if (typeof window.reaplicarEmojis === 'function') window.reaplicarEmojis();
}, 1500);
