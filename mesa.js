// «Preparar la mesa», en «Antes de empezar»: los conjuntos de encuentros del escenario, para marcarlos según salen de su caja, y un esquema de cómo se colocan los lugares al principio. Los datos, en conjuntos.js y planos.js.
// En el escenario, mesa = { conjunto: true si ya está sacado } mv = la versión de la preparación elegida, cuando hay varias, y mp = la del esquema de lugares.
const AVISOS = () => ({ a: L`Aparte, fuera del juego`, s: L`Según vuestro registro`, r: L`Uno de estos, al azar`, d: L`El del día en que estéis`, o: L`De aquí se eligen los apoyos`, t: L`Solo las traiciones`, l: L`Solo los lugares`, x: L`Solo algunas cartas: la guía dice cuáles`, g: L`Si jugáis un solo grupo`, e: L`Si jugáis en modo épico` });
const TITULOS_MESA = () => ({ 'Fácil y Normal': L`Fácil y Normal`, 'Difícil y Experto': L`Difícil y Experto`, 'Caja básica, capítulo 1': L`Caja básica, capítulo 1`, 'Caja básica, capítulo 2': L`Caja básica, capítulo 2`, 'Pasado': L`Pasado`, 'Presente': L`Presente`, 'Futuro': L`Futuro`, 'Un solo grupo': L`Un solo grupo`, 'Oeste': L`Oeste`, 'Al principio': L`Al principio`, 'Más adelante': L`Más adelante`, 'Todo Arkham': L`Todo Arkham`, 'Sobrenaturales': L`Sobrenaturales`, 'Después': L`Después`, 'Oriab': 'Oriab', 'Mnar': 'Mnar', 'Ooth-Nargai': 'Ooth-Nargai', 'Tierras prohibidas': L`Tierras prohibidas`, 'Viaje cósmico': L`Viaje cósmico`, 'La isla olvidada': L`La isla olvidada`, 'La contessa abominable': L`La contessa abominable`, 'Grupo A': L`Grupo A`, 'Grupo B': L`Grupo B`, 'Grupo C': L`Grupo C`, '1 investigador': L`1 investigador`, '2 investigadores': L`2 investigadores`, '3 investigadores': L`3 investigadores`, '4 investigadores': L`4 investigadores`, 'Este': L`Este`, '1 o 2 investigadores': L`1 o 2 investigadores`, '3 o 4 investigadores': L`3 o 4 investigadores` });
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
  e: ['#41273a', 'M35 22.6L38.7 31.2L47.9 32L40.9 38.1L43 47.2L35 42.4L27 47.2L29.1 38.1L22.1 32L31.3 31.2L35 22.6Z'],
  o: ['#c25516', 'M35 30.8C36.6 27.8 39 26.2 41.6 26.2C45.3 26.2 47.9 29 47.9 32.6C47.9 38.6 40.6 42.6 37 46.9C35.7 48.3 34.3 48.3 33 46.9C29.4 42.6 22.1 38.6 22.1 32.6C22.1 29 24.7 26.2 28.4 26.2C31 26.2 33.4 27.8 35 30.8Z'],
  k: ['#823c12', 'M47.4 26.2C47.4 26.2 42.2 25.6 39.6 26C37 26.4 33.8 27.1 31.6 28.4C29.4 29.8 27.4 32.1 26.4 34C25.4 36 25.2 38.1 25.6 40C26 41.8 27.3 43.8 28.8 45C30.2 46.2 32.5 47 34.3 47C36.1 47 38.4 46 39.5 45C40.6 44 41.3 42.4 41.2 41C41.2 39.7 39.8 38.3 39.2 36.9C38.6 35.6 37.6 34.2 37.7 32.9C37.8 31.6 38.2 30.5 39.8 29.4C41.4 28.3 47.4 26.2 47.4 26.2Z'],
  p: ['#a95e95', 'M35 18.8C37 25.2 49.4 29.6 49.4 36.8C49.4 40.6 46.6 43 43.2 43C41 43 39.4 42.3 38.2 41.2C38.6 44.8 39.6 48.2 40.9 50.8L29.1 50.8C30.4 48.2 31.4 44.8 31.8 41.2C30.6 42.3 29 43 26.8 43C23.4 43 20.6 40.6 20.6 36.8C20.6 29.6 33 25.2 35 18.8Z'],
  b: ['#4e7965', 'M35 30.2C35.1 27.9 36.3 25.7 38.2 24.5C40.1 23.2 42.5 23 44.7 23.8C46.8 24.7 48.3 26.6 48.8 28.9C49.2 31.1 48.5 33.5 46.8 35.1C45.2 36.8 42.8 37.4 40.6 37C41.8 38.6 42.2 40.7 41.7 42.7C41.2 44.7 39.8 46.4 37.9 47.2C36.1 48.1 33.9 48.1 32.1 47.2C30.2 46.4 28.8 44.7 28.3 42.7C27.8 40.7 28.2 38.6 29.4 37C27.2 37.4 24.8 36.8 23.2 35.1C21.5 33.5 20.8 31.1 21.2 28.9C21.7 26.6 23.2 24.7 25.3 23.8C27.5 23 29.9 23.2 31.8 24.5C33.7 25.7 34.9 27.9 34.9 30.2L35 30.2Z'],
  i: ['#344429', 'M35 19.6L40 24.9L23.6 40.9L18.4 35.8L35 19.6ZM46.4 30.3L51.6 35.4L35 51.6L30 46.3L46.4 30.3Z'],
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
  const g = deMesa(MESA, e), p = deMesa(PLANOS, e) || deMesa(PLANOS, { nombre: original(e) }); if (!g) return '';
  const v = version(c, e, g), l = g[v][1].split(' ').map(x => x.split(':')), avisos = AVISOS(), propias = suyas(c), hechos = l.filter(([k]) => e.mesa?.[k]).length;
  const cajas = [...new Set(l.map(([k]) => CONJUNTOS[k][2]))].map(n => [CAJAS[n], l.filter(([k]) => CONJUNTOS[k][2] === n)]).sort((a, b) => propias.includes(b[0]) - propias.includes(a[0]));
  return `<h3>${L`Preparar la mesa`} <small>${L`${hechos} de ${l.length} conjuntos`}</small></h3>
    ${g.length > 1 ? `<div class="para version" role="group" aria-label="${L`Qué preparación jugáis`}">${g.map(([t], n) => `<button data-a="versionMesa" data-e="${e.id}" data-k="${n}" class="${n === v ? 'on' : ''}" aria-pressed="${n === v}">${esc(tituloMesa(t))}</button>`).join('')}</div>` : ''}
    ${cajas.map(([t, x]) => { const suya = propias.includes(t) || cajas.length === 1; return `<div class="caja${suya ? '' : ' otra'}"><h4 class="rec">${esc(tituloMesa(t))}${suya ? '' : ` <small>${L`otra caja`}</small>`}</h4><div class="tachar${x.some(([k]) => ICONOS_MESA[k]) ? ' dibujos' : ''}">${x.map(([k, f]) => `<button data-a="sacado" data-e="${e.id}" data-k="${esc(k)}" aria-pressed="${!!e.mesa?.[k]}">${ICONOS_MESA[k] ? `<img src="${iconoMesa(k)}" alt="">` : ''}<span>${esc(CONJUNTOS[k][IDIOMA === 'en' ? 1 : 0])}</span>${[...f || ''].map(y => `<small>${avisos[y]}</small>`).join('')}</button>`).join('')}</div></div>`; }).join('')}
    ${hechos ? `<button data-a="mesaCero" data-e="${e.id}">${L`Desmarcar todos`}</button>` : ''}
    ${apartadas(c, e, g, v, l)}
    ${p ? lugares(e, p, g, v) : ''}`;
}
// Lo que se deja aparte o se retira. Plegado, porque nombra cartas que aún no se han visto. En el escenario, ap = { tipo y texto: true si ya está hecho }.
const abiertas = new Set(), sinConjunto = /^(los )?conjuntos? /;
const GRUPOS_APARTE = () => [['a', L`Dejar aparte`], ['m', L`Mazos y montones aparte`], ['p', L`Cartas pequeñas aparte`], ['f', L`Fuera de la partida`]];
function deAparte(c, e, g, v, l) {
  let x = deMesa(APARTE, e) || []; if (x.some(([t]) => t === '=')) x = [...deMesa(APARTE, { nombre: original(e) }) || [], ...x.slice(1)];
  const fuera = t => t === 'Fácil y Normal' ? c.dificultad > 1 : t === 'Difícil y Experto' ? c.dificultad < 2 : g.some(y => y[0] === t) && g[v][0] !== t;
  // los conjuntos que ya salen arriba con el aviso «Aparte» no se repiten
  const arriba = l.filter(([, f]) => f?.includes('a')).map(([k]) => CONJUNTOS[k][0]).sort((a, b) => b.length - a.length), yaSale = n => sinConjunto.test(n) && !/[A-ZÁÉÍÓÚ¡]/.test(arriba.reduce((a, k) => a.replace(k, ''), n));
  return x.flatMap(([t, si, q, k]) => { const s = si ? si.split(', ') : []; return s.some(fuera) ? [] : q.flatMap((n, i) => t === 'a' && yaSale(n[0]) ? [] : [[t, n[0], s.filter(y => !g.some(z => z[0] === y) && !/^(Fácil|Difícil) y/.test(y)).map(y => IDIOMA === 'es' ? y : CUANDO[y]?.[IDIOMA === 'en' ? 0 : 1] || y).join(', '), k[i] ? k[i].split(' ') : [], IDIOMA === 'en' ? n[1] : IDIOMA === 'ca' && n[2] || n[0]]]); });
}
// el icono del conjunto de cada carta, pegado a la última palabra para que no salte solo de línea
function conIconos(t, k) {
  k = k.filter(y => ICONOS_MESA[y]); if (!k.length) return esc(t);
  const i = t.lastIndexOf(' ') + 1;
  return `${esc(t.slice(0, i))}<span class="deq">${esc(t.slice(i))} ${k.map(y => { const n = esc(CONJUNTOS[y][IDIOMA === 'en' ? 1 : 0]); return `<img src="${iconoMesa(y)}" alt="${n}" title="${n}">`; }).join('')}</span>`;
}
function apartadas(c, e, g, v, l) {
  const x = deAparte(c, e, g, v, l), si = abiertas.has(e.id); if (!x.length) return '';
  return `<button class="aparta" data-a="abreAparte" data-e="${e.id}" aria-expanded="${si}"><span>${L`Aparte y fuera de la partida`}<small>${si ? L`${x.filter(y => e.ap?.[y[0] + y[1]]).length} de ${x.length} hechas` : L`${x.length} cosas. Nombra cartas del escenario.`}</small></span><b aria-hidden="true">${si ? '−' : '+'}</b></button>${si ? GRUPOS_APARTE().map(([t, h]) => { const q = x.filter(y => y[0] === t); return q.length ? `<h4 class="rec">${h}</h4><ul class="apartes">${q.map(([, n, s, k, x]) => `<li><button data-a="apartado" data-e="${e.id}" data-k="${esc(t + n)}" aria-pressed="${!!e.ap?.[t + n]}"><span>${conIconos(x[0].toUpperCase() + x.slice(1), k)}${s ? `<small>${esc(s[0].toUpperCase() + s.slice(1))}</small>` : ''}</span></button></li>`).join('')}</ul>` : ''; }).join('') : ''}`;
}
const original = e => nombreCorto({ nombre: aEspanol(e.nombre) }).replace(/^Regreso a /, ''); // los «Regreso a…» sin colocación propia usan la del escenario original
const FALTA_UNO = ['Sangre en el altar', 'Regreso a Sangre en el altar', 'Sombras sanguinas']; // uno de los lugares, al azar, no estará
const POR_FILAS = ['Una luz en la niebla']; // todos los de una fila están conectados entre sí (texto del plan)
const EN_SU_LUGAR = ['Después', 'Oriab', 'Mnar', 'Tierras prohibidas', 'Ooth-Nargai', 'Viaje cósmico', 'La isla olvidada', 'La contessa abominable', '1 o 2 investigadores', '3 o 4 investigadores']; // vistas que sustituyen a los lugares de antes
// Dónde empiezan los investigadores: una figura, rellena si es seguro y en blanco si depende de algo (lo dice la nota)
const figura = (x, y, r, si) => `<g class="inicio${si ? '' : ' quiza'}" transform="translate(${x - r} ${y - r}) scale(${r / 12})"><circle cx="12" cy="12" r="11"/><path d="M12 4.6a3.3 3.3 0 0 1 1.9 6c1.7.5 2.9 1.9 3.3 4.2l.5 3.2H6.3l.5-3.2c.4-2.3 1.6-3.7 3.3-4.2a3.3 3.3 0 0 1 1.9-6z"/></g>`;
function comienzo(l, ini) {
  if (!ini) return '';
  const t = ini[2] ? L(ini[2]) : L`Los investigadores empiezan en: ${l[ini[0][0]][IDIOMA === 'en' ? 1 : 0]}.`;
  return `<p class="comienzo"><svg viewBox="0 0 24 24" aria-hidden="true">${figura(12, 12, 12, ini[0].length)}</svg><span>${ini[2] ? `<b>${L`Comienzo`}.</b> ` : ''}${esc(t)}</span></p>`;
}
function lugares(e, p, g, v) {
  const junto = p.length > 1 && p.every(([t], n) => g[n]?.[0] === t), n = junto ? v : p[e.mp] ? e.mp : 0, l = p[n][1], suelto = l.some(x => x[5]) || p[n][2], ancho = Math.max(...l.map(x => x[2])) * 124 + 104, ini = (deMesa(PLANOS, e) ? deMesa(INICIOS, e) : deMesa(INICIOS, { nombre: original(e) }))?.[n];
  return `<h4 class="rec">${L`Cómo se colocan los lugares`}</h4>${p.length > 1 && !junto ? `<div class="para version${p.length > 3 ? ' varias' : ''}" role="group" aria-label="${L`Cómo se colocan los lugares`}">${p.map(([t], k) => `<button data-a="versionPlano" data-e="${e.id}" data-k="${k}" class="${k === n ? 'on' : ''}" aria-pressed="${k === n}">${esc(tituloMesa(t))}</button>`).join('')}</div>` : ''}${comienzo(l, ini)}${plano(l, p[n][2], ini)}
    <p class="suave">${[ancho * .75 > innerWidth - 40 && L`Deslízalo a los lados para verlo entero.`, p[n][0] === 'Todo Arkham' ? L`Las líneas son las conexiones. Con línea discontinua, los que entran más tarde.` : p[n][0] === 'Más adelante' ? L`Las líneas son las conexiones. Con línea discontinua, los que pueden entrar más tarde.` : p[n][0] === 'Sobrenaturales' ? L`Entran más tarde y van aparte del resto. Las líneas son las conexiones.` : EN_SU_LUGAR.includes(p[n][0]) ? L`Sustituyen a los lugares de antes. Las líneas son las conexiones.` : deMesa({ 'La maldición del Rougarou': 1 }, e) ? L`Las líneas son las conexiones.` : suelto ? L`Solo la colocación del principio. Las líneas son las conexiones.` : L`Solo la colocación del principio. Las conexiones, en las cartas y en la guía.`, deMesa({ 'La hora bruja': 1, 'Regreso a La hora bruja': 1 }, e) && L`Cada grupo de lugares va delante de un investigador.`, deMesa({ 'La maldición del Rougarou': 1 }, e) && L`Cada esquina es un grupo de tres: se empieza con uno al azar, otro se queda fuera de la partida y los demás entran más tarde.`, deMesa({ 'La masa que lo devoraba todo': 1 }, e) && L`Salvo El cráter, el sitio de cada uno sale al azar.`, deMesa(Object.fromEntries(POR_FILAS.map(x => [x, 1])), e) && L`Los de una misma fila están todos conectados entre sí.`, l.some(x => x[5]) && l.some((x, k) => !x[5] && !paresPlano(l, p[n][2]).some(q => q[0] === k || q[1] === k)) && L`Las de los lugares sueltos, en su carta.`, p[n][0] === 'Ooth-Nargai' && L`Con línea discontinua, los que entran más tarde.`, paresPlano(l, p[n][2]).some(x => x[2]) && L`Con punta de flecha, las que van en un solo sentido.`, l.some(x => x[6]) && !['Todo Arkham', 'Más adelante', 'Ooth-Nargai'].includes(p[n][0]) && L`Con línea discontinua, los que dependen de vuestro registro.`, deMesa(Object.fromEntries(FALTA_UNO.map(x => [x, 1])), e) && L`Uno de estos lugares, al azar, no estará en juego.`, !deMesa(PLANOS, e) && L`Es la del escenario original: la caja nueva puede cambiar algún lugar.`].filter(Boolean).join(' ')}</p>`;
}
/** Sin cartas: casillas con el nombre y, si se saben, su símbolo arriba y los de sus conexiones abajo, como en la carta. Si no cabe a lo ancho, se desliza. */
// 1 si solo se puede ir del primer lugar al segundo, -1 al revés. Sin símbolo propio no se sabe: la conexión va en el texto de la carta.
const va = (a, b) => !!a[5]?.includes(b[4]), sentido = (a, b) => a[4] && b[4] ? va(a, b) - va(b, a) : 0,
  // pares conectados: los del texto de las cartas (u) y los de los símbolos. [desde, hasta, 1 si es de un solo sentido]
  paresPlano = (l, u = []) => [...u, ...l.flatMap((a, n) => l.flatMap((b, m) => { if (m <= n || u.some(([x, y]) => x === n && y === m || x === m && y === n) || !(b[4] && va(a, b)) && !(a[4] && va(b, a))) return []; const s = sentido(a, b); return [s < 0 ? [m, n, 1] : [n, m, s]]; }))];
