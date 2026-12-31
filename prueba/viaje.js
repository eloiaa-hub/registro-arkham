// El viaje de Las llaves escarlata: tiempo transcurrido, ciudades y llaves. Lo usa app.js, de donde salen L, esc, ventana, guarda, pinta y quita.
// En la campaña, viaje = { n: casillas de tiempo marcadas, letras: { casilla: símbolo añadido a mano }, v: [{ a: ciudad o '', t: otro destino, r: rutas, x: tiempo de más, s: tiempo sumado, d: fecha }],
// ab: { ciudad de borde rojo abierta: código }, ll: { llave: { i: investigador, t: portador } } }. Solo nombres, códigos del mapa y rutas: nada de lo que cuenta la guía.
const CASILLAS = 35, INFORMES = { 7: 'α', 10: 'ε', 15: 'β', 20: 'ζ', 24: 'γ', 35: 'Ω' };
// clave|español|inglés|valenciano|código|borde: azul (a), rojo (r) o verde (v)|ciudades unidas por una ruta
const CIUDADES = new Map(`anchorage|Anchorage|Anchorage|Anchorage|33-K|a|arkham sanfrancisco
sanfrancisco|San Francisco|San Francisco|San Francisco|26-G|a|anchorage orleans habana tokio
ybor|Ybor City|Ybor City|Ybor City|52-U|a|orleans arkham bermuda sanjuan habana
bermuda|Bermuda|Bermuda|Bermuda|20-E|a|arkham londres sanjuan ybor
sanjuan|San Juan|San Juan|San Juan||r|bermuda ybor habana quito rio londres marrakech
orleans|Nueva Orleans|New Orleans|Nova Orleans||v|sanfrancisco ybor
habana|La Habana|Havana|L'Havana|28-I|a|quito sanfrancisco sanjuan ybor
arkham|Arkham|Arkham|Arkham||v|anchorage bermuda ybor reikiavik
quito|Quito|Quito|Quito||r|manokwari habana sanjuan buenosaires
buenosaires|Buenos Aires|Buenos Aires|Buenos Aires|16-D|a|sidney quito rio
rio|Río de Janeiro|Rio de Janeiro|Rio de Janeiro|44-O|a|sanjuan buenosaires lagos
lagos|Lagos|Lagos|Lagos|37-M|a|marrakech rio nairobi cairo
nairobi|Nairobi|Nairobi|Nairobi|54-W|a|cairo lagos perth
alejandria|Alejandría|Alexandria|Alexandria|38-N|a|cairo roma constantinopla
cairo|El Cairo|Cairo|El Caire||v|alejandria lagos nairobi kabul bombay
marrakech|Marrakech|Marrakesh|Marràqueix|11-B|a|montecarlo roma sanjuan lagos
reikiavik|Reikiavik|Reykjavik|Reykjavík||r|arkham estocolmo
londres|Londres|London|Londres||r|bermuda sanjuan venecia montecarlo estocolmo
estocolmo|Estocolmo|Stockholm|Estocolm|36-L|a|londres reikiavik moscu
venecia|Venecia|Venice|Venècia||v|londres moscu roma constantinopla
montecarlo|Montecarlo|Monte Carlo|Montecarlo||v|londres marrakech roma
roma|Roma|Rome|Roma|51-T|a|montecarlo venecia marrakech alejandria constantinopla
constantinopla|Constantinopla|Constantinople|Constantinoble|21-F|a|alejandria venecia moscu kabul roma
moscu|Moscú|Moscow|Moscou|26-G|a|constantinopla tunguska kabul estocolmo venecia
tunguska|Tunguska|Tunguska|Tunguska||r|katmandu kabul moscu shanghai
kabul|Kabul|Kabul|Kabul||r|constantinopla moscu tunguska katmandu bombay cairo
bombay|Bombay|Bombay|Bombai|36-L|a|kabul katmandu kualalumpur cairo
katmandu|Katmandú|Kathmandu|Katmandú|53-V|a|kabul tunguska bombay kualalumpur shanghai
shanghai|Shanghái|Shanghai|Xangai|32-J|a|katmandu tunguska tokio hongkong manokwari
hongkong|Hong Kong|Hong Kong|Hong Kong||r|shanghai kualalumpur
tokio|Tokio|Tokyo|Tòquio|37-M|a|sanfrancisco shanghai
kualalumpur|Kuala Lumpur|Kuala Lumpur|Kuala Lumpur||r|hongkong bombay katmandu manokwari perth
manokwari|Manokwari|Manokwari|Manokwari||r|kualalumpur sidney quito shanghai
perth|Perth|Perth|Perth|55-X|a|kualalumpur sidney nairobi
sidney|Sídney|Sydney|Sidney|49-R|a|manokwari buenosaires perth`.split('\n').map(l => { const [k, es, en, ca, cod, borde, con] = l.split('|'); return [k, { es, en, ca, cod, borde, con: con.split(' ') }]; }));
const LLAVES = [['cuervos', 'El ojo de cuervos', 'The Eye of Ravens'], ['flor', 'La última flor', 'The Last Blossom'], ['faros', 'La luz de Faros', 'The Light of Pharos'], ['azabache', 'El cristal azabache', 'The Sable Glass'], ['dama', 'La dama plañidera', 'The Weeping Lady'], ['antiprisma', 'El antiprisma monstruoso', 'The Twisted Antiprism'],
  ['cosechador', 'El cosechador de sombras', 'The Shade Reaper'], ['hoja', 'La hoja reflectante', 'The Mirroring Blade'], ['motor', 'El motor de malignidad', 'The Bale Engine'], ['campana', 'La campana de ruina', 'The Ruinous Chime'], ['manantial', 'El manantial de fortuna', 'The Wellspring of Fortune']];
