// Bolsa del caos de una campaña: bolsa.html#<id de la campaña>. Dos gestos, «Meter la mano» y «Agitar la bolsa».
// Sin nada detrás de bolsa.html es la bolsa suelta, que no es de ninguna campaña: sus fichas se guardan en arkham.registro.bolsa, en «suelta».
// Las fichas son las de la campaña (clave arkham.registro, ver app.js). Lo que hay en la mesa y lo sellado se guarda aparte, en arkham.registro.bolsa.
// El sorteo no depende del gesto: antes de cada extracción se barajan las fichas con crypto (ver baraja()).
(() => {
const $ = i => document.getElementById(i), cv = $('c'), g = cv.getContext('2d');
const CLAVE = 'arkham.registro', APARTE = CLAVE + '.bolsa', lee = (k, si) => { try { return JSON.parse(localStorage.getItem(k)) || si; } catch { return si; } };
// Idioma: el elegido en el registro. L funciona como en app.js, con los textos de idiomas.js
const IDIOMA = (() => {
  let i = ''; try { i = localStorage.getItem(CLAVE + '.idioma') || ''; } catch {} const hay = ['es', 'en', 'ca'];
  return hay.includes(i) ? i : (navigator.languages || []).map(l => l.slice(0, 2)).find(l => hay.includes(l)) || (navigator.languages?.length ? 'en' : 'es');
})(), TEXTOS = window.IDIOMAS?.[IDIOMA] || {};
function L(s, ...v) { const k = Array.isArray(s) ? s.join('{}') : s; let i = 0; return (TEXTOS[k] ?? k).replace(/\{\}/g, () => v[i++]); }
document.documentElement.lang = IDIOMA;
for (const e of document.querySelectorAll('[data-t]')) e.textContent = L(e.textContent);
for (const e of document.querySelectorAll('[data-l]')) { e.setAttribute('aria-label', L(e.dataset.l)); if (e.tagName !== 'CANVAS') e.title = L(e.dataset.l); }
const VE = L`Mira la carta de escenario.`;
// clave: [nombre, valor numérico, nota, color del resplandor]
const F = {
  mas1: ['+1', 1], 0: ['0', 0], menos1: ['−1', -1], menos2: ['−2', -2], menos3: ['−3', -3], menos4: ['−4', -4], menos5: ['−5', -5], menos6: ['−6', -6], menos7: ['−7', -7], menos8: ['−8', -8],
  craneo: [L`Cráneo`, null, VE, '#c2553a'], sectario: [L`Sectario`, null, VE, '#3f9a5d'], tablilla: [L`Tablilla`, null, VE, '#3b7fc0'], primigenio: [L`Primigenio`, null, VE, '#9457b5'],
  fallo: [L`Fallo automático`, null, L`La prueba falla.`, '#e0252f'], arcano: [L`Símbolo arcano`, null, L`Mira tu carta de investigador.`, '#22bcc0'],
  bendicion: [L`Bendición`, 2, L`Suma 2 y saca otra ficha.`, '#e8b02a'], maldicion: [L`Maldición`, -2, L`Resta 2 y saca otra ficha.`, '#b03a78'],
  escarcha: [L`Escarcha`, -1, L`Resta 1 y saca otra. Con dos heladas, fallo automático.`, '#6db9e6'], sangre: [L`Sangre`, -1, L`Resta 1 y saca otra. Si fracasas, sella una Sangre en ti.`, '#d11f2c'] };
const ORDEN = ['mas1', '0', 'menos1', 'menos2', 'menos3', 'menos4', 'menos5', 'menos6', 'menos7', 'menos8', 'craneo', 'sectario', 'tablilla', 'primigenio', 'fallo', 'arcano', 'bendicion', 'maldicion', 'escarcha', 'sangre'];
const TOPE = 60, SIMBOLOS = ['craneo', 'sectario', 'tablilla', 'primigenio'];

// ---------- campaña y estado guardado ----------
const NOMBRE = { mas1: '+1', 0: '0', menos1: '−1', menos2: '−2', menos3: '−3', menos4: '−4', menos5: '−5', menos6: '−6', menos7: '−7', menos8: '−8', craneo: 'Cráneo', sectario: 'Sectario', tablilla: 'Tablilla', primigenio: 'Primigenio', fallo: 'Fallo automático', arcano: 'Símbolo arcano', bendicion: 'Bendición', maldicion: 'Maldición', escarcha: 'Escarcha', sangre: 'Sangre' }; // cómo las guarda el registro
// Bolsas iniciales de «La noche de la zelote», para montar la suelta de un toque
const SIMB = { craneo: 2, sectario: 1, tablilla: 1, fallo: 1, arcano: 1 }, NIVELES = [
  [L`Fácil`, { mas1: 2, 0: 3, menos1: 3, menos2: 2, ...SIMB }], [L`Normal`, { mas1: 1, 0: 2, menos1: 3, menos2: 2, menos3: 1, menos4: 1, ...SIMB }],
  [L`Difícil`, { 0: 3, menos1: 2, menos2: 2, menos3: 2, menos4: 1, menos5: 1, ...SIMB }], [L`Experto`, { 0: 1, menos1: 2, menos2: 2, menos3: 2, menos4: 2, menos5: 1, menos6: 1, menos8: 1, ...SIMB }]];
const ID = location.hash.slice(1), sinCampana = !ID, campana = lee(CLAVE, null)?.campanas?.find(c => c.id === ID), aparte = lee(APARTE, {});
if (!campana && !sinCampana) { location.replace('./'); return; }
$('volver').href = sinCampana ? './' : `./#/${ID}/bolsa`;
const S = { bolsa: Object.fromEntries(ORDEN.map(k => [k, (sinCampana ? (aparte.suelta || NIVELES[1][1])[k] : campana.bolsa?.[NOMBRE[k]]) || 0])), modo: aparte.modo === 'agitar' ? 'agitar' : 'mano', sonido: aparte.sonido !== false, diseno: BOLSAS[aparte.diseno] ? aparte.diseno : 'ojales', color: Object.hasOwn(TINTES, aparte.color || '') ? aparte.color : '', selladas: [],
  arcano: Number.isInteger(aparte.arcano) ? aparte.arcano : 0, prueba: { h: aparte.prueba?.h ?? 4, d: aparte.prueba?.d ?? 3 }, hist: aparte.mesas?.[ID]?.hist || [] }; // prueba: habilidad y dificultad; hist: fichas que han salido { k, t cuándo, p en qué prueba, e escenario }
// Valor de los símbolos, que cambia en cada escenario: { craneo: { v: −2 o null si no se sabe, x: cambia durante la partida, o: pide sacar otra } }.
// Se guarda en el escenario que se está jugando («simb»); sin campaña o sin escenarios, con la mesa.
let esc = campana ? campana.escenarios.find(e => e.id === campana.ahora) || campana.escenarios.find(e => !e.hecho && !e.int) || campana.escenarios.findLast(e => !e.int) || null : null;
const leeSimb = s => Object.fromEntries(SIMBOLOS.map(k => [k, { v: Number.isInteger(s?.[k]?.v) ? s[k].v : null, x: !!s?.[k]?.x, o: !!s?.[k]?.o }]));
// La carta del escenario, si está en valores.js. En la bolsa suelta se elige a mano: elegida = 'número de la carta/cara'
let elegida = sinCampana ? aparte.mesas?.['']?.carta || '' : '';
const cartaSuelta = () => { const [i, c] = elegida.split('/'); return elegida && VALORES[i]?.[2][c] || null; };
let hoja = sinCampana ? cartaSuelta() : cartaDe(esc?.nombre, campana.dificultad);
S.simb = leeSimb((esc ? esc.simb : aparte.mesas?.[ID]?.simb) || hoja);
const enTira = k => valor(k) !== null ? signo(valor(k)) : S.simb[k].x ? 'X' : hoja && !hoja[k] ? '—' : '?';
const valor = k => S.simb[k] ? S.simb[k].v : F[k][1], pideOtra = k => S.simb[k] ? S.simb[k].o : ['bendicion', 'maldicion', 'escarcha', 'sangre'].includes(k), signo = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
/** Guarda en la campaña el escenario que se juega y sus valores (se vuelve a leer para no pisar nada del registro). */
function guardaSimb() {
  if (!esc) return guarda(); esc.simb = S.simb;
  try { const D = lee(CLAVE, null), c = D?.campanas.find(c => c.id === ID), e = c?.escenarios.find(e => e.id === esc.id); if (!e) return; e.simb = S.simb; if (c.ahora !== e.id && elegido) c.ahora = e.id; c.tocada = Date.now(); localStorage.setItem(CLAVE, JSON.stringify(D)); }
  catch { aviso = L`No se ha podido guardar: el móvil no deja más sitio. Guarda una copia.`; }
}
let elegido = false; // si se ha cambiado de escenario desde aquí
/** Guarda la mesa, y solo si ha cambiado la bolsa, también la campaña (se vuelve a leer para no pisar nada del registro). */
function guarda(bolsa) {
  try {
    if (bolsa && !sinCampana) { const D = lee(CLAVE, null), c = D?.campanas.find(c => c.id === ID); if (c) { c.bolsa = Object.fromEntries(ORDEN.filter(k => S.bolsa[k]).map(k => [NOMBRE[k], S.bolsa[k]])); c.tocada = Date.now(); localStorage.setItem(CLAVE, JSON.stringify(D)); } }
    const vivas = new Set(['', ...(lee(CLAVE, null)?.campanas || []).map(c => c.id)]), a = lee(APARTE, {}), mesas = Object.fromEntries(Object.entries(a.mesas || {}).filter(([id]) => vivas.has(id)));
    mesas[ID] = { fuera: fuera.filter(t => !t.vuelve).map(t => ({ k: t.k, cara: t.cara, ign: t.ign, lote: t.lote })), selladas: S.selladas, hist: S.hist, ...(esc ? {} : { simb: S.simb, carta: elegida }) };
    localStorage.setItem(APARTE, JSON.stringify({ modo: S.modo, sonido: S.sonido, diseno: S.diseno, color: S.color, arcano: S.arcano, prueba: S.prueba, suelta: sinCampana ? S.bolsa : a.suelta, mesas }));
  } catch { aviso = L`No se ha podido guardar: el móvil no deja más sitio. Guarda una copia.`; }
}

// ---------- azar ----------
/** Entero uniforme en [0, n), sin sesgo de módulo. */
function azar(n) { const a = new Uint32Array(1), tope = 2 ** 32 - 2 ** 32 % n; do crypto.getRandomValues(a); while (a[0] >= tope); return a[0] % n; }
/** Reparte de nuevo qué ficha es cada una de las que están dentro. Nadie ve las caras, así que cualquiera que se agarre es un sorteo limpio. */
function baraja() { for (let i = dentro.length - 1; i > 0; i--) { const j = azar(i + 1); [dentro[i].k, dentro[j].k] = [dentro[j].k, dentro[i].k]; } }

// ---------- geometría ----------
let W = 0, H = 0, D = 1, B = {}, dentro = [], fuera = [], tela, telaSin, mesa, reverso;
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const R = Math.random, limita = (v, a, b) => Math.max(a, Math.min(b, v)), mezcla = (a, b, t) => a + (b - a) * t;
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w * D); c.height = Math.max(1, h * D); const x = c.getContext('2d'); x.scale(D, D); return [c, x]; };
const img = {}; for (const k of ORDEN) { const i = img[k] = new Image(); i.onload = () => despierta(); i.src = `fichas/${k}.webp`; }

