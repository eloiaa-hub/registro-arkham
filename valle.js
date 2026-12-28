// El valle de La fiesta del valle de la cicuta: días y noches, zonas exploradas y vecinos. Lo usa app.js, de donde salen L, esc, guarda, pinta y las notas.
// En la campaña, valle = { m: momento actual (0 = I Día … 5 = III Noche), z: { zona: momento en que se marcó }, r: { vecino: nivel de relación }, f: { vecino: true si su nombre está tachado } }.
// Las notas de cada vecino son notas normales con su clave de sección. Solo nombres: nada de lo que cuenta la guía.
const ZONAS = [['minas', 'Minas de la Punta Norte', 'North Point Mine', 'Mines de la Punta Nord', 'Escrito en la roca', 10], ['puerto', 'Puerto de la Cicuta', 'Hemlock Harbor', 'Port de la Cicuta', 'La Casa Cicuta', 14], ['cresta', 'Cresta Perla', 'Pearl Ridge', 'Cresta Perla', 'El páramo silencioso', 19], ['costa', 'Costa de Akwan', 'Akwan Shoreline', "Costa d'Akwan", 'La hermana perdida', 23],
  ['cienaga', 'Ciénaga de Eastwick', 'Eastwick Bog', "Aiguamoll d'Eastwick", 'La cosa de las profundidades', 27], ['bosque', 'Bosque Oriental', 'Western Woods', 'Bosc Oriental', 'La hondonada retorcida', 34], ['campos', 'Campos del Sur', 'Southern Fields', 'Camps del Sud', 'La noche más larga', 46]]; // con su escenario y su página en la guía en español
const VECINOS = [['rachel', 'Madre Rachel', 'Mother Rachel', 'Mare Rachel', 6], ['leah', 'Leah Atwood', '', '', 6], ['simeon', 'Simeon Atwood', '', '', 6], ['william', 'William Cicuta', 'William Hemlock', '', 6], ['river', 'River Hawthorne', '', '', 6], ['gideon', 'Gideon Mizrah', '', '', 6], ['judith', 'Judith Park', '', '', 7], ['theo', 'Theo Peters', '', '', 7]]; // con las casillas de su nivel en la hoja
const MOMENTOS = 6;

const conValle = c => esDe(c, /valle de la cicuta/i), valleDe = c => ({ m: 0, z: {}, r: {}, f: {}, ...c.valle }), esVecino = k => VECINOS.some(x => x[0] === k);
const enIdioma = ([, es, en, ca]) => (IDIOMA === 'en' ? en : IDIOMA === 'ca' ? ca : '') || es;
const momento = m => `${['I', 'II', 'III'][m >> 1]} ${m % 2 ? L`Noche` : L`Día`}`;
const sitio = x => `<i>${esc(aIdioma(x[4]))}</i>${IDIOMA === 'en' ? '' : ` · ${L`pág. ${x[5]}`}`}`; // las páginas son las de la edición en español
const SOL = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.500"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900l2.100 2.100M17 17l2.100 2.100M4.900 19.100L7 17M17 7l2.100-2.100"/></svg>', LUNA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.500 14.500A8.500 8.500 0 0 1 9.500 4.500a8.500 8.500 0 1 0 10 10z"/></svg>';
const zonasDe = (c, m) => ZONAS.filter(([k]) => valleDe(c).z[k] === m);