function plano(l, u, ini) {
  const sim = l.some(x => x[4] || x[5]); u = paresPlano(l, u);
  const parte = t => t.split(' ').reduce((a, p) => { if (a.length && (a.at(-1) + ' ' + p).length <= 13) a[a.length - 1] += ' ' + p; else a.push(p); return a; }, []), textos = l.map(x => parte(x[IDIOMA === 'en' ? 1 : 0]));
  const M = sim || ini ? 12 : 2, W = 104, H = Math.max(2, ...textos.map(t => t.length)) * 17 + (sim ? 36 : 22), X = 124, Y = H + (sim ? 28 : 24), ancho = Math.max(...l.map(x => x[2])) * X + W + M + (ini ? 13 : 2), alto = Math.max(...l.map(x => x[3])) * Y + H + M + 2, empieza = n => ini && (ini[0].includes(n) ? 2 : +ini[1].includes(n)), centro = n => [l[n][2] * X + W / 2 + M, l[n][3] * Y + H / 2 + M];
  // una línea que pasaría por debajo de otro lugar de la misma fila se dibuja en arco, por encima
  const arco = ([a, b, s]) => !s && l[a][3] === l[b][3] && l.some((x, n) => n !== a && n !== b && x[3] === l[a][3] && (x[2] - l[a][2]) * (x[2] - l[b][2]) < 0), aire = u.some(q => arco(q) && !l[q[0]][3]) ? 24 : 0;
  const simbolo = (k, x, y, r) => `<g transform="translate(${x - r} ${y - r}) scale(${r / 35})"><circle cx="35" cy="35" r="34" fill="${SIMBOLOS_LUGAR[k][0]}"/><path d="${SIMBOLOS_LUGAR[k][1]}"/></g>`;
  return `<div class="corre"${ancho > 480 ? ' tabindex="0"' : ''}><svg class="plano" style="min-width:${Math.round(ancho * .75)}px;max-width:${Math.round(ancho * 1.25)}px" viewBox="0 ${-aire} ${ancho} ${alto + aire}" role="img" aria-label="${L`Cómo se colocan los lugares`}: ${esc(l.map(x => x[IDIOMA === 'en' ? 1 : 0]).join(', '))}">${u.map(([a, b, s]) => { const [x, y] = centro(a), [z, w] = centro(b); if (arco([a, b, s])) return `<path class="arco" d="M${x} ${y - H / 2}Q${(x + z) / 2} ${y - H / 2 - 44} ${z} ${y - H / 2}"/>`; const dx = z - x, dy = w - y, f = Math.min(W / 2 / Math.abs(dx || 1e-9), H / 2 / Math.abs(dy || 1e-9)), px = z - dx * f, py = w - dy * f, g = Math.atan2(dy, dx) * 180 / Math.PI; return s ? `<line x1="${x}" y1="${y}" x2="${px}" y2="${py}"/><polygon class="punta" points="0,0 -17,-10 -17,10" transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${g.toFixed(1)})"/>` : `<line x1="${x}" y1="${y}" x2="${z}" y2="${w}"/>`; }).join('')}${l.map((x, n) => {
    const t = textos[n], [cx, cy] = centro(n), con = [...x[5] || ''];
    return `<rect x="${cx - W / 2}" y="${cy - H / 2}" width="${W}" height="${H}" rx="7"${empieza(n) ? ` class="${empieza(n) > 1 ? 'aqui' : 'puede'}"` : ''}${x[6] ? ' stroke-dasharray="6 5"' : ''}/>${t.map((s, i) => `<text x="${cx}" y="${cy + (sim ? -3 : 5.5) + (i - (t.length - 1) / 2) * 17}"${s.length > 13 ? ` textLength="${W - 8}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(s)}</text>`).join('')}${x[4] ? simbolo(x[4], cx - W / 2 + 1, cy - H / 2 + 1, 11) : ''}${con.map((k, i) => simbolo(k, cx + (i - (con.length - 1) / 2) * 18, cy + H / 2 - 11, 7.5)).join('')}${empieza(n) ? figura(cx + W / 2 - 1, cy - H / 2 + 1, 12, empieza(n) > 1) : ''}`;
  }).join('')}</svg></div>`;
}
const escMesa = (c, d) => c.escenarios.find(x => x.id === d.e);
const ORDENES_MESA = {
  sacado: (d, c) => { const e = escMesa(c, d); e.mesa = { ...e.mesa }; if (e.mesa[d.k]) delete e.mesa[d.k]; else e.mesa[d.k] = true; guarda(); pinta(); },
  abreAparte: d => { if (!abiertas.delete(d.e)) abiertas.add(d.e); pinta(); },
  apartado: (d, c) => { const e = escMesa(c, d); e.ap = { ...e.ap }; if (e.ap[d.k]) delete e.ap[d.k]; else e.ap[d.k] = true; guarda(); pinta(); },
  versionMesa: (d, c) => { escMesa(c, d).mv = +d.k; guarda(); pinta(); },
  versionPlano: (d, c) => { escMesa(c, d).mp = +d.k; guarda(); pinta(); },
  mesaCero: (d, c) => { delete escMesa(c, d).mesa; guarda(); pinta(); },
};
const sanaMesa = e => ({ ...(e.ap && typeof e.ap === 'object' ? { ap: Object.fromEntries(Object.keys(e.ap).filter(k => k.length < 300 && e.ap[k] === true).slice(0, 80).map(k => [k, true])) } : {}), ...(e.mesa && typeof e.mesa === 'object' ? { mesa: Object.fromEntries(Object.keys(CONJUNTOS).filter(k => e.mesa[k] === true).map(k => [k, true])) } : {}), ...(Number.isInteger(e.mv) && e.mv >= 0 && e.mv < 9 ? { mv: e.mv } : {}), ...(Number.isInteger(e.mp) && e.mp >= 0 && e.mp < 9 ? { mp: e.mp } : {}) });