const logo = new Image(); logo.onload = () => { if (W) { pinta_fijos(); despierta(); } }; logo.src = 'bolsa-logo.webp';   // Castelló Tenebrós en un solo color, estampado en la tela

/** La imagen de una bolsa de cuero, sin fichas a la vista. Mientras llega, la bolsa no se dibuja; si no se puede cargar, se ve la de terciopelo. */
const fotos = {};
function retrato(k) {
  if (fotos[k]) return fotos[k]; const f = fotos[k] = { mal: false, i: new Image() }, lista = () => { if (S.diseno === k && W) mide(); };
  f.i.onload = lista; f.i.onerror = () => { f.mal = true; lista(); }; f.i.src = `bolsas/${k}-abierta.webp`;
  return f;
}
/** El diseño que se ve ahora: el elegido, o el de terciopelo si faltan sus imágenes. */
const vestido = () => { const d = BOLSAS[S.diseno]; return d.foto && retrato(S.diseno).mal ? BOLSAS.granate : d; };
function mide() {
  const r = cv.getBoundingClientRect(); if (r.width < 120 || r.height < 120) return;
  W = r.width; H = r.height; D = Math.min(devicePixelRatio || 1, 3); cv.width = W * D; cv.height = H * D;
  const bw = Math.min(W * .88, 430, H * .95), my = H * .47 + 20, by = H - 6;
  B = { cx: W / 2, w: bw, n: bw * .33, my, by, h: by - my, x0: W / 2 - bw / 2 + 20, x1: W / 2 + bw / 2 - 20, y0: my + 34, y1: by - 20 };
  const f = vestido().foto; B.sup = my - 27;
  if (f) {   // la imagen se coloca con la bolsa centrada y apoyada abajo; de ella salen la boca y la panza
    const [a, s, e, b] = f.caja, k = Math.min(Math.min(W * .88, 430) / ((e - a) * f.an), H * .56 / ((b - s) * f.al)), an = f.an * k, al = f.al * k, x = W / 2 - (a + e) / 2 * an, y = H - 8 - b * al, [px, py, qx, qy] = f.panza;
    const m = f.boca.map(p => [x + p[0] * an, y + p[1] * al]), fondo = Math.max(...m.map(p => p[1]));
    Object.assign(B, { foto: { x, y, an, al, boca: m }, cx: x + (px + qx) / 2 * an, w: (e - a) * an, n: (m.at(-1)[0] - m[0][0]) / 2, my: fondo, by: H - 8, h: H - 8 - fondo, x0: x + px * an, x1: x + qx * an, y0: y + py * al, y1: y + qy * al, sup: y + s * al });
  }
  B.rr = Math.min(B.x1 - B.x0, B.y1 - B.y0) * .42;
  B.R = Math.min(H * .47 * .33, 96, W * .27);
  B.r = B.R; pinta_fijos(); radio(); for (const t of dentro) encierra(t); coloca(true); despierta();
}
function radio() {
  const n = Math.max(1, dentro.length), r = limita(Math.sqrt((B.x1 - B.x0) * (B.y1 - B.y0) * .46 / (n * Math.PI)), 11, 27); for (const t of dentro) t.r = r; B.rf = r;
}
/** Contorno de la bolsa; m encoge hacia dentro. */
function saco(x, m = 0) {
  const { cx, w, n, my, by, h } = B, a = w / 2 - m, c = n * .9 - m * .55, f = by - m;
  x.beginPath(); x.moveTo(cx - c - (m ? 0 : 10), my - (m ? 6 : 20));
  x.bezierCurveTo(cx - c, my, cx - c + 4, my + 6, cx - c + 2, my + 16);
  x.bezierCurveTo(cx - a * .98, my + 38, cx - a * 1.04, my + h * .5, cx - a, my + h * .7);
  x.bezierCurveTo(cx - a * .96, f + 1, cx - a * .5, f, cx, f);
  x.bezierCurveTo(cx + a * .5, f, cx + a * .96, f + 1, cx + a, my + h * .7);
  x.bezierCurveTo(cx + a * 1.04, my + h * .5, cx + a * .98, my + 38, cx + c - 2, my + 16);
  x.bezierCurveTo(cx + c - 4, my + 6, cx + c, my, cx + c + (m ? 0 : 10), my - (m ? 6 : 20));
}
/** Ventana de la panza en las bolsas de imagen, la misma caja de esquinas redondeadas de encierra(); m encoge hacia dentro. */
function panza(x, m = 0) {
  const a = B.x0 + m, b = B.y0 + m, c = B.x1 - m, d = B.y1 - m, r = Math.max(1, B.rr - m);
  x.beginPath(); x.moveTo(a + r, b); x.arcTo(c, b, c, d, r); x.arcTo(c, d, a, d, r); x.arcTo(a, d, a, b, r); x.arcTo(a, b, c, b, r); x.closePath();
}
/** Dibuja una bolsa de bolsas.js con las medidas de B, entera o sin logo ni cierre, con su color o con el de una clase de investigador. */
function viste(d, color, entera) {
  let semilla = 7; const [c, x] = lienzo(W, H), p = { x, W, H, ...B, e: B.w / 440, logo, lienzo, t: tinte(d, color), R: () => (semilla = semilla * 16807 % 2147483647) / 2147483647 };
  x.save(); saco(x); x.closePath(); x.clip(); d.tela(p, entera); x.restore(); if (entera) d.cierre(p); return [c, x];
}
function pinta_fijos() {
  let x;
  // mesa: tapete verde bajo una lámpara
  [mesa, x] = lienzo(W, H);
  let q = x.createRadialGradient(W / 2, H * .24, 10, W / 2, H * .3, Math.max(W, H) * .8);
  q.addColorStop(0, '#2f5b4b'); q.addColorStop(.45, '#1a382f'); q.addColorStop(1, '#0a1411'); x.fillStyle = q; x.fillRect(0, 0, W, H);
  for (let i = 0; i < W * H / 26; i++) { x.fillStyle = R() < .5 ? '#ffffff09' : '#0000001c'; x.fillRect(R() * W, R() * H, 1 + R() * 2.500, 1); }
  // la bolsa por fuera, con el diseño elegido (bolsas.js), y la misma abierta por delante, de la que solo queda el borde
  const d = vestido(), bolsa = entera => viste(d, S.color, entera);
  if (d.foto) {
    const f = retrato(S.diseno), pon = i => { const [c, x] = lienzo(W, H), q = B.foto; if (i.complete && i.naturalWidth) x.drawImage(i, q.x, q.y, q.an, q.al); return [c, x]; };
    [tela] = pon(f.i); [telaSin, x] = pon(f.i); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#0000002e'; for (let i = 0; i < 26; i++) { panza(x, i * .9 - 8); x.fill(); }
    x.globalCompositeOperation = 'destination-over'; x.globalAlpha = .11; const q = B.foto; if (f.i.naturalWidth) x.drawImage(f.i, q.x, q.y, q.an, q.al);   // el cuero se sigue adivinando
  } else {
    [tela] = bolsa(true); [telaSin, x] = bolsa(false); x.save(); x.globalCompositeOperation = 'destination-out'; saco(x, 15); x.closePath(); x.fill(); x.restore();
    x.strokeStyle = '#140606'; x.lineWidth = 2; saco(x, 15); x.stroke();
  }
  // reverso de las fichas: el medallón sin símbolo
  const L = 128; [reverso, x] = lienzo(L * 2, L * 2); x.translate(L, L); const disco = (r, c) => { x.fillStyle = c; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); };
  disco(127, '#1e1f1e'); q = x.createRadialGradient(0, 0, 0, 0, 0, 116); q.addColorStop(0, '#f1e3bd'); q.addColorStop(.85, '#cfb67c'); q.addColorStop(1, '#8f7a45'); disco(116, q);
  x.strokeStyle = '#7d6a45'; x.lineWidth = 2; for (let a = 0; a < 90; a++) { const t = a * Math.PI / 45; x.beginPath(); x.moveTo(74 * Math.cos(t), 74 * Math.sin(t)); x.lineTo(112 * Math.cos(t), 112 * Math.sin(t)); x.stroke(); }
  x.strokeStyle = '#1e1f1e'; x.beginPath(); x.arc(0, 0, 110, 0, 7); x.stroke();
  const est = (a, b, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? b : a, t = i * Math.PI / 8 - Math.PI / 2; x.lineTo(r * Math.cos(t), r * Math.sin(t)); } x.fill(); };
  est(110, 81, '#1e1f1e'); est(103.500, 76.500, '#f4ead0'); q = x.createRadialGradient(-20, -24, 4, 0, 0, 100); q.addColorStop(0, '#4c5f58'); q.addColorStop(1, '#1b2723'); est(99.500, 73.500, q);
  x.strokeStyle = '#c9a96188'; x.lineWidth = 2.500; for (const r of [44, 37]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
}