// ---------- pantalla ----------
function valle(c) {
  const v = valleDe(c), n = ZONAS.filter(([k]) => k in v.z).length;
  return `<h3>${L`Día y hora`}</h3><div class="pasos momento"><span>${v.m % 2 ? LUNA : SOL}${momento(v.m)}</span><span class="paso"><button data-a="hora" data-d="-1" aria-label="${L`Volver atrás`}"${v.m ? '' : ' disabled'}>−</button><button data-a="hora" data-d="1" class="prim" aria-label="${L`Avanzar`}"${v.m < MOMENTOS - 1 ? '' : ' disabled'}>+</button></span></div>
    <div class="dias">${Array.from({ length: MOMENTOS }, (_, m) => `<button data-a="momento" data-k="${m}" class="${m < v.m ? 'ido' : ''}" aria-pressed="${m === v.m}"><b>${m % 2 ? LUNA : SOL}${momento(m)}</b>${zonasDe(c, m).map(x => `<small>${esc(enIdioma(x))}</small>`).join('')}</button>`).join('')}</div>
    <h3 class="rec">${L`Zonas exploradas`} <small>${L`${n} de ${ZONAS.length}`}</small></h3><ul class="llaves">${ZONAS.map(x => { const [k] = x, t = esc(enIdioma(x)), si = k in v.z; return `<li><button class="marca" data-a="zona" data-k="${k}" aria-pressed="${si}" aria-label="${t}">${si ? '✕' : ''}</button><button class="lleva" data-a="zona" data-k="${k}" data-i="t"><b>${t}</b><span>${sitio(x)}${si ? ` · ${momento(v.z[k])}` : ''}</span></button></li>`; }).join('')}</ul>
    <h3 class="rec">${L`Personajes`}</h3>${VECINOS.map(x => { const [k, , , , max] = x, r = v.r[k] || 0, t = esc(enIdioma(x)), l = notasDe(c, k);
      return `<section class="vecino${v.f[k] ? ' tach' : ''}"><h4><span>${t}</span>${boton('tachaVecino', 'tacha', v.f[k] ? L`Quitar el tachado` : L`Tachar`, `data-k="${k}" aria-pressed="${!!v.f[k]}"`)}</h4><div class="nivel" role="group" aria-label="${L`Nivel de relación de ${t}`}"><span>${L`Nivel de relación`} <b>${r}</b></span><div>${Array.from({ length: max }, (_, i) => `<button data-a="nivel" data-k="${k}" data-i="${i + 1}" data-d="1" aria-pressed="${i < r}" aria-label="${L`Nivel ${i + 1}`}"></button>`).join('')}</div></div>${l.length ? listaNotas(l) : ''}<button data-a="anotaDe" data-k="${k}" aria-pressed="${V.vecino === k}">${L`Añadir una nota`}</button></section>`; }).join('')}`;
}
function resumenValle(c) { // en las notas y antes de empezar: lleva a la pestaña
  if (!conValle(c)) return ''; const v = valleDe(c), l = VECINOS.filter(([k]) => v.r[k] && !v.f[k]);
  return `<button class="lleva equipo" data-a="aValle"><b class="tt">${L`Valle`}: ${momento(v.m)}</b><span>${L`Zonas exploradas`}: ${esc(ZONAS.filter(([k]) => k in v.z).map(enIdioma).join(', ')) || L`ninguna`}</span><span>${L`Nivel de relación`}: ${esc(l.map(x => `${enIdioma(x)} ${v.r[x[0]]}`).join(', ')) || L`todos a 0`}</span></button>`;
}
const ponValle = (c, x) => { c.valle = { ...valleDe(c), ...x }; guarda(); pinta(); };
const ORDENES_VALLE = {
  aValle: (d, c) => { location.hash = `#/${c.id}/valle`; },
  hora: (d, c) => ponValle(c, { m: Math.max(0, Math.min(MOMENTOS - 1, valleDe(c).m + +d.d)) }),
  momento: (d, c) => ponValle(c, { m: +d.k }),
  zona: (d, c) => { const v = valleDe(c), z = { ...v.z }; if (d.k in z) { delete z[d.k]; quita(L`Zona sin marcar.`, () => { c.valle = { ...v, z }; }); } else { z[d.k] = v.m; ponValle(c, { z }); } },
  nivel: (d, c) => { const r = valleDe(c).r, n = +d.i; ponValle(c, { r: { ...r, [d.k]: r[d.k] === n ? n - 1 : n } }); },
  tachaVecino: (d, c) => { const f = { ...valleDe(c).f }; if (f[d.k]) delete f[d.k]; else f[d.k] = true; ponValle(c, { f }); },
  anotaDe: d => { V.vecino = V.para = d.k; pinta(); document.querySelector(`[data-a=anotaDe][data-k=${d.k}]`)?.scrollIntoView({ block: 'nearest' }); $('#nota').focus(); },
  finVecino: () => { V.vecino = ''; V.para = 'camp'; pinta(); },
};

// ---------- copias y papel ----------
function sanaValle(x) {
  const o = v => v && typeof v === 'object' ? v : {}, z = o(x.z), r = o(x.r), m = n => Math.min(MOMENTOS - 1, num(n));
  return { m: m(x.m), z: Object.fromEntries(ZONAS.filter(([k]) => Object.hasOwn(z, k)).map(([k]) => [k, m(z[k])])), r: Object.fromEntries(VECINOS.map(([k, , , , max]) => [k, Math.min(max, num(r[k]))]).filter(y => y[1])), f: Object.fromEntries(VECINOS.filter(([k]) => o(x.f)[k] === true).map(([k]) => [k, true])) };
}
function hojaValle(c, blanco) {
  if (!conValle(c)) return ''; const v = valleDe(blanco ? {} : c), d = { ...c, valle: v };
  return `<div class="viaje valle"><div><h2>${L`Día y hora`}</h2><table class="invs">${[0, 2, 4].map(f => `<tr>${[f, f + 1].map(m => `<td><small>${momento(m)}${!blanco && m === v.m ? ` ← ${L`ahora`}` : ''}</small>${esc(zonasDe(d, m).map(enIdioma).join(', '))}</td>`).join('')}</tr>`).join('')}</table></div>
    <div><h2>${L`Zonas exploradas`}</h2>${ZONAS.map(x => `<div class="l"><span class="c">${x[0] in v.z ? '×' : ''}</span>${esc(enIdioma(x))} <small>${sitio(x)}</small></div>`).join('')}</div></div>
    <h2>${L`Personajes`}</h2><div class="vecinos">${VECINOS.map(x => { const l = blanco ? [] : notasDe(c, x[0]), r = v.r[x[0]] || 0; return `<div><h3>${v.f[x[0]] ? `<s>${esc(enIdioma(x))}</s>` : esc(enIdioma(x))}</h3><p>${L`Nivel de relación`} ${Array.from({ length: x[4] }, (_, i) => `<span class="c">${i < r ? '×' : ''}</span>`).join('')}</p>${l.map(n => `<div class="l${n.tachada ? ' t' : ''}">${esc(n.texto)}</div>`).join('')}${'<div class="l"></div>'.repeat(blanco ? 4 : l.length ? 0 : 1)}</div>`; }).join('')}</div>`;
}
function cronicaValle(c) {
  const v = valleDe(c), z = ZONAS.filter(([k]) => k in v.z).sort((a, b) => v.z[a[0]] - v.z[b[0]]), l = VECINOS.filter(([k]) => v.r[k] || v.f[k]); if (!conValle(c) || (!v.m && !z.length && !l.length)) return '';
  return `<section class="cap"><h2>${L`Valle`}</h2><p class="meta">${momento(v.m)}</p>${z.length ? `<p>${z.map(x => `${esc(enIdioma(x))} (${momento(v.z[x[0]])})`).join(' → ')}</p>` : ''}${l.length ? `<ul>${l.map(x => `<li${v.f[x[0]] ? ' class="t"' : ''}>${esc(enIdioma(x))}: ${L`nivel de relación ${v.r[x[0]] || 0}`}</li>`).join('')}</ul>` : ''}</section>`;
}
