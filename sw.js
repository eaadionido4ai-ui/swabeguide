/* SWABE Guide, the copy for playing without internet. Version 68a8e9af6ece.
   Made by tools/build.mjs from src/sw.template.js: change that file, not sw.js.
   It keeps only the game's own files on the device. It keeps nothing about the player, and it sends nothing anywhere. */
const VERSION = '68a8e9af6ece';
const PREFIX = 'swabeguide-';
const CACHE = PREFIX + VERSION;
const FILES = {
  "./": "sha256-YvE4OGmoO7jQCqhz84KsyLfApLy7cRPzVPJ84lo8xGc=",
  "./manifest.webmanifest": "sha256-mR6mOIwO7fAliWx2lLotZafSbnsk2Vnt+Ta7t4j6bj8=",
  "./icons/icon-192.png": "sha256-wQ5TSxD67ZhKkpT4bfBwV+mdYVsLS5lU7ZLtX9z/w1w=",
  "./icons/icon-512.png": "sha256-VX/TjyrobzL0qLO1xs9ew5f9yZjD0Qg9mtnjlfFC1GQ=",
  "./icons/maskable-192.png": "sha256-wsJFeUf/lfZdd0+CZv958X/oskOHeOb7Hak1rHFImjY=",
  "./icons/maskable-512.png": "sha256-X5vo0SoEA9twc40HBxlsTRUvcdzuuL5NLhTk9clKR9o=",
  "./icons/apple-touch-icon.png": "sha256-R65bKNo2MsfBEq/PenMmDKYthqF1xkzpAG3B2enLfCw=",
  "./icons/favicon-32.png": "sha256-+cJoGlPp2CIycvVz6BwBkvXQXkTYb518X6emxnO7KJg=",
  "./music/tugtog-basura.mp3": "sha256-UW+QqTCVDGlpLRnzxXc1ki3qfly3aKh7+T8YbQL8N1I=",
  "./music/tara-sweetizens.mp3": "sha256-hFF4wWPtqeLbRDF+kzh/mPZKGI8aBmOtJzjr6QgQ1F8="
}; // every file of this version, with its fingerprint

/* A file is kept only when it is exactly the one that this version was built with. For some minutes after an update,
   GitHub Pages can still hand out the older file. Then it is asked for once more, under an address it has not seen yet. */
async function get(file, integrity) {
  const how = { cache: 'no-cache', integrity };
  const answer = await fetch(file, how).catch(() => fetch(`${file}?v=${VERSION}`, how));
  if (!answer.ok) throw new Error(`${file}: ${answer.status}`);
  return new Response(answer.body, { headers: { 'content-type': answer.headers.get('content-type') ?? '' } });
}

/* A file that did not change since the version before, such as a song, is taken from that copy,
   so that an update downloads only what is new. */
async function kept(file, integrity) {
  for (const name of await caches.keys()) {
    if (!name.startsWith(PREFIX) || name === CACHE) continue;
    const old = await (await caches.open(name)).match(file);
    if (!old) continue;
    const print = new Uint8Array(await crypto.subtle.digest('SHA-256', await old.clone().arrayBuffer()));
    if (`sha256-${btoa(String.fromCharCode(...print))}` === integrity) return old;
  }
  return null;
}

// On a slow connection this can stop halfway. What is already saved stays, and the next visit gets only the rest.
async function save() {
  const cache = await caches.open(CACHE);
  await Promise.all(
    Object.entries(FILES).map(async ([file, integrity]) => {
      if (await cache.match(file)) return;
      await cache.put(file, (await kept(file, integrity).catch(() => null)) ?? (await get(file, integrity)));
    }),
  );
}

// A new version is saved in the background and shows the next time the game is opened, never in the middle of a story.
self.addEventListener('install', (event) => {
  event.waitUntil(save().then(() => self.skipWaiting()));
});

// Only older copies of this game are cleared. Other games on the same web address keep theirs.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  const home = new URL('./', self.location);
  if (request.method !== 'GET' || url.origin !== home.origin) return;
  const opensPage = request.mode === 'navigate';
  const opensGame = opensPage && [home.pathname, `${home.pathname}index.html`].includes(url.pathname);
  event.respondWith(
    (async () => {
      const copy = await caches.match(opensGame ? './' : request, { cacheName: CACHE, ignoreSearch: true });
      if (copy) return copy;
      if (opensGame) event.waitUntil(save().catch(() => {})); // the device cleared the copy, so save it again
      try {
        return await fetch(request);
      } catch (error) {
        if (opensPage && !opensGame) return Response.redirect(home); // no internet: go to the game, which is saved
        throw error;
      }
    })(),
  );
});