// ---------- sonido y vibración ----------
let ac, salida, ruido, ultimo = 0, ultVib = 0, finMelodia = 0;
function audio() {
  if (!S.sonido) return; try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    if (!salida) { salida = ac.createGain(); salida.connect(ac.destination); }
    if (!ruido) { ruido = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; }
  } catch {}
}
/** Golpe seco de cartón: ruido filtrado muy corto. */
function clac(v, tono = 1, dur = .035) {
  if (!S.sonido || ac?.state !== 'running' || !ruido) return; const t = ac.currentTime; if (t - ultimo < .016) return; ultimo = t;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = ruido; f.type = 'bandpass'; f.frequency.value = (1500 + R() * 1100) * tono; f.Q.value = 2.200;
  a.gain.setValueAtTime(Math.min(1, v) * .9, t); a.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f).connect(a).connect(salida); s.start(t, R() * .2, dur + .02);
}
/** Nota grave al descubrir un símbolo. */
function nota(fr, dur = 1.400, v = .16) {
  if (!S.sonido || ac?.state !== 'running') return; const t = ac.currentTime;
  for (const [m, p] of [[1, 1], [1.503, .5], [2.010, .3]]) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = fr * m; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v * p, t + .02); a.gain.exponentialRampToValueAtTime(.0005, t + dur); o.connect(a).connect(salida); o.start(t); o.stop(t + dur); }
}
/** Uno de sonidos.js. Los de fallo y éxito esperan a que acabe el anterior, para no pisarse. */
function suena(cual, dentroDe = 0) {
  if (!S.sonido || ac?.state !== 'running') return; const melodia = cual !== 'saca', t = Math.max(ac.currentTime + dentroDe, melodia ? finMelodia : 0), d = SONIDOS[cual](ac, salida, t); if (melodia) finMelodia = t + d;
}
const vibra = (p, cada = 0) => { const t = performance.now(); if (t - ultVib < cada) return; ultVib = t; try { navigator.vibrate?.(p); } catch {} };

// ---------- fichas dentro de la bolsa ----------
function nueva(k, x = B.x0 + 20 + R() * (B.x1 - B.x0 - 40), y = B.y0 + R() * (B.y1 - B.y0)) { return { k, x, y, px: x, py: y, r: B.rf || 20, a: R() * 6 }; }
function llena() {   // rehace el interior a partir de la composición y de lo que está en la mesa
  const n = { ...S.bolsa }; for (const t of fuera) if (!t.vuelve) n[t.k]--; for (const k of S.selladas) n[k]--; dentro = []; for (const k of ORDEN) for (let i = 0; i < (n[k] || 0); i++) dentro.push(nueva(k)); radio(); baraja();
}
function encierra(t) {   // caja de esquinas redondeadas
  const cx = (B.x0 + B.x1) / 2, cy = (B.y0 + B.y1) / 2, a = (B.x1 - B.x0) / 2 - B.rr, b = (B.y1 - B.y0) / 2 - B.rr, dx = t.x - cx, dy = t.y - cy, qx = Math.max(Math.abs(dx) - a, 0), qy = Math.max(Math.abs(dy) - b, 0), l = Math.hypot(qx, qy), m = B.rr - t.r;
  if (l > m) { const k = m / l; if (qx) t.x = cx + Math.sign(dx) * (a + qx * k); if (qy) t.y = cy + Math.sign(dy) * (b + qy * k); return true; }
}
const G = { x: 0, y: 1, movil: false };
function fisica(dt) {
  const n = 3, h = dt / n, mano = dedo?.tipo === 'bolsa' && cogidas.length < quiere() ? dedo : null; let energia = 0;
  const empX = saca.ax * .55, empY = saca.ay * .55;
  for (let s = 0; s < n; s++) {
    for (const t of dentro) {
      let vx = (t.x - t.px) * .988, vy = (t.y - t.py) * .988; const v = Math.hypot(vx, vy), m = 14; if (v > m) { vx *= m / v; vy *= m / v; }
      t.px = t.x; t.py = t.y; t.x += vx + (G.x * 1500 - empX) * h * h; t.y += vy + (G.y * 1500 - empY) * h * h; t.a += vx / t.r * .6; energia += v;
    }
    for (let k = 0; k < 2; k++) {
      if (mano) for (const t of dentro) {
        const dx = t.x - mano.x, dy = t.y - mano.y, d = Math.hypot(dx, dy) || .01, m = 22 + t.r;
        if (d < m) { t.x = mano.x + dx / d * m; t.y = mano.y + dy / d * m; if (!k && mano.v > 90) { mano.roce = t; clac(limita(mano.v / 5000, .02, .16), .8); vibra(7, 55); } }
      }
      for (let i = 0; i < dentro.length; i++) for (let j = i + 1; j < dentro.length; j++) {
        const a = dentro[i], b = dentro[j], dx = b.x - a.x, dy = b.y - a.y, m = a.r + b.r; if (Math.abs(dx) > m || Math.abs(dy) > m) continue; const d = Math.hypot(dx, dy) || .01; if (d >= m) continue;
        if (!k) { const vr = ((a.x - a.px - b.x + b.px) * dx + (a.y - a.py - b.y + b.py) * dy) / d / h; if (vr > 130) clac(limita(vr / 2600, .03, .5)); }
        const c = (m - d) / 2 / d; a.x -= dx * c; a.y -= dy * c; b.x += dx * c; b.y += dy * c;
      }
      for (const t of dentro) encierra(t);
    }
  }
  return energia / n / Math.max(1, dentro.length);
}

// ---------- fichas en la mesa ----------
/** Sitio de cada ficha: las últimas que han salido juntas, grandes en el centro; las anteriores, en fila arriba. */
function coloca(ya) {
  const v = fuera.filter(t => !t.vuelve), L = v.at(-1)?.lote, lote = v.filter(t => t.lote === L), antes = v.filter(t => t.lote !== L), n = antes.length, m = lote.length;
  const r = Math.min(24, (W - 24) / Math.max(1, n) / 2 - 3), y0 = n ? 58 : 10, alto = B.sup - 5 - y0; let R1 = 0, col = 1;
  for (let c = 1; c <= m; c++) { const x = Math.min(Math.min(W - 20, 560) / c / 2, alto / Math.ceil(m / c) / 2) - 5; if (x > R1) { R1 = x; col = c; } }
  R1 = m === 1 ? Math.min(B.R, (Math.min(H * .47, B.sup - 6) - (n ? 66 : 0)) / 2) : Math.min(B.R, R1); const filas = Math.ceil(m / col), paso = R1 * 2 + 10;
  antes.forEach((t, i) => { t.tr = r; t.tx = W / 2 + (i - (n - 1) / 2) * (r * 2 + 6); t.ty = r + 8; });
  lote.forEach((t, i) => { const f = Math.floor(i / col), k = f === filas - 1 ? m - f * col : col; t.tr = R1; t.tx = W / 2 + (i % col - (k - 1) / 2) * paso; t.ty = m === 1 ? (n ? 58 + R1 : Math.min(H * .235, (B.sup - 6) / 2 + 2)) : y0 + alto / 2 + (f - (filas - 1) / 2) * paso; });
  if (ya) for (const t of v) { t.x = t.tx; t.y = t.ty; t.r = t.tr; }
}
let lote = 0, cuantas = 1;   // cuantas: fichas que se sacan de golpe; vuelve a 1 después de sacarlas
const quiere = () => Math.min(cuantas, Math.max(1, dentro.length + cogidas.length));
function aMesa(t, l) { Object.assign(t, { lote: l, cara: false, ign: false, ang: 0, meta: 0, eje: 0, brillo: 0 }); fuera.push(t); radio(); coloca(); guarda(); textos(); }
function revela(t) {
  if (t.cara) return; t.cara = true; t.brillo = 1; const e = F[t.k];
  if (t.k === 'fallo') { suena('fallo'); vibra([60, 50, 220]); } else if (t.k === 'arcano') { suena('exito'); vibra([25, 40, 25, 40, 60]); } else if (e[3]) { nota(110, 1.500, .2); vibra([35, 40, 35]); } else { clac(.5, .7, .06); vibra(20); }
  apunta(t); guarda(); textos();
}
/** Saca la ficha i de dentro volando desde la boca; cae girando como una moneda. */
function salta(i, l = ++lote, orden = 0) {
  if (!dentro.length) return; const t = dentro.splice(i, 1)[0]; aMesa(t, l); t.x = B.cx + saca.x; t.y = B.my - 20 + saca.y; t.r = B.rf;
  t.vuelo = { t: -orden * .16, x: t.x, y: t.y, r: t.r, giros: quieto.matches ? 1 : 9, eje: R() * 3, caida: quieto.matches ? .25 : .55, baile: quieto.matches ? .2 : 1.900, n: 0 }; vibra(25); suena('saca', orden * .16); despierta();
}
/** Saltan de golpe las que se hayan pedido; la primera es la i. */
function saltan(i) { const n = quiere(), l = ++lote; for (let j = 0; j < n; j++) salta(j ? azar(dentro.length) : i, l, j); cuantas = 1; textos(); }
/** Devuelve a la bolsa todas las fichas de la mesa, o solo las que se le den. */
function devuelve(v = fuera.filter(t => !t.vuelve)) {
  let res = 0;
  v.forEach((t, i) => { const reserva = t.cara && (t.k === 'bendicion' || t.k === 'maldicion'); if (reserva) { res++; S.bolsa[t.k]--; } t.vuelo = null; t.meta = 0; t.vuelve = { t: -i * .07, x: t.x, y: t.y, r: t.r, reserva }; });
  aviso = !res ? '' : res > 1 ? L`Las bendiciones y maldiciones vuelven a la reserva, no a la bolsa.` : v.find(t => t.vuelve.reserva).k === 'bendicion' ? L`La bendición vuelve a la reserva, no a la bolsa.` : L`La maldición vuelve a la reserva, no a la bolsa.`;
  guarda(res > 0); textos(); despierta();
}
function muevePuestas(dt) {
  let vivo = false; const k = 1 - Math.exp(-dt * 11);
  for (const t of [...fuera]) {
    if (t.brillo > 0) { t.brillo = Math.max(0, t.brillo - dt / 1.600); vivo = true; }
    if (t.vuelve) {
      const v = t.vuelve; v.t += dt / .42; vivo = true; t.ang += (0 - t.ang) * k; const u = limita(v.t, 0, 1), e = u * u * (3 - 2 * u);
      t.x = mezcla(v.x, v.reserva ? v.x : B.cx, e); t.y = mezcla(v.y, v.reserva ? -90 : B.my - 14, e) - (v.reserva ? 0 : Math.sin(u * Math.PI) * 30); t.r = mezcla(v.r, B.rf, e);
      if (v.t >= 1) { fuera.splice(fuera.indexOf(t), 1); if (!v.reserva) { dentro.push(nueva(t.k, B.cx + (R() - .5) * 40, B.y0 + 20)); clac(.4); vibra(10); } radio(); coloca(); textos(); }
      continue;
    }
    if (t.vuelo) {
      const v = t.vuelo; v.t += dt; vivo = true; const u = limita(v.t / v.caida, 0, 1); t.x = mezcla(v.x, t.tx, u); t.y = mezcla(v.y, t.ty, u) - Math.sin(u * Math.PI) * H * .1; t.r = mezcla(v.r, t.tr, u);
      const w = limita(v.t / (v.caida + v.baile), 0, 1), e = 1 - (1 - w) ** 2.400, a = e * v.giros * Math.PI, c = Math.floor(a / Math.PI + .5); if (c !== v.n) { v.n = c; clac(.12 + .3 * (1 - w), 1.300); if (u >= 1) vibra(6, 40); }
      t.ang = a; t.eje = v.eje + w * 2.500; if (w >= 1) { t.vuelo = null; t.ang = t.meta = Math.PI; clac(.7, .7, .06); revela(t); } continue;
    }
    if (t === dedo?.t) {
      if (llevada()) { // va con el dedo, y encoge al llegar a la bolsa
        const en = sobreBolsa(), q = 1 - Math.exp(-dt * 24); t.x += (dedo.x + (en ? 0 : dedo.dx) - t.x) * q; t.y += (dedo.y + (en ? 0 : dedo.dy) - t.y) * q; t.r += ((en ? Math.min(t.tr, B.rf * 1.500) : t.tr) - t.r) * k; vivo = true;
      }
    } else {
      const d = t.meta - t.ang; if (Math.abs(d) > .004) { t.ang += d * k; vivo = true; if (t.meta && Math.abs(t.meta - t.ang) < .12) revela(t); } else t.ang = t.meta;
      if (Math.abs(t.tx - t.x) + Math.abs(t.ty - t.y) + Math.abs(t.tr - t.r) > .3) { t.x += (t.tx - t.x) * k; t.y += (t.ty - t.y) * k; t.r += (t.tr - t.r) * k; vivo = true; }
    }
  }
  return vivo;
}

