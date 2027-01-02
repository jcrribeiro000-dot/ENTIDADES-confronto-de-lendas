const CACHE = 'entidades-v368';
// Cache de imagens/sons/vídeos: nome ESTÁVEL, não muda a cada versão.
// É ele que impede a primeira skill depois de uma atualização de ficar
// sem sprite e sem som (o bump apagava o cache inteiro, inclusive os
// assets baixados conforme o uso, que não estão no precache).
const CACHE_RUNTIME = 'entidades-runtime-v1';
const ASSETS = [
  './',
  './index.html',
  './idioma.js?v=367',
  './entidades.js?v=367',
  './historia.js?v=367',
  './historia-progresso.js?v=367',
  './historia-atmosfera-herois.js?v=367',
  './historia-eventos.js?v=367',
  './historia-sistemas.js?v=367',
  './historia-combate.js?v=367',
  './historia-expedicoes.js?v=367',
  './nacoes.js?v=367',
  './conhecimento.js?v=352',
  './visual-stats-10x.js?v=360',
  './coop.js?v=367',
  './raid.js?v=367',
  './pvp.js?v=358',
  './historia-pa-morte.js',
  './raid-solo.js?v=367',
  './ui-confirm.js',
  './assets-emojis.js',
  './assets.js?v=367',
  './selo-novo.js?v=353',
  './navegacao-voltar.js?v=351',
  './tutorial-fases.js',
  './fx-identidade.js?v=367',
  './modo-leve.js',
  './temas-catalogo.js?v=332',
  './calendario-tematico.js?v=332',
  './auras-tematicas.js?v=358',
  './raids-tematicas.js?v=338',
  './encantos-tematicos.js?v=334',
  './herois-divinos.js?v=331',
  './versao-jogo.js',
  './fx.js',
  './aldeia.js?v=367',
  './conquistas.js?v=353',
  './ajuda.js?v=367',
  './intro.js?v=349',
  './conta-google.js?v=353',
  './skins.js',
  './torre.js?v=367',
  './nome-online.js',
  './identidade-visual.js?v=368',
  './jackpot-lv11-fix.js',
  './tutorial-guiado.js?v=359',
  './excluir-save.js?v=353',
  './aura-ancestral.js?v=358',
  './magia-cinematografica.js?v=307',
  './polimento.js?v=349',
  './final-anhanga.js?v=359'
];

const EXT_RUNTIME = /\.(?:png|jpe?g|gif|webp|svg|ico|mp3|wav|ogg|m4a|mp4|webm|woff2?|ttf)$/i;

function ehRuntime(url) {
  return EXT_RUNTIME.test(url.pathname);
}

// Antes de apagar os caches antigos, resgata imagens/sons que o jogador
// já baixou e guarda no cache runtime. Sem isso, a troca v315 -> v317
// apagaria tudo uma última vez.
async function migrarRuntime(keys) {
  const runtime = await caches.open(CACHE_RUNTIME);
  for (const key of keys) {
    if (key === CACHE || key === CACHE_RUNTIME) continue;
    try {
      const antigo = await caches.open(key);
      const pedidos = await antigo.keys();
      for (const pedido of pedidos) {
        try {
          const url = new URL(pedido.url);
          if (url.origin !== location.origin || !ehRuntime(url)) continue;
          if (await runtime.match(pedido)) continue;
          const resp = await antigo.match(pedido);
          if (resp && resp.ok) await runtime.put(pedido, resp.clone());
        } catch (err) { /* asset individual falhou: segue os outros */ }
      }
    } catch (err) { /* cache antigo ilegível: segue para a limpeza */ }
  }
}

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await migrarRuntime(keys);
    await Promise.all(
      keys
        .filter(k => k !== CACHE && k !== CACHE_RUNTIME)
        .map(k => caches.delete(k))
    );
    await self.clients.claim();
  })());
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

  if (ehRuntime(url)) {
    // Imagem/som: responde do cache na hora (skill não espera download)
    // e confere a rede em segundo plano, para asset trocado com o mesmo
    // nome atualizar para o próximo uso em vez de ficar velho para sempre.
    e.respondWith(
      caches.open(CACHE_RUNTIME).then(runtime =>
        runtime.match(e.request).then(cached => {
          const rede = fetch(e.request).then(resp => {
            if (resp && resp.ok) {
              // Resposta parcial (áudio/vídeo com Range) não entra no
              // cache: o put rejeita e o catch ignora, sem quebrar o uso.
              runtime.put(e.request, resp.clone()).catch(() => {});
            }
            return resp;
          });
          e.waitUntil(rede.catch(() => {}));
          return cached || rede.catch(err =>
            caches.match(e.request).then(legado => {
              if (legado) return legado;
              throw err;
            })
          );
        })
      )
    );
    return;
  }

  // Código e demais arquivos: cache da versão, como antes.
  e.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(e.request).then(cached => cached || fetch(e.request).then(resp => {
        if (resp && resp.ok) {
          cache.put(e.request, resp.clone()).catch(() => {});
        }
        return resp;
      }).catch(() => cached))
    )
  );
});