const INICIO = 'londres'; // donde empieza la campaña

const conViaje = c => esDe(c, /llaves escarlata/i), viajeDe = c => ({ n: 0, letras: {}, v: [], ab: {}, ll: {}, ...c.viaje });
const nombreLlave = ([, es, en]) => IDIOMA === 'en' ? en : es, ciudad = k => CIUDADES.get(k)?.[IDIOMA] || '', destino = x => ciudad(x.a) || x.t;
const codigo = (c, k) => CIUDADES.get(k)?.cod || viajeDe(c).ab[k] || '', letrasEn = (c, n) => (INFORMES[n] || '') + (viajeDe(c).letras[n] || '');
const portador = (c, k) => { const x = viajeDe(c).ll[k]; return x ? c.investigadores.find(i => i.id === x.i)?.nombre || x.t : ''; };
const lugarActual = c => { const v = viajeDe(c).v; return v.length ? v.at(-1).a : INICIO; }; // vacío si el último destino se escribió a mano
const nombreActual = c => { const v = viajeDe(c).v; return v.length ? destino(v.at(-1)) : ciudad(INICIO); };

/** Rutas desde una ciudad a todas las demás: por una de borde verde se pasa sin contarla. Da { ciudad: { r: rutas, por: [ciudades de paso] } }. */
function rutas(desde) {
  const hecho = {}, cola = (CIUDADES.get(desde)?.con || []).map(a => ({ a, r: 1, por: [] }));
  while (cola.length) {
    cola.sort((x, y) => x.r - y.r || x.por.length - y.por.length); const x = cola.shift(); if (hecho[x.a] || x.a === desde) continue;
    hecho[x.a] = x; for (const a of CIUDADES.get(x.a).con) if (!hecho[a]) cola.push({ a, r: x.r + (CIUDADES.get(x.a).borde === 'v' ? 0 : 1), por: [...x.por, x.a] });
  }
  return hecho;
}
/** Pone el tiempo en n casillas y da los informes de estado que toca leer: [[casilla, símbolo]]. */
function ponTiempo(c, n) {
  const v = viajeDe(c), antes = v.n; n = Math.max(0, Math.min(CASILLAS, n)); c.viaje = { ...v, n }; const l = [];
  for (let k = antes + 1; k <= n; k++) for (const s of letrasEn(c, k)) l.push([k, s]);
  return l;
}
const informes = l => l.map(([k, s]) => `<p class="informe"><b>${esc(s)}</b><span>${L`Leed el informe de estado ${esc(s)} de la guía (casilla ${k}).`}</span></p>`).join('');
const avisaInformes = l => { if (l.length) ventana(`<h2>${L`Informe de estado`}</h2>${informes(l)}<div class="fila"><button class="prim" data-a="cierra">${L`Listo`}</button></div>`); };