// ---------- gesto de agitar ----------
const saca = { x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0, giro: 0, p: 0, tope: 1, asoma: 0, i: -1, espera: false, calma: 0, golpe: 0 };
function mueveSaco(dt) {
  const s = saca, a = S.modo === 'agitar', d = dedo?.tipo === 'saco' ? dedo : null, tx = d ? limita(d.x - d.x0, -W * .2, W * .2) : 0, ty = d ? limita(d.y - d.y0, -46, 46) : 0;
  const k = d ? 900 : 260, c = d ? 42 : 17, vx0 = s.vx, vy0 = s.vy; s.vx += ((tx - s.x) * k - s.vx * c) * dt; s.vy += ((ty - s.y) * k - s.vy * c) * dt; s.x += s.vx * dt; s.y += s.vy * dt;
  s.ax = (s.vx - vx0) / dt; s.ay = (s.vy - vy0) / dt; s.giro = limita(s.x / W * -.5 - s.vx / 9000, -.25, .25);
  let fuerza = a ? Math.min(1, Math.hypot(s.vx, s.vy) / 620) * (d ? 1 : 0) + s.golpe : 0; s.golpe *= Math.exp(-dt * 9);
  if (!a || !dentro.length) { s.p = s.asoma = 0; s.i = -1; }
  else if (s.espera) { s.calma = fuerza < .15 ? s.calma + dt : 0; if (s.calma > .35) { s.espera = false; s.p = 0; textos(); } }
  else {
    if (!s.p && fuerza > .3) { s.tope = 1 + R() * .8; aviso = ''; }
    s.p = fuerza > .25 ? s.p + fuerza * dt / 1.200 : Math.max(0, s.p - dt * .5);
    if (s.p > s.tope * .55 && s.i < 0) { baraja(); s.i = azar(dentro.length); vibra(15); textos(); }
    if (s.p < s.tope * .4 && s.i >= 0) { s.i = -1; textos(); }
    if (s.p >= s.tope && s.i >= 0) { const i = s.i; s.i = -1; s.p = 0; s.espera = true; s.calma = 0; saltan(i); }
  }
  const meta = s.i >= 0 ? .25 + .75 * limita((s.p / s.tope - .4) / .6, 0, 1) : 0; s.asoma += (meta - s.asoma) * Math.min(1, dt * 12);
  return Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.vx) * .05 + Math.abs(s.vy) * .05 > .4 || s.p > 0 || s.espera || s.asoma > .01;
}

// ---------- dedo ----------
let dedo = null, cogidas = [], abre = 0, agarre = 0, aviso = '';
const enBolsa = (x, y) => y > B.my - 26 && Math.abs(x - B.cx) < B.w / 2 + 12;
// Una ficha que ya se ha visto se puede llevar con el dedo; si se suelta en la bolsa, vuelve dentro. Boca abajo, arrastrarla le da la vuelta.
const llevada = () => dedo?.tipo === 'ficha' && dedo.t.cara && !dedo.t.vuelve && dedo.camino >= 9, sobreBolsa = () => llevada() && enBolsa(dedo.x, dedo.y);
const donde = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.addEventListener('pointerdown', e => {
  if (dedo) { if (!e.isPrimary) return; corta(); } // si llega otro primer dedo, el anterior se perdió por el camino
  audio(); try { cv.setPointerCapture(e.pointerId); } catch {}
  const [x, y] = donde(e), t = fuera.findLast(t => !t.vuelve && !t.vuelo && Math.hypot(t.x - x, t.y - y) < Math.max(t.r, 24));
  dedo = { id: e.pointerId, x, y, x0: x, y0: y, v: 0, camino: 0, quieto: 0, tactil: e.pointerType !== 'mouse' };
  if (t) { dedo.tipo = 'ficha'; dedo.t = t; dedo.dx = t.x - x; dedo.dy = t.y - y; }
  else if (enBolsa(x, y)) { dedo.tipo = S.modo === 'mano' ? 'bolsa' : 'saco'; if (dedo.tipo === 'bolsa') { aviso = ''; baraja(); } }
  textos(); despierta();
});
cv.addEventListener('pointermove', e => {
  if (e.pointerId !== dedo?.id) return; const [x, y] = donde(e), l = Math.hypot(x - dedo.x, y - dedo.y); dedo.camino += l; dedo.mov = (dedo.mov || 0) + l; dedo.x = x; dedo.y = y;
  if (dedo.tipo === 'ficha' && !dedo.t.cara) { const t = dedo.t, dx = x - dedo.x0, dy = y - dedo.y0, q = Math.hypot(dx, dy); if (q > 4) { t.eje = Math.atan2(dy, dx); t.ang = Math.min(Math.PI * .97, q / (t.r * 2) * Math.PI); } }
  if (llevada()) { const en = sobreBolsa(); if (en !== dedo.en) { dedo.en = en; if (en) vibra(12); textos(); } }
  despierta();
});
const suelta = e => {
  if (e.pointerId !== dedo?.id) return; audio(); const d = dedo, dentroYa = e.type === 'pointerup' && sobreBolsa(); dedo = null; agarre = 0;
  if (d.tipo === 'ficha') { const t = d.t;
    if (t.vuelve) ; // ya iba de vuelta con el botón
    else if (dentroYa) return devuelve([t]);
    else if (!t.cara) { const w = fuera.filter(q => !q.vuelve), fila = t.lote !== w.at(-1).lote || w.filter(q => q.lote === t.lote).length > 1; if (d.camino < 7 && fila) t.meta = Math.PI; else if (d.camino < 7) { t.ang = .5; t.eje = 0; t.meta = 0; aviso = L`Arrástrala con el dedo para darle la vuelta.`; } else t.meta = e.type === 'pointerup' && t.ang > Math.PI * .52 ? Math.PI : 0; }
    else if (d.camino < 9) { t.ign = !t.ign; clac(.3); vibra(10); guarda(); }
  } else if (cogidas.length) { const v = cogidas, sale = d.y - (d.tactil ? 34 : 0) < B.my - 4 && v[0].y < B.my + 10; cogidas = [];
    if (sale) { cuantas = Math.max(1, cuantas - v.length); lote++; for (const t of v) aMesa(t, lote); v.forEach((_, i) => suena('saca', i * .09)); vibra(18); }
    else { for (const t of v) { t.x = limita(t.x, B.x0 + t.r, B.x1 - t.r); t.y = Math.max(t.y, B.y0 + t.r); t.px = t.x; t.py = t.y; t.arriba = false; dentro.push(t); } radio(); }
  }
  textos(); despierta();
};
/** Suelta lo que se llevara, por si el sistema se ha quedado con el dedo (un aviso, cambiar de aplicación…). */
const corta = () => dedo && suelta({ pointerId: dedo.id, type: 'pointercancel' });
addEventListener('blur', corta); cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta); cv.addEventListener('lostpointercapture', suelta); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); audio(); if (dentro.length && !fuera.some(t => t.vuelo) && !dedo) { aviso = ''; baraja(); saltan(azar(dentro.length)); } } });

function mueveMano(dt) {
  const d = dedo; if (d) { d.v = mezcla(d.v, (d.mov || 0) / dt, .35); d.mov = 0; }
  const en = S.modo === 'mano' && (d?.tipo === 'bolsa'); abre += ((en || S.modo === 'mano' && sobreBolsa() ? 1 : 0) - abre) * Math.min(1, dt * 9);
  if (en && cogidas.length < quiere()) {
    let t = null, m = 22 + B.rf + (cogidas.length ? 26 : 12); if (enBolsa(d.x, d.y)) for (const q of dentro) { const l = Math.hypot(q.x - d.x, q.y - d.y); if (l < m) { m = l; t = q; } }
    const antes = agarre; agarre = t && d.v < 45 && d.camino > 90 ? agarre + dt / .5 : 0; if (!antes && agarre) textos();
    if (agarre >= 1) { t.arriba = false; cogidas.push(t); dentro.splice(dentro.indexOf(t), 1); agarre = 0; vibra(35); clac(.5, .6, .06); textos(); }
  }
  if (d) cogidas.forEach((t, i) => {
    const n = cogidas.length, k = 1 - Math.exp(-dt * 20), my = d.y - (d.tactil ? 34 : 0), fuera_ = limita((B.my - my) / 60, 0, 1), libre = my < B.my - 34 ? 1e4 : my < B.my + 40 ? B.n * .8 : B.w / 2 - 14, tr = mezcla(B.rf * 1.150, B.R * (n > 1 ? .5 : .72), fuera_), an = i * 2.400, ab = n > 1 ? tr * .62 * Math.sqrt(i + .4) : 0;
    t.x += (limita(d.x, B.cx - Math.max(4, libre - tr), B.cx + Math.max(4, libre - tr)) + Math.cos(an) * ab - t.x) * k; t.y += (Math.min(my + Math.sin(an) * ab, B.y1 - t.r) - t.y) * k; t.r += (tr - t.r) * k; const ya = t.y < B.my - 4; if (ya !== t.arriba) { t.arriba = ya; if (ya) { vibra(12); clac(.25, .5, .08); } textos(); }
  });
  return !!d || abre > .01;
}

