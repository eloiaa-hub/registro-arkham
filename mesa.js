// «Preparar la mesa», en «Antes de empezar»: los conjuntos de encuentros del escenario, para marcarlos según salen de su caja, y un esquema de cómo se colocan los lugares al principio. Los datos, en conjuntos.js.
// En el escenario, mesa = { conjunto: true si ya está sacado } y mv = la versión de la preparación elegida, cuando hay varias.
const AVISOS = () => ({ a: L`Aparte, fuera del juego`, s: L`Según vuestro registro`, r: L`Uno de estos, al azar`, d: L`El del día en que estéis`, o: L`De aquí se eligen los apoyos`, t: L`Solo las traiciones`, l: L`Solo los lugares`, x: L`Solo algunas cartas: la guía dice cuáles`, g: L`Si jugáis un solo grupo`, e: L`Si jugáis en modo épico` });
const TITULOS_MESA = () => ({ 'Fácil y Normal': L`Fácil y Normal`, 'Difícil y Experto': L`Difícil y Experto`, 'Caja básica, capítulo 1': L`Caja básica, capítulo 1`, 'Caja básica, capítulo 2': L`Caja básica, capítulo 2` });
const tituloMesa = t => TITULOS_MESA()[t] || (/^Parte I+$/.test(t) ? t.replace('Parte', L`Parte`) : /^Preparación v/.test(t) ? t.replace('Preparación', L`Preparación`) : aIdioma(t));
// Símbolos de los lugares: dibujo propio (iconos-lugares), sin arte del juego. [color, trazo en 70 x 70]
const SIMBOLOS_LUGAR = {
  c: ['#b59415', 'M46.9 35C46.9 41.6 41.6 46.9 35 46.9C28.4 46.9 23.1 41.6 23.1 35C23.1 28.4 28.4 23.1 35 23.1C41.6 23.1 46.9 28.4 46.9 35Z'],
  q: ['#a11d1a', 'M23.2 23.2L46.8 23.2L46.8 46.8L23.2 46.8L23.2 23.2Z'],
  v: ['#424f69', 'M35 22.5L48.4 44.2L21.6 44.2L35 22.5Z'],
  r: ['#567d31', 'M35 22.3L48.3 35L35 47.7L21.7 35L35 22.3Z'],
  z: ['#581f0e', 'M30.9 23.1L39.1 23.1L39.1 30.9L46.9 30.9L46.9 39.1L39.1 39.1L39.1 46.9L30.9 46.9L30.9 39.1L23.1 39.1L23.1 30.9L30.9 30.9L30.9 23.1Z'],
  t: ['#21262f', 'M23.1 26.4L46.9 26.4L46.9 34.2L38.9 34.2L38.9 43.9L31.1 43.9L31.1 34.2L23.1 34.2L23.1 26.4Z'],
  s: ['#6b4d24', 'M23.9 25.4L31.7 25.4C32.2 28.6 33.2 29.9 35.6 30.7C42.3 32.6 45.9 37.4 46.1 44.6L38.3 44.6C37.8 41.4 36.8 40.1 34.4 39.3C27.7 37.4 24.1 32.6 23.9 25.4Z'],
  l: ['#853849', 'M42.6 24.3C38.9 22.4 34.5 22.6 30.9 24.8C27.4 26.9 25.2 30.8 25.2 35C25.2 39.2 27.4 43 30.9 45.2C34.5 47.4 38.9 47.6 42.6 45.7C39.9 44.4 37.8 42.1 36.7 39.3C35.6 36.5 35.6 33.5 36.7 30.7C37.8 27.9 39.9 25.6 42.6 24.3Z'],
  h: ['#4d0636', 'M25.3 25.1L44.7 25.1L39.9 35.1L44.7 45.1L25.3 45.1L30.1 35.1L25.3 25.1Z'],
};
// Colocación inicial: [español, inglés, columna, fila, 1 si solo está según el registro, símbolo] y, si se sabe, qué lugares están conectados, por su posición en la lista
const PLANOS = {
  'Las máscaras de medianoche': { l: [['Barrio Norte', 'Northside', 0, 0, 0, 't'], ['Centro', 'Downtown', 1, 0, 0, 'v'], ['Barrio Este', 'Easttown', 2, 0, 0, 'l'], ['Universidad Miskatonic', 'Miskatonic University', 0, 1, 0, 'r'], ['Barrio Fluvial', 'Rivertown', 1, 1, 0, 'c'], ['Cementerio', 'Graveyard', 2, 1, 0, 'h'], ['Hospital de Santa María', 'St. Mary’s Hospital', 0, 2, 0, 'z'], ['Barrio Sur', 'Southside', 1, 2, 0, 'q'], ['Tu casa', 'Your House', 2, 2, 1, 's']], u: [[0, 1], [1, 2], [2, 4], [0, 3], [3, 4], [3, 6], [3, 7], [4, 5], [4, 7], [4, 8], [6, 7]] },
  'Humo y espejos': { l: [['Barrio Norte', 'Northside', 0, 0], ['Centro', 'Downtown', 1, 0], ['Barrio Este', 'Easttown', 2, 0], ['Universidad Miskatonic', 'Miskatonic University', 0, 1], ['Distrito comercial', 'Merchant District', 1, 1], ['Distrito ribereño', 'Waterfront District', 2, 1], ['Periferia', 'Uptown', 0, 2], ['Barrio Sur', 'Southside', 1, 2], ['French Hill', 'French Hill', 2, 2]], u: [[0, 1], [1, 2], [0, 3], [2, 5], [2, 4], [3, 4], [4, 5], [3, 6], [4, 7], [6, 7], [7, 8]] },
};
// Iconos de los conjuntos: son de FFG, van aparte en iconos-ffg/ y sin esa carpeta todo sigue con los nombres
let ICONOS_MESA = {};
const iconoMesa = k => ICONOS_MESA[k] ? 'data:image/webp;base64,' + ICONOS_MESA[k] : '';
const cargaIconos = () => fetch('iconos-ffg/iconos.json').then(x => x.ok ? x.json() : {}).then(o => { ICONOS_MESA = Object.fromEntries(Object.entries(o).filter(([k, u]) => Object.hasOwn(CONJUNTOS, k) && /^[\w+/=]+$/.test(u))); if (location.hash.length > 2 && !dlg.open && !document.activeElement?.matches('input,textarea,select')) pinta(); }).catch(() => {});
const deMesa = (t, e) => { const k = x => clave(x).replace(/^prologo /, ''), n = k(aEspanol(e.nombre)), h = Object.keys(t).find(x => k(x) === n); return h && t[h]; };
const suyas = c => { const n = c.oficial || aEspanol(c.nombre); return [n, n.replace(/^Regreso a /, ''), n === 'Hermanos de las cenizas' ? 'Caja básica, capítulo 2' : /noche de la fanática/.test(n) ? 'Caja básica, capítulo 1' : '']; }; // cajas que ya son de esta campaña
const version = (c, e, g) => g[e.mv] ? e.mv : g[0][0] === 'Fácil y Normal' && c.dificultad > 1 ? 1 : 0;

