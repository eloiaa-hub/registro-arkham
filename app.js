// Registro de campaña para el móvil: campañas, escenarios, investigadores, bolsa del caos y notas dictadas.
// Todo se guarda en este navegador (localStorage, clave arkham.registro) y no se envía a ningún sitio.
const CLAVE = 'arkham.registro', $ = s => document.querySelector(s), app = $('#app');
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// ---------- idioma ----------
// L`Quedan ${n}` da el texto en el idioma elegido (ver idiomas.js). Al cambiar de idioma se recarga la página.
const VOZ = { es: 'es-ES', en: 'en-GB', ca: 'ca-ES' }, IDIOMA = (() => {
  let g = ''; try { g = localStorage.getItem(CLAVE + '.idioma') || ''; } catch { /* sin almacén: el del navegador */ }
  const pide = location.search.slice(1); return VOZ[g] ? g : VOZ[pide] ? pide : (navigator.languages || []).map(l => l.slice(0, 2)).find(l => VOZ[l]) || (navigator.languages?.length ? 'en' : 'es');
})();
const TEXTOS = window.IDIOMAS?.[IDIOMA] || {};
function L(s, ...v) { const k = Array.isArray(s) ? s.join('{}') : s; let i = 0; return (TEXTOS[k] ?? k).replace(/\{\}/g, () => v[i++]); }
document.documentElement.lang = IDIOMA;
// Nombres oficiales: se guardan en el idioma en que se creó la campaña y se cambian con él
const EN = new Map(), ES = new Map();
if (window.NOMBRES_EN) {
  const pon = (es, en) => { es = es.replace(/^~/, ''); en = en.replace(/^~/, ''); EN.set(es, en); ES.set(en, es); }, regreso = (x, t) => x[0] === '~' ? x : x.replace(/^([^:]+: )?/, `$1${t} `);
  NOMBRES_EN.campanas.forEach((c, i) => { const es = CAMPANAS[i], a = es.e.split('|'), b = c.e.split('|'); pon(es.n, c.n); pon(`Regreso a ${es.n}`, `Return to ${c.n}`); a.forEach((x, k) => { pon(x, b[k]); pon(regreso(x, 'Regreso a'), regreso(b[k], 'Return to')); }); });
  NOMBRES_EN.partes.forEach(([es, en]) => pon(es, en));
  const b = NOMBRES_EN.sueltos.split('|'); SUELTOS.forEach((x, i) => pon(x, b[i]));
}
const aIngles = n => EN.get(n) || n, aEspanol = n => ES.get(n) || n, aIdioma = n => IDIOMA === 'en' ? aIngles(n) : n;
const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const lee = (k, si) => { try { return JSON.parse(localStorage.getItem(k)) || si; } catch { return si; } };
let D = lee(CLAVE, null) || { v: 1, campanas: [] };
let ICONOS = lee(CLAVE + '.iconos', {}); // iconos de los escenarios: archivo aparte que carga cada persona
const V = { para: 'camp', edita: '', busca: null, borrador: '' };

function guarda() {
  const c = actual(); if (c) c.tocada = Date.now();
  try { localStorage.setItem(CLAVE, JSON.stringify(D)); return true; } catch { aviso(L`No se ha podido guardar: el móvil no deja más sitio. Guarda una copia.`); return false; }
}
window.addEventListener('storage', e => { if (e.key === CLAVE && e.newValue) { D = JSON.parse(e.newValue); ponAlDia(); pinta(); } });
window.addEventListener('pageshow', e => { if (e.persisted) { D = lee(CLAVE, D); ponAlDia(); pinta(); } }); // al volver de bolsa.html, que puede haber cambiado las fichas