// ---------- dibujo ----------
function ficha(t, luz = 1) {
  const c = Math.cos(t.ang || 0), s = Math.abs(Math.sin(t.ang || 0)), cara = c < 0, e = t.eje || 0, r = t.r * (1 + .1 * s);
  g.save(); g.translate(t.x, t.y);
  if (t.brillo > 0 && F[t.k][3]) { const q = g.createRadialGradient(0, 0, r * .8, 0, 0, r * (1.500 + (1 - t.brillo))); q.addColorStop(0, F[t.k][3]); q.addColorStop(1, F[t.k][3] + '00'); g.globalAlpha = t.brillo; g.fillStyle = q; g.beginPath(); g.arc(0, 0, r * 2.500, 0, 7); g.fill(); g.globalAlpha = 1; }
  g.fillStyle = '#0006'; g.beginPath(); g.ellipse(r * .05 + s * 5, r * .09 + s * r * .22, r * (1.020 - s * .55), r * 1.020, e, 0, 7); g.fill();
  g.rotate(e); const w = Math.max(.02, Math.abs(c)); g.fillStyle = '#6b5836'; g.beginPath(); g.ellipse(-Math.sign(c) * s * r * .07, 0, r * w + s * r * .03, r, 0, 0, 7); g.fill();
  g.scale(w, 1); g.rotate(-e); if (t.a && !cara) g.rotate(t.a * (t.r < 40 ? 1 : 0));
  const i = cara ? img[t.k] : reverso; if (!cara || i.complete && i.naturalWidth) g.drawImage(i, -r, -r, 2 * r, 2 * r);
  const osc = 1 - luz + s * .35; if (osc > .01) { g.fillStyle = `rgba(6,4,3,${Math.min(.9, osc)})`; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); }
  g.restore();
  if (t.ign) { g.save(); g.fillStyle = '#0a1411b5'; g.beginPath(); g.arc(t.x, t.y, r + .5, 0, 7); g.fill(); g.strokeStyle = '#eadfc3'; g.lineWidth = Math.max(3, r * .07); g.lineCap = 'round'; g.beginPath(); g.moveTo(t.x - r * .6, t.y + r * .6); g.lineTo(t.x + r * .6, t.y - r * .6); g.stroke(); g.restore(); }
}
function dibuja() {
  g.setTransform(D, 0, 0, D, 0, 0); g.drawImage(mesa, 0, 0, W, H);
  g.fillStyle = '#0006'; g.beginPath(); g.ellipse(B.cx + saca.x * .6, B.by - 8, B.w * .53, 16, 0, 0, 7); g.fill();
  if (S.modo === 'mano') {
    if (abre > .01) {
      g.save(); if (B.foto) panza(g, -8); else { saco(g, 14); g.closePath(); } g.clip(); g.fillStyle = '#1c0d0b'; g.fillRect(0, B.my - 40, W, B.h + 60);
      for (const t of dentro) ficha(t);
      const x = dedo?.x ?? B.cx, y = dedo?.y ?? B.my, q = g.createRadialGradient(x, y, 14, x, y, B.w * .42); q.addColorStop(0, '#0a040359'); q.addColorStop(.35, '#0a0403b0'); q.addColorStop(1, B.foto ? '#070302c4' : '#070302f2'); g.fillStyle = q; g.fillRect(0, B.my - 40, W, B.h + 60);
      g.restore(); g.drawImage(telaSin, 0, 0, W, H);
    }
    if (abre < .99) { g.globalAlpha = 1 - abre; g.drawImage(tela, 0, 0, W, H); g.globalAlpha = 1; }
    if (agarre > 0) { g.strokeStyle = '#eadfc3'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(dedo.x, dedo.y, 52, -Math.PI / 2, -Math.PI / 2 + Math.min(1, agarre) * 2 * Math.PI); g.stroke(); }
  } else {
    g.save(); g.translate(B.cx + saca.x, B.my + saca.y); g.rotate(saca.giro); g.translate(-B.cx, -B.my); g.drawImage(tela, 0, 0, W, H);
    if (!B.foto) { g.save(); saco(g, 8); g.closePath(); g.clip(); g.lineWidth = 2.500; for (const t of dentro) { g.strokeStyle = '#ffb39a12'; g.beginPath(); g.arc(t.x, t.y, t.r - 2, 3.400, 5.600); g.stroke(); g.strokeStyle = '#1a050522'; g.beginPath(); g.arc(t.x, t.y, t.r - 2, .3, 2.600); g.stroke(); } g.restore(); }
    if (saca.asoma > .01) {   // la ficha asoma sola por detrás del borde
      const m = B.foto?.boca, r = m ? Math.max(B.rf * 1.100, Math.min(B.n * .3, 34)) : B.rf * 1.100, y = m ? m[m.length >> 1][1] + 4 : B.my - 10; g.save(); g.beginPath();
      if (m) { g.moveTo(m[0][0], B.sup - 90); for (const p of m) g.lineTo(...p); g.lineTo(m.at(-1)[0], B.sup - 90); } else { g.rect(0, B.my - 120, W, 103); g.ellipse(B.cx, B.my - 17, B.n * .9 + 6, 8, 0, 0, Math.PI); }
      g.clip(); ficha({ k: '0', x: (m ? m[m.length >> 1][0] : B.cx) + Math.sin(performance.now() / 60) * Math.min(3, Math.abs(saca.vx) / 90), y: y + r - saca.asoma * r * (m ? 1.700 : 1.500), r, ang: .45, eje: Math.PI / 2 }, m ? 1 : .85); g.restore();
    }
    g.restore();
  }
  const f = fuera.find(t => t.k === 'fallo' && t.brillo > 0); if (f) { g.fillStyle = `rgba(120,8,10,${f.brillo * .4})`; g.fillRect(0, 0, W, H); }
  for (const t of fuera) if (!(t.vuelo?.t < 0) && t !== dedo?.t) ficha(t);
  if (dedo?.t) ficha(dedo.t); // la que se lleva, encima de las demás
  for (const t of cogidas) ficha(t, t.arriba ? 1 : .55);
}

// ---------- textos ----------
function textos() {
  const v = fuera.filter(t => !t.vuelve), vistas = v.filter(t => t.cara && !t.ign), ocultas = v.filter(t => !t.cara), ult = v.at(-1); let sale = '', pista = '';
  if (vistas.length === 1) { const { k } = vistas[0]; sale = F[k][0]; if (S.simb[k] && valor(k) !== null) sale += ': ' + signo(valor(k)); }
  else if (vistas.length) {
    const num = vistas.filter(t => valor(t.k) !== null), sim = vistas.filter(t => valor(t.k) === null).map(t => F[t.k][0]), total = signo(num.reduce((a, t) => a + valor(t.k), 0));
    sale = vistas.some(t => t.k === 'fallo') || vistas.filter(t => t.k === 'escarcha').length > 1 ? L`Fallo automático` : [...(num.length ? [total] : []), ...sim].join(', ').replace(/, ([^,]*)$/, (_, x) => L` y ` + x);
  }
  const k = porPoner(vistas), N = quiere(), c = cogidas.length, juntas = v.filter(t => t.lote === ult?.lote), piden = juntas.filter(t => !t.ign && pideOtra(t.k)).length;
  if (c && cogidas[0].arriba) pista = c > 1 ? L`Suéltalas en la mesa.` : L`Suéltala en la mesa.`;
  else if (c && c < N) pista = L`Llevas ${c} de ${N}.` + ' ' + (agarre ? L`Quieto, estás agarrando otra.` : L`Toca otra y deja el dedo quieto.`);
  else if (c) pista = c > 1 ? L`Tienes las ${c}. Súbelas y sácalas de la bolsa.` : L`La tienes. Súbela y sácala de la bolsa.`;
  else if (llevada()) pista = sobreBolsa() ? L`Suéltala para devolverla a la bolsa.` : L`Llévala a la bolsa para devolverla.`;
  else if (dedo?.tipo === 'bolsa') pista = agarre ? L`Quieto, la estás agarrando.` : N > 1 ? L`Remueve. Para agarrar las ${N}, deja el dedo quieto encima.` : L`Remueve. Cuando quieras una, deja el dedo quieto encima.`;
  else if (aviso) pista = aviso;
  else if (saca.i >= 0) pista = L`Ya asoma una. Sigue.`;
  else if (v.some(t => t.vuelo)) pista = '';
  else if (ocultas.length > 1) pista = L`Arrástralas o tócalas para darles la vuelta.`;
  else if (ult && !ult.cara) pista = L`Arrástrala despacio para darle la vuelta.`;
  else if (ocultas.length) pista = L`Toca las que quedan boca abajo para verlas.`;
  else if (cuantas > 1 && dentro.length) pista = S.modo === 'mano' ? L`Mete la mano para sacar ${N} de golpe.` : L`Agita para sacar ${N} de golpe.`;
  else if (k && hoja?.[k]?.t && !piden && (v.length > 1 || ult.ign)) pista = `${F[k][0]}. ${L(hoja[k].t)}`;
  else if (juntas.length > 1 && piden) pista = piden === 1 ? L`Una de ellas pide sacar otra ficha.` : L`${piden} de ellas piden sacar otra ficha cada una.`;
  else if (ult) pista = (juntas.length === 1 && !ult.ign && (S.simb[ult.k] && hoja?.[ult.k]?.t ? L(hoja[ult.k].t) : S.simb[ult.k]?.o ? L`Mira la carta de escenario y saca otra ficha.` : F[ult.k][2])) || (v.length > 1 ? L`Toca una ficha para no contarla, o arrástrala a la bolsa.` : S.modo === 'mano' ? L`Mete la mano para sacar otra.` : L`Agita para sacar otra.`);
  else if (!dentro.length) pista = fuera.length ? '' : L`La bolsa está vacía. Pon fichas en «Fichas».`;
  else pista = S.modo === 'mano' ? L`Mete el dedo en la bolsa y remueve.` : movil.va ? L`Agita el móvil o la bolsa hasta que caiga una ficha.` : L`Agarra la bolsa y agítala hasta que caiga una ficha.`;
  if ($('sale').textContent !== sale) $('sale').textContent = sale; if ($('pista').textContent !== pista) $('pista').textContent = pista;
  const n = dentro.length + cogidas.length; $('cuenta').textContent = n === 1 ? L`1 ficha en la bolsa` : L`${n} fichas en la bolsa`; $('devolver').disabled = !v.length || v.some(t => t.vuelo); $('devolver').textContent = v.length > 1 ? L`Devolver las ${v.length}` : L`Devolver`;
  $('cuantas').textContent = N; $('menos').disabled = N < 2; $('una').disabled = N >= Math.min(10, n);
  tira(k);
  const w = $('selladas'), clave = S.selladas.join(); w.hidden = !clave; if (w.dataset.v !== clave) { w.dataset.v = clave; w.innerHTML = `<span>${S.selladas.length === 1 ? L`Sellada` : L`Selladas`}</span>` + S.selladas.map(k => `<img src="fichas/${k}.webp" alt="${F[k][0]}">`).join(''); }
}

