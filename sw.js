/* ══════════════════════════════════════════════════════
   DISSONÂNCIA & MÁCULA — sw.js (service worker)
   · Deixa o site abrir sem internet (na mesa, no metrô…).
   · Rede primeiro: com internet, sempre busca a versão mais nova
     (revalidando o cache HTTP), então um deploy chega a todos de uma
     vez e nunca mistura módulo novo com módulo antigo. A cópia em
     cache só é usada quando a rede falha.
   · Fontes do Google: usa a cópia guardada e atualiza em segundo plano.
   · Não toca em nada de outros domínios (Firebase, Discord).
   Ao mudar a lista de arquivos, troque a versão abaixo.
   ══════════════════════════════════════════════════════ */

const CACHE = 'dm-shell-v2';
const FONTS = 'dm-fonts-v1';

const SHELL = [
  './', 'index.html', 'style.css', 'design.css', 'manifest.webmanifest',
  'app.js', 'a11y.js', 'hud.js', 'state.js', 'ui.js', 'dice.js', 'webhook.js',
  'campaign.js', 'account.js', 'cloud.js', 'firebase-config.js', 'master.js',
  'forja.js', 'forja-ameacas.js', 'iniciativa.js',
  'desenvolvimento.js', 'regras-dev.js', 'doutrinas.js', 'doutrinas-ui.js', 'grimorio.js',
  'icons/icon-32.png', 'icons/icon-192.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Um arquivo que falhe não impede a instalação dos outros
    await Promise.all(SHELL.map(url =>
      fetch(url, { cache: 'no-cache' })
        .then(res => res.ok ? cache.put(url, res) : null)
        .catch(() => null)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keep = [CACHE, FONTS];
    for (const key of await caches.keys()) if (!keep.includes(key)) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    event.respondWith(networkFirst(req));
  } else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(staleWhileRevalidate(req));
  }
  // Demais domínios (Firebase, Discord, gstatic do SDK): o navegador cuida sozinho.
});

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  try {
    let res = await fetch(req, { cache: 'no-cache' });
    // Navegação que passou por redirecionamento (ex.: sem a barra final): o navegador
    // recusa resposta "redirected" vinda do service worker, então ela é recriada limpa.
    if (res.redirected && req.mode === 'navigate') {
      res = new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers });
    }
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    if (req.mode === 'navigate') {
      const shell = await cache.match('index.html') || await cache.match('./');
      if (shell) return shell;
    }
    throw err;
  }
}

async function staleWhileRevalidate(req) {
  const cache = await caches.open(FONTS);
  const hit = await cache.match(req);
  const update = fetch(req)
    .then(res => { if (res.ok || res.type === 'opaque') cache.put(req, res.clone()); return res; })
    .catch(() => null);
  return hit || (await update) || Response.error();
}
