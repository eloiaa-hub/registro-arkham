// Diseños de la bolsa del caos. Cada uno tiene su nombre (en español; las traducciones, en idiomas.js) y dos partes:
// tela(p, logo), que rellena la silueta ya recortada, con el logo o sin él (la bolsa abierta), y cierre(p), la boca y lo que la ata.
// p lleva el lienzo x, sus medidas W y H, las de la bolsa (cx centro, w ancho, n cuello, my boca, by base, h alto), e (escala), azar R(), logo, lienzo() y t(color), que tiñe la tela.
// Las de cuero abiertas son imágenes, hechas con un modelo 3D propio: bolsas/<clave>-abierta.webp, sin fichas a la vista. Su «foto» dice, en partes de la imagen:
// caja (la bolsa sin su sombra), panza (la ventana por la que se ven las fichas al meter la mano) y boca (el borde de delante, que tapa a la ficha que asoma).
// La miniatura de cada uno es bolsas/<clave>.webp.
{
const CREMA = '#f3e8cb', hex = v => Math.round(v * 255).toString(16).padStart(2, '0');

// ---------- piezas comunes ----------
function base({ x, cx, w, my, h, W, H, t }, claro, medio, oscuro) {
  const q = x.createRadialGradient(cx - w * .15, my + h * .37, 8, cx, my + h * .5, w * .68); q.addColorStop(0, t(claro)); q.addColorStop(.5, t(medio)); q.addColorStop(1, t(oscuro)); x.fillStyle = q; x.fillRect(0, 0, W, H);
}
function pliegues({ x, cx, w, n, my, h, t }, oscuro, claro, largo = 1, num = 7) {   // salen del cuello y se pierden en la panza
  x.lineCap = 'round';
  for (let i = -num; i <= num; i++) for (const [col, dx, an, al] of [[t(oscuro), 0, 7, .48], [t(claro), 5, 3, .24]]) {
    const u = i / num, la = h * (.33 + .27 * Math.abs(Math.sin(i * 2.300))) * largo, q = x.createLinearGradient(0, my, 0, my + la); q.addColorStop(0, col + hex(al)); q.addColorStop(.45, col + hex(al * .7)); q.addColorStop(1, col + '00');
    x.strokeStyle = q; x.lineWidth = an; x.beginPath(); x.moveTo(cx + u * n * .95 + dx, my - 26); x.lineTo(cx + u * n * .84 + dx, my + 10); x.quadraticCurveTo(cx + u * w * .36 + dx, my + la * .4, cx + u * w * .47 + dx, my + la); x.stroke();
  }
}
function sombra({ x, cx, w, my, by, h, W, H }, f = .72) {
  let q = x.createRadialGradient(cx - w * .14, my + h * .36, 20, cx, my + h * .52, w * .6); q.addColorStop(0, '#fff0d721'); q.addColorStop(.35, '#0000'); q.addColorStop(.75, `rgba(0,0,0,${f * .45})`); q.addColorStop(1, `rgba(0,0,0,${f})`); x.fillStyle = q; x.fillRect(0, 0, W, H);
  q = x.createLinearGradient(0, by - h * .32, 0, by); q.addColorStop(0, '#0000'); q.addColorStop(1, '#0008'); x.fillStyle = q; x.fillRect(0, by - h * .32, W, h * .34);
}
/** Estampa el logo de Castelló Tenebrós en un solo color. Devuelve su sitio, para gastarlo con el tejido. */
function estampa({ x, cx, my, h, W, H, logo, lienzo }, color = CREMA, opaco = .94, k = .8) {
  if (!logo.naturalWidth) return; const hueco = h - 41, al = hueco * k, an = al * logo.naturalWidth / logo.naturalHeight, y = my + 27 + (hueco - al) / 2, [t, z] = lienzo(W, H);
  z.drawImage(logo, cx - an / 2, y, an, al); z.globalCompositeOperation = 'source-in'; z.fillStyle = color; z.fillRect(0, 0, W, H); x.globalAlpha = opaco; x.drawImage(t, 0, 0, W, H); x.globalAlpha = 1; return { y, an, al };
}
function gasta({ x, cx, R }, sitio, color, num = 1500, an = 2) { if (sitio) for (let i = 0; i < num; i++) { x.fillStyle = color; x.fillRect(cx + (R() - .5) * sitio.an, sitio.y + R() * sitio.al, an, 1); } }
function grano({ x, cx, w, my, h, R }, a, b, num = 2600) { for (let i = 0; i < num; i++) { x.fillStyle = R() < .5 ? a : b; x.fillRect(cx + (R() - .5) * w * 1.050, my - 30 + R() * (h + 40), 2, 1); } }
function boca({ x, cx, n, my }, borde, an = 3, dentro = '#0a0505') {
  x.fillStyle = dentro; x.beginPath(); x.ellipse(cx, my - 17, n * .9 + 6, 9, 0, 0, 7); x.fill(); x.strokeStyle = borde; x.lineWidth = an; x.beginPath(); x.ellipse(cx, my - 17, n * .9 + 8, 10, 0, 0, 7); x.stroke();
}
function capas(x, trazo, lista) { x.lineCap = x.lineJoin = 'round'; for (const [col, an] of lista) { x.strokeStyle = col; x.lineWidth = an; x.beginPath(); trazo(x); x.stroke(); } }
const curva = (a, b, c, k = 24) => Array.from({ length: k + 1 }, (_, i) => { const t = i / k; return [0, 1].map(m => (1 - t) ** 2 * a[m] + 2 * t * (1 - t) * b[m] + t * t * c[m]); });
const lazo = ({ cx, n, my }) => z => { z.moveTo(cx - n * .9 + 3, my + 11); z.quadraticCurveTo(cx, my + 23, cx + n * .9 - 3, my + 11); };
const cabos = ({ cx, n, my }) => z => { z.moveTo(cx + n * .8, my + 14); z.quadraticCurveTo(cx + n * 1.120, my + 32, cx + n * 1.100, my + 54); z.moveTo(cx + n * .8, my + 14); z.quadraticCurveTo(cx + n * .94, my + 26, cx + n * .92, my + 42); };
/** Cuerda retorcida que pasa por los puntos. */
function cuerda(x, pts, an, claro, oscuro) {
  capas(x, z => pts.forEach((p, i) => i ? z.lineTo(...p) : z.moveTo(...p)), [['#1a1006', an + 4], [claro, an]]); x.strokeStyle = oscuro; x.lineWidth = 1.600; let falta = 0;
  for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = Math.atan2(b[1] - a[1], b[0] - a[0]) + .7, c = Math.cos(g) * an * .62, s = Math.sin(g) * an * .62;
    for (; falta < l; falta += 5) { const X = a[0] + (b[0] - a[0]) * falta / l, Y = a[1] + (b[1] - a[1]) * falta / l; x.beginPath(); x.moveTo(X - c, Y - s); x.lineTo(X + c, Y + s); x.stroke(); } falta -= l; }
}
function estrella(x, X, Y, r, p = 4, k = .28) { x.beginPath(); for (let i = 0; i < p * 2; i++) { const q = i % 2 ? r * k : r, t = i * Math.PI / p - Math.PI / 2; x.lineTo(X + q * Math.cos(t), Y + q * Math.sin(t)); } x.closePath(); x.fill(); }
const ancho = ({ w, n }, v) => { const k = Math.max(0, Math.min(1, (v - .02) / .3)); return n * .95 * (1 - k) + w * .53 * k; };   // medio ancho de la bolsa a la altura v (0 boca, 1 base)
const ORO = [['#241904', 11], ['#cfa94a', 7], ['#f8e6a8', 2]], ORO_FINO = [['#241904', 8], ['#cfa94a', 5], ['#f8e6a8', 1.500]];