// ---------- bucle: se para cuando todo está quieto ----------
let marco = 0, previo = 0, calma = 0;
function despierta() { calma = 0; if (!marco) { previo = performance.now(); marco = requestAnimationFrame(paso); } }
function paso(t) {
  marco = 0; const dt = limita((t - previo) / 1000, .004, .034); previo = t; let vivo = mueveMano(dt); vivo = mueveSaco(dt) || vivo; vivo = muevePuestas(dt) || vivo; vivo = fisica(dt) > .12 || vivo;
  if (W) dibuja(); calma = vivo ? 0 : calma + 1; marco = calma < 25 && !document.hidden ? requestAnimationFrame(paso) : 0;
}
document.addEventListener('visibilitychange', () => document.hidden ? corta() : despierta());

// ---------- movimiento del móvil ----------
const movil = { va: false, n: 0, sx: 0, sy: 0, sz: 0 }, tactil = navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse)').matches,
  ios = /iPhone|iPad/.test(navigator.userAgent) || tactil && /Macintosh/.test(navigator.userAgent) ? -1 : 1; // el iPad se presenta como Mac
function sensor(e) {
  const a = e.accelerationIncludingGravity; if (!a || a.x == null) return; movil.n++;
  if (!movil.va) { movil.va = true; verMovil(); aviso = ''; textos(); }
  const giro = (screen.orientation?.angle || 0) * Math.PI / 180, x0 = a.x * ios, y0 = a.y * ios, x = x0 * Math.cos(giro) + y0 * Math.sin(giro), y = -x0 * Math.sin(giro) + y0 * Math.cos(giro), z = a.z * ios;
  movil.sx = mezcla(movil.sx, x, .12); movil.sy = mezcla(movil.sy, y, .12); movil.sz = mezcla(movil.sz, z, .12);
  const nx = limita(-movil.sx / 9.800, -1, 1), ny = limita(movil.sy / 9.800, .3, 1), cambia = Math.abs(nx - G.x) + Math.abs(ny - G.y) > .04; if (cambia) { G.x = nx; G.y = ny; despierta(); }
  const f = Math.hypot(x - movil.sx, y - movil.sy, z - movil.sz); if (f > 6 && S.modo === 'agitar' && !dedo && !document.querySelector('dialog[open]')) { saca.golpe = Math.min(1, saca.golpe + f / 45); saca.vx -= (x - movil.sx) * 14; saca.vy += (y - movil.sy) * 10; despierta(); }
}
/** Pide el movimiento del móvil. En iPhone hay que pedir permiso en el mismo toque y antes que nada; si se niega una vez, no vuelve a preguntar hasta cerrar el navegador. callado: sin aviso si no llega. */
async function activaMovil(callado) {
  const no = t => { if (!callado) { aviso = t; textos(); } }, sin = L`Aquí no llega el movimiento del móvil. Agita la bolsa con el dedo.`;
  if (!('DeviceMotionEvent' in window)) return no(sin);
  try {
    if (DeviceMotionEvent.requestPermission && await DeviceMotionEvent.requestPermission() !== 'granted') return no(L`Falta el permiso de movimiento. Cierra el navegador del todo, vuelve a entrar y pulsa «Permitir».`);
    addEventListener('devicemotion', sensor); setTimeout(() => movil.va || no(sin), 1300);
  } catch { no(sin); }
}
/** El botón del móvil solo se ve pulsado al agitar: es entonces cuando mover el móvil saca fichas. Al meter la mano, el sensor solo inclina las de dentro. */
function verMovil() { const si = movil.va && S.modo === 'agitar'; $('movil').setAttribute('aria-pressed', si); $('movil').style.background = si ? 'var(--sangre)' : ''; }
function tocaMovil() {
  if (dedo) return;
  if (movil.va && S.modo === 'agitar') { movil.va = false; movil.no = true; removeEventListener('devicemotion', sensor); G.x = 0; G.y = 1; verMovil(); textos(); despierta(); return; }
  movil.no = false; const pide = !movil.va; modo('agitar'); if (pide) activaMovil(); audio();
}
$('movil').onclick = tocaMovil; $('movil').hidden = !tactil;
if (tactil && window.DeviceMotionEvent && !DeviceMotionEvent.requestPermission) activaMovil(true);

// ---------- botones y panel ----------
function modo(m) { S.modo = m; aviso = ''; for (const b of document.querySelectorAll('#modos button')) b.setAttribute('aria-pressed', b.dataset.m === m); verMovil(); guarda(); textos(); despierta(); }
$('modos').onclick = e => { const m = e.target.dataset.m; if (!m || dedo) return; modo(m); if (m === 'agitar' && tactil && !movil.va && !movil.no) activaMovil(true); };
$('devolver').onclick = () => { audio(); devuelve(); };
const verSonido = () => { $('sonido').setAttribute('aria-pressed', S.sonido); $('sonido').querySelector('.si').style.display = S.sonido ? '' : 'none'; $('sonido').querySelector('.no').style.display = S.sonido ? 'none' : ''; };
$('sonido').onclick = () => { S.sonido = !S.sonido; verSonido(); audio(); if (salida) salida.gain.value = S.sonido ? 1 : 0; clac(.5); guarda(); };
function panel() {
  const total = Object.values(S.bolsa).reduce((a, b) => a + b, 0);
  $('fichas').innerHTML = ORDEN.map(k => { const n = S.bolsa[k] || 0, f = F[k][0]; return `<div class="f${n ? '' : ' cero'}"><img src="fichas/${k}.webp" alt="${f}"><button data-k="${k}" data-d="-1" aria-label="${L`Quitar una ficha ${f}`}"${dentro.some(t => t.k === k) ? '' : ' disabled'}>−</button><b>${n}</b><button data-k="${k}" data-d="1" aria-label="${L`Añadir una ficha ${f}`}"${total < TOPE ? '' : ' disabled'}>+</button></div>`; }).join('');
}
$('fichas').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { k, d } = b.dataset; audio();
  if (d > 0) { S.bolsa[k]++; dentro.push(nueva(k, B.cx, B.y0 + 20)); } else { const i = dentro.findIndex(t => t.k === k); if (i < 0) return; S.bolsa[k]--; dentro.splice(i, 1); }
  clac(.4); aviso = ''; radio(); guarda(true); panel(); textos(); despierta(); $('fichas').querySelector(`[data-k="${k}"][data-d="${d}"]:not(:disabled)`)?.focus(); };
if (sinCampana) {
  $('dequien').textContent = L`Esta bolsa no es de ninguna campaña. Para empezar, pon la de «La noche de la zelote»:`; $('niveles').hidden = false;
  $('niveles').innerHTML = NIVELES.map(([n], i) => `<button data-i="${i}">${n}</button>`).join('') + `<button data-i="-1">${L`Vaciar`}</button>`;
  $('niveles').onclick = e => { const i = e.target.dataset.i; if (!i) return; const n = NIVELES[i]?.[1] || {}; for (const k of ORDEN) S.bolsa[k] = n[k] || 0; fuera = []; S.selladas = []; cuantas = 1; aviso = ''; llena(); coloca(); guarda(); panel(); textos(); despierta(); };
}
$('editar').onclick = () => { if (dedo || fuera.some(t => t.vuelo || t.vuelve)) return; panel(); $('panel').showModal(); };
$('cerrar').onclick = () => $('panel').close();
$('panel').onclick = e => { if (e.target === $('panel')) $('panel').close(); };

// ---------- elegir la bolsa ----------
/** Miniatura de una bolsa dibujada con el color de una clase: la bolsa de verdad, en un lienzo pequeño. */
const minis = {};
function mini(k, color) {
  const q = k + color; if (minis[q]) return minis[q]; const antes = [W, H, D, B]; W = H = 470; D = 252 / 470; B = { cx: 235, w: 430, n: 142, my: 88, by: 428, h: 340 };
  const [c] = viste(BOLSAS[k], color, true); [W, H, D, B] = antes; const u = c.toDataURL('image/webp', .85); if (logo.naturalWidth) minis[q] = u; return u;
}
const MINI = 'arkham.registro.bolsa.mini', conColor = k => S.color && !BOLSAS[k].foto;
/** La portada enseña la bolsa elegida: si lleva un color, se le deja aquí su dibujo. */
function guardaMini() { try { if (conColor(S.diseno)) localStorage.setItem(MINI, mini(S.diseno, S.color)); else localStorage.removeItem(MINI); } catch {} }
function telas() {
  const lista = foto => `<div class="telas">${Object.entries(BOLSAS).filter(([, d]) => !d.foto === !foto).map(([k, d]) => `<button data-b="${k}" aria-pressed="${k === S.diseno}"><img src="${conColor(k) && minis[k + S.color] || `bolsas/${k}.webp`}" alt="" width="110" height="110">${L(conColor(k) && d.conTinte || d.nombre)}</button>`).join('')}</div>`;
  $('telas').innerHTML = `<h3 id="tc">${L`De color a elegir`}</h3><div id="tintes" role="group" aria-labelledby="tc">${[['', [L`Básico`, '']], ...Object.entries(TINTES)].map(([k, [n, c]]) => `<button data-c="${k}" aria-pressed="${k === S.color}"><i${c ? ` style="background:${c}"` : ''}></i>${k ? L(n) : n}</button>`).join('')}</div>${lista(false)}<h3>${L`De cuero, abiertas`}</h3>${lista(true)}`;
  // las de color se dibujan de una en una, para que el toque responda enseguida
  const c = S.color, faltan = Object.keys(BOLSAS).filter(k => conColor(k) && !minis[k + c]), pinta = () => { const k = faltan.shift(); if (!k || S.color !== c || !$('ropero').open) return; $('telas').querySelector(`[data-b="${k}"] img`).src = mini(k, c); setTimeout(pinta); }; setTimeout(pinta);
}
$('telas').onclick = e => {
  const b = e.target.closest('button')?.dataset; if (!b) return;
  if (b.c != null) { S.color = b.c; const y = $('ropero').scrollTop; telas(); $('ropero').scrollTop = y; $('telas').querySelector(`[data-c="${b.c}"]`).focus({ preventScroll: true }); } else { S.diseno = b.b; $('ropero').close(); }
  guarda(); guardaMini(); mide(); despierta();
};
$('vestir').onclick = () => { if (dedo) return; telas(); $('ropero').showModal(); };
$('colgar').onclick = () => $('ropero').close();
$('ropero').onclick = e => { if (e.target === $('ropero')) $('ropero').close(); };

