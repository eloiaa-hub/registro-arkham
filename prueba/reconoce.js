// Reconoce el icono de una carta comparándolo con los dibujos guardados: correlación de formas, sin inteligencia artificial, sin conexión y sin enviar nada.
// Trabaja en un hilo aparte (Worker), para que la cámara no se pare. Lo usa camara.js.
const LADO = 20, FINO = 40; // lado del dibujo, en puntos, al buscar y al afinar

/** Los puntos de un disco de lado n: los paréntesis, el aro y el texto que rodean el icono quedan fuera. */
const disco = n => { const l = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (Math.hypot(x + .5 - n / 2, y + .5 - n / 2) <= n * .54) l.push([(x + .5) / n - .5, (y + .5) / n - .5]); return new Float32Array(l.flat()); };
const PUNTOS = { [LADO]: disco(LADO), [FINO]: disco(FINO) };
/** Quita la media y la rampa de luz (un reflejo o una sombra a un lado) y deja longitud 1: así dan igual la luz y el contraste. Devuelve el contraste que había. */
function iguala(v, d, n, P) {
  let m = 0, a = 0, b = 0, xx = 0, s = 0; for (let i = 0; i < n; i++) { const z = v[d + i]; m += z; a += z * P[2 * i]; b += z * P[2 * i + 1]; xx += P[2 * i] ** 2; } m /= n; a /= xx; b /= xx; // el disco es simétrico: media y rampas no se estorban
  for (let i = 0; i < n; i++) s += (v[d + i] -= m + a * P[2 * i] + b * P[2 * i + 1]) ** 2;
  s = Math.sqrt(s); const f = s > 1e-6 ? 1 / s : 0; for (let i = 0; i < n; i++) v[d + i] *= f; return s / Math.sqrt(n);
}

/** Suaviza una imagen cuadrada (tres pasadas de media, casi una campana de Gauss). */
function suaviza(o, w, r) {
  if (r < .5) return o; let a = o; const R = Math.max(1, Math.round(r)), k = 2 * R + 1;
  for (let p = 0; p < 4; p++) { const b = new Float32Array(w * w); for (let y = 0; y < w; y++) { let s = 0; const at = x => a[y * w + Math.max(0, Math.min(w - 1, x))]; for (let x = -R; x <= R; x++) s += at(x); for (let x = 0; x < w; x++) { b[x * w + y] = s / k; s += at(x + R + 1) - at(x - R); } } a = b; } // cada pasada gira la imagen: dos y dos
  return a;
}
/** Lee la imagen en los puntos del disco, colocado en (cx, cy), con ese lado y ese giro. */
function lee(img, w, P, cx, cy, lado, giro, v, d) {
  const c = Math.cos(giro) * lado, s = Math.sin(giro) * lado, n = P.length / 2, max = w - 1.001;
  for (let i = 0; i < n; i++) {
    const px = P[2 * i], py = P[2 * i + 1]; let x = cx + px * c - py * s - .5, y = cy + px * s + py * c - .5;
    x = x < 0 ? 0 : x > max ? max : x; y = y < 0 ? 0 : y > max ? max : y;
    const X = x | 0, Y = y | 0, fx = x - X, fy = y - Y, q = Y * w + X;
    v[d + i] = (img[q] * (1 - fx) + img[q + 1] * fx) * (1 - fy) + (img[q + w] * (1 - fx) + img[q + w + 1] * fx) * fy;
  }
}

/** dibujos: [{ k, tinta: opacidad de cada punto (w × w), inv }]. Se centran y se llevan todos al mismo tamaño. */
function prepara(dibujos, w) {
  const out = { l: [], claro: dibujos.map(d => !!d.inv) }; for (const n of [LADO, FINO]) out[n] = new Float32Array(dibujos.length * PUNTOS[n].length / 2);
  dibujos.forEach(({ k, tinta, inv }, t) => {
    let x0 = w, x1 = 0, y0 = w, y1 = 0; for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) if (tinta[y * w + x] > 100) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
    const lado = Math.max(x1 - x0, y1 - y0) * 1.04, o = Float32Array.from(tinta, z => inv ? z : -z); // la tinta es oscura
    for (const n of [LADO, FINO]) { const m = PUNTOS[n].length / 2; lee(suaviza(o, w, lado / n * .55), w, PUNTOS[n], (x0 + x1) / 2, (y0 + y1) / 2, lado, 0, out[n], t * m); iguala(out[n], t * m, m, PUNTOS[n]); }
    out.l.push(k);
  });
  return out;
}

/** El icono de la caja o del paquete va siempre en blanco sobre oscuro, y el del conjunto, en negro sobre claro. Mide cuál de los dos se ve: de -1 (negro) a 1 (blanco), comparando lo que destaca con el fondo del borde. */
function blancura(gris, w) {
  const f = [], c = []; for (let y = 0; y < w; y += 2) for (let x = 0; x < w; x += 2) { const d = Math.hypot(x - w / 2, y - w / 2) / w; if (d < .35) { c.push(gris[y * w + x]); if (d > .19) f.push(gris[y * w + x]); } }
  c.sort((a, b) => a - b); f.sort((a, b) => a - b); const m = f[f.length >> 1], hi = c[c.length * .97 | 0] - m, lo = m - c[c.length * .03 | 0]; return (hi - lo) / (hi + lo + 1);
}