// ---------- pantalla ----------
const cuantas = n => n === 1 ? L`1 ruta` : L`${n} rutas`;
function viaje(c) {
  const v = viajeDe(c), sig = Array.from({ length: CASILLAS - v.n }, (_, k) => v.n + 1 + k).find(k => letrasEn(c, k)), marcadas = LLAVES.filter(([k]) => v.ll[k]).length;
  return `<h3>${L`Tiempo transcurrido`}</h3><div class="pasos"><span>${sig ? (sig - v.n === 1 ? L`Informe ${esc(letrasEn(c, sig))} en la próxima casilla` : L`Informe ${esc(letrasEn(c, sig))} dentro de ${sig - v.n}`) : L`No quedan informes`}</span><span class="paso"><button data-a="tiempo" data-d="-1" aria-label="${L`Quitar 1 de tiempo`}"${v.n ? '' : ' disabled'}>−</button><b>${v.n}</b><button data-a="tiempo" data-d="1" aria-label="${L`Marcar 1 de tiempo`}"${v.n < CASILLAS ? '' : ' disabled'}>+</button></span></div>
    <div class="calendario">${Array.from({ length: CASILLAS }, (_, k) => k + 1).map(k => `<button data-a="casilla" data-k="${k}" aria-pressed="${k <= v.n}" aria-label="${L`Casilla ${k}`}${letrasEn(c, k) ? ` ${esc(letrasEn(c, k))}` : ''}"><small>${k}</small>${esc(letrasEn(c, k))}</button>`).join('')}</div>
    <button data-a="letra">${L`Añadir un símbolo`}</button>
    <h3 class="rec">${L`Viajes`}</h3><p>${L`Estáis en ${`<b>${esc(nombreActual(c))}</b>`}.`}</p><button class="prim" data-a="viajar" style="width:100%">${L`Viajar a…`}</button>
    ${v.v.length ? `<ol class="recorrido">${v.v.map((x, i) => `<li><span><b>${esc(destino(x))}</b>${codigo(c, x.a) ? ` ${esc(codigo(c, x.a))}` : ''}<small>${cuantas(x.r)}${x.x ? ` + ${L`${x.x} de tiempo`}` : ''}</small></span>${i === v.v.length - 1 ? boton('borraViaje', 'borra', L`Borrar este viaje`) : ''}</li>`).join('')}</ol>` : ''}
    <h3 class="rec">${L`Llaves`} <small>${L`${marcadas} de ${LLAVES.length}`}</small></h3><ul class="llaves">${LLAVES.map(x => { const [k] = x, t = nombreLlave(x), p = portador(c, k); return `<li><button class="marca" data-a="marcaLlave" data-k="${k}" aria-pressed="${!!v.ll[k]}" aria-label="${t}">${v.ll[k] ? '✕' : ''}</button><button class="lleva" data-a="llave" data-k="${k}"><b>${t}</b><span>${p ? L`Portador: ${esc(p)}` : L`Sin portador`}</span></button></li>`; }).join('')}</ul>`;
}
function resumenViaje(c) { // en las notas y antes de empezar: lleva a la pestaña
  if (!conViaje(c)) return ''; const v = viajeDe(c);
  return `<button class="lleva equipo" data-a="aViaje"><b class="tt">${L`Viaje`}</b><span>${L`Tiempo: ${v.n} de ${CASILLAS}`} · ${L`Estáis en ${esc(nombreActual(c))}.`}</span><span>${L`Llaves`}: ${LLAVES.filter(([k]) => v.ll[k]).map(x => nombreLlave(x) + (portador(c, x[0]) ? ` (${esc(portador(c, x[0]))})` : '')).join(', ') || L`ninguna`}</span></button>`;
}
function eligeDestino(c) {
  const v = viajeDe(c), aqui = lugarActual(c), r = rutas(aqui), ido = new Set(v.v.map(x => x.a)), orden = (x, y) => (r[x]?.r || 0) - (r[y]?.r || 0) || ciudad(x).localeCompare(ciudad(y), IDIOMA);
  const todas = [...CIUDADES.keys()].filter(k => k !== aqui).sort(orden), abierta = k => CIUDADES.get(k).borde !== 'r' || k in v.ab, fila = (k, a = 'destino') => `<button class="ciudad ${CIUDADES.get(k).borde}" data-a="${a}" data-k="${k}"><span>${esc(ciudad(k))} <small>${esc(codigo(c, k))}</small></span><small>${r[k] ? cuantas(r[k].r) : ''}</small></button>`;
  const grupo = (t, l, a, nota = '') => l.length ? `<h3>${t}</h3>${nota ? `<p class="suave">${nota}</p>` : ''}${l.map(k => fila(k, a)).join('')}` : '';
  const nuevas = todas.filter(k => !ido.has(k));
  ventana(`<h2>${L`Viajar a…`}</h2><p class="suave">${L`Salís de ${esc(nombreActual(c))}.`}</p><div class="lista">${grupo(L`Ciudades abiertas`, nuevas.filter(k => abierta(k) && CIUDADES.get(k).borde !== 'v'))}
    ${grupo(L`Historias secundarias (borde verde)`, nuevas.filter(k => CIUDADES.get(k).borde === 'v'))}${grupo(L`Cerradas (borde rojo)`, nuevas.filter(k => !abierta(k)), 'abreCiudad', L`Solo se puede ir cuando lo permite una entrada del registro. Toca una para abrirla.`)}
    ${grupo(L`Ya os habéis detenido`, todas.filter(k => ido.has(k)), 'destino', L`No se puede repetir, salvo que la guía diga lo contrario.`)}<h3>${L`Otras`}</h3><button data-a="otroDestino">${L`Otro destino`}</button></div><div class="fila"><button data-a="cierra">${L`Cancelar`}</button></div>`);
}
function confirmaViaje(c) {
  const w = V.viaje, b = CIUDADES.get(w.a)?.borde, total = w.r + w.x, menos = (k, t, n, min) => `<div class="pasos"><span>${t}</span><span class="paso"><button data-a="cuesta" data-k="${k}" data-d="-1" aria-label="${L`Quitar 1 de ${t}`}"${n > min ? '' : ' disabled'}>−</button><b>${n}</b><button data-a="cuesta" data-k="${k}" data-d="1" aria-label="${L`Sumar 1 a ${t}`}">+</button></span></div>`;
  ventana(`<h2>${L`De ${esc(nombreActual(c))} a ${esc(destino(w))}`}</h2>${w.por.length && w.r === w.r0 ? `<p class="suave">${L`Pasando por ${esc(w.por.map(ciudad).join(', '))}.`}</p>` : ''}${menos('r', L`Rutas usadas`, w.r, 1)}${menos('x', b === 'v' ? L`Coste de la historia secundaria` : L`Tiempo de más`, w.x, 0)}
    <p style="margin-top:12px">${L`Tiempo: de ${viajeDe(c).n} a ${Math.min(CASILLAS, viajeDe(c).n + total)}`}</p>${b === 'r' ? `<button data-a="abreCiudad" data-k="${w.a}">${L`Cambiar el código`}</button>` : ''}
    <div class="fila"><button data-a="viajar">${L`Volver`}</button><button class="prim" data-a="viaja">${L`Viajar`}</button></div>`);
}
const ponDestino = (c, a, t = '') => { const r = a && rutas(lugarActual(c))[a]; V.viaje = { a, t, r: r?.r || 1, r0: r?.r, x: 0, por: r?.por || [] }; confirmaViaje(c); };
function abreCiudad(c, k) {
  const v = viajeDe(c), ya = k in v.ab;
  ventana(`<h2>${L`Abrir ${esc(ciudad(k))}`}</h2><form id="fab"><label>${L`Código que da la guía`}<input id="cab" maxlength="8" value="${esc(v.ab[k])}" autocomplete="off" autocapitalize="characters" placeholder="00-X"></label><div class="fila">${ya ? `<button type="button" data-a="cierraCiudad" data-k="${k}">${L`Cerrarla otra vez`}</button>` : ''}<button type="button" data-a="viajar">${L`Volver`}</button><button class="prim">${ya ? L`Guardar` : L`Abrir`}</button></div></form>`);
  $('#fab').onsubmit = e => { e.preventDefault(); c.viaje = { ...v, ab: { ...v.ab, [k]: $('#cab').value.trim().toUpperCase() } }; guarda(); pinta(); eligeDestino(c); };
}
function ventanaLlave(c, k) {
  const x = LLAVES.find(x => x[0] === k), v = viajeDe(c), vivos = c.investigadores.filter(i => !i.estado);
  ventana(`<h2>${nombreLlave(x)}</h2><form id="fll">${vivos.length ? `<div class="quien">${vivos.map(i => `<button type="button" data-a="daLlave" data-k="${k}" data-i="${i.id}" aria-pressed="${v.ll[k]?.i === i.id}">${esc(i.nombre)}</button>`).join('')}</div>` : ''}<label style="margin-top:14px">${L`Otro portador`}<input id="cll" maxlength="60" value="${esc(v.ll[k]?.i ? '' : v.ll[k]?.t)}" autocomplete="off" autocapitalize="words"></label><div class="fila">${portador(c, k) ? `<button type="button" data-a="daLlave" data-k="${k}">${L`Sin portador`}</button>` : ''}<button type="button" data-a="cierra">${L`Cancelar`}</button><button class="prim">${L`Guardar`}</button></div></form>`);
  document.activeElement?.blur(); $('#fll').onsubmit = e => { e.preventDefault(); const t = $('#cll').value.trim(); if (t) ponLlave(c, k, { i: '', t }); dlg.close(); };
}
const ponLlave = (c, k, x) => { const v = viajeDe(c), ll = { ...v.ll }; if (x) ll[k] = x; else delete ll[k]; c.viaje = { ...v, ll }; guarda(); pinta(); };
const ORDENES_VIAJE = {
  aViaje: (d, c) => { location.hash = `#/${c.id}/viaje`; },
  tiempo: (d, c) => { const l = ponTiempo(c, viajeDe(c).n + +d.d); guarda(); pinta(); avisaInformes(l); },
  casilla: (d, c) => { const n = viajeDe(c).n === +d.k ? +d.k - 1 : +d.k; let l; quita(L`Tiempo: ${n} de ${CASILLAS}`, () => { l = ponTiempo(c, n); }); avisaInformes(l); },
  letra: (d, c) => { const v = viajeDe(c);
    ventana(`<h2>${L`Añadir un símbolo`}</h2><p class="suave">${L`Para cuando la guía mande apuntar uno en una casilla. Al llegar a ella, se avisa de su informe.`}</p><form id="fle"><label>${L`Casilla`}<input id="cle" type="number" inputmode="numeric" min="1" max="${CASILLAS}" required value="${Math.min(CASILLAS, v.n + 1)}"></label><label>${L`Símbolo`}<select id="sle">${[...'αβγδεζηθικλμνξοπρστυφχψω'].map(s => `<option>${s}</option>`).join('')}</select></label>
      ${Object.keys(v.letras).length ? `<div class="lista">${Object.entries(v.letras).flatMap(([k, t]) => [...t].map(s => `<button type="button" data-a="borraLetra" data-k="${k}" data-i="${esc(s)}">${L`Quitar ${esc(s)} de la casilla ${k}`}</button>`)).join('')}</div>` : ''}<div class="fila"><button type="button" data-a="cierra">${L`Cancelar`}</button><button class="prim">${L`Añadir`}</button></div></form>`);
    document.activeElement?.blur(); $('#fle').onsubmit = e => { e.preventDefault(); const k = +$('#cle').value, s = $('#sle').value; if (!letrasEn(c, k).includes(s)) c.viaje = { ...v, letras: { ...v.letras, [k]: (v.letras[k] || '') + s } }; guarda(); dlg.close(); pinta(); }; },
  borraLetra: (d, c) => { const v = viajeDe(c), letras = { ...v.letras, [d.k]: v.letras[d.k].replace(d.i, '') }; if (!letras[d.k]) delete letras[d.k]; c.viaje = { ...v, letras }; guarda(); dlg.close(); pinta(); },
  viajar: (d, c) => eligeDestino(c), destino: (d, c) => ponDestino(c, d.k), abreCiudad: (d, c) => abreCiudad(c, d.k),
  cierraCiudad: (d, c) => { const v = viajeDe(c), ab = { ...v.ab }; delete ab[d.k]; c.viaje = { ...v, ab }; guarda(); pinta(); eligeDestino(c); },
  otroDestino: (d, c) => pide(L`Otro destino`, L`Nombre`, t => ponDestino(c, '', t)),
  cuesta: (d, c) => { const w = V.viaje; w[d.k] = Math.max(d.k === 'r' ? 1 : 0, Math.min(CASILLAS, w[d.k] + +d.d)); confirmaViaje(c); },
  viaja: (d, c) => { const { a, t, r, x } = V.viaje, antes = viajeDe(c).n, l = ponTiempo(c, antes + r + x), v = viajeDe(c), cod = codigo(c, a), pag = cod.match(/^\d+/)?.[0]; c.viaje = { ...v, v: [...v.v, { a, t, r, x, s: v.n - antes, d: Date.now() }] }; guarda(); pinta();
    ventana(`<h2>${esc(destino({ a, t }))}</h2>${informes(l)}<p>${pag ? (l.length ? L`Después, abrid la guía por la página ${pag}: archivo ${esc(cod)}.` : L`Abrid la guía por la página ${pag}: archivo ${esc(cod)}.`) : CIUDADES.get(a)?.borde === 'v' ? L`Aquí se juega la historia secundaria que hayáis elegido.` : L`Seguid lo que diga la guía.`}</p><div class="fila"><button class="prim" data-a="cierra">${L`Listo`}</button></div>`); $('main').scrollTop = 0; },
  borraViaje: (d, c) => quita(L`Viaje borrado, con su tiempo.`, () => { const v = viajeDe(c), x = v.v.at(-1); c.viaje = { ...v, v: v.v.slice(0, -1), n: Math.max(0, v.n - x.s) }; }),
  marcaLlave: (d, c) => viajeDe(c).ll[d.k] ? quita(L`Llave sin marcar.`, () => ponLlave(c, d.k)) : ponLlave(c, d.k, { i: '', t: '' }),
  llave: (d, c) => ventanaLlave(c, d.k),
  daLlave: (d, c) => { const i = c.investigadores.find(x => x.id === d.i); ponLlave(c, d.k, i ? { i: i.id, t: i.nombre } : { i: '', t: '' }); dlg.close(); },
};