// ---------- colores de investigador ----------
/** Los seis colores para las bolsas dibujadas. Sin color, cada una lleva el suyo. */
window.TINTES = { guardian: ['Guardián', '#2b5288'], buscador: ['Buscador', '#a8691f'], rebelde: ['Rebelde', '#2c6b3c'], mistico: ['Místico', '#62357a'], superviviente: ['Superviviente', '#96292a'], neutral: ['Neutral', '#6e6860'] };
/** Cambia los colores de la tela por los del tinte y respeta lo claro u oscuro que es cada uno; el logo, los dorados y los cordones no pasan por aquí. */
window.tinte = (d, clave) => {
  const n = TINTES[clave]; if (!n || !d.medio) return c => c;
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), luz = ([r, v, a]) => .3 * r + .59 * v + .11 * a, a = rgb(n[1]), ref = luz(rgb(d.medio));
  return c => { const k = Math.min(3, luz(rgb(c)) / ref) * (d.tono || 1), b = k > 1 ? Math.min(.6, (k - 1) * .3) : 0; return '#' + a.map(v => Math.round(v * Math.min(1, k) * (1 - b) + 255 * b).toString(16).padStart(2, '0')).join('') + c.slice(7); };
};

// ---------- diseños ----------
window.BOLSAS = {
  granate: { nombre: 'Terciopelo granate', conTinte: 'Terciopelo', medio: '#6d211b',
    tela(p, logo) {
      const { x, W, by, h } = p; base(p, '#9a3a2f', '#6d211b', '#2c0c0b'); pliegues(p, '#1f0707', '#d0705a'); grano(p, p.t('#ffb9a009'), '#00000018'); if (logo) gasta(p, estampa(p, CREMA, .9), p.t('#6d211b38'));
      const s = x.createLinearGradient(0, by - h * .3, 0, by); s.addColorStop(0, '#0000'); s.addColorStop(1, '#0007'); x.fillStyle = s; x.fillRect(0, by - h * .3, W, h * .3);
    },
    cierre(p) { boca(p, p.t('#a3473a'), 3, '#120505'); for (const t of [lazo(p), cabos(p)]) capas(p.x, t, [['#2a1a08', 9], ['#c9a961', 5.500], ['#f0dca0', 1.500]]); } },
  arpillera: { nombre: 'Arpillera de contrabandista', medio: '#76552f',
    tela(p, logo) {
      const { x, cx, w, my, by, h, e, R } = p; base(p, '#9a7446', '#76552f', '#3f2b16'); x.lineWidth = 1.700;
      for (let y = my - 24; y < by; y += 4) { x.strokeStyle = R() < .5 ? p.t('#c39c6844') : p.t('#2c1b0a55'); x.beginPath(); for (let i = 0; i <= 30; i++) x.lineTo(cx + (i / 30 - .5) * w * 1.060, y + Math.sin(i * .35) * 1.500 + (1 - (i / 15 - 1) ** 2) * 8 + R() * .8); x.stroke(); }
      for (let i = -50; i <= 50; i++) { x.strokeStyle = R() < .5 ? p.t('#c39c6838') : p.t('#2c1b0a50'); x.beginPath(); for (let v = -.08; v <= 1; v += .05) x.lineTo(cx + i / 50 * ancho(p, v), my + v * h); x.stroke(); }
      pliegues(p, '#201206', '#d9b684', .8);
      x.save(); x.translate(cx + w * .34, my + h * .74); x.rotate(.16); x.scale(e, e); x.fillStyle = '#5e4a35'; x.fillRect(-32, -26, 64, 52); x.fillStyle = '#8a725455'; for (let i = -25; i < 26; i += 4) x.fillRect(-32, i, 64, 1.500);   // remiendo
      x.strokeStyle = '#e2cfa6'; x.lineWidth = 2.400; x.setLineDash([8, 6]); x.strokeRect(-28, -22, 56, 44); x.restore();
      if (logo) gasta(p, estampa(p, '#fbf0d2'), p.t('#5b3f2050'), 1500, 3); sombra(p, .7);
    },
    cierre(p) {
      const { x, cx, n, my, R } = p; boca(p, p.t('#a8834f'), 4); x.strokeStyle = p.t('#b8925c'); x.lineWidth = 1.400;
      for (let i = 0; i < 34; i++) { const t = i / 17 * Math.PI, X = cx + Math.cos(t) * (n * .9 + 8), Y = my - 17 + Math.sin(t) * 10; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (R() - .5) * 9, Y - 2 - R() * 6); x.stroke(); }   // hilos sueltos
      const l = curva([cx - n * .9 + 3, my + 9], [cx, my + 21], [cx + n * .9 - 3, my + 9]); cuerda(x, l, 8, '#cfae74', '#6b4a22'); cuerda(x, l.map(([a, b]) => [a, b + 9]), 8, '#c4a168', '#6b4a22');
      cuerda(x, curva([cx + n * .76, my + 18], [cx + n * 1.160, my + 32], [cx + n * 1.120, my + 70]), 7, '#cfae74', '#6b4a22'); cuerda(x, curva([cx + n * .76, my + 19], [cx + n * .98, my + 34], [cx + n * .93, my + 54]), 7, '#c4a168', '#6b4a22');
    } },
  cuero: { nombre: 'Cuero de investigador', medio: '#542d18',
    tela(p, logo) {
      const { x, cx, w, n, my, by, h, R } = p; base(p, '#7d4a29', '#542d18', '#23110a'); x.lineWidth = 1;
      for (let i = 0; i < 520; i++) { const X = cx + (R() - .5) * w, Y = my - 20 + R() * h * 1.100, r = 4 + R() * 10; x.strokeStyle = R() < .5 ? p.t('#1b0b0538') : p.t('#c98d5a1c'); x.beginPath(); for (let k = 0; k < 6; k++) x.lineTo(X + Math.cos(k * 1.050 + R()) * r, Y + Math.sin(k * 1.050 + R()) * r * .7); x.closePath(); x.stroke(); }
      pliegues(p, '#160803', '#c98d5a', .75, 6);
      for (const s of [-1, 1]) {   // costuras
        const f = z => { z.moveTo(cx + s * n * .62, my + 12); z.bezierCurveTo(cx + s * w * .4, my + h * .2, cx + s * w * .43, my + h * .6, cx + s * w * .3, by); }; capas(x, f, [['#1a0a04', 6], [p.t('#8a5532'), 2]]);
        x.setLineDash([8, 7]); for (const d of [-8, 8]) { x.save(); x.translate(d, 0); capas(x, f, [['#1a0a04', 3.500], ['#e6cf9c', 2]]); x.restore(); } x.setLineDash([]);
      }
      if (logo) estampa(p, '#f6e6c4', .93, .76); grano(p, '#ffffff08', '#00000018'); sombra(p, .78);
    },
    cierre(p) {
      const { x, cx, n, my, e } = p, f = d => z => { z.moveTo(cx - n * .88, my + 9 + d); z.quadraticCurveTo(cx, my + 21 + d, cx + n * .88, my + 9 + d); }; boca(p, p.t('#8a5532'), 5);
      capas(x, f(0), [['#160803', 20], ['#3a1c0e', 16]]); x.setLineDash([7, 6]); for (const d of [-5, 5]) capas(x, f(d), [['#d9bd86', 1.500]]); x.setLineDash([]);
      capas(x, z => { z.moveTo(cx + n * .86, my + 12); z.quadraticCurveTo(cx + n * 1.140, my + 22, cx + n * 1.200, my + 52); }, [['#160803', 18], ['#3a1c0e', 14]]);
      x.save(); x.translate(cx + n * .62, my + 13); x.rotate(-.05); x.scale(e, e); for (const [col, an] of [['#2b1a06', 10], ['#c49a45', 6.500], ['#f3dda0', 1.600]]) { x.strokeStyle = col; x.lineWidth = an; x.strokeRect(-15, -15, 30, 30); } x.strokeStyle = '#e2c47c'; x.lineWidth = 4; x.beginPath(); x.moveTo(-14, 0); x.lineTo(20, 0); x.stroke(); x.restore();   // hebilla
    } },
  noche: { nombre: 'Noche estrellada', medio: '#2c2259', tono: .75,
    tela(p, logo) {
      const { x, cx, w, my, h, W, H, R } = p; base(p, '#51408c', '#2c2259', '#0e0a26');
      const en = (u, v) => [cx + Math.sin(u * Math.PI / 2) * w * .52 * 1.040 * Math.sqrt(Math.max(.02, 1 - (Math.abs(v - .58) * 1.450) ** 2.600)), my + v * h];
      for (let i = 0; i < 14; i++) { const X = cx + (R() - .5) * w, Y = my + R() * h, r = (.11 + R() * .16) * w, k = p.t(['#8a4fa0', '#3b6fb0', '#b0508a'][i % 3]), q = x.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, k + '3a'); q.addColorStop(1, k + '00'); x.fillStyle = q; x.fillRect(0, 0, W, H); }
      pliegues(p, '#080518', '#a592e6', .9);
      for (let i = 0; i < 150; i++) { x.fillStyle = ['#f4e3a8', '#ffffff', '#e2c36e'][i % 3] + 'bb'; x.beginPath(); x.arc(...en((R() - .5) * 1.900, .1 + R() * .88), .6 + R() * 1.200, 0, 7); x.fill(); }
      x.lineWidth = 1.500;   // constelaciones
      for (const l of [[[-.86, .42], [-.7, .3], [-.58, .42], [-.72, .56], [-.86, .42]], [[-.72, .56], [-.8, .74], [-.6, .88]], [[.55, .3], [.7, .4], [.86, .34]], [[.7, .4], [.76, .58], [.62, .7], [.8, .84]], [[-.3, .96], [0, .94], [.3, .965]]]) { const v = l.map(q => en(...q)); x.strokeStyle = '#e2c36ea0'; x.beginPath(); v.forEach(q => x.lineTo(...q)); x.stroke(); x.fillStyle = '#f7e6ad'; v.forEach(q => estrella(x, ...q, 8)); }
      if (logo) estampa(p, '#fdf4da', .95, .76); grano(p, '#ffffff09', '#00000016'); sombra(p);
    },
    cierre(p) {
      const { x, cx, n, my, e, lienzo } = p; boca(p, '#d8b55c', 4, '#05030f'); capas(x, lazo(p), ORO); capas(x, cabos(p), ORO_FINO);
      for (const [col, r, q] of [['#241904', 17, 8.500], ['#e8c869', 14, 11]]) { const [k, z] = lienzo(40, 40); z.fillStyle = col; z.beginPath(); z.arc(20, 20, r, 0, 7); z.fill(); z.globalCompositeOperation = 'destination-out'; z.beginPath(); z.arc(26.500, 17.500, q, 0, 7); z.fill(); x.drawImage(k, cx + n * 1.100 - 20 * e, my + 64 - 20 * e, 40 * e, 40 * e); }   // luna
      for (const [col, r] of [['#241904', 16], ['#e8c869', 12]]) { x.fillStyle = col; estrella(x, cx + n * .91, my + 50, r * e, 5, .45); }
    } },
  profundo: { nombre: 'Piel de profundo', medio: '#1d5a55',
    tela(p, logo) {
      const { x, cx, w, my, h, W, H, R } = p, paso = 18, filas = Math.ceil((h + 36) / paso); base(p, '#3f8f82', '#1d5a55', '#07211f'); x.strokeStyle = p.t('#062421'); x.lineWidth = 1.500; x.globalAlpha = .82;
      for (let f = 0; f < filas; f++) for (let i = -15; i <= 15; i++) {   // escamas
        const u = (i + f % 2 * .5) / 14, Y = my - 32 + f * paso, m = ancho(p, (Y - my) / h); if (Math.abs(u) > 1.050) continue; const X = cx + Math.sin(u * 1.450) * m, r = m * .112 * Math.max(.35, Math.cos(u * 1.350)), t = R(), q = x.createLinearGradient(0, Y - 4, 0, Y + 20); q.addColorStop(0, t < .5 ? p.t('#1d5f58') : p.t('#24706a')); q.addColorStop(1, t < .3 ? p.t('#6fc0a6') : p.t('#4a9c8c'));
        x.fillStyle = q; x.beginPath(); x.moveTo(X - r, Y); x.quadraticCurveTo(X - r, Y + 18, X, Y + 23); x.quadraticCurveTo(X + r, Y + 18, X + r, Y); x.closePath(); x.fill(); x.stroke();
      }
      x.globalAlpha = 1; if (logo) { const q = x.createRadialGradient(cx, my + h * .56, 30, cx, my + h * .56, w * .36); q.addColorStop(0, p.t('#0b3532e0')); q.addColorStop(.7, p.t('#0b3532b0')); q.addColorStop(1, p.t('#0b353200')); x.fillStyle = q; x.fillRect(0, 0, W, H); estampa(p, '#eef3da', .95); } sombra(p, .75);   // más oscuro detrás del logo, para que se lea
    },
    cierre(p) {
      const { x, cx, n, my, e } = p; boca(p, p.t('#7cc4ae'), 4, '#03100f');
      const tentaculo = (P, a0) => {
        const l = P.length; x.lineCap = 'round'; for (const [d, col, k] of [[0, '#04201c', 1.300], [0, '#7a3f63', 1], [-1.500, '#b56a90', .42]]) for (let i = 0; i < l - 1; i++) { x.strokeStyle = col; x.lineWidth = Math.max(1.200, a0 * k * (1 - i / l * .82)); x.beginPath(); x.moveTo(P[i][0] + d, P[i][1] + d); x.lineTo(P[i + 1][0] + d, P[i + 1][1] + d); x.stroke(); }
        for (let i = 4; i < l - 5; i += 4) { const t = 1 - i / l; for (const [col, r] of [['#f0c9cf', .17], ['#7a3f63', .077]]) { x.fillStyle = col; x.beginPath(); x.arc(P[i][0] + a0 * .2 * t, P[i][1] + a0 * .26 * t, a0 * r * (.2 + .8 * t), 0, 7); x.fill(); } }
      }, rizo = (X, Y, r, a, s) => Array.from({ length: 22 }, (_, i) => { const t = i / 21; return [X + Math.cos(a + s * t * 7) * r * (1 - t * .8), Y + Math.sin(a + s * t * 7) * r * (1 - t * .8)]; });
      tentaculo([...curva([cx - n * .95, my + 7], [cx, my + 23], [cx + n * .95, my + 9], 34), ...curva([cx + n * .95, my + 9], [cx + n * 1.300, my + 14], [cx + n * 1.200 + 16 * e, my + 40], 12), ...rizo(cx + n * 1.200, my + 40, 16 * e, 0, 1)], 17 * e);
      tentaculo([...curva([cx + n * .7, my + 14], [cx - n * .2, my + 28], [cx - n * .86, my + 12], 26), ...curva([cx - n * .86, my + 12], [cx - n * 1.250, my + 20], [cx - n * 1.100 - 14 * e, my + 46], 12), ...rizo(cx - n * 1.100, my + 46, 14 * e, Math.PI, -1)], 13 * e);
    } },
  deco: { nombre: 'Seda art déco', medio: '#1b1b20', tono: .62,
    tela(p, logo) {
      const { x, cx, w, my, h } = p, alto = w * .09, paso = w * .09; base(p, '#34343a', '#1b1b20', '#060608');
      for (let f = 0; f * paso < h + 40; f++) for (let i = -6; i <= 6; i++) {   // abanicos
        const u = (i + f % 2 * .5) / 5.400, Y = my + f * paso + 12; if (Math.abs(u) > 1.100) continue; const m = ancho(p, (Y - 20 - my) / h), X = cx + Math.sin(u * 1.400) * m, r = m * .27 * Math.max(.3, Math.cos(u * 1.300));
        x.strokeStyle = '#c9a24e'; x.fillStyle = p.t('#17171b'); x.beginPath(); x.ellipse(X, Y, r, alto, 0, Math.PI, 0); x.fill(); x.globalAlpha = .85; for (const k of [1, .76, .52, .28]) { x.lineWidth = k === 1 ? 2 : 1.100; x.beginPath(); x.ellipse(X, Y, r * k, alto * k, 0, Math.PI, 0); x.stroke(); }
        x.globalAlpha = .5; x.lineWidth = .8; for (let a = 1; a < 6; a++) { const t = Math.PI + a * Math.PI / 6; x.beginPath(); x.moveTo(X + Math.cos(t) * r * .28, Y + Math.sin(t) * alto * .28); x.lineTo(X + Math.cos(t) * r, Y + Math.sin(t) * alto); x.stroke(); } x.globalAlpha = 1;
      }
      if (logo) { const y = my + h * .565, a = Math.min(w * .3, h * .46), b = h * .42; x.fillStyle = p.t('#0f0f12'); x.beginPath(); x.ellipse(cx, y, a, b, 0, 0, 7); x.fill(); x.strokeStyle = '#dcb865'; for (const [k, an] of [[1, 3.500], [.95, 1.300]]) { x.lineWidth = an; x.beginPath(); x.ellipse(cx, y, a * k, b * k, 0, 0, 7); x.stroke(); } estampa(p, '#f8ecc9', .97, .7); }
      pliegues(p, '#000000', '#f0dca0', .55); sombra(p, .7);
    },
    cierre(p) {
      const { x, cx, n, my, e, R } = p, X = cx + n * 1.120, Y = my + 48; boca(p, '#dcb865', 4, '#050506'); capas(x, lazo(p), [['#1c1404', 11], ['#c9a24e', 7], ['#f7e3a6', 2]]); capas(x, z => { z.moveTo(cx + n * .8, my + 14); z.quadraticCurveTo(cx + n * 1.140, my + 28, X, Y); }, [['#1c1404', 8], ['#c9a24e', 5], ['#f7e3a6', 1.400]]);
      x.save(); x.translate(X, Y); x.scale(e, e); for (const [col, r] of [['#1c1404', 10], ['#e2c06c', 7.500]]) { x.fillStyle = col; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); } x.lineWidth = 2;   // borla
      for (let i = -6; i <= 6; i++) { x.strokeStyle = i % 2 ? '#c9a24e' : '#f0d78e'; x.beginPath(); x.moveTo(i * .9, 8); x.quadraticCurveTo(i * 1.700, 26, i * 1.900, 42 + R() * 4); x.stroke(); } x.fillStyle = '#8a6a28'; x.fillRect(-8, 12, 16, 4); x.restore();
    } },
  lona: { nombre: 'Lona de farero', medio: '#24415f',
    tela(p, logo) {
      const { x, cx, w, my, h, R } = p; base(p, '#3c5f86', '#24415f', '#0d1b2b');
      for (let i = 0; i < 7000; i++) { x.fillStyle = R() < .5 ? p.t('#cfe0f012') : '#00000020'; x.fillRect(cx + (R() - .5) * w * 1.060, my - 24 + R() * (h + 30), i % 2 ? 7 : 1, i % 2 ? 1 : 7); }
      x.strokeStyle = '#e9e2cb'; x.globalAlpha = .88; for (const [v, an] of [[.93, h * .04], [.165, h * .028]]) { x.lineWidth = an; x.beginPath(); for (let u = -1.100; u <= 1.100; u += .05) x.lineTo(cx + u * w * .52, my + v * h + (1 - u * u) * 13 - 6); x.stroke(); } x.globalAlpha = 1;   // franjas
      pliegues(p, '#071220', '#a9c6e2', .6); if (logo) estampa(p, '#f6f0dc', .95, .68); sombra(p);
    },
    cierre(p) {
      const { x, cx, n, my, e } = p, O = Array.from({ length: 7 }, (_, i) => { const u = (i - 3) / 3; return [cx + u * n * .78, my + 6 + (1 - u * u) * 7]; }), cabo = l => cuerda(x, l, 7 * e, '#e6dab6', '#8b7748'); boca(p, '#e9e2cb', 5);
      for (const [X, Y] of O) for (const [col, an, r] of [['#17110a', 10, 5], ['#c9a24e', 4, 7]]) { x.strokeStyle = col; x.lineWidth = an * e; x.beginPath(); x.arc(X, Y, r * e, 0, 7); x.stroke(); }   // ojales
      for (let i = 0; i < 6; i += 2) cabo(curva(O[i], [(O[i][0] + O[i + 1][0]) / 2, O[i][1] + 7], O[i + 1], 8)); cabo(curva([cx - n * .9, my + 4], [cx - n * .86, my + 10], O[0], 5)); const X = cx + n * 1.140, Y = my + 58; cabo(curva(O[6], [cx + n * 1.160, my + 24], [X, Y]));
      x.save(); x.translate(X, Y + 4); x.scale(e, e); for (const [col, r] of [['#17110a', 12], ['#e6dab6', 9.500]]) { x.fillStyle = col; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); } x.strokeStyle = '#8b7748'; x.lineWidth = 2; for (const d of [-4, 0, 4]) { x.beginPath(); x.moveTo(-8, d); x.quadraticCurveTo(0, d - 5, 8, d); x.stroke(); } x.restore();   // nudo
    } },
  clasica: { nombre: 'Saquito clásico', foto: { an: 772, al: 829, caja: [.057, .053, .943, .948], panza: [.120, .420, .880, .900],
    boca: [[.169, .204], [.198, .209], [.227, .213], [.257, .216], [.287, .239], [.316, .243], [.345, .268], [.375, .272], [.404, .284], [.435, .287], [.464, .283], [.493, .278], [.522, .281], [.551, .280], [.580, .274], [.610, .258], [.640, .262], [.669, .234], [.699, .237], [.728, .228], [.757, .201], [.788, .200], [.817, .189], [.846, .191], [.875, .191]] } },
  ojales: { nombre: 'Monedero de ojales', foto: { an: 747, al: 784, caja: [.060, .056, .942, .945], panza: [.110, .380, .880, .900],
    boca: [[.132, .221], [.164, .235], [.197, .249], [.229, .262], [.262, .277], [.294, .281], [.328, .297], [.359, .307], [.393, .313], [.425, .318], [.458, .318], [.490, .321], [.523, .324], [.555, .321], [.587, .316], [.621, .308], [.652, .297], [.686, .273], [.718, .267], [.751, .254], [.783, .243], [.816, .229], [.848, .217], [.881, .213], [.913, .206]] } },
  vuelta: { nombre: 'Borde vuelto', foto: { an: 854, al: 802, caja: [.052, .055, .949, .945], panza: [.130, .500, .830, .900],
    boca: [[.176, .215], [.203, .253], [.229, .267], [.256, .277], [.282, .285], [.309, .291], [.336, .296], [.362, .300], [.389, .303], [.415, .306], [.442, .307], [.468, .308], [.495, .309], [.521, .308], [.548, .307], [.575, .306], [.601, .303], [.628, .300], [.654, .296], [.681, .291], [.707, .285], [.734, .277], [.760, .267], [.787, .253], [.813, .215]] } },
  disco: { nombre: 'Disco fruncido', foto: { an: 870, al: 817, caja: [.051, .054, .950, .946], panza: [.110, .470, .830, .900],
    boca: [[.103, .259], [.137, .262], [.172, .271], [.206, .285], [.240, .325], [.275, .340], [.309, .368], [.344, .386], [.378, .395], [.413, .397], [.447, .389], [.482, .394], [.515, .391], [.549, .383], [.584, .371], [.618, .359], [.653, .328], [.687, .322], [.722, .302], [.756, .279], [.791, .241], [.825, .241], [.860, .245], [.894, .256], [.929, .258]] } },
  gastada: { nombre: 'Saco gastado', foto: { an: 741, al: 860, caja: [.060, .051, .941, .949], panza: [.120, .380, .800, .900],
    boca: [[.136, .202], [.168, .211], [.200, .223], [.232, .234], [.264, .243], [.296, .259], [.330, .256], [.362, .284], [.394, .292], [.426, .300], [.458, .301], [.490, .305], [.522, .304], [.554, .297], [.586, .285], [.618, .252], [.650, .249], [.682, .218], [.715, .204], [.748, .192], [.780, .188], [.812, .186], [.845, .188], [.876, .191], [.909, .194]] } },
  cuenco: { nombre: 'Baja y ancha', foto: { an: 909, al: 758, caja: [.048, .059, .952, .943], panza: [.100, .440, .880, .890],
    boca: [[.142, .275], [.173, .288], [.204, .299], [.235, .314], [.267, .326], [.297, .344], [.329, .359], [.361, .372], [.391, .382], [.422, .385], [.454, .384], [.484, .380], [.516, .382], [.548, .379], [.578, .375], [.610, .367], [.641, .354], [.671, .351], [.703, .334], [.735, .313], [.765, .303], [.796, .278], [.828, .265], [.858, .258], [.890, .240]] } },
};
}