const TAMANOS = [.31, .36, .42, .49, .57, .66, .77], GIROS = [-.17, 0, .17];
/** gris: imagen cuadrada de w × w con el icono hacia el centro. Devuelve los más parecidos: [{ k, p }], p de 0 a 1. */
// cerca: la imagen es solo el centro ampliado, para el icono pequeño del pie. Busca nada más que los blancos, y en más sitio, porque a ese tamaño cuesta apuntar.
function reconoce(gris, w, T, giro = 0, cerca = false, cuantos = 8) {
  const N = T.l.length, P = PUNTOS[LADO], m = P.length / 2, D = T[LADO], v = new Float32Array(m), mejor = new Float32Array(N).fill(-1), donde = new Array(N), van = [...Array(N).keys()].filter(t => !cerca || T.claro[t]);
  for (const f of cerca ? [...TAMANOS, .9] : TAMANOS) {
    const lado = f * w, img = suaviza(gris, w, lado / LADO * .55), paso = lado / LADO * 1.7, r = Math.ceil((cerca ? .3 : .15) * w / paso);
    for (const g of GIROS) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const cx = w / 2 + i * paso, cy = w / 2 + j * paso; lee(img, w, P, cx, cy, lado, giro + g, v, 0); if (iguala(v, 0, m, P) < 3) continue; // liso: no hay nada
      for (const t of van) { const d = t * m; let s = 0, s1 = 0, s2 = 0, s3 = 0, q = 0; for (; q + 3 < m; q += 4) { const e = d + q; s += v[q] * D[e]; s1 += v[q + 1] * D[e + 1]; s2 += v[q + 2] * D[e + 2]; s3 += v[q + 3] * D[e + 3]; } for (; q < m; q++) s += v[q] * D[d + q]; s += s1 + s2 + s3; if (s > mejor[t]) { mejor[t] = s; donde[t] = [cx, cy, lado, giro + g]; } }
    }
  }
  const blanco = blancura(gris, w) > .4, resta = t => blanco && !T.claro[t] ? .06 : 0; for (let t = 0; t < N; t++) mejor[t] -= resta(t); // se ve blanco: los de conjunto, un poco menos creíbles
  const Q = PUNTOS[FINO], M = Q.length / 2, F = T[FINO], u = new Float32Array(M), suaves = new Map();
  const suave = lado => { const k = Math.max(0, Math.round(lado / FINO * .55)); if (!suaves.has(k)) suaves.set(k, suaviza(gris, w, k)); return suaves.get(k); };
  return [...mejor.keys()].filter(t => donde[t]).sort((a, b) => mejor[b] - mejor[a]).slice(0, 40).map(t => {
    const nota = z => { lee(suave(z[2]), w, Q, ...z, u, 0); iguala(u, 0, M, Q); let s = 0; const d = t * M; for (let q = 0; q < M; q++) s += u[q] * F[d + q]; return s; };
    let z = donde[t], p = nota(z), e = 1;
    for (let vuelta = 0; vuelta < 12 && e > .1; vuelta++) { let sube = false; const l = z[2]; for (const [a, b, c, g] of [[1, 0, 0, 0], [-1, 0, 0, 0], [0, 1, 0, 0], [0, -1, 0, 0], [0, 0, 1, 0], [0, 0, -1, 0], [0, 0, 0, 1], [0, 0, 0, -1]]) { const y = [z[0] + a * e * l * .045, z[1] + b * e * l * .045, z[2] * (1 + c * e * .07), z[3] + g * e * .09], s = nota(y); if (s > p) { p = s; z = y; sube = true; } } if (!sube) e /= 2; }
    return { k: T.l[t], p: p - resta(t), t };
  }).sort((a, b) => b.p - a.p).slice(0, cuantos).map(({ k, p, t }, i, l) => { let g = 0; const a = l[0].t * M, b = t * M; for (let q = 0; q < M; q++) g += F[a + q] * F[b + q]; return { k, p, igual: g > .97, claro: T.claro[t] }; }); // igual: el mismo dibujo que el primero (hay conjuntos que lo comparten)
}
/** Si se puede dar por bueno sin preguntar: se parece mucho y bastante más que cualquier otro dibujo. */
const seguro = l => l.length > 0 && l[0].p >= .84 && l[0].p - (l.find(x => !x.igual)?.p ?? 0) >= (l[0].claro ? .03 : .05);

if (typeof module === 'object') module.exports = { prepara, reconoce, seguro };
else { let T; self.onmessage = ({ data: d }) => { if (d.dibujos) T = prepara(d.dibujos, d.w); else { const l = reconoce(Float32Array.from(d.gris), d.w, T, d.giro, d.cerca); self.postMessage({ l, seguro: seguro(l), n: d.n, cerca: d.cerca }); } }; }
