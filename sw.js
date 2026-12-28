// Fail game: rangkaian dahulu supaya kemas kini terus sampai, simpanan digunakan bila tiada internet.
// three.js dan fon: simpanan dahulu, sebab versinya tetap.
const SIMPAN = 'santai-al-fatihah-v1';
const ASAS = ['./', 'css/gaya.css', 'manifest.webmanifest', 'js/pasang.js', 'js/main.js', 'js/world.js', 'js/chars.js', 'js/audio.js', 'js/data.js', 'audio/music.mp3', ...[1, 2, 3, 4, 5, 6, 7].map((n) => `audio/ayat${n}.mp3`), 'ikon/ikon-192.png'];
const T3 = 'https://cdn.jsdelivr.net/npm/three@0.170.0/';
const TIGA = ['build/three.module.min.js', ...['utils/BufferGeometryUtils', 'geometries/RoundedBoxGeometry', 'postprocessing/EffectComposer', 'postprocessing/RenderPass', 'postprocessing/UnrealBloomPass', 'postprocessing/OutputPass', 'postprocessing/ShaderPass', 'postprocessing/Pass', 'postprocessing/MaskPass', 'shaders/CopyShader', 'shaders/LuminosityHighPassShader', 'shaders/OutputShader'].map((n) => `examples/jsm/${n}.js`)].map((n) => T3 + n);
const LUAR = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(SIMPAN).then((c) => Promise.allSettled([...ASAS.map((u) => c.add(new Request(u, { cache: 'no-cache' }))), ...TIGA.map((u) => c.add(u))]))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('santai-al-fatihah-') && n !== SIMPAN).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || q.headers.has('range')) return;
  const simpan = (r) => { if (r.ok) { const s = r.clone(); e.waitUntil(caches.open(SIMPAN).then((c) => c.put(q, s))); } return r; };
  if (LUAR.includes(u.hostname)) e.respondWith(caches.match(q).then((r) => r || fetch(q).then(simpan)));
  else if (u.origin === location.origin && u.href.startsWith(self.registration.scope) && !u.pathname.includes('/promo/')) e.respondWith(fetch(q, { cache: 'no-cache' }).then(simpan).catch(() => caches.match(q, { ignoreSearch: true }).then((r) => r || (q.mode === 'navigate' ? caches.match('./') : undefined)).then((r) => r || Response.error())));
});
