// El registro funciona sin conexión: se guarda entero al abrirlo la primera vez. Con conexión se pregunta siempre por la versión nueva (4 segundos de espera como mucho), sin fiarse de la copia de 10 minutos del navegador.
const CAJA = 'arkham-registro', TODO = ['./', 'app.js', 'vista.js', 'papel-oscuro.webp', 'viaje.js', 'valle.js', 'ciudad.js', 'sueltos.js', 'conjuntos.js', 'aparte.js', 'planos.js', 'mesa.js', 'camara.js', 'reconoce.js', 'investigadores.js', 'herida.webp', 'horror.webp', 'iconos-ffg/iconos.json', 'campanas.js', 'idiomas.js', 'ayuda.html', 'bolsa.html', 'bolsa.js', 'bolsas.js', 'sonidos.js', 'cuentas.js', 'valores.js', 'bolsa-logo.webp', 'papel.webp', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png', 'castello-tenebros.webp', 'fuentes/Teutonic.ttf', 'fuentes/CifrasArkham.ttf', 'fuentes/CrimsonPro-Regular.ttf', 'fuentes/CrimsonPro-Italic.ttf', 'fuentes/CrimsonPro-Bold.ttf', 'fuentes/SimbolosArkham.ttf',
  ...'mas1 0 menos1 menos2 menos3 menos4 menos5 menos6 menos7 menos8 craneo sectario tablilla primigenio fallo arcano bendicion maldicion escarcha sangre'.split(' ').map(n => `fichas/${n}.webp`),
  ...'fanatica dunwich carcosa era circulo suenos innsmouth confines llaves cicuta sumergida cenizas vastagos rougarou carnevale guardianes excelsior laberintos masa guerra barkham maquinaciones fortuna gala rodaje rastros r-fanatica r-dunwich r-carcosa r-era r-circulo p-confines p-llaves p-cicuta p-sumergida p-nathaniel p-harvey p-jacqueline p-winifred p-stella p-tommy p-carolyn p-andre p-marie p-miguel s-maquinaciones s-laberintos s-excelsior s-fortuna s-guerra s-masa s-rastros s-rougarou'.split(' ').map(n => `iconos-ffg/siluetas/${n}.webp`),
  ...'clasica ojales vuelta disco gastada cuenco'.split(' ').flatMap(n => [`bolsas/${n}.webp`, `bolsas/${n}-abierta.webp`]),
  ...'granate arpillera cuero noche profundo deco lona'.split(' ').map(n => `bolsas/${n}.webp`)];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CAJA).then(c => c.addAll(TODO.map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
/** La misma respuesta, sin permiso para que la página la reutilice 10 minutos por su cuenta: así una versión nueva llega a la primera. */
const fresco = x => { if (!x.ok || x.redirected || x.type !== 'basic') return x; const h = new Headers(x.headers); h.set('cache-control', 'no-cache'); return new Response(x.body, { status: x.status, statusText: x.statusText, headers: h }); };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  const clave = u.origin + u.pathname.replace(/index\.html$/, '');
  e.respondWith((async () => {
    const c = await caches.open(CAJA), guardado = await c.match(clave);
    const red = fetch(r, { cache: 'no-cache' }).then(async x => { if (x.ok && x.status === 200) await c.put(clave, x.clone()); return /\.(ttf|png|webp)$/.test(clave) ? x : fresco(x); }); e.waitUntil(red.catch(() => {}));
    if (!guardado) return red;
    if (/\.(ttf|png|webp)$/.test(clave)) return guardado;
    const copia = fresco(guardado);
    return Promise.race([red.then(x => x.ok ? x : copia), new Promise(ok => setTimeout(ok, 4000, copia))]).catch(() => copia);
  })());
});