const conjuntoDe = e => { const g = deMesa(MESA, e); if (!g) return ''; const l = g.flatMap(x => x[1].split(' ').map(y => y.split(':')[0])), n = clave(aEspanol(e.nombre)); return l.find(k => clave(CONJUNTOS[k][0]) === n) || l[0]; }; // el conjunto que da el icono del escenario

function preparaMesa(c, e) {
  const g = deMesa(MESA, e), p = deMesa(PLANOS, e); if (!g) return '';
  const v = version(c, e, g), l = g[v][1].split(' ').map(x => x.split(':')), avisos = AVISOS(), propias = suyas(c), hechos = l.filter(([k]) => e.mesa?.[k]).length;
  const cajas = [...new Set(l.map(([k]) => CONJUNTOS[k][2]))].map(n => [CAJAS[n], l.filter(([k]) => CONJUNTOS[k][2] === n)]).sort((a, b) => propias.includes(b[0]) - propias.includes(a[0]));
  return `<h3>${L`Preparar la mesa`} <small>${L`${hechos} de ${l.length} conjuntos`}</small></h3>
    ${g.length > 1 ? `<div class="para version" role="group" aria-label="${L`Qué preparación jugáis`}">${g.map(([t], n) => `<button data-a="versionMesa" data-e="${e.id}" data-k="${n}" class="${n === v ? 'on' : ''}" aria-pressed="${n === v}">${esc(tituloMesa(t))}</button>`).join('')}</div>` : ''}
    ${cajas.map(([t, x]) => { const suya = propias.includes(t) || cajas.length === 1; return `<div class="caja${suya ? '' : ' otra'}"><h4 class="rec">${esc(tituloMesa(t))}${suya ? '' : ` <small>${L`otra caja`}</small>`}</h4><div class="tachar${x.some(([k]) => ICONOS_MESA[k]) ? ' dibujos' : ''}">${x.map(([k, f]) => `<button data-a="sacado" data-e="${e.id}" data-k="${esc(k)}" aria-pressed="${!!e.mesa?.[k]}">${ICONOS_MESA[k] ? `<img src="${iconoMesa(k)}" alt="">` : ''}<span>${esc(CONJUNTOS[k][IDIOMA === 'en' ? 1 : 0])}</span>${[...f || ''].map(y => `<small>${avisos[y]}</small>`).join('')}</button>`).join('')}</div></div>`; }).join('')}
    ${hechos ? `<button data-a="mesaCero" data-e="${e.id}">${L`Desmarcar todos`}</button>` : ''}
    ${p ? `<h4 class="rec">${L`Cómo se colocan los lugares`}</h4>${plano(p)}<p class="suave">${p.u ? L`Solo la colocación del principio. Las líneas son las conexiones.` : L`Solo la colocación del principio. Las conexiones, en cada carta.`}${p.l.some(x => x[4]) ? ` ${L`Con línea discontinua, los que dependen de vuestro registro.`}` : ''}</p>` : ''}`;
}
function plano({ l, u = [] }) { // sin cartas: casillas con el nombre y, si se saben, su símbolo arriba y los de sus conexiones abajo, como en la carta
  const sim = l.some(x => x[5]), M = sim ? 11 : 2, W = 104, H = sim ? 70 : 56, X = 124, Y = H + 28, cols = Math.max(...l.map(x => x[2])), filas = Math.max(...l.map(x => x[3])), centro = n => [l[n][2] * X + W / 2 + M, l[n][3] * Y + H / 2 + M];
  const parte = t => t.split(' ').reduce((a, p) => { if (a.length && (a.at(-1) + ' ' + p).length <= 13) a[a.length - 1] += ' ' + p; else a.push(p); return a; }, []);
  const simbolo = (k, x, y, r) => `<g transform="translate(${x - r} ${y - r}) scale(${r / 35})"><circle cx="35" cy="35" r="34" fill="${SIMBOLOS_LUGAR[k][0]}"/><path d="${SIMBOLOS_LUGAR[k][1]}"/></g>`;
  return `<svg class="plano" viewBox="0 0 ${cols * X + W + M + 2} ${filas * Y + H + M + 2}" role="img" aria-label="${L`Cómo se colocan los lugares`}">${u.map(([a, b]) => { const [x, y] = centro(a), [z, w] = centro(b); return `<line x1="${x}" y1="${y}" x2="${z}" y2="${w}"/>`; }).join('')}${l.map((x, n) => {
    const t = parte(x[IDIOMA === 'en' ? 1 : 0]), [cx, cy] = centro(n), con = sim ? u.filter(p => p.includes(n)).map(([a, b]) => l[a === n ? b : a][5]) : [];
    return `<rect x="${cx - W / 2}" y="${cy - H / 2}" width="${W}" height="${H}" rx="7"${x[4] ? ' stroke-dasharray="6 5"' : ''}/>${t.map((s, i) => `<text x="${cx}" y="${cy + (sim ? -3 : 5.5) + (i - (t.length - 1) / 2) * 17}">${esc(s)}</text>`).join('')}${sim ? simbolo(x[5], cx - W / 2 + 1, cy - H / 2 + 1, 11) : ''}${con.map((k, i) => simbolo(k, cx + (i - (con.length - 1) / 2) * 18, cy + H / 2 - 11, 7.5)).join('')}`;
  }).join('')}</svg>`;
}
const escMesa = (c, d) => c.escenarios.find(x => x.id === d.e);
const ORDENES_MESA = {
  sacado: (d, c) => { const e = escMesa(c, d); e.mesa = { ...e.mesa }; if (e.mesa[d.k]) delete e.mesa[d.k]; else e.mesa[d.k] = true; guarda(); pinta(); },
  versionMesa: (d, c) => { escMesa(c, d).mv = +d.k; guarda(); pinta(); },
  mesaCero: (d, c) => { delete escMesa(c, d).mesa; guarda(); pinta(); },
};
const sanaMesa = e => ({ ...(e.mesa && typeof e.mesa === 'object' ? { mesa: Object.fromEntries(Object.keys(CONJUNTOS).filter(k => e.mesa[k] === true).map(k => [k, true])) } : {}), ...(Number.isInteger(e.mv) && e.mv >= 0 && e.mv < 9 ? { mv: e.mv } : {}) });