// ---------- piezas ----------
const TRAZO = {
  mic: '<rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5"/>', mas: '<circle cx="12" cy="5" r=".8"/><circle cx="12" cy="12" r=".8"/><circle cx="12" cy="19" r=".8"/>',
  atras: '<path d="M15 5l-7 7 7 7"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7"/>', tacha: '<path d="M4 12h16M8 7.5c.6-1.7 2-2.5 4-2.500s3.6 1 4 2.500M8 16.500c.5 1.7 2 2.5 4 2.500s3.8-1 4-3"/>', lapiz: '<path d="M5 19l1-4L16.500 4.500l3 3L9 18z"/><path d="M14 7l3 3"/>', lupa: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>',
  notas: '<path d="M5 3.500h11l3 3v14H5zM8.5 9.500h7M8.5 13h7M8.5 16.500h4"/>', esc: '<path d="M4 5.500l5.5-2 5 2 5.5-2v15l-5.5 2-5-2-5.5 2zM9.5 3.500v15M14.5 5.500v15"/>', inv: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.500c.5-4.5 3.5-6.5 7.5-6.500s7 2 7.5 6.5"/>', bolsa: '<path d="M8.5 8C4 12 4 20.5 8 20.500h8c4 0 4-8.5-.5-12.500zM8.5 8h7M9 8L7 3.500h10L15 8"/>',
  guarda: '<path d="M4 4h13l3 3v13H4zM8 4v5h7V4M7.5 20v-6.500h9V20"/>',
  movil: '<rect x="8" y="4" width="8" height="16" rx="1.500"/><path d="M4.500 8v8M1.800 10v4M19.500 8v8M22.200 10v4"/>',
  recuerdo: '<path d="M12 3l2.200 6.300L20.500 12l-6.300 2.700L12 21l-2.200-6.300L3.500 12l6.300-2.700z"/>',
  valle: '<path d="M12 3.500v2M4.500 7l1.500 1.500M19.500 7L18 8.500M7.500 14a4.500 4.500 0 0 1 9 0M2.500 14h19M6 17.500h12M9 21h6"/>',
  ciudad: '<path d="M3 20.500h18M5 20.500l2.500-9 3 2.500 2-10.500 3 8 1.500-2 2.500 11M10.500 20.500v-3.500h3v3.500"/>',
  viaje: '<circle cx="12" cy="12" r="8.500"/><path d="M15.800 8.200l-2.300 5.300-5.300 2.300 2.300-5.300z"/>',
  borra: '<path d="M5 7h14M9.5 7V4.500h5V7M7 7l1 13h8l1-13"/>',
};
const ico = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${TRAZO[n]}</svg>`;
const boton = (a, n, t, x = '') => `<button class="ico" data-a="${a}" aria-label="${t}" title="${t}" ${x}>${ico(n)}</button>`;
const FICHAS = [['+1', 'mas1'], ['0', '0'], ['−1', 'menos1'], ['−2', 'menos2'], ['−3', 'menos3'], ['−4', 'menos4'], ['−5', 'menos5'], ['−6', 'menos6'], ['−7', 'menos7'], ['−8', 'menos8'], ['Cráneo', 'craneo'], ['Sectario', 'sectario'], ['Tablilla', 'tablilla'], ['Primigenio', 'primigenio'], ['Fallo automático', 'fallo'], ['Símbolo arcano', 'arcano'], ['Bendición', 'bendicion'], ['Maldición', 'maldicion'], ['Escarcha', 'escarcha'], ['Sangre', 'sangre']]; // nombre y dibujo, en fichas/
const SIMBOLOS = FICHAS.slice(10, 14); // valen lo que diga la carta de cada escenario; se apunta en la bolsa (bolsa.js) y se guarda en el escenario, en «simb»
const CLASES = { guardian: [L`Guardián`, 'q', '#485870'], buscador: [L`Buscador`, 'e', '#a3682e'], rebelde: [L`Rebelde`, 't', '#3e6648'], mistico: [L`Místico`, 'w', '#7a405a'], superviviente: [L`Superviviente`, 'r', '#9e3c36'], neutral: [L`Neutral`, 'h', '#6d6460'] }; // nombre, letra de SimbolosArkham.ttf y color
const ESTADOS = [L`En juego`, L`Muerto`, L`Loco`, L`Retirado`], DIFICULTAD = [L`Fácil`, L`Normal`, L`Difícil`, L`Experto`];

const ruta = () => location.hash.replace(/^#\/?/, '').split('/');
const actual = () => D.campanas.find(c => c.id === ruta()[0]);
const escActual = c => c.escenarios.find(e => e.id === c.ahora) || c.escenarios.find(e => !e.hecho && !e.int) || null;
const nombreCorto = e => e.nombre.replace(/^((Interlud(?:io|e) )?[IVX\d]+(-[AB])?): /, '');
const clave = t => nombreCorto({ nombre: t }).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const icono = e => { const k = clave(aEspanol(e.nombre)), u = ICONOS[k] || ICONOS[k.replace(/^regreso a /, '')] || iconoMesa(conjuntoDe(e)); return u ? `<img class="simbolo" src="${esc(u)}" alt="">` : ''; };
const deLinea = l => ({ id: nuevoId(), nombre: l.replace(/^~\s*/, ''), int: l[0] === '~' });
const esDe = (c, r) => typeof r === 'function' ? r(c) : r.test(c.oficial || aEspanol(c.nombre));
// Secciones propias del registro de algunas campañas: notas con la clave de la sección en lugar del escenario. Con esc, van dentro de ese escenario
// Con t, comparten ese título; con si, solo salen cuando se cumple o si ya hay notas en ellas
const SECCIONES = [[/noche de la fanática/i, [{ esc: '', l: [['interrogados', L`Sectarios que interrogamos`], ['escaparon', L`Sectarios que escaparon`]] }]],
  [/legado de dunwich/i, [{ esc: '', l: [['sacrificados', L`Sacrificados a Yog-Sothoth`]] }]],
  [/camino a carcosa/i, [{ esc: '', l: [['entrevistados', L`VIP interrogados`], ['vipmuertos', L`VIP muertos`]] }]],
  [/c[ií]rculo roto/i, [{ esc: '', l: [['recuerdos', L`Recuerdos descubiertos`]] }, { esc: '', t: L`Personas desaparecidas`, l: [['gavriella', 'Gavriella Mizrah'], ['jerome', 'Jerome Davids'], ['penny', 'Penny White'], ['valentino', 'Valentino Rivas']] }]],
  [/ciudad sumergida/i, [{ esc: 'La perdición de Arkham, parte I', si: enPerdicion, l: [['barrios', L`Barrios inundados`]] }]],
  [/conspiración de innsmouth/i, [{ esc: '', l: [['recobrados', L`Recuerdos recuperados`]] }]],
  [/confines de la tierra/i, [{ esc: 'Hielo y muerte', l: [['lugares', L`Lugares revelados`], ['recogidos', L`Suministros recuperados`]] }, { esc: 'Espejismo letal', l: [['descubiertos', IDIOMA === 'en' ? 'Memories Discovered' : L`Recuerdos descubiertos`], ['desterrados', L`Recuerdos desterrados`]] }, { esc: 'El corazón de la locura', l: [['colocados', L`Sellos colocados`], ['recuperados', L`Sellos recuperados`]] }]],
  [/valle de la cicuta/i, [{ esc: '', l: VECINOS.map(x => [x[0], enIdioma(x)]) }]],
  [tiene(ABISMO), [{ esc: ABISMO, l: [['agentes', L`Agentes de la Hermandad que escaparon`], ['atrapados', L`Atrapados por el Abismo`]] }]],
  [tiene(FORTUNA), [{ esc: FORTUNA, l: [['escondido', L`Escondido para el golpe`]] }]]]; // los vecinos del valle se ven y se rellenan en la pestaña «Valle»
const propias = c => (c?.secs || []).map(x => [x.id, x.t]); // las que añade cada persona, con el nombre que quiera: c.secs = [{ id, t }]
const gruposSec = c => [...SECCIONES.filter(([r, g]) => esDe(c, r) || g.some(x => x.l.some(([k]) => c.notas.some(n => n.esc === k)))).flatMap(x => x[1]).filter(g => !g.si || g.si(c) || g.l.some(([k]) => c.notas.some(n => n.esc === k))), ...(propias(c).length ? [{ esc: '', l: propias(c) }] : [])];
const seccionesDe = c => gruposSec(c).flatMap(g => g.l), tituloSec = (c, k) => [...SECCIONES.flatMap(x => x[1]).flatMap(g => g.l), ...propias(c)].find(x => x[0] === k)?.[1];
const grupoDe = (c, e) => gruposSec(c).find(g => g.esc && llamado(e, [].concat(g.esc))), sueltasDe = c => gruposSec(c).filter(g => !c.escenarios.some(e => grupoDe(c, e) === g));
const largoSec = (c, [k, t]) => { const g = gruposSec(c).find(g => g.t && g.l.some(x => x[0] === k)); return g ? `${g.t}: ${t}` : t; }; // fuera de su grupo, con el título delante
const cortoSec = ([k, t]) => ['recuerdos', 'recobrados'].includes(k) ? (k === 'recobrados' && IDIOMA === 'en' ? 'Memories' : L`Recuerdos`) : k === 'sacrificados' ? L`Sacrificados` : t;
const notasDe = (c, id) => c.notas.filter(n => (n.esc || '') === id);
// Las notas de campaña: todo lo que no va en una sección. Las que se apuntaron solo para un escenario (antes se podía) siguen aquí, con su nombre al lado; en todas, n.en dice qué se jugaba y con eso las reparte la crónica
const notasCamp = c => c.notas.filter(n => !tituloSec(c, n.esc)), delEsc = (c, n) => { const e = n.esc && c.escenarios.find(e => e.id === n.esc); return e ? nombreCorto(e) : ''; };
const investigador = nombre => ({ id: nuevoId(), nombre, clase: '', jugador: '', xp: 0, mov: [], fisico: 0, mental: 0, estado: 0, mazo: '', historia: '', cartas: [], estadoEsc: '' });

// ---------- experiencia ----------
// Cada investigador lleva sus movimientos: mov = [{id, tipo, esc, n, txt}], con n en negativo si se gasta o se pierde. xp es siempre su suma.
// tipo: 'esc' (repartida en un escenario), 'gasto', 'extra' o 'previa' (la que ya había antes de tener historial).
const suma = l => l.reduce((a, m) => a + m.n, 0), signo = n => n < 0 ? `−${-n}` : `+${n}`, saldo = n => n < 0 ? `−${-n}` : `${n}`;
const cuentas = l => { const g = -suma(l.filter(m => m.tipo === 'gasto')); return { gastada: g, ganada: suma(l) + g }; };
const cuadra = i => { i.xp = suma(i.mov); };
function conMov(i) { i.mov ||= []; const d = (i.xp || 0) - suma(i.mov); if (d) i.mov.push({ id: nuevoId(), tipo: 'previa', esc: '', n: d, txt: '' }); return i; } // campañas y copias de antes del historial
// c.nom: cuántos NOMBRES ha recibido ya la campaña (9 antes de que se contaran), para no devolver los que se han quitado a mano
function nombresAlDia(c) { for (const n of NOMBRES.slice(c.nom ?? 9)) if (!c.nombres.includes(n)) c.nombres.push(n); c.nom = NOMBRES.length; return c; }
function ponAlDia() { for (const k of ['fanmade', 'campFan', 'escFan']) D[k] ||= []; D.campanas.forEach(c => nombresAlDia(c).investigadores.forEach(i => { conMov(i); i.cartas ||= []; })); }
ponAlDia();
const queEs = m => m.txt || { esc: L`Experiencia del escenario`, gasto: L`Gasto`, extra: m.n < 0 ? L`Perdida` : L`PEX ganados`, previa: L`Apuntada antes del historial` }[m.tipo];
function historial(c, i) { // por escenarios, en su orden, con lo que queda después de cada uno
  let queda = 0; return [{ id: '', nombre: L`Sin escenario` }, ...c.escenarios].map(e => ({ e, l: i.mov.filter(m => m.esc === e.id) })).filter(g => g.l.length).map(g => ({ ...g, ...cuentas(g.l), queda: queda += suma(g.l) }));
}
// Cartas de historia: [{id, tipo, nombre, esc}], con esc = escenario en que se ganó o se perdió. Las dos primeras están en el mazo.
const CARTAS = { apoyo: L`Apoyo`, debilidad: L`Debilidad`, eliminada: L`Eliminada del mazo`, exiliada: L`Exiliada` };
const enMazo = i => i.cartas.filter(x => x.tipo === 'apoyo' || x.tipo === 'debilidad'), fueraMazo = i => i.cartas.filter(x => !enMazo(i).includes(x));
const nombreEsc = (c, id) => { const e = c.escenarios.find(x => x.id === id); return e ? nombreCorto(e) : ''; };
// Quién jugó un escenario: lo que se marcó o, si no se ha marcado, quien no hubiera caído antes
function jugaron(c, e) {
  if (e.jug) return c.investigadores.filter(i => e.jug.includes(i.id)); const n = c.escenarios.indexOf(e);
  return c.investigadores.filter(i => !i.estado || (i.estadoEsc && c.escenarios.findIndex(x => x.id === i.estadoEsc) >= n));
}
const ultimoJugado = c => c.escenarios.findLast(e => e.hecho || e.sumada)?.id || '';

let relojAviso;
function aviso(t, deshacer) {
  const a = $('#aviso'); clearTimeout(relojAviso); (dlg.open ? dlg : document.body).append(a); /* con una ventana abierta, encima de ella */ a.textContent = t; a.hidden = false;
  if (deshacer) { const b = document.createElement('button'); b.textContent = L`Deshacer`; b.onclick = () => { a.hidden = true; deshacer(); }; a.append(b); }
  relojAviso = setTimeout(() => a.hidden = true, deshacer ? 8000 : 4500);
}
function quita(t, f) { const antes = JSON.stringify(D); f(); guarda(); pinta(); aviso(t, () => { D = JSON.parse(antes); guarda(); pinta(); }); } // lo que se borra se puede recuperar

// ---------- pantallas ----------
// Marca de agua del papel: el icono de la campaña oficial o el del escenario suelto (MARCAS, en campanas.js)
const marca = c => { const n = c.fan ? '' : c.oficial || aEspanol(c.nombre); return Object.hasOwn(MARCAS, n) ? MARCAS[n] : ''; };
const urlMarca = k => `--marca:url(iconos-ffg/siluetas/${k}.webp)`;
// Papel oscuro y pantalla encendida (vista.js), en los dos menús
const ajustes = () => `<button class="uno" data-a="vista" data-k="oscuro" aria-pressed="${Vista.oscuro}"><span>${L`Papel oscuro`}</span>${Vista.oscuro ? ico('ok') : ''}</button>${esAndroid || esIOS ? `<button class="uno" data-a="vista" data-k="teclado" aria-pressed="${Vista.teclado}"><span>${L`Dictar con el teclado, sin pitidos`}</span>${Vista.teclado ? ico('ok') : ''}</button>` : ''}${Vista.puede ? `<button class="uno" data-a="vista" data-k="despierta" aria-pressed="${Vista.despierta}"><span>${L`Pantalla siempre encendida`} <small>${L`gasta más batería`}</small></span>${Vista.despierta ? ico('ok') : ''}</button>` : ''}`;
function pinta() {
  const [id, tab = 'notas', sub, mas] = ruta(), c = actual(); if (id && !c) { location.replace('#/'); return; }
  const m = $('main'), y = m?.dataset.r === location.hash ? m.scrollTop : 0;
  const p = !c ? inicio() : sub && tab === 'esc' ? (mas === 'antes' ? antes : escenario)(c, sub) : { notas, esc: escenarios, inv: investigadores, bolsa, ...(conViaje(c) ? { viaje } : conValle(c) ? { valle } : conCiudad(c) ? { ciudad: pantallaCiudad } : {}) }[tab]?.(c) || notas(c);
  const nav = c ? `<nav${conViaje(c) || conValle(c) || conCiudad(c) ? ' class="cinco"' : ''}>${[['notas', L`Notas`], ...(conViaje(c) ? [['viaje', L`Viaje`]] : conValle(c) ? [['valle', L`Valle`]] : conCiudad(c) ? [['ciudad', 'R’lyeh']] : []), ['esc', L`Escenarios`], ['inv', L`Investigadores`], ['bolsa', L`Bolsa`]].map(([k, t]) => `<a href="#/${c.id}/${k}" class="${k === tab ? 'on' : ''}"${k === tab ? ' aria-current="page"' : ''}>${ico(k)}${t}</a>`).join('')}</nav>` : '';
  app.innerHTML = `<header>${c ? `<a class="ico" href="${mas ? `#/${c.id}/esc/${sub}` : sub ? `#/${c.id}/esc` : '#/'}" aria-label="${L`Volver`}" style="color:inherit">${ico('atras')}</a>` : ''}<h1${c ? ' class="largo"' : ''}>${esc(c ? c.nombre : L`Registro de campaña`)}</h1>${D.campanas.length ? boton('guardar', 'guarda', c ? L`Guardar una copia` : L`Guardar una copia de todo`) : ''}${c && tab === 'notas' ? boton('busca', 'lupa', L`Buscar en las notas`) : ''}${boton(c ? 'menu' : 'menuInicio', 'mas', L`Más opciones`)}</header>
    <main class="${c ? 'papel' : ''}"${c && marca(c) ? ` style="${urlMarca(marca(c))}"` : ''} data-r="${esc(location.hash)}">${p}</main>${c && (tab === 'notas' && V.busca == null || (tab === 'valle' && V.vecino && conValle(c))) ? redactor(c, tab === 'valle' && V.vecino) : ''}${nav}`;
  $('main').scrollTop = y; document.title = c ? c.nombre : L`Registro de campaña`;
}
// El navegador solo ofrece instalar a veces: nunca en iPhone, ni si ya está instalada o se dijo que no. El botón sale siempre, menos en la aplicación ya instalada
let instalar = null, instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function comoInstalar() {
  const android = `<p><b>Android:</b> ${L`en Chrome, abre el menú ⋮ de arriba y elige «Añadir a pantalla de inicio» o «Instalar aplicación».`}</p>`;
  const iphone = `<p><b>iPhone:</b> ${L`en Safari, pulsa Compartir y «Añadir a pantalla de inicio». Hazlo antes de empezar: la aplicación instalada no ve lo que apuntaste en Safari. Si ya tenías algo, guarda una copia y ábrela en ella.`}</p>`;
  ventana(`<h2>${L`Instalar en el móvil`}</h2>${esAndroid ? android : esIOS ? iphone : `<p>${L`Abre esta dirección en el móvil:`}<br><b style="overflow-wrap:anywhere">${esc(location.origin + location.pathname)}</b></p>${android}${iphone}`}<p class="suave">${L`Si ya la tienes instalada, ábrela desde su icono, en la pantalla de inicio o entre tus aplicaciones.`}</p><div class="fila"><button data-a="cierra">${L`Cerrar`}</button></div>`);
}
function inicio() {
  const l = [...D.campanas].sort((a, b) => b.tocada - a.tocada);
  return `<img class="sello" src="icono-192.png" alt="">${l.map(c => { const e = escActual(c), n = c.escenarios.filter(x => !x.int); const h = n.filter(x => x.hecho).length, k = marca(c); return `<a class="camp" href="#/${c.id}">${k ? `<i class="emblema" style="${urlMarca(k)}"></i>` : `<i class="emblema sin">${ico('esc')}</i>`}<div><h2>${esc(c.nombre)}</h2><i class="avance"><i style="width:${n.length ? Math.round(h / n.length * 100) : 0}%"></i></i><span>${c.fan ? 'Fanmade · ' : ''}${L`${h} de ${n.length} escenarios`}${e ? ` · ${L`ahora: ${esc(nombreCorto(e))}`}` : ''}${c.sinCopia ? `<br>${L`Falta guardar una copia`}` : ''}</span></div></a>`; }).join('') || `<h2 style="font-size:2.2rem;margin:12px 0 10px;color:#f3e8cb">${L`Lo que pasó, dicho en voz alta`}</h2><p>${L`Elige tu campaña y dicta las notas durante la partida. Se guardan en este móvil y también funciona sin internet.`}</p>`}
    <button class="prim" data-a="nueva" style="width:100%;min-height:56px;margin-top:6px">${L`Nueva campaña`}</button>
    <a class="suelta" href="bolsa.html"><img src="bolsas/${/^[a-z]+$/.test(lee(CLAVE + '.bolsa', {}).diseno || '') ? lee(CLAVE + '.bolsa', {}).diseno : 'granate'}.webp" onerror="this.onerror = null; this.src = 'bolsas/granate.webp'" alt="" width="84" height="84"><span><b>${L`Bolsa del caos`}</b>${L`Para sacar fichas sin campaña, si la mesa se ha olvidado la suya.`}</span></a>
    <a class="suelta fuera" href="https://arkhammanager.com/" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.500" r="3"/><path d="M6.500 19.500c0-3.500 2.400-5.500 5.500-5.500s5.500 2 5.500 5.500"/><circle cx="4.800" cy="10" r="2.200"/><circle cx="19.200" cy="10" r="2.200"/><path d="M1.500 18c0-2.300 1.200-3.700 3.300-3.900M22.500 18c0-2.300-1.200-3.700-3.300-3.900"/></svg><span><b>${L`Gestor de eventos multijugador`}</b>${L`Arkham Manager, de Los Archivos de Arkham. Se abre aparte y necesita conexión.`}</span></a>
    <div class="fila pie">${!instalada ? `<button data-a="instala">${L`Instalar en el móvil`}</button>` : ''}<button data-a="abre">${L`Abrir una copia`}</button><a class="bot" href="ayuda.html">${L`Cómo funciona`}</a></div>
    <div class="autor"><img src="castello-tenebros.webp" alt="" width="480" height="518"><div><p>${L`Lleva el <b>registro</b> de la partida con la voz y agita ${`<span class="agita" role="img" aria-label="${L`el móvil`}">${ico('movil')}</span>`} para sacar las fichas del <b>caos</b>.`}</p><p>${L`Un programa de ${'<b>Castelló Tenebrós</b>'} para la comunidad.`}</p></div></div>
    <p class="suave" style="margin-top:18px">${L`Proyecto de aficionados, gratuito, sin relación con Fantasy Flight Games ni Asmodee.`} ${L`Los iconos de campañas, escenarios y conjuntos de encuentros son © de Fantasy Flight Games.`}</p>
    <div class="idiomas">${Object.entries({ es: 'Español', ca: 'Valencià', en: 'English' }).map(([k, n]) => `<button data-a="idioma" data-k="${k}" lang="${k}" aria-pressed="${k === IDIOMA}">${n}</button>`).join('')}</div>`;
}
const aSecciones = (c, n) => { const l = seccionesDe(c); return l.length > 1 ? boton('secciones', 'recuerdo', L`Pasar a otra sección`, `data-n="${n.id}"`) : l.length && l[0][0] !== n.esc ? boton('aSeccion', 'recuerdo', L`Pasar a ${esc(l[0][1])}`, `data-n="${n.id}" data-k="${l[0][0]}"`) : ''; };
const filaNota = n => V.edita === n.id
  ? `<li><textarea class="edita${oye?.id === n.id ? ' oye' : ''}" id="edita" data-n="${n.id}" rows="1" enterkeyhint="done" aria-label="${L`Corregir la nota`}">${esc(n.texto)}</textarea>${tituloSec(actual(), n.esc) ? boton('mueveNota', 'notas', L`Pasar a notas de campaña`, `data-n="${n.id}"`) : ''}${aSecciones(actual(), n)}${boton('borraNota', 'borra', L`Borrar la nota`, `data-n="${n.id}"`)}${boton('finEdita', 'ok', L`Listo`)}</li>`
  : `<li class="${n.tachada ? 'tach' : ''}"><button class="txt" data-a="edita" data-n="${n.id}">${esc(n.texto)}${delEsc(actual(), n) ? ` <small class="suave de">· ${esc(delEsc(actual(), n))}</small>` : ''}</button>${boton('tacha', 'tacha', n.tachada ? L`Quitar el tachado` : L`Tachar`, `data-n="${n.id}" aria-pressed="${!!n.tachada}"`)}</li>`;
const listaNotas = l => `<ul class="notas">${l.map(filaNota).join('')}</ul>`;
// ---------- contadores propios de algunas campañas ----------
// Duda y Convicción, enfrentadas porque la campaña pregunta de cuál hay más; los demás son marcas sueltas. Se guardan en c.cont.
const CONTADORES = [[/era olvidada/i, [['yig', L`Furia de Yig`]]], [/camino a carcosa/i, [['duda', L`Duda`], ['conviccion', L`Convicción`], ['extranjero', L`Persiguiendo al Extranjero`]]], [/devoradores de sueños/i, [['kadath', L`Pruebas de Kadath`], ['puente', L`Peldaños del puente`]]]];
const contadoresDe = c => CONTADORES.find(([r]) => esDe(c, r))?.[1] || [];
const MASCARA = '<svg class="mascara" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 2C7 2 4 4.500 4 9c0 6 3.800 13 8 13s8-7 8-13c0-4.500-3-7-8-7zM6.300 9.800c1.500-1.900 3.700-1.600 4.700.7-1.700 1.300-3.700 1-4.700-.7zM17.700 9.800c-1.500-1.900-3.700-1.600-4.700.7 1.700 1.300 3.700 1 4.700-.7zM9 16c2 .9 4 .9 6 0-1 2.200-5 2.200-6 0z"/></svg>';
const cuenta = (c, k) => c.cont?.[k] || 0;
const gana = c => Math.sign(cuenta(c, 'duda') - cuenta(c, 'conviccion')); // 1 si hay más Duda, −1 si hay más Convicción
const masMenos = (k, t, n, d) => `<button data-a="cont" data-k="${k}" data-d="${d}" aria-label="${d > 0 ? L`Sumar 1 a ${t}` : L`Quitar 1 de ${t}`}"${d < 0 && !n ? ' disabled' : ''}>${d > 0 ? '+' : '−'}</button>`;
const seccion = (c, h) => ([k, t]) => `<h${h} class="rec">${esc(t)}${propias(c).some(x => x[0] === k) ? boton('editaSec', 'mas', L`Cambiar la sección`, `data-k="${k}"`) : ''}</h${h}>${notasDe(c, k).length ? listaNotas(notasDe(c, k)) : `<p class="suave">${seccionesDe(c).length > 1 ? L`Nada apuntado.` : L`Para apuntar aquí, elige «${esc(cortoSec([k, t]))}» antes de escribir o dictar.`}</p>`}`;
// Listas para tachar en un escenario: lo tachado se guarda en él, en tach = { clave: true }
const TACHABLES = { 'la desaparicion de elina harper': [[L`Sospechosos`, [['marsh', 'Barnabas Marsh'], ['burnham', 'Brian Burnham'], ['little', 'Joyce Little'], ['gilman', 'Othera Gilman'], ['friendly', 'Robert Friendly'], ['allen', 'Zadok Allen']]],
  [L`Escondites`, [['matasanos', L`Callejón de Matasanos`], ['carcel', L`Cárcel de Innsmouth`], ['water', L`La casa de Water Street`], ['green', 'New Church Green'], ['orden', L`Orden Esotérica de Dagón`], ['suburbios', L`Suburbios ribereños`]]]] };
const tachables = e => TACHABLES[clave(aEspanol(e.nombre))] || [];
const listasTacha = e => tachables(e).map(([t, l]) => { const n = l.filter(([k]) => !e.tach?.[k]).length; return `<h4 class="rec">${t} <small>${n === 1 ? L`queda 1` : L`quedan ${n}`}</small></h4><div class="tachar">${l.map(([k, x]) => `<button data-a="descarta" data-i="${e.id}" data-k="${k}" data-d="1" aria-pressed="${!!e.tach?.[k]}">${x}</button>`).join('')}</div>`; }).join('');
// ---------- artefactos de La ciudad sumergida ----------
// c.art = { artefacto: 1 si se ha obtenido, 2 si además se ha tachado después }
const ARTEFACTOS = [['nodo', L`Nodo de la barrera`], ['garra', L`Garra de obsidiana`], ['fragmento', L`Fragmento de Y’ch’lecht`], ['tablilla', L`Tablilla de marea`], ['mascara', L`“Máscara” macabra`], ['horror', L`Horror de arcilla`]]; // el último solo sale al llegar a su escenario
const arte = (c, k) => c.art?.[k] || 0, artesDe = c => ARTEFACTOS.filter(([k]) => k !== 'horror' || arte(c, k) || enPerdicion(c));
const artefactos = c => `<h3 class="rec">${L`Artefactos obtenidos`} <small>${L`${artesDe(c).filter(([k]) => arte(c, k)).length} de ${artesDe(c).length}`}</small></h3><ul class="llaves artes">${artesDe(c).map(([k, t]) => { const n = arte(c, k); return `<li class="${n === 2 ? 'tach' : ''}"><button class="marca" data-a="artefacto" data-k="${k}" aria-pressed="${!!n}" aria-label="${t}">${n ? '✕' : ''}</button><button class="lleva" data-a="artefacto" data-k="${k}" data-i="t">${t}</button>${n ? boton('tachaArte', 'tacha', n === 2 ? L`Quitar el tachado` : L`Tachar`, `data-k="${k}" aria-pressed="${n === 2}"`) : ''}</li>`; }).join('')}</ul>`;
function contadores(c) {
  const l = contadoresDe(c); if (!l.length) return '';
  const marca = ([k, t], dentro) => `<div class="persigue"><span role="img" aria-label="${t}">${dentro}</span>${masMenos(k, t, cuenta(c, k), -1)}<output>${cuenta(c, k)}</output>${masMenos(k, t, cuenta(c, k), 1)}</div>`;
  if (l[0][0] !== 'duda') return l.map(x => marca(x, x[1])).join('');
  const g = gana(c), lado = (k, t, si, dentro) => `<div class="lado${si ? ' gana' : ''}">${dentro ? `<b role="img" aria-label="${t}">${dentro}</b>` : `<b>${t}</b>`}<div>${masMenos(k, t, cuenta(c, k), -1)}<output>${cuenta(c, k)}</output>${masMenos(k, t, cuenta(c, k), 1)}</div></div>`;
  return `<section class="duelo">${lado('duda', L`Duda`, g > 0)}${lado('conviccion', L`Convicción`, g < 0)}${lado(...l[2], false, L`Persiguiendo a ${MASCARA}`)}<p>${g > 0 ? L`Hay más Duda que Convicción` : g < 0 ? L`Hay más Convicción que Duda` : L`Duda y Convicción, empatadas`}</p></section>`;
}
// ---------- suministros de La era olvidada ----------
// Se compran dos veces: al empezar la campaña y tras el segundo escenario. En cada investigador, sum = { c: [primera, segunda], aj, pt }:
// c es lo comprado cada vez, aj lo que se ha usado o ganado después y pt lo que se ha cambiado a mano en los puntos de cada compra.
const SUMINISTROS = [ // clave, nombre, puntos, si se puede llevar más de uno y en qué compras sale
  ['provisiones', L`Provisiones`, 1, 1, '01'], ['medicinas', L`Medicinas`, 2, 1, '01'], ['gasolina', L`Gasolina`, 1, 1, '1'], ['cuerda', L`Cuerda`, 3, 0, '0'], ['manta', L`Manta`, 2, 0, '01'], ['cantimplora', L`Cantimplora`, 2, 0, '01'], ['antorchas', L`Antorchas`, 3, 0, '0'],
  ['brujula', L`Brújula`, 2, 0, '01'], ['mapa', L`Mapa`, 3, 0, '0'], ['prismaticos', L`Prismáticos`, 2, 0, '01'], ['tiza', L`Tiza`, 2, 0, '01'], ['colgante', L`Colgante`, 1, 0, '0'], ['navaja', L`Navaja`, 2, 0, '1'], ['pico', L`Pico`, 2, 0, '1']];
const PUNTOS = [[10, 7, 5, 4], [8, 5, 4, 3]]; // por compra y número de investigadores
const conSum = c => esDe(c, /era olvidada/i), sumDe = i => i.sum || { c: [{}, {}], aj: {}, pt: [0, 0] };
const comprado = (i, k) => (sumDe(i).c[0][k] || 0) + (sumDe(i).c[1][k] || 0), lleva = (i, k) => Math.max(0, comprado(i, k) + (sumDe(i).aj[k] || 0));
const puntos = (c, i, v) => Math.max(0, PUNTOS[v][Math.max(1, Math.min(4, c.investigadores.filter(x => !x.estado).length)) - 1] + sumDe(i).pt[v]);
const quedanPuntos = (c, i, v) => puntos(c, i, v) - SUMINISTROS.reduce((a, [k, , p]) => a + p * (sumDe(i).c[v][k] || 0), 0);
const listaSum = i => SUMINISTROS.filter(([k]) => lleva(i, k)).map(([k, t]) => t + (lleva(i, k) > 1 ? ` ×${lleva(i, k)}` : '')).join(', ');
function suministros(c, i) { // en la ficha del investigador
  if (!conSum(c)) return '';
  const l = SUMINISTROS.filter(([k]) => comprado(i, k));
  return `<div class="sum"><h3>${L`Suministros`}</h3>${l.map(([k, t]) => `<div class="pasos${lleva(i, k) ? '' : ' usado'}"><span>${t}</span><span class="paso"><button data-a="usaSum" data-k="${k}" data-i="${i.id}" data-d="-1" aria-label="${L`Quitar 1 de ${t}`}"${lleva(i, k) ? '' : ' disabled'}>−</button><b>${lleva(i, k)}</b><button data-a="usaSum" data-k="${k}" data-i="${i.id}" data-d="1" aria-label="${L`Sumar 1 a ${t}`}">+</button></span></div>`).join('') || `<p class="suave">${L`Todavía no lleva ninguno.`}</p>`}<button class="mas" data-a="compras" data-i="${i.id}" data-k="${V.compra || 0}">${L`Elegir suministros`}</button></div>`;
}
function resumenSum(c) { // en las notas: quién lleva cada cosa
  if (!conSum(c)) return '';
  return `<h3 class="rec">${L`Suministros`}</h3>${c.investigadores.filter(i => !i.estado).map(i => `<button class="lleva" data-a="compras" data-i="${i.id}" data-k="${V.compra || 0}"><b>${esc(i.nombre)}</b><span>${listaSum(i) || L`Todavía no lleva ninguno.`}</span></button>`).join('') || `<p class="suave">${L`Añade antes a quien juega, en «Investigadores».`}</p>`}`;
}
function compras(c, i, v) {
  const y = dlg.open && dlg.querySelector('.compra') ? dlg.scrollTop : 0, q = quedanPuntos(c, i, v), t = puntos(c, i, v), ya = sumDe(i).c; V.compra = v;
  const punto = (d, t) => `<button data-a="puntosSum" data-i="${i.id}" data-k="${v}" data-d="${d}" aria-label="${t}">${d > 0 ? '+' : '−'}</button>`;
  ventana(`<h2>${L`Suministros de ${esc(i.nombre)}`}</h2><div class="para">${[L`Al empezar`, L`Segunda compra`].map((t, k) => `<button data-a="compras" data-i="${i.id}" data-k="${k}" class="${k === v ? 'on' : ''}" aria-pressed="${k === v}">${t}</button>`).join('')}</div>
    <div class="pasos compra"><span>${q < 0 ? L`Te pasas de los ${t} puntos` : L`Quedan ${`<b>${q}</b>`} de ${t} puntos`}</span><span class="paso">${punto(-1, L`Un punto menos para gastar`)}${punto(1, L`Un punto más para gastar`)}</span></div>
    ${SUMINISTROS.filter(x => x[4].includes(v)).map(([k, t, p, varios]) => { const n = ya[v][k] || 0, otra = !varios && ya[1 - v][k], caro = p > q, coste = p > 1 ? L`${p} puntos` : L`1 punto`;
      return varios ? `<div class="pasos"><span>${t} <small>${coste}</small></span><span class="paso"><button data-a="compraSum" data-k="${k}" data-i="${i.id}" data-d="-1" aria-label="${L`Quitar 1 de ${t}`}"${n ? '' : ' disabled'}>−</button><b>${n}</b><button data-a="compraSum" data-k="${k}" data-i="${i.id}" data-d="1" aria-label="${L`Sumar 1 a ${t}`}"${caro ? ' disabled' : ''}>+</button></span></div>`
        : `<button class="uno" data-a="compraSum" data-k="${k}" data-i="${i.id}" data-d="${n ? -1 : 1}" aria-pressed="${!!n}"${otra || (!n && caro) ? ' disabled' : ''}><span>${t} <small>${otra ? L`Ya lo lleva` : coste}</small></span>${n ? ico('ok') : ''}</button>`; }).join('')}
    <div class="fila"><button class="prim" data-a="cierra">${L`Listo`}</button></div>`, pinta); dlg.scrollTop = y;
}
// ---------- equipo de la expedición, de Los confines de la tierra ----------
// Al empezar cada escenario, cada investigador elige a un compañero o a ninguno: se guarda en el escenario, en eq = { investigador: compañero }.
// El daño, el horror y si queda eliminado siguen toda la campaña: c.equipo = { compañero: { dano, horror, fuera } }.
const EQUIPO = [['kensler', L`Dra. Amy Kensler`], ['dyer', 'Prof. William Dyer'], ['danforth', 'Danforth'], ['ellsworth', 'Roald Ellsworth'], ['hiroko', 'Takada Hiroko'], ['claypool', 'Avery Claypool'], ['sinha', L`Dra. Mala Sinha`], ['cookie', 'James «Cookie» Fredericks'], ['ashevak', 'Eliyah Ashevak']];
const conEquipo = c => esDe(c, /confines de la tierra/i), miembro = (c, k) => ({ dano: 0, horror: 0, fuera: false, ...c.equipo?.[k] }), nombreEq = k => EQUIPO.find(x => x[0] === k)?.[1] || '';
const parejas = (c, e) => Object.fromEntries((e ? jugaron(c, e) : []).map(i => [i.id, e.eq?.[i.id] || '']));
const previo = (c, e) => c.escenarios.slice(0, e ? c.escenarios.indexOf(e) : undefined).findLast(x => !x.int && Object.values(x.eq || {}).some(Boolean)); // el último en que alguien llevó a un compañero
const sueltos = (c, e) => { const l = Object.values(parejas(c, e)); return EQUIPO.filter(([k]) => !l.includes(k) && !miembro(c, k).fuera).map(x => x[1]); };
const tocado = (c, k) => { const m = miembro(c, k); return [m.fuera ? L`Eliminado` : '', m.dano ? L`Daño: ${m.dano}` : '', m.horror ? L`Horror: ${m.horror}` : ''].filter(Boolean).join(' · '); };
function resumenEquipo(c, e) { // quién va con quién; al tocarlo se cambia
  if (!conEquipo(c) || (e && e.int)) return ''; const p = parejas(c, e), s = sueltos(c, e), l = e ? jugaron(c, e) : [];
  return `<button class="lleva equipo" data-a="equipo" data-e="${e?.id || ''}"><b class="tt">${L`Equipo de la expedición`}</b>${l.map(i => `<span><b>${esc(i.nombre)}</b> ${p[i.id] ? L`con ${nombreEq(p[i.id])}` : L`sin compañero`}${p[i.id] && tocado(c, p[i.id]) ? ` <small>(${tocado(c, p[i.id])})</small>` : ''}</span>`).join('')}<span>${L`Sueltos: ${s.join(', ') || L`nadie`}`}</span></button>`;
}
function equipo(c, id) {
  const y = dlg.open && dlg.querySelector('.eq') ? dlg.scrollTop : 0, e = c.escenarios.find(x => x.id === id), l = e ? jugaron(c, e) : [], p = parejas(c, e), antes = e && previo(c, e), usados = Object.values(p);
  const mas = (k, q, t, n) => `<span class="paso"><small>${t}</small><button data-a="dano" data-k="${k}" data-i="${id}/${q}" data-d="-1" aria-label="${L`Quitar 1 de ${`${t}, ${nombreEq(k)}`}`}"${n ? '' : ' disabled'}>−</button><b>${n}</b><button data-a="dano" data-k="${k}" data-i="${id}/${q}" data-d="1" aria-label="${L`Sumar 1 a ${`${t}, ${nombreEq(k)}`}`}">+</button></span>`;
  ventana(`<h2>${L`Equipo de la expedición`}</h2>${e ? `<h3>${esc(nombreCorto(e))}</h3>${l.map(i => `<label>${esc(i.nombre)}<select data-c="eq" data-i="${i.id}" data-e="${id}"><option value="">${L`Sin compañero`}</option>${EQUIPO.filter(([k]) => k === p[i.id] || (!usados.includes(k) && !miembro(c, k).fuera)).map(([k, t]) => `<option value="${k}"${k === p[i.id] ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`).join('') || `<p class="suave">${L`Añade antes a quien juega, en «Investigadores».`}</p>`}
    ${l.length && antes && !usados.some(Boolean) ? `<button data-a="mismos" data-e="${id}" style="width:100%;margin-bottom:12px">${L`Los mismos que en ${esc(nombreCorto(antes))}`}</button>` : ''}<p>${L`Sueltos: ${sueltos(c, e).join(', ') || L`nadie`}`}</p>` : ''}
    <h3>${L`Daño y horror`}</h3>${EQUIPO.map(([k, t]) => { const m = miembro(c, k); return `<div class="eq${m.fuera ? ' usado' : ''}"><div><span>${t}</span><button data-a="fuera" data-k="${k}" data-e="${id}" aria-pressed="${m.fuera}">${m.fuera ? L`Recuperar` : L`Eliminar`}</button></div>${m.fuera ? '' : `<div>${mas(k, 'dano', L`Daño`, m.dano)}${mas(k, 'horror', L`Horror`, m.horror)}</div>`}</div>`; }).join('')}
    <div class="fila"><button class="prim" data-a="cierra">${L`Listo`}</button></div>`, pinta); dlg.scrollTop = y;
}
function notas(c) {
  if (V.busca != null) return `<label>${L`Buscar en las notas`}<input id="busca" type="search" value="${esc(V.busca)}" enterkeyhint="search"></label><div id="hallado">${hallado(c)}</div>`;
  const a = escActual(c), grupos = c.escenarios.filter(e => grupoDe(c, e) || conSuelto(e) || (e === a && tachables(e).length) || Object.keys(e.tach || {}).length), camp = notasCamp(c); // solo los que piden apuntar algo propio
  return `${resumen(c)}${contadores(c)}${resumenViaje(c)}${resumenValle(c)}${resumenCiudad(c)}${resumenEquipo(c, a || previo(c))}<h3>${L`Notas de campaña`}</h3>${camp.length ? listaNotas(camp) : `<p class="suave">${L`Aquí queda lo que hay que recordar hasta el final, como «Los investigadores quemaron la casa».`}</p>`}${sueltasDe(c).map(g => ({ ...g, l: g.l.filter(([k]) => !esVecino(k) || notasDe(c, k).length) })).map(g => (g.t ? `<h3 class="rec">${g.t}</h3>` : '') + g.l.map(seccion(c, g.t ? 4 : 3)).join('')).join('')}<p style="margin:14px 0"><button data-a="editaSec">${L`Añadir una sección`}</button></p>
    ${resumenSum(c)}
    ${[...grupos.filter(e => e === a), ...grupos.filter(e => e !== a).reverse()].map(e => `<details data-e="${e.id}"${e === a || V['ab' + e.id] || (grupoDe(c, e)?.l || []).map(x => x[0]).some(k => notasDe(c, k).some(n => n.id === V.edita)) ? ' open' : ''}><summary><h3>${esc(nombreCorto(e))}</h3></summary>${listasTacha(e)}${propio(c, e)}${(grupoDe(c, e)?.l || []).map(seccion(c, 4)).join('')}</details>`).join('')}`;
}
function hallado(c) {
  const q = clave(V.busca || ''), l = c.notas.filter(n => clave(n.texto).includes(q)); if (!q) return '';
  return l.length ? `<ul class="notas">${l.map(n => { return `<li class="${n.tachada ? 'tach' : ''}"><div class="txt">${esc(n.texto)}<br><span class="suave">${esc(delEsc(c, n) || tituloSec(c, n.esc) || L`Notas de campaña`)}</span></div></li>`; }).join('')}</ul>` : `<p>${L`Ninguna nota lo dice.`}</p>`;
}
const alfabeto = l => [...l].sort((a, b) => a.localeCompare(b, IDIOMA)), todosNombres = c => [...new Set([...c.investigadores.map(i => i.nombre), ...alfabeto(c.nombres)].filter(Boolean))];
function redactor(c, vecino) {
  const secs = seccionesDe(c); if (!secs.some(x => x[0] === V.para)) V.para = 'camp';
  const segmento = (o, p, t, si = V.para === p) => `<button data-a="${o}" data-p="${p}" class="${si ? 'on' : ''}" aria-pressed="${si}">${t}</button>`;
  return `<div class="comp">${vecino ? `<div class="solo"><span>${L`Nota de ${esc(tituloSec(c, vecino))}`}</span><button data-a="finVecino">${L`Listo`}</button></div>` : secs.length ? `<div class="para" role="group" aria-label="${L`Para qué es la nota`}">${segmento('para', 'camp', L`Notas de campaña`)}${secs.length === 1 ? segmento('para', secs[0][0], `<span>${esc(cortoSec(secs[0]))}</span>`) : segmento('secciones', V.para, `<span>${esc(tituloSec(c, V.para) || L`Otra sección`)}</span>`, !!tituloSec(c, V.para))}</div>` : ''}
    <div class="chips" aria-label="${L`Nombres para poner con un toque`}">${todosNombres(c).map(n => `<button data-nombre="${esc(n)}">${esc(n)}</button>`).join('')}<button data-a="nombres">${L`+ Nombre`}</button></div>
    <div class="escribe"><textarea id="nota" rows="1" enterkeyhint="done" autocapitalize="sentences" placeholder="${L`Nueva nota`}" aria-label="${L`Nueva nota`}">${esc(V.borrador)}</textarea>${boton('mic', 'mic', L`Dictar`).replace('class="ico"', `class="ico mic${oye ? ' on' : ''}${permiso === 'denied' ? ' no' : ''}"`)}${boton('anota', 'ok', L`Guardar la nota`).replace('class="ico"', 'class="ico prim mic"')}</div></div>`;
}
function escenarios(c) {
  const a = escActual(c), of = CAMPANAS.find(x => x.n === c.oficial);
  return `${of?.libre ? `<p class="suave">${L`En esta campaña el orden lo elegís vosotros: abre el que vayáis a jugar y pulsa «Jugar ahora».`}</p>` : ''}<ul class="esc">${c.escenarios.map(e => `<li class="${e.int ? 'int ' : ''}${e.hecho ? 'hecho ' : ''}${e === a ? 'ahora' : ''}"><button class="marca" data-a="hecho" data-e="${e.id}" aria-pressed="${!!e.hecho}" aria-label="${L`Terminado: ${esc(e.nombre)}`}">${e.hecho ? '✕' : ''}</button>${icono(e)}<a href="#/${c.id}/esc/${e.id}"><b>${esc(e.nombre)}</b>${e === a ? `<small>${L`Jugando ahora`}</small>` : ''}${e.fan ? '<small>Fanmade</small>' : ''}${e.resultado || e.xp ? `<small>${esc([e.resultado, e.xp ? L`${e.xp} de experiencia` : ''].filter(Boolean).join(' · '))}</small>` : ''}</a></li>`).join('')}</ul>
    <button data-a="masEsc" style="margin-top:16px;width:100%">${L`Añadir un escenario`}</button>`;
}
const paso = (o, k, id, v, t) => `<div class="pasos"><span>${t}</span><span class="paso"><button data-a="${o}" data-k="${k}" data-i="${id}" data-d="-1" aria-label="${L`Quitar 1 de ${t}`}">−</button><b>${v}</b><button data-a="${o}" data-k="${k}" data-i="${id}" data-d="1" aria-label="${L`Sumar 1 a ${t}`}">+</button></span></div>`;
function escenario(c, id) {
  const e = c.escenarios.find(x => x.id === id), i = c.escenarios.indexOf(e); if (!e) return `<p>${L`Este escenario ya no está.`}</p>`;
  const vivos = c.investigadores.filter(x => !x.estado), falta = (e.xp || 0) - (e.sumada || 0), act = escActual(c) === e;
  return `${act ? `<p class="suave">${L`Jugando ahora`}</p>` : ''}<label>${L`Nombre`}<input data-c="esc.nombre" data-i="${e.id}" value="${esc(e.nombre)}"></label>
    <div class="fila" style="margin-bottom:14px"><button data-a="ahora" data-e="${e.id}" class="prim">${act ? L`Antes de empezar` : L`Jugar ahora`}</button><button data-a="hecho" data-e="${e.id}">${e.hecho ? L`Marcar como pendiente` : L`Marcar como terminado`}</button></div>
    <label>${L`Resultado`}<textarea data-c="esc.resultado" data-i="${e.id}" rows="1" placeholder="${L`Resolución 1`}">${esc(e.resultado)}</textarea></label>
    ${paso('xpEsc', 'xp', e.id, e.xp || 0, L`Experiencia ganada`)}
    <p style="margin-top:10px">${!vivos.length ? `<span class="suave">${L`Añade a los investigadores para repartirla.`}</span>` : falta ? `<button class="prim" data-a="reparte" data-e="${e.id}">${falta > 0 ? L`Sumar ${falta} a cada investigador` : L`Restar ${-falta} a cada investigador`}</button>` : e.xp ? `<span class="suave">${L`Ya está sumada a cada investigador.`}</span>` : ''}</p>
    ${c.investigadores.length ? `<h3 style="margin-top:22px">${L`Quién lo ha jugado`}</h3><div class="quien">${c.investigadores.map(i => `<button data-a="jugo" data-e="${e.id}" data-i="${i.id}" aria-pressed="${jugaron(c, e).includes(i)}">${esc(i.nombre)}</button>`).join('')}</div>` : ''}
    ${resumenEquipo(c, e)}${listasTacha(e)}${propio(c, e)}
    <div class="fila" style="margin-top:22px"><button data-a="sube" data-e="${e.id}" data-d="-1"${i ? '' : ' disabled'}>${L`Subir`}</button><button data-a="sube" data-e="${e.id}" data-d="1"${i < c.escenarios.length - 1 ? '' : ' disabled'}>${L`Bajar`}</button><button data-a="borraEsc" data-e="${e.id}">${L`Borrar`}</button></div>`;
}
function apuntados(c, e) { // valor de los símbolos en este escenario
  const s = e.simb || window.cartaDe?.(e.nombre, c.dificultad), l = SIMBOLOS.filter(([, k]) => s?.[k] && (Number.isInteger(s[k].v) || s[k].x)); if (!l.length) return `<p class="suave">${L`El valor de los símbolos en este escenario se apunta en «Sacar fichas».`}</p>`;
  return `<p class="suave" style="margin-bottom:0">${L`Valor de los símbolos`}</p><div class="mini">${l.map(f => { const v = s[f[1]].v ?? null; return `<span title="${L(f[0])}">${disco(f)}${v === null ? 'X' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v)}</span>`; }).join('')}</div>`;
}
function antes(c, id) { // lo que hay que repasar antes de jugar, en una pantalla
  const e = c.escenarios.find(x => x.id === id); if (!e) return `<p>${L`Este escenario ya no está.`}</p>`;
  const vivos = c.investigadores.filter(i => !i.estado), viva = n => !n.tachada, l = l => `<ul class="repaso">${l.map(n => `<li>${esc(n.texto)}</li>`).join('')}</ul>`;
  const camp = [...notasCamp(c).map(n => delEsc(c, n) ? { ...n, texto: `${n.texto} (${delEsc(c, n)})` } : n), ...seccionesDe(c).flatMap(([k, t]) => notasDe(c, k).map(n => ({ ...n, texto: `${t}: ${n.texto}` })))].filter(viva), fichas = FICHAS.filter(f => c.bolsa[f[0]]), ult = c.escenarios.slice(0, c.escenarios.indexOf(e)).findLast(x => x.hecho && x.resultado);
  const faltan = c.escenarios.filter(x => x.hecho && (x.xp || 0) !== (x.sumada || 0)), trauma = i => [i.fisico ? (i.fisico > 1 ? L`${i.fisico} físicos` : L`${i.fisico} físico`) : '', i.mental ? (i.mental > 1 ? L`${i.mental} mentales` : L`${i.mental} mental`) : ''].filter(Boolean).join(L` y `);
  return `<p class="suave" style="margin:0">${L`Antes de empezar`}</p><h2 class="tit">${icono(e)}${esc(nombreCorto(e))}</h2>
    ${ult ? `<p><b>${esc(nombreCorto(ult))}:</b> ${esc(ult.resultado)}</p>` : ''}
    <h3>${L`Para recordar`}</h3>${camp.length ? l(camp) : `<p class="suave">${L`No hay notas de campaña sin tachar.`}</p>`}
    ${propio(c, e)}${resumenEquipo(c, e)}${resumenViaje(c)}${resumenValle(c)}${resumenCiudad(c)}
    ${preparaMesa(c, e)}
    <h3>${L`Investigadores`}</h3>${vivos.length ? `<ul class="repaso inv2">${vivos.map(i => `<li${CLASES[i.clase] ? ` style="--clase:${CLASES[i.clase][2]}"` : ''}><b>${CLASES[i.clase] ? `<i>${CLASES[i.clase][1]}</i> ` : ''}${esc(i.nombre)}${c.jefe === i.id ? ' ★' : ''}</b><span>${trauma(i) ? L`Trauma: ${trauma(i)}` : L`Sin traumas`} · ${L`${saldo(i.xp)} de experiencia sin gastar`}</span>${conCiudad(c) && tareaDe(i) ? `<span>${tareaDe(i)}</span>` : ''}${enMazo(i).length || i.historia ? `<span>${esc([...enMazo(i).map(x => x.nombre + (x.tipo === 'debilidad' ? ` (${CARTAS.debilidad.toLowerCase()})` : '')), i.historia].filter(Boolean).join(', '))}</span>` : ''}</li>`).join('')}</ul>` : `<p class="suave">${L`Todavía no hay investigadores.`}</p>`}
    ${vivos.length ? faltan.map(x => `<p class="falta">${L`Falta sumar la experiencia de ${`<a href="#/${c.id}/esc/${x.id}">${esc(nombreCorto(x))}</a>`}.`}</p>`).join('') : ''}
    <h3>${L`Bolsa del caos`}</h3>${fichas.length ? `<div class="mini">${fichas.map(f => `<span title="${L(f[0])}">${disco(f)}× ${c.bolsa[f[0]]}</span>`).join('')}</div>${apuntados(c, e)}${sacar(c, '')}` : `<p class="suave">${L`Está vacía.`}</p>`}
    <button class="prim" data-a="empieza" data-e="${e.id}" style="width:100%;min-height:56px;margin-top:18px">${L`Empezar`}</button>`;
}
const opcionesEsc = (c, id) => `<option value="">${L`Ninguno en concreto`}</option>${c.escenarios.map(x => `<option value="${x.id}"${x.id === id ? ' selected' : ''}>${esc(nombreCorto(x))}</option>`).join('')}`;
function cartas(c, i) {
  const fila = x => `<li><button data-a="carta" data-i="${i.id}" data-m="${x.id}"><span>${esc(x.nombre)}<small class="suave">${esc([CARTAS[x.tipo], nombreEsc(c, x.esc)].filter(Boolean).join(' · '))}</small></span></button></li>`, f = fueraMazo(i);
  return `<div class="hist cartas"><h3>${L`Cartas de historia`}</h3>${i.cartas.length ? `<ul>${enMazo(i).map(fila).join('')}</ul>` : `<p class="suave">${L`Apoyos ganados, debilidades y cartas perdidas durante la campaña.`}</p>`}${f.length ? `<h4>${L`Fuera del mazo`}</h4><ul class="fuera">${f.map(fila).join('')}</ul>` : ''}<button class="mas" data-a="carta" data-i="${i.id}">${L`Añadir una carta`}</button></div>`;
}
// Salud y cordura impresas en su carta: las que se hayan puesto a mano (i.salud, i.cordura) o las de la lista, según el capítulo de la campaña
const versiones = i => { const l = iguales(i.nombre); return (l.find(x => x[1] === i.clase) || l[0])?.[3] || []; };
function saludDe(c, i) { const l = versiones(i), v = l.find(x => x[2] === (CAMPANAS.find(x => x.n === c.oficial)?.cap || 1)) || l[0] || []; return { salud: i.salud ?? v[0], cordura: i.cordura ?? v[1] }; }
function aguante(c, i) {
  const s = saludDe(c, i);
  return `<div class="aguante">${[['fisico', 'salud', L`Salud`, L`Trauma físico`], ['mental', 'cordura', L`Cordura`, L`Trauma mental`]].map(([k, v, t, tr]) => `<div class="${v}"><button class="org" data-a="salud" data-i="${i.id}" aria-label="${t}: ${s[v] ?? L`sin poner`}" title="${t}"><b>${s[v] ?? '?'}</b></button><span class="flechas"><button data-a="inv" data-k="${k}" data-i="${i.id}" data-d="1" aria-label="${L`Sumar 1 a ${tr}`}">▲</button><button data-a="inv" data-k="${k}" data-i="${i.id}" data-d="-1" aria-label="${L`Quitar 1 de ${tr}`}"${i[k] ? '' : ' disabled'}>▼</button></span><p class="calaveras" role="img" aria-label="${tr}: ${i[k]}">${'<i>n</i>'.repeat(Math.min(i[k], 20)) || `<small>${L`Sin traumas`}</small>`}</p></div>`).join('')}</div>`;
}
function ponSalud(c, i) {
  const s = saludDe(c, i), l = versiones(i), campo = (id, t, v) => `<label style="flex:1">${t}<input id="${id}" type="number" inputmode="numeric" min="1" max="99" value="${v ?? ''}"></label>`;
  ventana(`<form method="dialog" id="fsal"><h2>${L`Salud y cordura`}</h2><p class="suave">${L`Las que trae impresas la carta de ${esc(i.nombre)}. Los traumas van aparte.`}</p>${l.length > 1 ? `<div class="lista">${l.map(([a, b, v]) => `<button type="button" data-a="version" data-k="${a}" data-d="${b}">${v === 'p' ? L`Paralelo` : L`Capítulo ${v}`}: ${L`${a} de salud y ${b} de cordura`}</button>`).join('')}</div>` : ''}<div class="fila" style="flex-wrap:nowrap">${campo('nsal', L`Salud`, s.salud)}${campo('ncor', L`Cordura`, s.cordura)}</div><div class="fila"><button type="button" data-a="cierra">${L`Cancelar`}</button><button class="prim">${L`Guardar`}</button></div></form>`);
  document.activeElement?.blur();
  $('#fsal').onsubmit = e => { e.preventDefault(); for (const [k, id] of [['salud', '#nsal'], ['cordura', '#ncor']]) { const v = num($(id).value); if (v) i[k] = v; else delete i[k]; } guarda(); dlg.close(); pinta(); };
}
const experiencia = i => `<div class="pex"><span>PEX <b>${saldo(i.xp)}</b></span><span>${L`PEX usados`} <b>${saldo(cuentas(i.mov).gastada)}</b></span><button data-a="pex" data-i="${i.id}">${L`Historial`}</button></div>`.replaceAll('PEX', L`PEX`);
function historialPex(c, i) { // se escribe aquí: lo ganado en cada escenario y en qué se ha usado
  const t = cuentas(i.mov), h = historial(c, i);
  ventana(`<h2>${L`Historial de PEX`}</h2><p class="suave">${esc(i.nombre)} · ${L`Ganados ${saldo(t.ganada)} · Usados ${saldo(t.gastada)} · Quedan ${saldo(i.xp)}`}</p>
    <div class="fila xpb"><button class="prim" data-a="extra" data-i="${i.id}">${L`+ Ganados`}</button><button class="prim" data-a="gasto" data-i="${i.id}">${L`+ Usados`}</button></div>
    ${h.length ? `<div class="hist">${h.map(g => `<h4>${esc(nombreCorto(g.e))}</h4><ul>${g.l.map(m => `<li><button data-a="movim" data-i="${i.id}" data-m="${m.id}"><span>${esc(queEs(m))}</span><b>${signo(m.n)}</b></button></li>`).join('')}</ul><p class="suave">${L`Quedan ${saldo(g.queda)}`}</p>`).join('')}</div>` : `<p>${L`Todavía no hay nada apuntado.`}</p>`}
    <p class="suave">${L`La experiencia que sumas desde la ficha de un escenario sale aquí sola.`}</p><div class="fila"><button data-a="cierra">${L`Listo`}</button></div>`);
}
// Nombre de pila para la pestaña: sin tratamientos ni comillas; si se repite, con la inicial de lo que sigue
const TRATOS = /^(dra?|doctora?|padre|father|hermana|sister|sor|sra?|mrs?|miss)\.?$/i;
function depila(c, i) {
  const trozos = n => { const l = n.replace(/["“”«»]/g, '').trim().split(/\s+/); return l.length > 1 && TRATOS.test(l[0]) ? l.slice(1) : l; }, [n, ...mas] = trozos(i.nombre);
  return mas.length && c.investigadores.some(x => x !== i && trozos(x.nombre)[0] === n) ? `${n} ${mas.at(-1)[0]}.` : n;
}
const elegido = c => c.investigadores.find(i => i.id === V.inv) || c.investigadores[0];
// Todo el grupo de un vistazo, arriba de las notas: salud y cordura de su carta, traumas y PEX sin gastar. Tocar una fila abre su ficha
const resumen = c => !c.investigadores.length ? '' : `<div class="grupo" role="group" aria-label="${L`Resumen del grupo`}">${c.investigadores.map(i => { const k = CLASES[i.clase], s = saludDe(c, i), v = (q, n, t, x, tr) => `<span class="v ${q}" role="img" aria-label="${t}: ${n ?? L`sin poner`}. ${tr}: ${x}"><b>${n ?? '?'}</b>${x ? `<i>n</i>${x}` : ''}</span>`; return `<button data-a="aInv" data-i="${i.id}"${i.estado ? ' class="fuera"' : ''} style="--clase:${k?.[2] || '#8a744a'}"><i>${k?.[1] || ''}</i><span class="n">${esc(depila(c, i))}${c.jefe === i.id ? ' ★' : ''}</span>${v('salud', s.salud, L`Salud`, i.fisico, L`Trauma físico`)}${v('cordura', s.cordura, L`Cordura`, i.mental, L`Trauma mental`)}<span class="p"><small>${L`PEX`}</small> ${saldo(i.xp)}</span></button>`; }).join('')}</div>`;
const pestanas = c => `<div class="pests" role="group" aria-label="${L`Investigadores`}">${c.investigadores.map(i => { const k = CLASES[i.clase], on = i === elegido(c); return `<button data-a="verInv" data-i="${i.id}" class="${on ? 'on' : ''}${i.estado ? ' fuera' : ''}" style="--clase:${k?.[2] || '#4a3f31'}" aria-pressed="${on}" aria-label="${esc([i.nombre, k?.[0], c.jefe === i.id ? L`Investigador jefe` : '', i.estado ? ESTADOS[i.estado] : ''].filter(Boolean).join(', '))}">${k ? `<i>${k[1]}</i>` : ''}<span>${esc(depila(c, i))}</span>${c.jefe === i.id ? '<b>★</b>' : ''}</button>`; }).join('')}<button class="otra" data-a="masInv" aria-label="${L`Añadir un investigador`}" title="${L`Añadir un investigador`}">+</button></div>`;
// Sugerencias al escribir el nombre: vale el español o el inglés, el principio de cualquiera de sus palabras y sin tildes
const llano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), enSuIdioma = ([es, , en]) => IDIOMA === 'en' && en || es;
// Los fanmade de cada persona: D.fanmade = [{ id, nombre, clase, salud, cordura }]. Se recuerdan aparte; cada campaña guarda sus propios datos, así que corregir o borrar uno no la cambia
const todosInv = () => [...D.fanmade.map(f => [f.nombre, f.clase, '', [], f]), ...INVESTIGADORES], esIgual = (n, x) => [x[0], x[2] || ''].some(m => m && llano(m) === llano(n));
const parecidos = t => { const q = llano(t); return q ? todosInv().filter(([es, , en]) => [es, en || ''].some(n => ` ${llano(n)}`.includes(` ${q}`))).sort((a, b) => llano(enSuIdioma(b)).startsWith(q) - llano(enSuIdioma(a)).startsWith(q)) : []; }; // primero los que empiezan así
const iguales = t => INVESTIGADORES.filter(x => esIgual(t, x));
function sugeridos(t, i) {
  const l = parecidos(t), de = i ? ` data-i="${i.id}"` : ''; if (i && (!t.trim() || (l.length === 1 && enSuIdioma(l[0]) === i.nombre && l[0][1] === i.clase))) return '';
  return `${l.slice(0, 5).map(x => { const k = CLASES[x[1]], f = x[4]; return `<div><button type="button" data-a="ponInv" ${f ? `data-f="${f.id}"` : `data-k="${INVESTIGADORES.indexOf(x)}"`}${de} style="--clase:${k?.[2] || '#4a3f31'}">${k ? `<i>${k[1]}</i>` : ''}<span>${esc(enSuIdioma(x))}${f ? `<small>${[k?.[0], 'Fanmade'].filter(Boolean).join(' · ')}</small>` : ''}</span>${f ? '' : `<small>${k[0]}</small>`}</button>${f ? boton('fanmade', 'lapiz', L`Corregir a ${esc(f.nombre)}`, `type="button" data-f="${f.id}"${de}`) : ''}</div>`; }).join('')}<div><button type="button" class="fan" data-a="fanmade"${de}><span>${t.trim() && !l.length ? L`Crear «${esc(t.trim())}» como fanmade` : 'Fanmade…'}</span></button></div>`;
}
const deFan = f => ({ nombre: f.nombre, clase: f.clase, salud: f.salud, cordura: f.cordura, fan: true });
function nuevoInv(c, nombre, clase, mas) { const i = { ...investigador(nombre), clase, ...mas }; c.investigadores.push(i); V.inv = i.id; dlg.close(); guarda(); pinta(); $('main').scrollTop = 0; $('.pests .on')?.scrollIntoView({ inline: 'nearest', block: 'nearest' }); }
function anadeInv(c, t = '') {
  ventana(`<form method="dialog" id="fp"><h2>${L`Añadir un investigador`}</h2><label>${L`Nombre`}<input id="ninv" required autocapitalize="words" autocomplete="off" value="${esc(t)}"></label><div class="sug">${sugeridos(t)}</div><div class="fila"><button type="button" data-a="cierra">${L`Cancelar`}</button><button class="prim">${L`Añadir`}</button></div></form>`);
  $('#fp').onsubmit = e => {
    e.preventDefault(); const v = $('#ninv').value.trim(), l = todosInv().filter(x => esIgual(v, x)); if (!v) return;
    if (l.length === 1 && l[0][4]) nuevoInv(c, '', '', deFan(l[0][4])); else nuevoInv(c, l.length ? enSuIdioma(l[0]) : v, l.length === 1 ? l[0][1] : '');
  };
}
// Ventana de un fanmade: nuevo, con el nombre que ya se había escrito, o uno guardado (f) para corregirlo. i, si se está cambiando a alguien de la campaña
function fanmade(c, i, f, nombre) {
  const x = f || { nombre, clase: i?.clase || '' }, volver = n => i ? dlg.close() : anadeInv(c, n), numero = (id, t, v) => `<label style="flex:1">${t}<input id="${id}" type="number" inputmode="numeric" min="1" max="99" required value="${v ?? ''}"></label>`;
  ventana(`<form method="dialog" id="ffan"><h2>${f ? L`Corregir el fanmade` : L`Investigador fanmade`}</h2><label>${L`Nombre`}<input id="fnom" required maxlength="80" autocapitalize="words" autocomplete="off" value="${esc(x.nombre)}"></label>
    <div class="clases" role="group" aria-label="${L`Clase`}">${Object.entries(CLASES).map(([k, [t, g, col]]) => `<button type="button" data-a="claseFan" data-k="${k}" style="--clase:${col}" aria-pressed="${x.clase === k}" aria-label="${t}" title="${t}"><i>${g}</i></button>`).join('')}</div>
    <div class="fila" style="flex-wrap:nowrap">${numero('fsalu', L`Salud`, x.salud)}${numero('fcord', L`Cordura`, x.cordura)}</div>
    <p class="suave">${f ? L`Quien ya está en una campaña no cambia.` : L`Se queda guardado en este móvil y saldrá en las sugerencias de tus otras campañas.`}</p>
    <div class="fila"><button type="button" id="fvol">${L`Volver`}</button>${f ? `<button type="button" id="fbor">${L`Borrar`}</button>` : ''}<button class="prim">${L`Guardar`}</button></div></form>`);
  if (x.nombre) document.activeElement?.blur();
  $('#fvol').onclick = () => volver(x.nombre);
  if (f) $('#fbor').onclick = () => { dlg.close(); quita(L`${f.nombre} ya no sale en las sugerencias.`, () => { D.fanmade = D.fanmade.filter(y => y.id !== f.id); }); };
  $('#ffan').onsubmit = e => {
    e.preventDefault(); const n = $('#fnom').value.trim(); if (!n) return;
    const o = { nombre: n, clase: dlg.querySelector('.clases [aria-pressed=true]')?.dataset.k || '', salud: num($('#fsalu').value), cordura: num($('#fcord').value) };
    const y = D.fanmade.find(y => y.id === f?.id) || D.fanmade.find(y => mismoFan(y, o)); if (y) Object.assign(y, o); else D.fanmade.push({ id: nuevoId(), ...o });
    if (f) { guarda(); pinta(); volver(n); return; }
    if (i) { Object.assign(i, deFan(o)); dlg.close(); guarda(); pinta(); } else nuevoInv(c, '', '', deFan(o));
  };
}
const mismoFan = (a, b) => llano(a.nombre) === llano(b.nombre) && a.clase === b.clase && !!llano(a.nombre);
const sanaFan = f => ({ nombre: txt(f.nombre).trim().slice(0, 80), clase: Object.hasOwn(CLASES, f.clase) ? f.clase : '', salud: num(f.salud) || 1, cordura: num(f.cordura) || 1 });
function investigadores(c) {
  if (!c.investigadores.length) return `<p>${L`Añade a quien juega: su experiencia, sus traumas y su mazo.`}</p><button class="prim" data-a="masInv" style="width:100%">${L`Añadir un investigador`}</button>`;
  return `${pestanas(c)}${[elegido(c)].map(i => `<section class="inv${i.estado ? ' fuera' : ''}"${CLASES[i.clase] ? ` style="--clase:${CLASES[i.clase][2]}"` : ''}>
    <div class="banda">${CLASES[i.clase] ? `<i>${CLASES[i.clase][1]}</i>${CLASES[i.clase][0]}` : L`Sin clase`}${i.fan ? ' · Fanmade' : ''}${c.jefe === i.id ? `<b>★ ${L`Investigador jefe`}</b>` : ''}</div><label>${L`Investigador`}<input data-c="inv.nombre" data-i="${i.id}" value="${esc(i.nombre)}" autocapitalize="words" autocomplete="off"></label><div class="sug" id="sug"></div>
    <div class="clases" role="group" aria-label="${L`Clase`}">${Object.entries(CLASES).map(([k, [t, g, col]]) => `<button data-a="clase" data-k="${k}" data-i="${i.id}" style="--clase:${col}" aria-pressed="${i.clase === k}" aria-label="${t}" title="${t}"><i>${g}</i></button>`).join('')}</div>
    ${i.estado ? '' : `<button data-a="jefe" data-i="${i.id}" aria-pressed="${c.jefe === i.id}" style="width:100%;margin-bottom:12px">${c.jefe === i.id ? L`Quitar como investigador jefe` : L`Hacer investigador jefe`}</button>`}
    <div class="fila" style="flex-wrap:nowrap"><label style="flex:1">${L`Jugador`}<input data-c="inv.jugador" data-i="${i.id}" value="${esc(i.jugador)}" autocapitalize="words"></label><label style="flex:1">${L`Estado`}<select data-c="inv.estado" data-i="${i.id}">${ESTADOS.map((t, k) => `<option value="${k}"${k === i.estado ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>
    ${i.estado ? `<label>${L`En qué escenario`}<select data-c="inv.estadoEsc" data-i="${i.id}">${opcionesEsc(c, i.estadoEsc)}</select></label>` : ''}
    ${aguante(c, i)}${experiencia(i)}
    ${tarea(c, i)}${suministros(c, i)}${cartas(c, i)}
    ${i.historia || V['his' + i.id] ? `<label>${L`Apoyos y debilidades apuntados antes`}<textarea data-c="inv.historia" data-i="${i.id}" rows="1">${esc(i.historia)}</textarea></label>` : ''}
    <label>${L`Mazo`}<textarea data-c="inv.mazo" data-i="${i.id}" rows="1" placeholder="${L`Enlace o cartas mejoradas`}">${esc(i.mazo)}</textarea></label>
    <button data-a="borraInv" data-i="${i.id}">${L`Borrar`}</button></section>`).join('')}`;
}
const disco = ([t, f]) => `<img class="disco" src="fichas/${f}.webp" alt="${L(t)}">`, conNombre = f => /[a-z]/i.test(f[0]); // las de número no necesitan el nombre debajo
const sacar = (c, x = 'prim') => `<a class="boton ${x}" href="bolsa.html#${c.id}">${L`Sacar fichas`}</a>`; // bolsa.html, la bolsa para jugar
const selDificultad = c => `<label>${L`Dificultad`}<select data-c="camp.dificultad">${DIFICULTAD.map((t, k) => `<option value="${k}"${k === c.dificultad ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
function bolsa(c) {
  const n = Object.values(c.bolsa).reduce((a, b) => a + b, 0);
  return `<div class="difi">${selDificultad(c)}</div><p>${n ? (n === 1 ? L`La bolsa tiene 1 ficha.` : L`La bolsa tiene ${n} fichas.`) : L`Pon las fichas con las que empieza la campaña según su guía.`}</p>${n ? sacar(c) : iniciales(c.oficial, c.dificultad).map((x, k) => `<button class="prim llena" data-a="llenaBolsa" data-k="${k}">${x.parte ? `${esc(aIdioma(x.parte))}: ` : ''}${L`Poner las fichas de ${DIFICULTAD[c.dificultad]}`}</button>`).join('')}<div class="bolsa">${FICHAS.map(f => `<div class="ficha${c.bolsa[f[0]] ? '' : ' cero'}">${disco(f)}${conNombre(f) ? `<span class="suave">${L(f[0])}</span>` : ''}<span class="paso"><button data-a="ficha" data-k="${f[0]}" data-d="-1" aria-label="${L`Quitar una ficha ${L(f[0])}`}">−</button><b>${c.bolsa[f[0]] || 0}</b><button data-a="ficha" data-k="${f[0]}" data-d="1" aria-label="${L`Añadir una ficha ${L(f[0])}`}">+</button></span></div>`).join('')}</div>`;
}

// ---------- ventanas ----------
const dlg = $('#dlg');
function ventana(html, alCerrar) { document.body.append($('#aviso')); dlg.innerHTML = html; dlg.onclose = null; if (!dlg.open) dlg.showModal(); if (!dlg.querySelector('form')) document.activeElement?.blur(); /* sin abrir el teclado */ dlg.onclose = alCerrar || null; }
dlg.addEventListener('close', () => { if (oye?.suelta) oye.corta(); });
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
function nuevaCampana() {
  ventana(`<h2>${L`Nueva campaña`}</h2><div class="lista">${CAMPANAS.map((c, i) => c.regreso ? '' : `${c.cap !== CAMPANAS[i - 1]?.cap || !i ? `<h3>${L`Capítulo ${c.cap || 1}`}</h3>` : ''}<button data-a="crea" data-k="${i}">${esc(aIdioma(c.n))}</button>`).join('')}<h3>${L`Otras`}</h3><button data-a="regresos">${L`Regreso a…`}</button><button data-a="crea" data-k="s">${L`Un escenario suelto`}</button><h3>Fanmade</h3>${filasFan('campFan')}<button data-a="crea" data-k="p" class="prim">${L`Campaña fanmade o propia…`}</button></div><div class="fila"><button data-a="cierra">${L`Cancelar`}</button></div>`);
}
// Campañas y escenarios fanmade: D.campFan = [{ id, nombre, escenarios: ['Escenario I', '~Interludio'] }] y D.escFan = [{ id, nombre }]. Como los investigadores: lo que ya está en una campaña no cambia con ellos
const filasFan = (k, l = D[k]) => l.map(f => `<div class="mio"><button type="button" data-a="usaFan" data-k="${k}" data-f="${f.id}">${esc(f.nombre)}<small>Fanmade</small></button>${boton('editaFan', 'lapiz', L`Corregir a ${esc(f.nombre)}`, `type="button" data-k="${k}" data-f="${f.id}"`)}</div>`).join('');
const guardaFan = (k, o, f) => { const y = f && D[k].find(y => y.id === f.id) || D[k].find(y => (llano(y.nombre) || y.nombre) === (llano(o.nombre) || o.nombre)); if (y) Object.assign(y, o); else D[k].push({ id: nuevoId(), ...o }); };
const borraFan = (k, f) => { dlg.close(); quita(L`${f.nombre} ya no sale en las sugerencias.`, () => { D[k] = D[k].filter(y => y.id !== f.id); }); };
const listaSueltos = () => ventana(`<h2>${L`Un escenario suelto`}</h2><div class="lista">${SUELTOS.map(n => `<button data-a="suelto" data-k="${esc(n)}">${esc(aIdioma(n))}</button>`).join('')}<h3>Fanmade</h3>${filasFan('escFan')}<button data-a="nuevoEscFan" class="prim">${L`Escenario fanmade…`}</button></div><div class="fila"><button data-a="nueva">${L`Volver`}</button></div>`);
// Añadir un escenario a una campaña: se sugieren los guardados y los independientes
function sugeridosEsc(t) {
  const q = llano(t), va = n => !q || ` ${llano(n)}`.includes(` ${q}`), f = D.escFan.filter(f => va(f.nombre)).slice(0, 5), o = q ? SUELTOS.filter(n => va(aIdioma(n))).slice(0, 5 - f.length) : [];
  return `${filasFan('escFan', f)}${o.map(n => `<div><button type="button" data-a="ponEsc" data-k="${esc(aIdioma(n))}"><span>${esc(aIdioma(n))}</span></button></div>`).join('')}<div><button type="button" class="fan" data-a="nuevoEscFan"><span>${q && !f.length && !o.length ? L`Crear «${esc(t.trim())}» como fanmade` : L`Escenario fanmade…`}</span></button></div>`;
}
function anadeEsc(c, t = '') {
  ventana(`<form method="dialog" id="fesc"><h2>${L`Añadir un escenario`}</h2><label>${L`Nombre`}<input id="pval" required autocapitalize="sentences" autocomplete="off" value="${esc(t)}"></label><div class="sug">${sugeridosEsc(t)}</div><div class="fila"><button type="button" data-a="cierra">${L`Cancelar`}</button><button class="prim">${L`Añadir`}</button></div></form>`);
  $('#fesc').onsubmit = e => { e.preventDefault(); const v = $('#pval').value.trim(), f = D.escFan.find(f => llano(f.nombre) === llano(v)); if (v) ponEsc(c, f ? f.nombre : v, !!f); };
}
function ponEsc(c, nombre, fan) { const e = deLinea(nombre); if (fan) e.fan = true; if (c) { c.escenarios.push(e); dlg.close(); guarda(); pinta(); } else crea(nombre, [nombre], '', 1, {}, { fan: true }); }
function escFanmade(c, f, nombre = '') { // sin campaña (c), se crea una con solo ese escenario
  const volver = n => c ? anadeEsc(c, n) : listaSueltos();
  ventana(`<form method="dialog" id="fefan"><h2>${f ? L`Corregir el fanmade` : L`Escenario fanmade`}</h2><label>${L`Nombre`}<input id="enom" required maxlength="120" autocapitalize="sentences" autocomplete="off" value="${esc(f ? f.nombre : nombre)}"></label>
    <p class="suave">${f ? L`Lo que ya está en una campaña no cambia.` : L`Se queda guardado en este móvil para usarlo otra vez.`}</p><div class="fila"><button type="button" id="fvol">${L`Volver`}</button>${f ? `<button type="button" id="fbor">${L`Borrar`}</button>` : ''}<button class="prim">${L`Guardar`}</button></div></form>`);
  $('#fvol').onclick = () => volver(nombre); if (f) $('#fbor').onclick = () => borraFan('escFan', f);
  $('#fefan').onsubmit = e => { e.preventDefault(); const n = $('#enom').value.replace(/^[\s~]+/, '').trim(); if (!n) return; guardaFan('escFan', { nombre: n }, f); if (f) { guarda(); volver(n); } else ponEsc(c, n, true); };
}
// Bolsas iniciales de una campaña oficial: [{ parte, fichas }], una por mitad si va partida y ninguna si no se conoce
const SIMBOLO = { c: 'Cráneo', s: 'Sectario', t: 'Tablilla', p: 'Primigenio', f: 'Fallo automático', a: 'Símbolo arcano', e: 'Escarcha', g: 'Sangre' };
function iniciales(oficial, dif) {
  const b = BOLSAS[oficial.replace(/^Regreso a /, '')], fichas = l => l[dif].split(' ').reduce((o, x) => { const k = SIMBOLO[x] || x.replace('-', '−'); o[k] = (o[k] || 0) + 1; return o; }, {});
  return !b ? [] : b.partes ? Object.entries(b.partes).map(([parte, l]) => ({ parte, fichas: fichas(l) })) : [{ parte: '', fichas: fichas(b) }];
}
// La bolsa pasa a las fichas de inicio de la nueva dificultad y conserva lo añadido o quitado durante la campaña. En las partidas en dos, se compara con la mitad que más se le parezca
function cambiaDificultad(c, dif) {
  if (dif === c.dificultad) return;
  const antes = JSON.stringify(D), l = iniciales(c.oficial, c.dificultad), hay = FICHAS.some(([k]) => c.bolsa[k]), lejos = x => FICHAS.reduce((n, [k]) => n + Math.abs((x.fichas[k] || 0) - (c.bolsa[k] || 0)), 0);
  let t = L`Dificultad: ${DIFICULTAD[dif]}.`;
  if (hay && l.length) {
    const k = l.map(lejos).reduce((m, x, j, a) => x < a[m] ? j : m, 0), de = l[k].fichas, a = iniciales(c.oficial, dif)[k].fichas, mas = [], menos = [], b = {};
    for (const [f] of FICHAS) { const d = (c.bolsa[f] || 0) - (de[f] || 0), n = Math.max(0, (a[f] || 0) + d); if (n) b[f] = n; if (d) (d > 0 ? mas : menos).push(L(f) + (Math.abs(d) > 1 ? ` ×${Math.abs(d)}` : '')); }
    c.bolsa = b; t = [L`La bolsa lleva ahora las fichas de ${DIFICULTAD[dif]}.`, mas.length && L`Siguen las que habías añadido: ${mas.join(', ')}.`, menos.length && L`Siguen fuera las que habías quitado: ${menos.join(', ')}.`].filter(Boolean).join(' ');
  } else if (hay) t += ' ' + L`Las fichas de esta campaña se cambian a mano.`;
  c.dificultad = dif; aviso(t, () => { D = JSON.parse(antes); guarda(); if (dlg.open && $('#dlg [data-c="camp.dificultad"]')) menu(actual()); pinta(); });
}
function eligeDificultad(k) {
  const c = CAMPANAS[k];
  ventana(`<h2>${esc(aIdioma(c.n))}</h2><p class="suave">${L`Elige la dificultad. La bolsa del caos se llena con las fichas de su guía, y luego puedes cambiarla.`}</p>${iniciales(c.n, 0).map((x, p) => `${x.parte ? `<h3>${esc(aIdioma(x.parte))}</h3>` : ''}<div class="dif">${DIFICULTAD.map((t, d) => `<button data-a="creaCon" data-k="${k}" data-p="${p}" data-d="${d}">${t}</button>`).join('')}</div>`).join('')}<div class="fila"><button data-a="${c.regreso ? 'regresos' : 'nueva'}">${L`Volver`}</button></div>`);
}
function crea(nombre, lineas, oficial = '', dificultad = 1, bolsa = {}, mas = {}) {
  const c = { id: nuevoId(), nombre, oficial, dificultad, tocada: Date.now(), ahora: '', jefe: '', escenarios: lineas.map(deLinea), investigadores: [], notas: [], bolsa, nombres: [...NOMBRES], nom: NOMBRES.length, ...mas };
  D.campanas.push(c); guarda(); dlg.close(); location.hash = `#/${c.id}/inv`; navigator.storage?.persist?.();
}
function propia(f) { // f: una guardada, para corregirla
  ventana(`<form method="dialog" id="fpropia"><h2>${f ? L`Corregir el fanmade` : L`Campaña fanmade o propia`}</h2><label>${L`Nombre`}<input id="pnom" required maxlength="120" autocapitalize="sentences" value="${esc(f?.nombre)}"></label><label>${L`Escenarios, uno en cada línea`}<textarea id="pesc" rows="6" style="min-height:9em">${f ? esc(f.escenarios.join('\n')) : L`Escenario I\nEscenario II\nEscenario III\nEscenario IV\nEscenario V\nEscenario VI\nEscenario VII\nEscenario VIII`}</textarea></label>
    <p class="suave">${L`En su orden. Si la línea empieza por ~, es un interludio.`} ${f ? L`Lo que ya está en una campaña no cambia.` : L`Se queda guardado en este móvil para usarlo otra vez.`}</p><div class="fila"><button type="button" data-a="nueva">${L`Volver`}</button>${f ? `<button type="button" id="fbor">${L`Borrar`}</button>` : ''}<button class="prim">${f ? L`Guardar` : L`Crear`}</button></div></form>`);
  if (f) { document.activeElement?.blur(); $('#fbor').onclick = () => borraFan('campFan', f); }
  $('#fpropia').onsubmit = e => {
    e.preventDefault(); const n = $('#pnom').value.trim(), l = $('#pesc').value.split('\n').map(l => l.trim()).filter(l => l.replace(/^~\s*/, '')); if (!n) return;
    guardaFan('campFan', { nombre: n, escenarios: l }, f); if (f) { guarda(); nuevaCampana(); } else crea(n, l, '', 1, {}, { fan: true });
  };
}
function pide(titulo, etiqueta, f) {
  ventana(`<form method="dialog" id="fp"><h2>${titulo}</h2><label>${etiqueta}<input id="pval" required autocapitalize="words" autocomplete="off"></label><div class="fila"><button type="button" data-a="cierra">${L`Cancelar`}</button><button class="prim">${L`Añadir`}</button></div></form>`);
  $('#fp').onsubmit = e => { e.preventDefault(); const v = $('#pval').value.trim(); if (v) { dlg.close(); f(v); } };
}
// Apuntar o corregir un movimiento de experiencia
function movimiento(c, i, tipo, m) {
  const gasto = tipo === 'gasto', extra = tipo === 'extra', e = m ? m.esc : extra ? escActual(c)?.id || ultimoJugado(c) : ultimoJugado(c), resta = m && m.n < 0;
  ventana(`<form method="dialog" id="fmov"><h2>${m ? L`Corregir` : gasto ? L`Apuntar PEX usados` : L`Apuntar PEX ganados`}</h2><p class="suave">${L`${esc(i.nombre)} · sin gastar: ${saldo(i.xp)}`}</p>
    ${gasto ? '' : `<label>${L`Qué ha pasado`}<select id="msig"><option value="1">${L`Gana experiencia`}</option><option value="-1"${resta ? ' selected' : ''}>${L`Pierde experiencia`}</option></select></label>`}
    <label for="mpto">${L`Puntos`}</label><div class="fila mpto"><button type="button" data-a="punto" data-d="-1" aria-label="${L`Un punto menos`}">−</button><input id="mpto" type="number" inputmode="numeric" min="1" max="999" step="1" required value="${m ? Math.abs(m.n) : 1}"><button type="button" data-a="punto" data-d="1" aria-label="${L`Un punto más`}">+</button></div>
    ${tipo === 'esc' ? '' : `<label for="mtxt">${gasto ? L`En qué carta (si quieres)` : L`Por qué (si quieres)`}</label><div class="fila mtxt"><input id="mtxt" value="${esc(m?.txt)}" autocapitalize="sentences" autocomplete="off">${boton('mic', 'mic', L`Dictar`, 'type="button" data-k="mtxt"').replace('class="ico"', 'class="ico mic"')}</div>
    <label>${L`Escenario`}<select id="mesc">${opcionesEsc(c, e)}</select></label>`}
    <div class="fila"><button type="button" data-a="pex" data-i="${i.id}">${L`Cancelar`}</button>${m ? `<button type="button" data-a="borraMov" data-i="${i.id}" data-m="${m.id}">${L`Borrar`}</button>` : ''}<button class="prim">${L`Guardar`}</button></div></form>`, () => oye?.stop());
  if (!m) document.activeElement?.blur();
  $('#fmov').onsubmit = ev => {
    ev.preventDefault(); const n = num($('#mpto').value) * (gasto ? -1 : +$('#msig').value), o = m || { id: nuevoId(), tipo, esc: '', txt: '' };
    o.n = n; if (tipo !== 'esc') { o.txt = $('#mtxt').value.trim(); o.esc = $('#mesc').value; } if (!m) i.mov.push(o);
    cuadra(i); guarda(); pinta(); HAZ.pex({ i: i.id }, c); aviso(i.xp < 0 ? L`A ${i.nombre} le faltan ${-i.xp}: mira si queda experiencia de algún escenario por sumar.` : L`A ${i.nombre} le quedan ${i.xp}.`);
  };
}
function carta(c, i, x) {
  const e = x ? x.esc : escActual(c)?.id || ultimoJugado(c);
  ventana(`<form method="dialog" id="fcar"><h2>${x ? L`Cambiar la carta` : L`Añadir una carta`}</h2><p class="suave">${esc(i.nombre)}</p>
    <label for="cnom">${L`Nombre de la carta`}</label><div class="fila mtxt"><input id="cnom" required value="${esc(x?.nombre)}" autocapitalize="sentences" autocomplete="off">${boton('mic', 'mic', L`Dictar`, 'type="button" data-k="cnom"').replace('class="ico"', 'class="ico mic"')}</div>
    <label>${L`Qué es`}<select id="ctip">${Object.entries(CARTAS).map(([k, n]) => `<option value="${k}"${k === x?.tipo ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    <label>${L`Escenario`}<select id="cesc">${opcionesEsc(c, e)}</select></label>
    <div class="fila"><button type="button" data-a="cierra">${L`Cancelar`}</button>${x ? `<button type="button" data-a="borraCarta" data-i="${i.id}" data-m="${x.id}">${L`Borrar`}</button>` : ''}<button class="prim">${L`Guardar`}</button></div></form>`, () => oye?.stop());
  if (x) document.activeElement?.blur();
  $('#fcar').onsubmit = ev => { ev.preventDefault(); const n = $('#cnom').value.trim(); if (!n) return; const o = x || { id: nuevoId() }; Object.assign(o, { nombre: n, tipo: $('#ctip').value, esc: $('#cesc').value }); if (!x) i.cartas.push(o); guarda(); dlg.close(); pinta(); };
}
const NUMEROS = { es: 'cero un dos tres cuatro cinco seis siete ocho nueve diez', en: 'zero one two three four five six seven eight nine ten', ca: 'zero un dos tres quatre cinc sis set huit nou deu' }[IDIOMA].split(' ');
const GASTO = { // «Tres puntos en Machete», «He gastado 3 en Machete»
  es: /^(?:(?:he )?gast\S+ )?(\d{1,3}|[a-záéíóú]+)(?: puntos?)?(?: de experiencia)? (?:en|por|para) (.+)$/i, en: /^(?:(?:i )?(?:spent|spend) )?(\d{1,3}|[a-z]+)(?: points?)?(?: of experience| experience| xp)? (?:on|for|in) (.+)$/i,
  ca: /^(?:(?:he )?gast\S+ )?(\d{1,3}|[a-zàèéíòóú]+)(?: punts?)?(?: d.experiència)? (?:en|per a|per) (.+)$/i }[IDIOMA];
function ponDictado(id, t) { // «Tres puntos en Machete» rellena los puntos y la carta
  const q = $('#' + id); if (!q) return; const r = id === 'mtxt' && t.match(GASTO), p = r && r[1].toLowerCase().replace(/^(un[oa]|a|u)$/, NUMEROS[1]).replace('vuit', 'huit'), n = r && (+p || NUMEROS.indexOf(p));
  if (n > 0) { $('#mpto').value = n; t = r[2].charAt(0).toUpperCase() + r[2].slice(1); } q.value = t;
}
function menu(c) {
  ventana(`<h2>${esc(c.nombre)}</h2><label>${L`Nombre`}<input data-c="camp.nombre" value="${esc(c.nombre)}"></label>${selDificultad(c)}
    <div class="lista"><button class="prim" data-a="pdf">${L`PDF o imprimir en A4`}</button><button data-a="cronica">${L`Crónica de la campaña en PDF`}</button><button data-a="pdfBlanco">${L`Hoja en blanco para escribir a mano`}</button>${botonesCopia(c)}<button data-a="borraCamp">${L`Borrar la campaña`}</button>${ajustes()}</div><div class="fila"><button data-a="cierra">${L`Cerrar`}</button></div>`, pinta);
}
function nombres(c) {
  ventana(`<h2>${L`Nombres con un toque`}</h2><p class="suave">${L`Uno en cada línea. Los investigadores salen solos.`}</p><textarea id="lnom" rows="8" style="min-height:10em" aria-label="${L`Nombres`}" autocapitalize="words">${esc(alfabeto(c.nombres).join('\n'))}</textarea><div class="fila"><button class="prim" data-a="cierra">${L`Listo`}</button></div>`, () => { c.nombres = [...new Set($('#lnom').value.split('\n').map(x => x.trim()).filter(Boolean))]; guarda(); pinta(); });
}

// ---------- dictado ----------
// El botón usa el reconocimiento de voz del navegador, que suele necesitar conexión. Sin ella se dicta con el micrófono del teclado.
const Voz = window.SpeechRecognition || window.webkitSpeechRecognition; let oye = null;
const esAndroid = /Android/.test(navigator.userAgent), esIOS = /iPhone|iPad/.test(navigator.userAgent), esWindows = /Windows/.test(navigator.userAgent);
const TECLADO = esWindows ? L`pulsa la tecla Windows + H y habla` : esAndroid || esIOS ? L`toca el micrófono del teclado y habla` : L`usa el dictado del teclado`;
let permiso = 'prompt'; // granted, denied o prompt
async function miraPermiso() {
  try { const q = await navigator.permissions.query({ name: 'microphone' }), pon = () => { permiso = q.state; $('.mic[data-a=mic]')?.classList.toggle('no', permiso === 'denied'); }; q.onchange = pon; pon(); } catch { /* el navegador no deja preguntarlo: se sabrá al dictar */ }
}
// Pide el micrófono (el navegador enseña su aviso si hace falta) y lo suelta enseguida. Devuelve '' si se puede usar, o qué pasa.
async function pideMicro() {
  if (!navigator.mediaDevices?.getUserMedia) return 'no hay';
  try { (await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach(t => t.stop()); permiso = 'granted'; $('.mic')?.classList.remove('no'); return ''; }
  catch (e) {
    await miraPermiso();
    return e.name === 'NotFoundError' ? 'no hay' : e.name !== 'NotAllowedError' ? 'ocupado' : /system/i.test(e.message) || permiso === 'granted' ? 'sistema' : permiso === 'denied' ? 'sitio' : 'cerrado';
  }
}
const PASOS_SITIO = esAndroid ? [L`Abre Chrome, toca ⋮ y «Configuración».`, L`Toca «Configuración de sitios» y «Micrófono».`, L`Busca ${`<b>${esc(location.hostname)}</b>`} en los bloqueados, tócalo y elige «Permitir».`]
  : esIOS ? [L`Abre los Ajustes del iPhone y busca Safari.`, L`Entra en «Micrófono» y elige «Permitir».`] : [L`Pulsa el icono que hay a la izquierda de la dirección, arriba.`, L`Activa «Micrófono».`, L`Recarga la página.`];
const PASOS_SISTEMA = esAndroid ? [L`Abre los Ajustes de Android y entra en «Aplicaciones» y «Chrome».`, L`Toca «Permisos», «Micrófono» y «Permitir solo mientras se usa la aplicación».`, L`Mira también que el acceso al micrófono no esté apagado en los ajustes rápidos, al bajar la barra de arriba.`]
  : esWindows ? [L`Abre la Configuración de Windows y entra en «Privacidad y seguridad» y «Micrófono».`, L`Activa «Acceso al micrófono» y el permiso de las aplicaciones de escritorio.`, L`Cierra el navegador y vuelve a abrirlo.`] : [L`Abre los ajustes del sistema y busca los permisos del micrófono.`, L`Da permiso al navegador.`];
function ayudaMicro(que) {
  const lista = l => `<ol>${l.map(x => `<li>${x}</li>`).join('')}</ol>`;
  const [t, h] = { sitio: [L`El micrófono está bloqueado`, `<p>${L`El navegador tiene guardado que esta página no puede usarlo, y por eso ya no lo pregunta. Para cambiarlo:`}</p>${lista(PASOS_SITIO)}<p>${L`Si sigue igual, puede que lo bloquee el sistema:`}</p>${lista(PASOS_SISTEMA)}`],
    sistema: [L`El sistema bloquea el micrófono`, `<p>${L`Esta página tiene permiso, pero el navegador no.`}</p>${lista(PASOS_SISTEMA)}`],
    cerrado: [L`Falta tu permiso`, `<p>${L`El permiso no se ha llegado a dar. Pulsa «Comprobar otra vez» y elige «Permitir» en el aviso del navegador.`}</p>`],
    'no hay': [L`No encuentro ningún micrófono`, `<p>${L`Conecta uno, o unos auriculares que lo lleven, y pulsa «Comprobar otra vez».`}</p>`],
    ocupado: [L`El micrófono no responde`, `<p>${L`Puede que lo esté usando otra aplicación, como una llamada. Ciérrala y pulsa «Comprobar otra vez».`}</p>`] }[que];
  ventana(`<h2>${t}</h2>${h}<p class="suave">${L`Mientras tanto puedes dictar sin este permiso: toca el hueco de la nota y ${TECLADO}.`}</p><div class="fila"><button data-a="cierra">${L`Cerrar`}</button><button class="prim" data-a="compruebaMicro">${L`Comprobar otra vez`}</button></div>`);
}
async function compruebaMicro() {
  const q = await pideMicro(); if (q) { ayudaMicro(q); return; }
  if (dlg.open) dlg.close(); aviso(Voz ? L`Micrófono listo. Ya puedes dictar.` : L`El micrófono funciona, pero este navegador no sabe dictar: ${TECLADO}.`);
}
// La primera vez que se abre: se explica para qué es y se pide
async function bienvenidaMicro() {
  await miraPermiso(); if (!Voz || permiso !== 'prompt' || localStorage.getItem(CLAVE + '.mic') || dlg.open) return;
  localStorage.setItem(CLAVE + '.mic', '1');
  ventana(`<h2>${L`¿Quieres dictar las notas?`}</h2><p>${L`Para eso hace falta el micrófono. Ahora el navegador te pedirá permiso: elige «Permitir». Solo escucha cuando tú tocas el botón de dictar.`}</p><div class="fila"><button data-a="cierra">${L`Ahora no`}</button><button class="prim" data-a="compruebaMicro">${L`Permitir el micrófono`}</button></div>`);
}
let pidiendo = false;
// El navegador deja de escuchar en cada pausa. En el ordenador se dicta por tramos: al acabar uno empieza otro, hasta que se toca el botón o pasa este silencio (en milisegundos).
// En el móvil no: cada arranque pita y la web no puede quitarlo. Se para en la pausa y, al tocar otra vez, sigue en la misma nota
const SILENCIO = { nota: 30000, campo: 8000 };
// Lo oído en un tramo. Chrome de Android repite a veces como nuevo lo que ya había dado, más largo: solo vale el último
const uneOido = l => [...l].map(x => x[0].transcript.trim()).filter(Boolean).reduce((o, t) => { if (esAndroid && o.length && t.toLowerCase().startsWith(o.at(-1).toLowerCase())) o.pop(); return [...o, t]; }, []).join(' ');
let avisado = false; // en el móvil, la primera vez que se para solo se dice cómo seguir
const enEdita = () => !!V.edita && !V.aNueva; // hay una nota abierta y lo último que se ha tocado no es el hueco de la nota nueva
/** Dónde va lo dictado: la nota abierta para corregir (aunque se cierre antes de llegar las últimas palabras), la nota nueva o un campo de una ventana. lee devuelve null si ya no está. */
function dondeVa(k) {
  if (k !== 'nota') return { suelta: true, lee: () => $('#' + k)?.value ?? null, pon: t => ponDictado(k, t), foco: () => $('#' + k)?.focus() };
  if (!enEdita()) return { lee: () => $('#nota')?.value ?? V.borrador, pon: t => { V.borrador = t; const q = $('#nota'); if (q) q.value = t; }, foco: () => $('#nota')?.focus() };
  const id = V.edita, nota = () => actual()?.notas.find(n => n.id === id), hueco = () => { const q = $('#edita'); return q?.dataset.n === id ? q : null; };
  return { id, lee: () => hueco()?.value ?? nota()?.texto ?? null, pon: t => { const n = nota(); if (!n) return; n.texto = t; guarda(); const q = hueco(); if (q) q.value = t; else pinta(); }, foco: () => hueco()?.focus() };
}
async function dicta({ k = 'nota' } = {}) { // k: dónde va lo dictado
  if (oye?.acabando) oye.corta(); else if (oye) { oye.stop(); return; } if (pidiendo) return;
  const d = dondeVa(k), teclado = m => { aviso(m); d.foco(); }, conTeclado = `${TECLADO}.`;
  const falla = q => d.suelta ? teclado(L`No puedo usar el micrófono: ${conTeclado}`) : ayudaMicro(q); // sin cerrar la ventana a medio rellenar
  if (Vista.teclado && (esAndroid || esIOS)) { document.activeElement?.blur(); d.foco(); const q = document.activeElement; if (q?.matches('input, textarea')) q.setSelectionRange(q.value.length, q.value.length); return; } // enfocar de nuevo lo que ya lo estaba no abre el teclado
  if (!Voz) { teclado(L`Este navegador no sabe dictar: ${conTeclado}`); return; }
  if (!navigator.onLine) { teclado(L`Sin conexión: ${conTeclado}`); return; }
  if (permiso !== 'granted') { pidiendo = true; const q = await pideMicro(); pidiendo = false; if (q) { falla(q); return; } }
  if (d.lee() == null) return;
  let r = null, vivo = false, fin = false, oido = false, cortos = 0, reloj = 0;
  const pinta1 = () => { const on = oye === s; $((d.suelta ? '#dlg ' : '') + '.mic[data-a=mic]')?.classList.toggle('on', on); if (d.id) $('#edita')?.classList.toggle('oye', on); };
  const acaba = () => { clearTimeout(reloj); fin = true; if (oye !== s) return; oye = null; pinta1(); };
  const calla = () => { clearTimeout(reloj); reloj = setTimeout(() => { if (!oido) aviso(L`No he oído nada. Prueba otra vez.`); s.stop(); }, SILENCIO[d.suelta ? 'campo' : 'nota']); };
  const s = oye = { id: d.id, suelta: d.suelta, get acabando() { return fin; },
    stop() { if (fin) return; fin = true; clearTimeout(reloj); if (!vivo) { acaba(); return; } r.stop(); reloj = setTimeout(acaba, 3000); }, // las últimas palabras aún pueden llegar
    corta() { if (r) r.onresult = null; try { r?.abort(); } catch { /* ya estaba parado */ } acaba(); } };
  const tramo = () => {
    const v = r = new Voz(), desde = Date.now(); let base = d.lee().trim(), puesto = null, usado = '', algo = false;
    v.lang = VOZ[IDIOMA]; v.interimResults = true; v.continuous = !esAndroid && !esIOS; v.maxAlternatives = 1; // seguido, solo en el ordenador: en el móvil repite palabras
    v.onresult = e => {
      if (v !== r || oye !== s) return; const ahora = d.lee(); if (ahora == null) { s.corta(); return; }
      const todo = uneOido(e.results); if (!todo) return; algo = oido = true; if (!fin) calla();
      if (puesto != null && ahora !== puesto.campo) { base = ahora.trim(); usado = puesto.oido; } // se ha escrito a mano o puesto un nombre mientras tanto: se sigue detrás
      let t = todo.split(/\s+/).slice(usado ? usado.split(/\s+/).length : 0).join(' ');
      if (!base || /[.!?…]$/.test(base)) t = t.charAt(0).toUpperCase() + t.slice(1);
      d.pon([base, t].filter(Boolean).join(' ')); puesto = { campo: d.lee(), oido: todo };
    };
    v.onerror = async e => {
      if (v !== r || e.error === 'no-speech' || e.error === 'aborted') return; // una pausa o un corte: sigue en el tramo siguiente
      const pedido = fin; fin = true; if (pedido) return;
      if (e.error === 'not-allowed' || e.error === 'audio-capture') { const q = await pideMicro(); if (q) falla(q); else teclado(L`El micrófono funciona, pero el navegador no deja dictar aquí: ${conTeclado}`); }
      else if (e.error === 'service-not-allowed') teclado(L`El navegador no deja dictar aquí: ${conTeclado}`);
      else if (e.error === 'network' || e.error === 'language-not-supported') teclado(L`El dictado no responde: ${conTeclado}`);
    };
    v.onend = () => {
      if (v !== r) return; vivo = false; cortos = !algo && Date.now() - desde < 400 ? cortos + 1 : 0;
      if (fin || oye !== s || d.lee() == null) { acaba(); return; }
      if (cortos > 3) { acaba(); teclado(L`El dictado no responde: ${conTeclado}`); return; }
      if (esAndroid || esIOS) { acaba(); if (!oido) aviso(L`No he oído nada. Prueba otra vez.`); else if (!avisado && !d.suelta) { avisado = true; aviso(L`Toca el micrófono para seguir en la misma nota.`); } return; }
      setTimeout(() => { if (!fin && oye === s) tramo(); }, cortos ? 300 : 0);
    };
    try { v.start(); vivo = true; } catch { acaba(); teclado(L`El dictado no arranca: ${conTeclado}`); }
  };
  tramo(); if (oye === s) { calla(); pinta1(); }
}
function anota() {
  const c = actual(), t = $('#nota'), x = t.value.replace(/\s+/g, ' ').trim(); if (!x) { t.focus(); return; }
  const con = document.activeElement === t && !esAndroid && !esIOS; t.blur(); // con teclado de verdad se sigue escribiendo; en el móvil, el de pantalla se cierra
  if (oye?.id) oye.stop(); else oye?.corta();
  const a = escActual(c); c.notas.push({ id: nuevoId(), texto: x, esc: tituloSec(c, V.para) ? V.para : '', en: a?.id || '', t: Date.now() });
  V.borrador = ''; V.edita = ''; const ds = c.escenarios.find(e => grupoDe(c, e)?.l.some(x => x[0] === V.para)); if (ds) V['ab' + ds.id] = 1; if (!guarda()) return;
  pinta(); if (con) $('#nota').focus(); const u = document.querySelector(`[data-n="${c.notas.at(-1).id}"]`); u?.scrollIntoView({ block: 'nearest' });
}
function ponNombre(n) {
  const t = enEdita() && $('#edita') || $('#nota'), a = t.selectionStart, b = t.selectionEnd, antes = t.value.slice(0, a), tras = t.value.slice(b);
  const s = (antes && !/[\s«(¿¡]$/.test(antes) ? ' ' : '') + n + (tras && !/^[\s.,;:»)?!]/.test(tras) ? ' ' : ''); t.setRangeText(s, a, b, 'end'); t.dispatchEvent(new Event('input', { bubbles: true }));
}
// Al tocar un nombre no se pierde la selección ni se cierra el teclado
app.addEventListener('pointerdown', e => { if (e.target.closest('[data-nombre]')) e.preventDefault(); });
app.addEventListener('mousedown', e => { if (e.target.closest('[data-nombre], [data-a=anota]')) e.preventDefault(); });

// ---------- copias ----------
async function baja(o, nombre) {
  const f = new File([JSON.stringify(o)], nombre, { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); if (dlg.open) dlg.close(); aviso(L`Copia guardada en las descargas: ${nombre}`);
}
// Copia de una campaña, o de todas si no se dice cuál: se manda con el menú de compartir del móvil (Drive, WhatsApp…) o se baja.
// Va en un .txt porque los navegadores no dejan compartir archivos .json; «Abrir una copia» lee los dos.
const nombreCopia = c => `registro-${c ? clave(c.nombre).replace(/ /g, '-') || 'campana' : 'campanas'}-${hoy()}`;
// Con los fanmade: todos, o los que juegan esa campaña
const contenidoCopia = c => {
  const usa = { fanmade: f => c.investigadores.some(i => i.fan && mismoFan(i, f)), campFan: f => c.fan && llano(c.nombre) === llano(f.nombre), escFan: f => c.escenarios.some(e => (e.fan || c.fan) && llano(e.nombre) === llano(f.nombre)) };
  return { registro: 1, campanas: c ? [c] : D.campanas, ...Object.fromEntries(Object.entries(usa).map(([k, va]) => [k, c ? D[k].filter(va) : D[k]]).filter(x => x[1].length)) };
};
const archivoCopia = c => new File([JSON.stringify(contenidoCopia(c))], `${nombreCopia(c)}.txt`, { type: 'text/plain' });
const puedeEnviar = c => { try { return !!navigator.canShare?.({ files: [archivoCopia(c)] }); } catch { return false; } };
const botonesCopia = c => { const p = puedeEnviar(c); return `${p ? `<button data-a="envia">${L`Enviar una copia a Drive, WhatsApp…`}</button>` : ''}<button data-a="copia">${esAndroid || esIOS ? L`Guardar una copia en este móvil` : L`Guardar una copia en este equipo`}</button>`; };
function copiada(c) { for (const x of c ? [c] : D.campanas) delete x.sinCopia; guarda(); if (dlg.open) dlg.close(); pinta(); }
async function envia(c) {
  try { await navigator.share({ files: [archivoCopia(c)], title: c ? L`Registro: ${c.nombre}` : L`Registro de campaña` }); copiada(c); aviso(L`Copia enviada.`); }
  catch (e) { if (e.name !== 'AbortError') aviso(L`No se ha podido enviar. Guárdala en el móvil.`); } // si se cierra el menú de compartir, la ventana sigue abierta
}
function guardar(c) { // el botón del disquete
  const donde = esIOS ? L`En este móvil, el archivo queda en la aplicación Archivos, en Descargas.` : esAndroid ? L`En este móvil, el archivo queda en la carpeta Descargas.` : L`En este equipo, el archivo queda en la carpeta Descargas.`;
  ventana(`<h2>${c ? L`Guardar una copia` : L`Guardar una copia de todo`}</h2><p>${L`Lo que apuntas ya se guarda solo, pero únicamente en este navegador. La copia es un archivo aparte, para no perderlo o para pasárselo a otra persona.`}</p><div class="lista">${botonesCopia(c).replace('<button', '<button class="prim"')}</div><p class="suave">${puedeEnviar(c) ? L`Si la envías, queda donde tú elijas: Drive, WhatsApp, correo…` + ' ' : ''}${donde} ${L`Para recuperarla: «Abrir una copia», en la pantalla inicial.`}</p><div class="fila"><button data-a="cierra">${L`Cerrar`}</button></div>`);
}
function pideCopia(c, e) {
  ventana(`<h2>${L`${esc(nombreCorto(e))}, terminado`}</h2><p>${L`Guarda una copia de la campaña. Si cambias de móvil o borras los datos del navegador, es la única forma de recuperarla.`}</p><div class="lista">${botonesCopia(c).replace('<button', '<button class="prim"')}</div><div class="fila"><button data-a="cierra">${L`Ahora no`}</button></div>`);
}
async function elige() { // un campo de archivo sin tipo pide cámara y micrófono en Android
  if (window.showOpenFilePicker) { try { return await (await showOpenFilePicker())[0].getFile(); } catch (e) { if (e.name === 'AbortError') return null; } }
  return new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,.txt,application/json,text/plain'; i.onchange = () => ok(i.files[0]); i.click(); });
}
const txt = v => typeof v === 'string' ? v : '', num = v => Math.max(0, Math.min(999, Math.round(+v) || 0)), ent = v => Math.max(-999, Math.min(999, Math.round(+v) || 0)), lista = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [];
const sanaSum = s => { const o = (x, f) => Object.fromEntries(SUMINISTROS.map(([k]) => [k, f(x?.[k])]).filter(x => x[1])); return { c: [o(s.c?.[0], num), o(s.c?.[1], num)], aj: o(s.aj, ent), pt: [ent(s.pt?.[0]), ent(s.pt?.[1])] }; };
function sana(c) { // lo que viene de un archivo se copia campo a campo, con identificadores nuevos
  const m = new Map(SECCIONES.flatMap(x => x[1]).flatMap(g => g.l).map(([k]) => [k, k])), secs = lista(c.secs).filter(x => txt(x.t).trim()).map(x => { const id = nuevoId(); m.set(x.id, id); return { id, t: x.t.trim().slice(0, 60) }; }), escenarios = lista(c.escenarios).map(e => { const id = nuevoId(); m.set(e.id, id); return { id, nombre: txt(e.nombre) || L`Escenario`, int: !!e.int, ...(e.fan ? { fan: true } : {}), hecho: !!e.hecho, resultado: txt(e.resultado), xp: num(e.xp), sumada: num(e.sumada), ...sanaMesa(e), ...(e.tach && typeof e.tach === 'object' ? { tach: Object.fromEntries(tachables({ nombre: txt(e.nombre) }).flatMap(x => x[1]).filter(([k]) => e.tach[k]).map(([k]) => [k, true])) } : {}), ...(e.simb && typeof e.simb === 'object' ? { simb: Object.fromEntries(SIMBOLOS.map(([, k]) => [k, { v: Number.isInteger(e.simb[k]?.v) ? Math.max(-30, Math.min(10, e.simb[k].v)) : null, x: !!e.simb[k]?.x, o: !!e.simb[k]?.o }])) } : {}) }; });
  const investigadores = lista(c.investigadores).map(i => { const id = nuevoId(); m.set(i.id, id); return conMov({ id, nombre: txt(i.nombre), clase: Object.hasOwn(CLASES, i.clase) ? i.clase : '', jugador: txt(i.jugador), ...(num(i.salud) ? { salud: num(i.salud) } : {}), ...(num(i.cordura) ? { cordura: num(i.cordura) } : {}), ...(i.fan ? { fan: true } : {}), ...(num(i.tarea) ? { tarea: Math.min(TAREAS().length - 1, num(i.tarea)) } : {}), ...(num(i.prog) ? { prog: num(i.prog) } : {}), ...(i.sum && typeof i.sum === 'object' ? { sum: sanaSum(i.sum) } : {}), xp: ent(i.xp), mov: lista(i.mov).map(x => ({ id: nuevoId(), tipo: ['esc', 'gasto', 'extra'].includes(x.tipo) ? x.tipo : 'previa', esc: m.get(x.esc) || '', n: ent(x.n), txt: txt(x.txt) })).filter(x => x.n), fisico: num(i.fisico), mental: num(i.mental), estado: Math.min(3, num(i.estado)), mazo: txt(i.mazo), historia: txt(i.historia), estadoEsc: m.get(i.estadoEsc) || '', cartas: lista(i.cartas).filter(x => txt(x.nombre)).map(x => ({ id: nuevoId(), tipo: Object.hasOwn(CARTAS, x.tipo) ? x.tipo : 'apoyo', nombre: x.nombre, esc: m.get(x.esc) || '' })) }); });
  lista(c.escenarios).forEach((e, k) => { if (Array.isArray(e.jug)) escenarios[k].jug = e.jug.map(x => m.get(x)).filter(Boolean); if (+e.t) escenarios[k].t = +e.t; if (e.eq && typeof e.eq === 'object') escenarios[k].eq = Object.fromEntries(Object.entries(e.eq).map(([i, q]) => [m.get(i), q]).filter(x => x[0] && nombreEq(x[1]))); });
  return nombresAlDia({ id: nuevoId(), nombre: txt(c.nombre) || L`Campaña`, oficial: txt(c.oficial), ...(c.fan ? { fan: true } : {}), dificultad: Math.min(3, num(c.dificultad)), tocada: Date.now(), ahora: m.get(c.ahora) || '', escenarios,
    investigadores, ...(secs.length ? { secs } : {}), ...(c.viaje && typeof c.viaje === 'object' ? { viaje: sanaViaje(c.viaje, m) } : {}), ...(c.valle && typeof c.valle === 'object' ? { valle: sanaValle(c.valle) } : {}), ...(c.mapa && typeof c.mapa === 'object' ? { mapa: sanaMapa(c.mapa) } : {}), ...(c.sig && typeof c.sig === 'object' ? { sig: sanaSignos(c.sig) } : {}), ...(c.art && typeof c.art === 'object' ? { art: Object.fromEntries(ARTEFACTOS.map(([k]) => [k, Math.min(2, num(c.art[k]))]).filter(x => x[1])) } : {}), ...(c.prop && typeof c.prop === 'object' ? { prop: sanaProp(c.prop, m) } : {}), jefe: m.get(c.jefe) || '', ...(c.equipo && typeof c.equipo === 'object' ? { equipo: Object.fromEntries(EQUIPO.filter(([k]) => c.equipo[k]).map(([k]) => [k, { dano: num(c.equipo[k].dano), horror: num(c.equipo[k].horror), fuera: !!c.equipo[k].fuera }])) } : {}), ...(c.cont && typeof c.cont === 'object' ? { cont: Object.fromEntries(CONTADORES.flatMap(x => x[1]).map(([k]) => [k, num(c.cont[k])]).filter(x => x[1])) } : {}),
    notas: lista(c.notas).map(n => ({ id: nuevoId(), texto: txt(n.texto), esc: m.get(n.esc) || '', en: m.get(n.en) || '', tachada: !!n.tachada, t: +n.t || Date.now() })), bolsa: Object.fromEntries(FICHAS.map(([k]) => [k, num(c.bolsa?.[k])]).filter(x => x[1])), nombres: (Array.isArray(c.nombres) ? c.nombres : NOMBRES).filter(x => typeof x === 'string'), nom: Number.isInteger(c.nom) && c.nom >= 0 ? c.nom : undefined });
}
async function abre() {
  const f = await elige(); if (!f) return; let o; try { o = JSON.parse(await f.text()); } catch { o = null; }
  if (o?.iconos && typeof o.iconos === 'object') {
    const l = Object.entries(o.iconos).filter(([, u]) => /^data:image\/(png|webp|svg\+xml);/.test(u)); ICONOS = Object.fromEntries(l.map(([k, u]) => [clave(k), u]));
    try { localStorage.setItem(CLAVE + '.iconos', JSON.stringify(ICONOS)); aviso(L`${l.length} iconos de escenario puestos.`); } catch { aviso(L`El archivo de iconos no cabe en este móvil.`); } pinta(); return;
  }
  const l = lista(o?.campanas); if (!l.length) { aviso(L`Ese archivo no es una copia del registro.`); return; }
  D.campanas.push(...l.map(sana)); for (const f of lista(o.fanmade).map(sanaFan)) if (llano(f.nombre) && !D.fanmade.some(y => mismoFan(y, f))) D.fanmade.push({ id: nuevoId(), ...f });
  for (const k of ['campFan', 'escFan']) for (const f of lista(o[k])) { // los que ya estén aquí se quedan como están
    const n = txt(f.nombre).trim().slice(0, 120); if (llano(n) && !D[k].some(y => llano(y.nombre) === llano(n))) D[k].push({ id: nuevoId(), nombre: n, ...(k === 'campFan' ? { escenarios: (Array.isArray(f.escenarios) ? f.escenarios : []).filter(x => typeof x === 'string' && x.trim()).slice(0, 99).map(x => x.slice(0, 120)) } : {}) });
  }
  guarda(); pinta(); aviso(l.length === 1 ? L`Campaña añadida.` : L`${l.length} campañas añadidas.`);
}
const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// ---------- hoja A4 ----------
function hoja(c, blanco) {
  const secs = conValle(c) ? seccionesDe(c).filter(([k]) => !esVecino(k)) : seccionesDe(c); // los vecinos del valle van en su apartado
  const inv = [...c.investigadores]; while (inv.length < 4) inv.push(null);
  const vacias = n => '<div class="l"></div>'.repeat(n), linea = n => `<div class="l${n.tachada ? ' t' : ''}">${esc(n.texto)}${delEsc(c, n) ? `<small>${esc(delEsc(c, n))}</small>` : ''}</div>`, grupos = [];
  for (let i = 0; i < inv.length; i += 4) grupos.push(inv.slice(i, i + 4)); if (grupos.at(-1)) while (grupos.at(-1).length < 4) grupos.at(-1).push(null);
  const fila = (g, t, f, alto) => `<tr class="${alto ? 'alto' : ''}">${g.map(i => `<td><small>${t}</small>${i ? esc(f(i)) : ''}</td>`).join('')}</tr>`;
  const tabla = g => `<table class="invs">${fila(g, L`Jugador`, i => i.jugador)}${fila(g, L`Investigador`, i => i.nombre + (i.estado ? ` (${ESTADOS[i.estado].toLowerCase()})` : '') + (c.jefe === i.id ? '\n★ ' + L`Investigador jefe` : ''))}<tr>${g.map(i => `<td><small>${L`Clase`}</small>${i && CLASES[i.clase] ? `<span class="cl" style="background:${CLASES[i.clase][2]}">${CLASES[i.clase][1]}</span> ${CLASES[i.clase][0]}` : ''}</td>`).join('')}</tr>${fila(g, L`Experiencia`, i => { const t = cuentas(i.mov); return L`Ganada: ${saldo(t.ganada)}   Gastada: ${saldo(t.gastada)}\nSin gastar: ${saldo(i.xp)}`; })}${fila(g, L`Traumas`, i => L`Físicos: ${i.fisico}   Mentales: ${i.mental}`)}${fila(g, L`Apoyos y debilidades de historia`, i => [...i.cartas.map(x => x.tipo === 'apoyo' ? x.nombre : `${x.nombre} (${CARTAS[x.tipo].toLowerCase()})`), i.historia].filter(Boolean).join('\n'), 1)}${conSum(c) ? fila(g, L`Suministros`, listaSum, 1) : ''}${conCiudad(c) ? fila(g, L`Tarea y progreso`, tareaDe) : ''}${tiene(FORTUNA)(c) ? fila(g, L`Rol y nivel de alarma`, i => deFortuna(c, i)) : ''}${fila(g, L`Mazo`, i => i.mazo, 1)}</table>`;
  const px = g => { // experiencia por escenarios, una columna por investigador
    const hs = g.map(i => i ? historial(c, i) : []), es = [{ id: '', nombre: L`Sin escenario` }, ...c.escenarios].filter(e => hs.some(h => h.some(x => x.e.id === e.id))); if (!es.length) return '';
    return `<table class="invs px"><tr><td></td>${g.map(i => `<td><b>${i ? esc(i.nombre) : ''}</b></td>`).join('')}</tr>${es.map(e => `<tr><td>${esc(nombreCorto(e))}</td>${hs.map(h => { const x = h.find(y => y.e.id === e.id); return `<td>${x ? `${x.l.map(m => `${signo(m.n)}${m.txt ? ` ${esc(m.txt)}` : ''}`).join('<br>')}<small>${L`Quedan ${saldo(x.queda)}`}</small>` : ''}</td>`; }).join('')}</tr>`).join('')}</table>`;
  };
  const xps = grupos.map(px).join('');
  const marcas = (t, k) => `<div class="l">${t}: ${blanco ? '<span class="c"></span>'.repeat(8) : `<b>${cuenta(c, k)}</b>`}</div>`;
  const camp = notasCamp(c), fichas = FICHAS.filter(f => blanco || c.bolsa[f[0]]);
  const h = $('#hoja'); h.className = blanco ? 'blanco' : '';
  h.innerHTML = `<div class="marco"></div><table><thead><tr><td></td></tr></thead><tfoot><tr><td></td></tr></tfoot><tbody><tr><td><img class="ct" src="castello-tenebros.webp" alt="Castelló Tenebrós"><h1>${L`Registro de campaña`}</h1><p class="sub">${esc(c.nombre)}${blanco ? '' : ` · ${DIFICULTAD[c.dificultad]}`}</p>
    <h2>${L`Investigadores`}</h2>${grupos.map(tabla).join('')}
    <div class="dos"><h2 style="margin-top:0">${L`Escenarios`}</h2>${c.escenarios.map(e => `<div class="l"><span class="c">${e.hecho ? '×' : ''}</span>${e.int ? `<i>${esc(e.nombre)}</i>` : esc(e.nombre)}${e.resultado || e.xp ? `<small>${esc([e.resultado, e.xp ? L`${e.xp} de experiencia` : ''].filter(Boolean).join(' · '))}</small>` : ''}</div>`).join('')}
    <h2 class="nc">${L`Notas de campaña`}</h2>${contadoresDe(c).map(([k, t]) => marcas(t, k)).join('')}${camp.map(linea).join('')}${vacias(blanco ? Math.max(c.escenarios.some(conSuelto) ? 1 : 0, Math.max(13, c.escenarios.length) - (contadoresDe(c).length && contadoresDe(c).length + 1) - (secs.length > 3 ? 9 : secs.length && 7) - (c.escenarios.some(conSuelto) ? 6 : 0)) : conSum(c) ? 1 : 3)}${secs.map(([k, t], _, l) => `<h${l.length > 1 ? 3 : 2}>${esc(largoSec(c, [k, t]))}</h${l.length > 1 ? 3 : 2}>${notasDe(c, k).map(linea).join('')}${vacias(blanco ? (l.length > 3 ? 2 : l.length > 1 ? 3 : c.escenarios.some(conSuelto) ? 2 : 5) : l.length > 1 ? 1 : 2)}`).join('')}${c.escenarios.filter(e => tachables(e).length && (blanco || Object.keys(e.tach || {}).length)).map(e => `<h3>${esc(nombreCorto(e))}</h3>${tachables(e).map(([t, l]) => `<p style="margin:0 0 1.5mm"><b>${t}:</b> ${l.map(([k, x]) => !blanco && e.tach?.[k] ? `<s>${x}</s>` : x).join(', ')}</p>`).join('')}`).join('')}</div>
    ${hojaViaje(c, blanco)}${hojaValle(c, blanco)}${conCiudad(c) ? `<h2>${L`Artefactos obtenidos`}</h2><p>${(blanco ? ARTEFACTOS.slice(0, -1) : artesDe(c)).map(([k, t]) => { const n = blanco ? 0 : arte(c, k); return `<span style="display:inline-block;margin-right:5mm"><span class="c">${n ? '×' : ''}</span>${n === 2 ? `<s>${t}</s>` : t}</span>`; }).join(' ')}</p>` : ''}${hojaCiudad(c, blanco)}${hojaSueltos(c, blanco)}${conEquipo(c) ? `<h2>${L`Equipo de la expedición`}</h2><table class="invs"><tr><td></td><td><b>${L`Daño`}</b></td><td><b>${L`Horror`}</b></td><td><b>${L`Con quién ha ido`}</b></td></tr>${EQUIPO.map(([k, t]) => { const m = miembro(c, k); return `<tr><td>${m.fuera && !blanco ? `<s>${t}</s>` : t}</td><td>${blanco ? '' : m.dano || ''}</td><td>${blanco ? '' : m.horror || ''}</td><td>${blanco ? '' : esc(c.escenarios.flatMap(e => c.investigadores.filter(i => e.eq?.[i.id] === k).map(i => `${i.nombre} (${nombreCorto(e)})`)).join(', '))}</td></tr>`; }).join('')}</table>` : ''}
    ${fichas.length ? `<h2>${L`Bolsa del caos`}</h2><div class="fichas">${fichas.map(f => `<span>${disco(f)} ${conNombre(f) ? L(f[0]) + ' ' : ''}${blanco ? '____' : `× ${c.bolsa[f[0]]}`}</span>`).join('')}</div>` : ''}${xps ? `<h2>${L`Experiencia por escenarios`}</h2>${xps}` : ''}<p class="pie-ct">${L`Programa hecho por ${'Castelló Tenebrós'}`}</p></td></tr></tbody></table>`;
  imprime(h, L`Registro - ${c.nombre}`);
}
function imprime(h, titulo) {
  dlg.onclose = null; dlg.close(); const tit = document.title; document.title = titulo; // el título es el nombre que se propone para el PDF

  document.fonts.ready.then(() => Promise.all(['16px Teutonic', '16px Crimson', 'bold 16px Crimson', 'italic 16px Crimson', '16px Simbolos'].map(f => document.fonts.load(f)).concat([...h.querySelectorAll('img')].map(i => i.decode())))).catch(() => {}).then(() => { window.print(); pinta(); document.title = tit; });
}

// ---------- crónica ----------
// Lo que pasó, escenario a escenario, para guardar y compartir al acabar la campaña
const fecha = t => new Date(t).toLocaleDateString(VOZ[IDIOMA], { day: 'numeric', month: 'long', year: 'numeric' });
const cronicaArte = c => conCiudad(c) && ARTEFACTOS.some(([k]) => arte(c, k)) ? `<section class="cap"><h2>${L`Artefactos obtenidos`}</h2><ul>${ARTEFACTOS.filter(([k]) => arte(c, k)).map(([k, t]) => `<li${arte(c, k) === 2 ? ' class="t"' : ''}>${t}</li>`).join('')}</ul></section>` : '';
function cronica(c) {
  const suyo = e => notasDe(c, e.id).length || cronicaSuelto(c, e).length || e.resultado || c.notas.some(n => !n.esc && n.en === e.id) || c.investigadores.some(i => i.cartas.some(x => x.esc === e.id) || i.estadoEsc === e.id), l = c.escenarios.filter(e => suyo(e) || (e.hecho && !e.int));
  if (!l.length && !c.notas.length && !cronicaViaje(c) && !cronicaValle(c) && !cronicaArte(c) && !cronicaCiudad(c)) { dlg.close(); aviso(L`Todavía no hay nada que contar: termina un escenario o apunta una nota.`); return; }
  const libre = CAMPANAS.find(x => x.n === c.oficial)?.libre; if (libre) l.sort((a, b) => (a.t || Infinity) - (b.t || Infinity) || 0); // sin orden fijo: según se han jugado
  const ficha = i => CLASES[i.clase] ? `<span class="cl" style="background:${CLASES[i.clase][2]}">${CLASES[i.clase][1]}</span> ` : '', nota = n => `<li${n.tachada ? ' class="t"' : ''}>${esc(n.texto)}</li>`, orden = (a, b) => a.t - b.t;
  const cap = e => {
    const ns = c.notas.filter(n => n.esc === e.id || (!n.esc && n.en === e.id)).sort(orden), quien = e.int ? [] : jugaron(c, e), pasa = [];
    for (const i of c.investigadores) {
      if (i.estado && i.estadoEsc === e.id) pasa.push(`<b>${esc(i.nombre)}</b>: ${ESTADOS[i.estado].toLowerCase()}.`);
      for (const x of i.cartas.filter(x => x.esc === e.id)) pasa.push(`<b>${esc(i.nombre)}</b>: ${esc(x.nombre)} (${CARTAS[x.tipo].toLowerCase()}).`);
    }
    pasa.push(...cronicaSuelto(c, e));
    return `<section class="cap${ns.length > 8 ? '' : ' junto'}"><h2>${icono(e)}${esc(nombreCorto(e))}</h2><p class="meta">${[e.t ? fecha(e.t) : '', quien.length ? esc(quien.map(i => i.nombre + (conEquipo(c) && e.eq?.[i.id] ? ' ' + L`con ${nombreEq(e.eq[i.id])}` : '')).join(', ')) : ''].filter(Boolean).join(' · ')}</p>
      ${e.resultado ? `<p class="res">${esc(e.resultado)}</p>` : ''}${ns.length ? `<ul>${ns.map(nota).join('')}</ul>` : ''}${pasa.length ? `<p class="pasa">${pasa.join('<br>')}</p>` : ''}${e.xp ? `<p class="meta">${L`Experiencia: ${e.xp}`}</p>` : ''}</section>`;
  };
  const recs = seccionesDe(c).map(([k, t]) => [largoSec(c, [k, t]), notasDe(c, k).sort(orden)]).filter(x => x[1].length), resto = c.notas.filter(n => !tituloSec(c, n.esc) && !l.some(e => e.id === n.esc || (!n.esc && e.id === n.en))).sort(orden), dias = l.map(e => e.t).filter(Boolean).sort((a, b) => a - b), f = dias.length ? [...new Set([fecha(dias[0]), fecha(dias.at(-1))])].join(' – ') : '';
  const fin = i => { const t = cuentas(i.mov), tr = [i.fisico ? L`Trauma físico: ${i.fisico}` : '', i.mental ? L`Trauma mental: ${i.mental}` : ''].filter(Boolean).join(' · '), don = nombreEsc(c, i.estadoEsc);
    return `<div class="fin" style="--clase:${CLASES[i.clase]?.[2] || '#8a744a'}"><h3>${ficha(i)}${esc(i.nombre)}${c.jefe === i.id ? ' ★' : ''}</h3>${i.jugador ? `<p class="meta">${esc(i.jugador)}</p>` : ''}<p><b>${i.estado ? ESTADOS[i.estado] : L`Sigue en pie`}</b>${i.estado && don ? ` (${esc(don)})` : ''}</p>${tr ? `<p>${tr}</p>` : ''}<p>${L`Experiencia ganada: ${saldo(t.ganada)}`}</p>${conSum(c) && listaSum(i) ? `<p>${L`Suministros`}: ${listaSum(i)}</p>` : ''}${conCiudad(c) && tareaDe(i) ? `<p>${tareaDe(i)}</p>` : ''}${enMazo(i).length || i.historia ? `<p>${esc([...enMazo(i).map(x => x.nombre), i.historia].filter(Boolean).join(', '))}</p>` : ''}</div>`; };
  const h = $('#hoja'); h.className = 'cronica';
  h.innerHTML = `<div class="marco"></div><table><thead><tr><td></td></tr></thead><tfoot><tr><td><p class="pie-ct">${L`Programa hecho por ${'Castelló Tenebrós'}`}</p></td></tr></tfoot><tbody><tr><td><header><img src="castello-tenebros.webp" alt="Castelló Tenebrós"><p class="sub">${L`Crónica de la campaña`}</p><h1>${esc(c.nombre)}</h1><p class="sub">${[f, DIFICULTAD[c.dificultad]].filter(Boolean).join(' · ')}</p></header>
    ${l.map(cap).join('')}${resto.length ? `<section class="cap"><h2>${L`Notas de campaña`}</h2><ul>${resto.map(nota).join('')}</ul></section>` : ''}${recs.map(([t, l]) => `<section class="cap"><h2>${esc(t)}</h2><ul>${l.map(nota).join('')}</ul></section>`).join('')}${conEquipo(c) && EQUIPO.some(([k]) => tocado(c, k)) ? `<section class="cap"><h2>${L`Equipo de la expedición`}</h2><ul>${EQUIPO.filter(([k]) => tocado(c, k)).map(([k, t]) => `<li${miembro(c, k).fuera ? ' class="t"' : ''}>${esc(t)}: ${tocado(c, k)}</li>`).join('')}</ul></section>` : ''}${cronicaViaje(c)}${cronicaValle(c)}${cronicaCiudad(c)}${cronicaArte(c)}
    ${contadoresDe(c).some(([k]) => cuenta(c, k)) ? `<p class="res">${contadoresDe(c).map(([k, t]) => `${t}: ${cuenta(c, k)}`).join(' · ')}</p>` : ''}
    ${c.investigadores.length ? `<section class="finales"><h2>${L`Los investigadores`}</h2><div>${c.investigadores.map(fin).join('')}</div></section>` : ''}</td></tr></tbody></table>`;
  imprime(h, L`Crónica - ${c.nombre}`);
}

// ---------- órdenes ----------
const HAZ = {
  idioma: d => { if (d.k === IDIOMA) return; D.campanas.forEach(c => { for (const x of [c, ...c.escenarios]) x.nombre = d.k === 'en' ? aIngles(x.nombre) : aEspanol(x.nombre); }); if (!guarda()) return; localStorage.setItem(CLAVE + '.idioma', d.k); location.search ? location.replace(location.pathname) : location.reload(); },
  nueva: nuevaCampana, cierra: () => dlg.close(), abre: () => { if (dlg.open) dlg.close(); abre(); }, mic: dicta, compruebaMicro, anota,
  regresos: () => ventana(`<h2>${L`Regreso a…`}</h2><p class="suave">${L`Las mismas campañas con las cajas «Regreso a».`}</p><div class="lista">${CAMPANAS.map((c, i) => c.regreso ? `<button data-a="crea" data-k="${i}">${esc(aIdioma(c.n))}</button>` : '').join('')}</div><div class="fila"><button data-a="nueva">${L`Volver`}</button></div>`),
  crea: d => { if (d.k === 'p') propia(); else if (d.k === 's') listaSueltos(); else eligeDificultad(+d.k); },
  creaCon: d => { const c = CAMPANAS[d.k]; crea(aIdioma(c.n), c.e.split('|').map(l => l[0] === '~' ? '~' + aIdioma(l.slice(1)) : aIdioma(l)), c.n, +d.d, iniciales(c.n, +d.d)[d.p].fichas); },
  compras: (d, c) => compras(c, c.investigadores.find(x => x.id === d.i), +d.k),
  puntosSum: (d, c) => { const i = c.investigadores.find(x => x.id === d.i), s = i.sum = structuredClone(sumDe(i)); if (puntos(c, i, +d.k) + +d.d >= 0) s.pt[d.k] += +d.d; guarda(); compras(c, i, +d.k); },
  compraSum: (d, c) => { const i = c.investigadores.find(x => x.id === d.i), s = i.sum = structuredClone(sumDe(i)), v = V.compra; s.c[v][d.k] = num((s.c[v][d.k] || 0) + +d.d); if (!comprado(i, d.k)) delete s.aj[d.k]; guarda(); compras(c, i, v); },
  usaSum: (d, c) => { const i = c.investigadores.find(x => x.id === d.i), s = i.sum = structuredClone(sumDe(i)); s.aj[d.k] = lleva(i, d.k) + +d.d - comprado(i, d.k); guarda(); pinta(); },
  cont: (d, c) => { c.cont = { ...c.cont, [d.k]: num(cuenta(c, d.k) + +d.d) }; guarda(); pinta(); },
  llenaBolsa: (d, c) => { c.bolsa = iniciales(c.oficial, c.dificultad)[d.k].fichas; guarda(); pinta(); },
  suelto: d => crea(aIdioma(d.k), [aIdioma(d.k)], d.k),
  vista: async (d, c) => { const va = await Vista.cambia(d.k); pinta(); const y = dlg.scrollTop; c ? menu(c) : HAZ.menuInicio(); dlg.scrollTop = y; if (d.k === 'teclado') { if (Vista.teclado) aviso(L`Ahora el botón del micrófono abre el teclado. Toca allí su micrófono para dictar: la aplicación no puede pulsarlo por ti.`); } else if (!va) aviso(L`El móvil no deja mantener la pantalla encendida ahora. Mira si está puesto el ahorro de batería.`); },
  menuInicio: () => ventana(`<h2>${L`Registro de campaña`}</h2><div class="lista"><button data-a="guardar"${D.campanas.length ? '' : ' disabled'}>${L`Guardar una copia de todo`}</button><button data-a="abre">${L`Abrir una copia o los iconos`}</button><button data-a="compruebaMicro">${L`Comprobar el micrófono`}</button>${ajustes()}</div><p class="suave">${L`Todo está solo en este móvil. Si borras los datos del navegador, se pierde: guarda una copia de vez en cuando.`}</p><div class="fila"><button data-a="cierra">${L`Cerrar`}</button></div>`),
  menu: (d, c) => menu(c), nombres: (d, c) => nombres(c),
  guardar: (d, c) => guardar(c), copia: (d, c) => { baja(contenidoCopia(c), `${nombreCopia(c)}.json`); copiada(c); }, envia: (d, c) => envia(c),
  cronica: (d, c) => cronica(c), pdf: (d, c) => hoja(c), pdfBlanco: (d, c) => hoja({ ...c, investigadores: [], notas: [], bolsa: {}, escenarios: c.escenarios.map(e => ({ ...e, hecho: false, resultado: '', xp: 0 })) }, true),
  borraCamp: (d, c) => { dlg.onclose = null; dlg.close(); quita(L`«${c.nombre}» borrada.`, () => { D.campanas = D.campanas.filter(x => x !== c); history.replaceState(null, '', '#/'); }); },
  instala: async () => { if (!instalar) { comoInstalar(); return; } const i = instalar; instalar = null; await i.prompt(); },
  busca: () => { V.busca = V.busca == null ? '' : null; pinta(); $('#busca')?.focus(); },
  para: d => { if (dlg.open) { dlg.onclose = null; dlg.close(); } V.para = d.p; const t = $('#nota'), con = document.activeElement === t; pinta(); if (con) $('#nota').focus(); },
  edita: d => { oye?.stop(); V.edita = d.n; V.aNueva = false; pinta(); const t = $('#edita'); t.focus(); t.setSelectionRange(t.value.length, t.value.length); },
  finEdita: () => { if (oye?.id) oye.stop(); $('#edita')?.blur(); V.edita = ''; pinta(); },
  tacha: (d, c) => { const n = c.notas.find(x => x.id === d.n); n.tachada = !n.tachada; guarda(); pinta(); },
  borraNota: (d, c) => { V.edita = ''; quita(L`Nota borrada.`, () => c.notas = c.notas.filter(n => n.id !== d.n)); },
  mueveNota: (d, c) => { c.notas.find(x => x.id === d.n).esc = ''; V.edita = ''; guarda(); pinta(); aviso(L`Pasada a notas de campaña.`); },
  aSeccion: (d, c) => { c.notas.find(x => x.id === d.n).esc = d.k; const e = c.escenarios.find(e => grupoDe(c, e)?.l.some(x => x[0] === d.k)); if (e) V['ab' + e.id] = 1; V.edita = ''; if (dlg.open) { dlg.onclose = null; dlg.close(); } guarda(); pinta(); aviso(L`Pasada a ${tituloSec(c, d.k)}.`); },
  secciones: (d, c) => ventana(`<h2>${d.n ? L`Pasar la nota a…` : L`¿Dónde va la nota?`}</h2><div class="lista">${gruposSec(c).map(g => `${g.esc || g.t ? `<h3>${esc(g.t || aIdioma([].concat(g.esc)[0]))}</h3>` : ''}${g.l.map(([k, t]) => `<button data-a="${d.n ? 'aSeccion' : 'para'}" data-${d.n ? 'k' : 'p'}="${k}"${d.n ? ` data-n="${d.n}"` : ''}>${esc(t)}</button>`).join('')}`).join('')}</div><div class="fila"><button data-a="cierra">${L`Cancelar`}</button></div>`),
  descarta: (d, c) => { const e = c.escenarios.find(x => x.id === d.i); e.tach = { ...e.tach }; if (e.tach[d.k]) delete e.tach[d.k]; else e.tach[d.k] = true; guarda(); pinta(); },
  editaSec: (d, c) => { const x = c.secs?.find(x => x.id === d.k);
    ventana(`<h2>${x ? L`Cambiar la sección` : L`Añadir una sección`}</h2><form id="fsec"><label>${L`Nombre`}<input id="csec" maxlength="60" value="${esc(x?.t)}" autocomplete="off" autocapitalize="sentences"></label><p class="suave">${L`Es un titular más en las notas, para apuntar debajo lo que quieras.`}</p><div class="fila"><button class="prim">${L`Guardar`}</button>${x ? `<button type="button" data-a="borraSec" data-k="${x.id}">${L`Borrar`}</button>` : ''}<button type="button" data-a="cierra">${L`Cancelar`}</button></div></form>`);
    $('#csec').focus(); $('#fsec').onsubmit = ev => { ev.preventDefault(); const t = $('#csec').value.replace(/\s+/g, ' ').trim(); if (!t) return; if (x) x.t = t; else { const id = nuevoId(); c.secs = [...c.secs || [], { id, t }]; V.para = id; } guarda(); dlg.close(); pinta(); }; },
  borraSec: (d, c) => { dlg.close(); quita(L`Sección borrada: sus notas pasan a notas de campaña.`, () => { c.secs = c.secs.filter(x => x.id !== d.k); c.notas.forEach(n => { if (n.esc === d.k) n.esc = ''; }); }); },
  artefacto: (d, c) => { const f = v => { c.art = { ...c.art, [d.k]: v }; if (!v) delete c.art[d.k]; }; if (arte(c, d.k)) quita(L`Artefacto sin marcar.`, () => f(0)); else { f(1); guarda(); pinta(); } },
  tachaArte: (d, c) => { c.art = { ...c.art, [d.k]: arte(c, d.k) === 2 ? 1 : 2 }; guarda(); pinta(); },
  ...ORDENES_VIAJE, ...ORDENES_VALLE, ...ORDENES_CIUDAD, ...ORDENES_SUELTOS, ...ORDENES_MESA,
  equipo: (d, c) => equipo(c, d.e),
  mismos: (d, c) => { const e = c.escenarios.find(x => x.id === d.e); e.eq = Object.fromEntries(jugaron(c, e).map(i => [i.id, parejas(c, previo(c, e))[i.id]]).filter(x => x[1] && !miembro(c, x[1]).fuera)); guarda(); equipo(c, d.e); },
  dano: (d, c) => { const m = miembro(c, d.k), t = d.i.split('/'); c.equipo = { ...c.equipo, [d.k]: { ...m, [t[1]]: num(m[t[1]] + +d.d) } }; guarda(); equipo(c, t[0]); },
  fuera: (d, c) => { const m = miembro(c, d.k); c.equipo = { ...c.equipo, [d.k]: { ...m, fuera: !m.fuera } }; guarda(); equipo(c, d.e); },
  jugo: (d, c) => { const e = c.escenarios.find(x => x.id === d.e), l = jugaron(c, e).map(i => i.id); e.jug = l.includes(d.i) ? l.filter(x => x !== d.i) : [...l, d.i]; guarda(); pinta(); },
  hecho: (d, c) => { const e = c.escenarios.find(x => x.id === d.e); e.hecho = !e.hecho; if (e.hecho) { e.t = Date.now(); e.jug = jugaron(c, e).map(i => i.id); } if (e.hecho && c.ahora === e.id) c.ahora = ''; if (e.hecho && !e.int) c.sinCopia = true; guarda(); pinta(); if (e.hecho && !e.int) pideCopia(c, e); },
  ahora: (d, c) => { const e = c.escenarios.find(x => x.id === d.e); c.ahora = e.id; e.hecho = false; guarda(); location.hash = `#/${c.id}/esc/${e.id}/antes`; },
  empieza: (d, c) => { const e = c.escenarios.find(x => x.id === d.e); c.ahora = e.id; e.hecho = false; V.para = 'camp'; guarda(); location.hash = `#/${c.id}/notas`; },
  sube: (d, c) => { const l = c.escenarios, i = l.findIndex(x => x.id === d.e); l.splice(i + +d.d, 0, ...l.splice(i, 1)); guarda(); pinta(); },
  masEsc: (d, c) => anadeEsc(c), ponEsc: (d, c) => ponEsc(c, d.k), nuevoEscFan: (d, c) => { const n = c ? $('#pval').value.trim() : ''; if (n && !sugeridosEsc(n).includes('data-f') && !sugeridosEsc(n).includes('ponEsc')) { guardaFan('escFan', { nombre: n.replace(/^[\s~]+/, '') }); ponEsc(c, n.replace(/^[\s~]+/, ''), true); } else escFanmade(c, null, n); },
  usaFan: (d, c) => { const f = D[d.k].find(f => f.id === d.f); if (d.k === 'escFan') ponEsc(c, f.nombre, true); else crea(f.nombre, f.escenarios, '', 1, {}, { fan: true }); },
  editaFan: (d, c) => { const f = D[d.k].find(f => f.id === d.f); if (d.k === 'escFan') escFanmade(c, f, c ? $('#pval').value.trim() : ''); else propia(f); },
  borraEsc: (d, c) => { const e = c.escenarios.find(x => x.id === d.e); quita(L`«${nombreCorto(e)}» borrado. Sus notas siguen en «Notas de campaña».`, () => { c.escenarios = c.escenarios.filter(x => x !== e); c.notas.forEach(n => { if (n.esc === e.id) n.esc = ''; }); c.investigadores.forEach(i => i.mov.forEach(m => { if (m.esc === e.id) { m.esc = ''; if (m.tipo === 'esc') { m.tipo = 'extra'; m.txt = nombreCorto(e); } } })); /* la experiencia se queda */ history.replaceState(null, '', `#/${c.id}/esc`); }); },
  xpEsc: (d, c) => { const e = c.escenarios.find(x => x.id === d.i); e.xp = num((e.xp || 0) + +d.d); guarda(); pinta(); },
  reparte: (d, c) => { const e = c.escenarios.find(x => x.id === d.e), k = (e.xp || 0) - (e.sumada || 0); c.investigadores.filter(i => !i.estado).forEach(i => { const m = i.mov.find(x => x.tipo === 'esc' && x.esc === e.id); if (m) m.n += k; else i.mov.push({ id: nuevoId(), tipo: 'esc', esc: e.id, n: k, txt: '' }); i.mov = i.mov.filter(x => x.n); cuadra(i); }); e.sumada = e.xp; guarda(); pinta(); aviso(L`Experiencia repartida.`); },
  inv: (d, c) => { const i = c.investigadores.find(x => x.id === d.i); i[d.k] = num((i[d.k] || 0) + +d.d); guarda(); pinta(); },
  gasto: (d, c) => movimiento(c, c.investigadores.find(x => x.id === d.i), 'gasto'), extra: (d, c) => movimiento(c, c.investigadores.find(x => x.id === d.i), 'extra'),
  movim: (d, c) => { const i = c.investigadores.find(x => x.id === d.i), m = i.mov.find(x => x.id === d.m); movimiento(c, i, m.tipo, m); },
  punto: d => { const t = $('#mpto'); t.value = Math.max(1, num(+t.value + +d.d)); },
  borraMov: (d, c) => { oye?.stop(); dlg.close(); const i = c.investigadores.find(x => x.id === d.i); quita(L`Movimiento borrado.`, () => { i.mov = i.mov.filter(x => x.id !== d.m); cuadra(i); }); },
  pex: (d, c) => { oye?.stop(); historialPex(c, c.investigadores.find(x => x.id === d.i)); },
  salud: (d, c) => ponSalud(c, c.investigadores.find(x => x.id === d.i)), version: d => { $('#nsal').value = d.k; $('#ncor').value = d.d; },
  carta: (d, c) => { const i = c.investigadores.find(x => x.id === d.i); carta(c, i, i.cartas.find(x => x.id === d.m)); },
  borraCarta: (d, c) => { dlg.close(); const i = c.investigadores.find(x => x.id === d.i); quita(L`Carta borrada.`, () => i.cartas = i.cartas.filter(x => x.id !== d.m)); },
  clase: (d, c) => { const i = c.investigadores.find(x => x.id === d.i); i.clase = i.clase === d.k ? '' : d.k; guarda(); pinta(); },
  jefe: (d, c) => { c.jefe = c.jefe === d.i ? '' : d.i; guarda(); pinta(); },
  aInv: (d, c) => { V.inv = d.i; location.hash = `#/${c.id}/inv`; },
  verInv: d => { V.inv = d.i; const x = $('.pests').scrollLeft; pinta(); $('main').scrollTop = 0; $('.pests').scrollLeft = x; $('.pests .on').scrollIntoView({ inline: 'nearest', block: 'nearest' }); },
  masInv: (d, c) => anadeInv(c),
  fanmade: (d, c) => { const i = c.investigadores.find(i => i.id === d.i), f = D.fanmade.find(f => f.id === d.f); fanmade(c, i, f, i ? i.nombre : $('#ninv').value.trim()); },
  claseFan: d => dlg.querySelectorAll('.clases button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === d.k && b.getAttribute('aria-pressed') !== 'true')),
  ponInv: (d, c) => {
    const f = D.fanmade.find(f => f.id === d.f), x = INVESTIGADORES[d.k], i = c.investigadores.find(i => i.id === d.i);
    if (!i) { if (f) nuevoInv(c, '', '', deFan(f)); else nuevoInv(c, enSuIdioma(x), x[1]); return; }
    if (f) Object.assign(i, deFan(f)); else { i.nombre = enSuIdioma(x); i.clase = x[1]; delete i.salud; delete i.cordura; delete i.fan; } /* las de su carta */ guarda(); pinta();
  },
  borraInv: (d, c) => { const i = c.investigadores.find(x => x.id === d.i); quita(L`${i.nombre} ya no está.`, () => { c.investigadores = c.investigadores.filter(x => x !== i); if (c.jefe === i.id) c.jefe = ''; }); },
  ficha: (d, c) => { c.bolsa[d.k] = num((c.bolsa[d.k] || 0) + +d.d); if (!c.bolsa[d.k]) delete c.bolsa[d.k]; guarda(); pinta(); },
};
document.addEventListener('click', e => {
  const n = e.target.closest('[data-nombre]'); if (n) { ponNombre(n.dataset.nombre); return; }
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const k = [b.dataset.a, b.dataset.k, b.dataset.i, b.dataset.d]; HAZ[k[0]](b.dataset, actual());
  if (k[3]) [...document.querySelectorAll('[data-a]')].find(x => x.dataset.a === k[0] && x.dataset.k === k[1] && x.dataset.i === k[2] && x.dataset.d === k[3])?.focus({ preventScroll: true }); // el botón de sumar sigue bajo el dedo y con el foco
});
document.addEventListener('input', e => {
  const t = e.target, c = actual();
  if (t.id === 'nota') V.borrador = t.value; else if (t.id === 'busca') { V.busca = t.value; $('#hallado').innerHTML = hallado(c); }
  else if (t.id === 'pval' && $('#fesc')) dlg.querySelector('.sug').innerHTML = sugeridosEsc(t.value);
  else if (t.id === 'ninv') dlg.querySelector('.sug').innerHTML = sugeridos(t.value);
  else if (t.id === 'edita') { const v = t.value.replace(/\s*\n\s*/g, ' ').trim(); if (v) { c.notas.find(n => n.id === t.dataset.n).texto = v; guarda(); } }
  else if (t.dataset.c === 'signo') escribeSigno(c, t.dataset.i, t.value);
  else if (t.dataset.c === 'prop') escribeProp(c, t);
  else if (t.dataset.c && t.dataset.c !== 'eq') { const [q, k] = t.dataset.c.split('.'), o = q === 'camp' ? c : (q === 'esc' ? c.escenarios : c.investigadores).find(x => x.id === t.dataset.i); if (k === 'nombre' && !t.value.trim()) return; if (k === 'dificultad') cambiaDificultad(c, +t.value); else o[k] = t.tagName === 'SELECT' && k !== 'estadoEsc' ? +t.value : t.value; if (q === 'inv' && k === 'nombre') { $('#sug').innerHTML = sugeridos(t.value, o); $('.pests').outerHTML = pestanas(c); } if (k === 'estado') o.estadoEsc = +t.value ? o.estadoEsc || escActual(c)?.id || ultimoJugado(c) : ''; guarda(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { if (e.target.id === 'nota') { e.preventDefault(); anota(); } else if (e.target.id === 'edita') { e.preventDefault(); HAZ.finEdita(); } } });
document.addEventListener('change', e => { if (e.target.dataset.c === 'camp.dificultad') { if (!dlg.open) pinta(); return; } if (e.target.dataset.c === 'eq') { const c = actual(), d = e.target.dataset, x = c.escenarios.find(x => x.id === d.e); x.eq = { ...x.eq, [d.i]: e.target.value }; guarda(); equipo(c, d.e); return; } if (e.target.dataset.c === 'inv.tarea' || (e.target.dataset.c === 'prop' && e.target.tagName === 'SELECT')) { pinta(); return; } if (e.target.dataset.c !== 'inv.estado') return; const c = actual(); if (+e.target.value && c.jefe === e.target.dataset.i) { c.jefe = ''; guarda(); aviso(L`Era el investigador jefe: elige a otro.`); } pinta(); });
document.addEventListener('toggle', e => { if (e.target.dataset?.e) V['ab' + e.target.dataset.e] = e.target.open; }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) oye?.stop(); });
document.addEventListener('focusin', e => { if (e.target.id === 'nota') V.aNueva = true; else if (e.target.id === 'edita') V.aNueva = false; });
window.addEventListener('hashchange', () => { if (oye) oye.stop(); if (dlg.open) { dlg.onclose = null; dlg.close(); } V.busca = null; V.edita = ''; V.vecino = ''; pinta(); });

window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalar = e; });
window.addEventListener('appinstalled', () => { instalada = true; instalar = null; if (!actual() && !dlg.open) pinta(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
pinta();
bienvenidaMicro();
cargaIconos();