// ---------- copias y papel ----------
function sanaViaje(x, m) { // m: identificadores viejos y nuevos
  const o = v => v && typeof v === 'object' ? v : {}, t = (v, n) => txt(v).slice(0, n);
  return { n: Math.min(CASILLAS, num(x.n)), letras: Object.fromEntries(Object.entries(o(x.letras)).filter(([k, v]) => +k >= 1 && +k <= CASILLAS && Number.isInteger(+k) && /^[α-ω]{1,5}$/.test(v))),
    v: lista(x.v).map(y => ({ a: CIUDADES.has(y.a) ? y.a : '', t: t(y.t, 60), r: Math.max(1, num(y.r)), x: num(y.x), s: num(y.s), d: +y.d || 0 })).filter(y => y.a || y.t),
    ab: Object.fromEntries(Object.entries(o(x.ab)).filter(([k]) => CIUDADES.get(k)?.borde === 'r').map(([k, v]) => [k, t(v, 8)])),
    ll: Object.fromEntries(LLAVES.filter(([k]) => o(x.ll)[k]).map(([k]) => [k, { i: m.get(x.ll[k].i) || '', t: t(x.ll[k].t, 60) }])) };
}
function hojaViaje(c, blanco) {
  if (!conViaje(c)) return ''; const v = blanco ? viajeDe({}) : viajeDe(c), d = blanco ? { ...c, viaje: v } : c;
  return `<div class="viaje"><div><h2>${L`Tiempo transcurrido`}</h2><table class="invs tiempo">${[0, 7, 14, 21, 28].map(f => `<tr>${[1, 2, 3, 4, 5, 6, 7].map(k => `<td><small>${f + k}</small>${f + k <= v.n ? '✕ ' : ''}${esc(letrasEn(d, f + k))}</td>`).join('')}</tr>`).join('')}</table></div>
    <div><h2>${L`Llaves`}</h2>${LLAVES.map(x => `<div class="l"><span class="c">${v.ll[x[0]] ? '×' : ''}</span>${nombreLlave(x)}${portador(d, x[0]) ? `: ${esc(portador(d, x[0]))}` : ''}</div>`).join('')}</div></div>
    <h2>${L`Viajes`}</h2>${blanco ? '<div class="l"></div>'.repeat(3) : `<p>${esc([ciudad(INICIO), ...v.v.map(x => destino(x) + (codigo(c, x.a) ? ` (${codigo(c, x.a)})` : ''))].join(' → '))}</p>`}`;
}
function cronicaViaje(c) {
  const v = viajeDe(c), ll = LLAVES.filter(([k]) => v.ll[k]); if (!conViaje(c) || (!v.v.length && !ll.length && !v.n)) return '';
  return `<section class="cap"><h2>${L`Viaje`}</h2><p class="meta">${L`Tiempo: ${v.n} de ${CASILLAS}`}</p>${v.v.length ? `<p>${esc([ciudad(INICIO), ...v.v.map(destino)].join(' → '))}</p>` : ''}${ll.length ? `<ul>${ll.map(x => `<li>${nombreLlave(x)}${portador(c, x[0]) ? `: ${esc(portador(c, x[0]))}` : ''}</li>`).join('')}</ul>` : ''}</section>`;
}