// ---------- valor de los símbolos ----------
const retoque = new Set(), cambiaValor = (k, d) => { const s = S.simb[k]; s.v = s.v === null ? Math.min(0, d) : limita(s.v + d, -30, 10); }; // retoque: los que se están corrigiendo desde la tira
const pasoValor = k => { const n = F[k][0], v = valor(k); return `<span class="paso"><button data-k="${k}" data-d="-1" aria-label="${L`Restar 1 a ${n}`}">−</button><b>${v === null ? '?' : signo(v)}</b><button data-k="${k}" data-d="1" aria-label="${L`Sumar 1 a ${n}`}">+</button></span>`; };
/** El símbolo de la mesa al que hay que ponerle el valor: el que no lo tiene, el que se está corrigiendo o el que cambia. */
function porPoner(vistas) {
  const ks = [...new Set(vistas.map(t => t.k))].filter(k => S.simb[k]).reverse(); for (const k of retoque) if (!ks.includes(k)) retoque.delete(k);
  return ks.find(k => valor(k) === null) || ks.find(k => retoque.has(k)) || ks.find(k => S.simb[k].x);
}
/** La tira de debajo de la mesa: los cuatro valores o, si ha salido un símbolo sin apuntar o que cambia, el suyo para ponerlo al momento. */
function tira(k) {
  const w = $('tira');
  const h = k ? `<img src="fichas/${k}.webp" alt=""><span class="crece">${L`${F[k][0]} vale`}</span>${pasoValor(k)}<button data-abre>${L`Todos`}</button>`
    : `<button data-abre class="crece" aria-label="${L`Valor de los símbolos`}: ${SIMBOLOS.map(k => `${F[k][0]} ${enTira(k)}`).join(', ')}">${SIMBOLOS.map(k => `<span><img src="fichas/${k}.webp" alt="">${enTira(k)}</span>`).join('')}</button>`;
  if (w.dataset.v === h) return; w.dataset.v = h; const f = w.contains(document.activeElement) ? document.activeElement.dataset : null; w.innerHTML = h; if (f) (w.querySelector(`[data-k="${f.k}"][data-d="${f.d}"]`) || w.querySelector('[data-abre]')).focus();
}
$('tira').onclick = e => { const b = e.target.closest('button'); if (!b || dedo) return; if (!b.dataset.k) { simbolos(); $('valores').showModal(); return; } audio(); retoque.add(b.dataset.k); cambiaValor(b.dataset.k, +b.dataset.d); guardaSimb(); textos(); };
function simbolos() {
  const op = (v, t, si) => { const o = new Option(t, v, si, si); return o; }; $('donde').hidden = !esc && !sinCampana;
  if (esc) $('cual').replaceChildren(...campana.escenarios.filter(e => !e.int || e === esc).map(e => op(e.id, e.nombre, e === esc)));
  if (sinCampana) $('cual').replaceChildren(op('', L`Otro`, !elegida), ...VALORES.flatMap((c, i) => [L`Fácil` + ' / ' + L`Normal`, L`Difícil` + ' / ' + L`Experto`].map((d, k) => c[2][k] && op(`${i}/${k}`, `${c[IDIOMA === 'en' ? 1 : 0]}, ${d}`, elegida === `${i}/${k}`))).filter(Boolean));
  $('queescribo').textContent = hoja ? L`Son los de la carta de este escenario, en vuestra dificultad. Cámbialos si jugáis con otra. El total de la mesa los cuenta.` : L`Copia lo que pone en la carta de escenario, en vuestra dificultad. El total de la mesa los cuenta.`;
  $('limpia').textContent = hoja ? L`Volver a los de la carta` : L`Borrar los valores`;
  $('cuatro').innerHTML = SIMBOLOS.map(k => `<div class="s"><img src="fichas/${k}.webp" alt=""><span class="crece">${F[k][0]}</span>${pasoValor(k)}<div class="ops"><button data-k="${k}" data-o="x" aria-pressed="${S.simb[k].x}">${L`Cambia (X)`}</button><button data-k="${k}" data-o="o" aria-pressed="${S.simb[k].o}">${L`Saca otra ficha`}</button></div>${hoja?.[k]?.t ? `<p>${L(hoja[k].t)}</p>` : ''}</div>`).join('');
}
$('cuatro').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { k, d, o } = b.dataset; if (d) cambiaValor(k, +d); else S.simb[k][o] = !S.simb[k][o]; guardaSimb(); simbolos(); textos(); $('cuatro').querySelector(d ? `[data-k="${k}"][data-d="${d}"]` : `[data-k="${k}"][data-o="${o}"]`).focus(); };
$('cual').onchange = e => {
  if (sinCampana) { elegida = e.target.value; hoja = cartaSuelta(); S.simb = leeSimb(hoja); } else { esc = campana.escenarios.find(x => x.id === e.target.value); elegido = true; hoja = cartaDe(esc.nombre, campana.dificultad); S.simb = leeSimb(esc.simb || hoja); }
  guardaSimb(); simbolos(); textos(); traeFoto();
};
$('limpia').onclick = () => { S.simb = leeSimb(hoja); guardaSimb(); simbolos(); textos(); };
$('hecho').onclick = () => $('valores').close();
$('valores').onclick = e => { if (e.target === $('valores')) $('valores').close(); };

// ---------- foto de la carta de escenario ----------
// Una por escenario, en IndexedDB y solo en este móvil: no entra en las copias ni sale de aquí. Clave: «campaña/escenario».
const almacen = (modo, haz) => new Promise((ok, mal) => { const p = indexedDB.open('arkham-registro', 1); p.onupgradeneeded = () => p.result.createObjectStore('fotos'); p.onerror = () => mal(p.error);
  p.onsuccess = () => { const t = p.result.transaction('fotos', modo), q = haz(t.objectStore('fotos')); t.oncomplete = () => { p.result.close(); ok(q.result); }; t.onerror = t.onabort = () => { p.result.close(); mal(t.error); }; }; });
const claveFoto = () => `${ID}/${esc?.id || ''}`; let foto = '';
function ponFoto(b) { if (foto) URL.revokeObjectURL(foto); foto = b ? URL.createObjectURL(b) : ''; for (const i of ['mini', 'grande', 've']) $(i).hidden = !foto; $('quita').hidden = !foto; if (foto) for (const i of ['mini', 'grande', 've']) $(i).querySelector('img').src = foto; }
async function traeFoto() { const k = claveFoto(); let b = null; try { b = await almacen('readonly', s => s.get(k)); } catch {} if (k === claveFoto()) ponFoto(b); }
async function guardaFoto(archivo) {
  const k = claveFoto(); $('avisofoto').textContent = '';
  try {
    const m = await createImageBitmap(archivo), e = Math.min(1, 1500 / Math.max(m.width, m.height)), c = document.createElement('canvas'); c.width = Math.round(m.width * e); c.height = Math.round(m.height * e); c.getContext('2d').drawImage(m, 0, 0, c.width, c.height); m.close();
    const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .82)); await almacen('readwrite', s => s.put(b, k)); if (k === claveFoto()) ponFoto(b);
  } catch { $('avisofoto').textContent = L`No se ha podido guardar la foto.`; }
}
const pide = camara => { const i = $('archivo'); i.toggleAttribute('capture', camara); if (camara) i.setAttribute('capture', 'environment'); i.value = ''; i.click(); };
$('camara').onclick = () => pide(true); $('galeria').onclick = () => pide(false);
$('archivo').onchange = e => { if (e.target.files[0]) guardaFoto(e.target.files[0]); };
$('quita').onclick = async () => { try { await almacen('readwrite', s => s.delete(claveFoto())); ponFoto(null); } catch {} $('camara').focus(); };
$('mini').onclick = $('ve').onclick = () => { if (dedo) return; $('grande').classList.remove('cerca'); $('carta').showModal(); };
$('grande').onclick = () => $('grande').classList.toggle('cerca');
$('guardada').onclick = () => $('carta').close();
$('carta').onclick = e => { if (e.target === $('carta')) $('carta').close(); };
// las fotos de campañas y escenarios que ya no están se borran
(async () => { try { const D = lee(CLAVE, null), vivas = new Set(['/', ...(D?.campanas || []).flatMap(c => [`${c.id}/`, ...c.escenarios.map(e => `${c.id}/${e.id}`)])]), sobran = D ? (await almacen('readonly', s => s.getAllKeys())).filter(k => !vivas.has(k)) : []; if (sobran.length) await almacen('readwrite', s => { for (const k of sobran) s.delete(k); return {}; }); } catch {} traeFoto(); })();

