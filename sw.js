const CACHE = 'entidades-v311';
const ASSETS = [
  './',
  './index.html',
  './entidades.js',
  './historia.js',
  './historia-progresso.js',
  './historia-atmosfera-herois.js',
  './historia-eventos.js',
  './historia-sistemas.js',
  './historia-combate.js',
  './historia-expedicoes.js',
  './nacoes.js',
  './conhecimento.js',
  './visual-stats-10x.js',
  './coop.js',
  './raid.js',
  './pvp.js',
  './historia-pa-morte.js',
  './raid-solo.js',
  './ui-confirm.js',
  './assets-emojis.js',
  './assets.js',
  './selo-novo.js',
  './navegacao-voltar.js',
  './tutorial-fases.js',
  './fx-identidade.js',
  './modo-leve.js',
  './temas-catalogo.js',
  './calendario-tematico.js',
  './auras-tematicas.js',
  './raids-tematicas.js',
  './encantos-tematicos.js',
  './herois-divinos.js',
  './versao-jogo.js',
  './fx.js',
  './aldeia.js',
  './conquistas.js',
  './ajuda.js',
  './intro.js',
  './conta-google.js',
  './skins.js',
  './torre.js',
  './nome-online.js',
  './identidade-visual.js',
  './jackpot-lv11-fix.js',
  './tutorial-guiado.js?v=305',
  './excluir-save.js?v=303',
  './aura-ancestral.js?v=309',
  './magia-cinematografica.js?v=307',
  './polimento-v311.js?v=311'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // nunca servir HTML do cache: se o index.html for velho, ele carrega
  // scripts velhos (foi assim que a tabela de emojis ficou sem efeito)
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
    return;
  }
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;

  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request).then(resp => {
      const copy = resp.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return resp;
    }).catch(() => cached))
  );
});