// ---------- probabilidad ----------
const porciento = p => { const n = Math.round(p * 100), t = p > 0 && n < 1 ? '<1' : p < 1 && n > 99 && 1 - p > 1e-9 ? '>99' : n; return IDIOMA === 'en' ? `${t}%` : `${t}\u00a0%`; };
function pintaProb() {
  const hay = k => dentro.some(t => t.k === k), de = k => k === 'arcano' ? S.arcano : valor(k), { h, d } = S.prueba, enMesa = fuera.filter(t => !t.vuelve).length;
  const r = reparto(ORDEN.map(k => ({ n: dentro.filter(t => t.k === k).length, v: de(k), o: pideOtra(k), fallo: k === 'fallo', helada: k === 'escarcha' }))), faltan = SIMBOLOS.filter(k => hay(k) && valor(k) === null).map(k => F[k][0]);
  const paso = (q, n) => `<div class="s q"><span class="crece">${n}</span><span class="paso"><button data-q="${q}" data-d="-1" aria-label="${L`Restar 1 a ${n}`}">−</button><b>${S.prueba[q]}</b><button data-q="${q}" data-d="1" aria-label="${L`Sumar 1 a ${n}`}">+</button></span></div>`;
  $('prueba').innerHTML = paso('h', L`Habilidad`) + paso('d', L`Dificultad`);
  if (!r) { $('resultado').textContent = ''; $('conque').textContent = L`La bolsa está vacía. Pon fichas en «Fichas».`; $('mejora').innerHTML = ''; }
  else {
    const [a, b] = supera(r, h, d), rango = ([a, b]) => porciento(a) === porciento(b) ? porciento(a) : L`${porciento(a)} a ${porciento(b)}`;
    $('resultado').textContent = rango([a, b]);
    $('conque').textContent = [faltan.length ? L`Falta el valor de ${faltan.join(', ')}. Ponlo abajo para saberlo exacto.` : '', dentro.length === 1 ? L`Con la ficha que hay en la bolsa.` : L`Con las ${dentro.length} fichas que hay en la bolsa.`, enMesa ? L`Las de la mesa no cuentan: devuélvelas antes.` : ''].filter(Boolean).join(' ');
    $('mejora').innerHTML = `<span>${L`Si sumas a la habilidad`}</span>` + [1, 2, 3].map(n => `<span><b>+${n}</b> ${rango(supera(r, h + n, d))}</span>`).join('');
  }
  const ks = [...SIMBOLOS.filter(k => hay(k) && (valor(k) === null || S.simb[k].x || hoja?.[k]?.t)), ...(hay('arcano') ? ['arcano'] : [])];
  $('segun').innerHTML = (ks.length ? `<h3>${L`Lo que puede cambiar`}</h3>` : '') + ks.map(k => { const n = F[k][0], v = de(k); return `<div class="s"><img src="fichas/${k}.webp" alt=""><span class="crece">${n}</span><span class="paso"><button data-k="${k}" data-d="-1" aria-label="${L`Restar 1 a ${n}`}">−</button><b>${v === null ? '?' : signo(v)}</b><button data-k="${k}" data-d="1" aria-label="${L`Sumar 1 a ${n}`}">+</button></span><p>${k === 'arcano' ? L`Pon el de tu investigador.` : hoja?.[k]?.t ? L(hoja[k].t) : L`Mira la carta de escenario.`}</p></div>`; }).join('');
}
$('dado').onclick = e => {
  if (e.target === $('dado')) return $('dado').close(); const b = e.target.closest('button'); if (!b?.dataset.d) return; const { q, k } = b.dataset, d = +b.dataset.d;
  if (q) S.prueba[q] = limita(S.prueba[q] + d, 0, 30); else if (k === 'arcano') S.arcano = limita(S.arcano + d, -10, 10); else { cambiaValor(k, d); guardaSimb(); }
  guarda(); pintaProb(); textos(); $('dado').querySelector(q ? `[data-q="${q}"][data-d="${b.dataset.d}"]` : `[data-k="${k}"][data-d="${b.dataset.d}"]`)?.focus();
};
$('prob').onclick = () => { if (dedo || fuera.some(t => t.vuelo || t.vuelve)) return; pintaProb(); $('dado').showModal(); };
$('sabido').onclick = () => $('dado').close();

// ---------- historial ----------
/** Apunta una ficha al verla. Las que se ven mientras hay otras vistas en la mesa son de la misma prueba. */
function apunta(t) {
  const u = S.hist.at(-1), e = esc?.id || '', misma = u && u.e === e && fuera.some(q => q !== t && q.cara && !q.vuelve);
  S.hist.push({ k: t.k, t: Date.now(), p: misma ? u.p : (u?.p || 0) + 1, e }); if (S.hist.length > 400) S.hist.splice(0, S.hist.length - 400);
}
const deAhora = x => x.e === (esc?.id || '');
function pintaHist() {
  const pruebas = [...S.hist.filter(deAhora).reduce((m, x) => m.set(x.p, [...(m.get(x.p) || []), x]), new Map()).values()].reverse();
  const falla = l => l.some(x => x.k === 'fallo') || l.filter(x => x.k === 'escarcha').length > 1, fallos = pruebas.filter(falla).length, arcanos = pruebas.flat().filter(x => x.k === 'arcano').length, hoy = new Date().toDateString();
  const cuando = t => { const d = new Date(t), h = d.toLocaleTimeString(IDIOMA, { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === hoy ? h : d.toLocaleDateString(IDIOMA, { day: 'numeric', month: 'short' }) + ', ' + h; };
  $('dequepartida').textContent = !pruebas.length ? L`Aún no ha salido ninguna ficha.` : esc?.nombre || ''; $('dequepartida').hidden = !$('dequepartida').textContent;
  $('marcador').innerHTML = pruebas.length ? [[fallos, fallos === 1 ? L`fallo automático` : L`fallos automáticos`], [arcanos, arcanos === 1 ? L`símbolo arcano` : L`símbolos arcanos`], [pruebas.length, pruebas.length === 1 ? L`prueba` : L`pruebas`]].map(([n, t]) => `<div><b>${n}</b>${t}</div>`).join('') : '';
  $('gracia').textContent = fallos > 2 && fallos > arcanos ? L`La bolsa os tiene manía.` : arcanos > 2 && arcanos > fallos ? L`La suerte está de vuestro lado.` : ''; $('gracia').hidden = !$('gracia').textContent;
  $('salidas').innerHTML = pruebas.slice(0, 100).map(l => `<li${falla(l) ? ' class="mal"' : ''}><time>${cuando(l[0].t)}</time><span>${l.map(x => `<img src="fichas/${x.k}.webp" alt="${F[x.k]?.[0] || ''}">`).join('')}</span></li>`).join('');
  $('olvida').hidden = !pruebas.length; $('olvida').textContent = L`Empezar de cero`; delete $('olvida').dataset.si;
}
$('historia').onclick = () => { if (dedo) return; pintaHist(); $('diario').showModal(); };
$('leido').onclick = () => $('diario').close();
$('olvida').onclick = () => { if (!$('olvida').dataset.si) { $('olvida').dataset.si = 1; $('olvida').textContent = L`Toca otra vez para borrarlo`; return; } S.hist = S.hist.filter(x => !deAhora(x)); guarda(); pintaHist(); $('leido').focus(); };
$('diario').onclick = e => { if (e.target === $('diario')) $('diario').close(); };

// ---------- sellar ----------
$('menos').onclick = () => { cuantas = Math.max(1, quiere() - 1); aviso = ''; textos(); };
$('una').onclick = () => { cuantas = Math.min(10, quiere() + 1); aviso = ''; textos(); };
function cera() {
  const cuenta = l => ORDEN.map(k => [k, l.filter(q => q === k).length]).filter(x => x[1]);
  const lista = (titulo, de, accion, l) => l.length ? `<h3>${titulo}</h3><div class="elige">${cuenta(l).map(([k, n]) => `<button data-de="${de}" data-k="${k}" aria-label="${accion(F[k][0])}"><img src="fichas/${k}.webp" alt="">× ${n}</button>`).join('')}</div>` : '';
  $('listas').innerHTML = lista(L`Selladas: toca una para liberarla`, 'sello', x => L`Liberar ${x}`, S.selladas) + lista(L`En la mesa: toca una para sellarla`, 'mesa', x => L`Sellar ${x}`, fuera.filter(t => t.cara && !t.vuelve).map(t => t.k)) + lista(L`En la bolsa: toca una para sellarla`, 'bolsa', x => L`Sellar ${x}`, dentro.map(t => t.k));
}
$('listas').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const { de, k } = b.dataset; audio();
  if (de === 'sello') { S.selladas.splice(S.selladas.indexOf(k), 1); dentro.push(nueva(k, B.cx, B.y0 + 20)); }
  else { const l = de === 'mesa' ? fuera : dentro, i = l.findIndex(t => t.k === k && (de === 'bolsa' || t.cara && !t.vuelve)); if (i < 0) return; l.splice(i, 1); S.selladas.push(k); }
  clac(.6, .6, .06); vibra(20); aviso = ''; radio(); coloca(); guarda(); textos(); cera(); despierta(); ($('listas').querySelector(`[data-de="${de}"][data-k="${k}"]`) || $('cierra')).focus();
};
const abreCera = () => { if (dedo || fuera.some(t => t.vuelo || t.vuelve)) return; cera(); $('cera').showModal(); };
$('sellar').onclick = $('selladas').onclick = abreCera;
$('cierra').onclick = () => $('cera').close();
$('cera').onclick = e => { if (e.target === $('cera')) $('cera').close(); };

// ---------- arranque ----------
{ // lo que quedó en la mesa y sellado, mientras siga estando en la bolsa de la campaña
  const m = aparte.mesas?.[ID] || {}, queda = { ...S.bolsa }, cabe = k => queda[k] > 0 && queda[k]--; W = cv.getBoundingClientRect().width; H = cv.getBoundingClientRect().height; mide();
  S.selladas = (m.selladas || []).filter(cabe);
  fuera = (m.fuera || []).filter(t => cabe(t.k)).map((t, i) => ({ k: t.k, cara: !!t.cara, ign: !!t.ign, lote: t.lote ?? i, ang: t.cara ? Math.PI : 0, meta: t.cara ? Math.PI : 0, eje: 0, brillo: 0, x: 0, y: 0, r: 20 }));
}
lote = Math.max(0, ...fuera.map(t => t.lote)); llena(); coloca(true); verSonido(); modo(S.modo);
if (sinCampana && !aparte.suelta) { aviso = L`Es la bolsa Normal de «La noche de la zelote». Cámbiala en «Fichas».`; textos(); }
new ResizeObserver(mide).observe(cv);
$('volver').onclick = e => { if (history.length > 1 && document.referrer.startsWith(location.origin)) { e.preventDefault(); history.back(); } }; // atrás de verdad, para no alargar el historial
addEventListener('pageshow', e => { if (e.persisted) location.reload(); }); addEventListener('hashchange', () => location.reload());
})();
