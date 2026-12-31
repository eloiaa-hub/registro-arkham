// Lo que piden apuntar tres escenarios independientes. Va con el escenario, por su nombre: sale igual si se juega suelto que metido en otra campaña. Lo usa app.js, de donde salen L, esc, paso, guarda, pinta y las notas.
// En la campaña, prop = { son, pistas, ali, riv, puntos } en números y { rol, exp, alarma } por investigador. ali, riv y rol son la posición en su lista, desde 1. Las listas de nombres son secciones de las notas (SECCIONES).
const ABISMO = ['Guardianes del abismo', 'El letargo eterno', 'El usurpador de la noche', "The Eternal Slumber", "The Night's Usurper"], FORTUNA = ['Fortuna e insensatez'], GALA = ['La gala del ecuador del invierno'];
const ROLES = () => ['', L`El rostro`, L`El músculo`, L`El ladrón`, L`El estafador`], FACCIONES = () => ['', L`La Fundación`, L`Universidad Miskatonic`, L`El Sindicato`, L`La Logia del Crepúsculo de Plata`, L`Lugareños de Kingsport`]; // al guardarse por número, una nueva iría al final
const llamado = (e, l) => l.some(n => clave(n) === clave(aEspanol(e.nombre))), tiene = l => c => c.escenarios.some(e => llamado(e, l));
const prop = (c, k, i) => (i ? c.prop?.[k]?.[i] : c.prop?.[k]) || 0, extraGala = p => Math.min(5, Math.floor(p / 10)); // experiencia extra: 1 por cada 10 puntos, hasta 5
const rolDe = (c, i) => prop(c, 'rol', i.id) ? ROLES()[prop(c, 'rol', i.id)] + (prop(c, 'exp', i.id) ? ` (${L`Experimentado`})` : '') : '';
const deFortuna = (c, i) => [rolDe(c, i), prop(c, 'alarma', i.id) ? L`Nivel de alarma: ${prop(c, 'alarma', i.id)}` : ''].filter(Boolean).join(' · ');
const conSuelto = e => [ABISMO, FORTUNA, GALA].some(l => llamado(e, l));

// ---------- pantalla ----------
const elige1 = (k, i, l, n, quita, t) => `<label>${t}<select data-c="prop" data-k="${k}" data-i="${i}">${l.map((x, q) => `<option value="${q}"${q === n ? ' selected' : ''}${q && q !== n && quita.includes(q) ? ' disabled' : ''}>${x || L`Sin elegir`}</option>`).join('')}</select></label>`;
const avisoGala = p => extraGala(p) ? L`Experiencia extra por la puntuación: ${extraGala(p)}. Súmala en «Experiencia ganada».` : L`Con 10 puntos o más hay experiencia extra.`;
function propio(c, e) {
  if (llamado(e, ABISMO)) return `<div class="propio">${paso('prop', 'son', '', prop(c, 'son'), L`Soñadores en el Abismo`)}</div>`;
  if (llamado(e, FORTUNA)) {
    const l = jugaron(c, e), usados = l.map(i => prop(c, 'rol', i.id));
    return `<div class="propio"><h4 class="rec">${L`Entre la parte I y la parte II`}</h4><p class="suave">${L`Solo si lo dejáis ahí para seguir otro día.`}</p>${l.map(i => `<div class="eq">${elige1('rol', i.id, ROLES(), prop(c, 'rol', i.id), usados, `<b>${esc(i.nombre)}</b> · ${L`Rol`}`)}${prop(c, 'rol', i.id) ? `<button data-a="propExp" data-i="${i.id}" aria-pressed="${!!prop(c, 'exp', i.id)}">${L`Experimentado`}</button>` : ''}${paso('prop', 'alarma', i.id, prop(c, 'alarma', i.id), L`Nivel de alarma`)}</div>`).join('') || `<p class="suave">${L`Añade antes a quien juega, en «Investigadores».`}</p>`}${paso('prop', 'pistas', '', prop(c, 'pistas'), L`Pistas en El manantial de fortuna`)}</div>`;
  }
  if (llamado(e, GALA)) return `<div class="propio">${elige1('ali', '', FACCIONES(), prop(c, 'ali'), [prop(c, 'riv')], L`Facción aliada`)}${elige1('riv', '', FACCIONES(), prop(c, 'riv'), [prop(c, 'ali')], L`Facción rival`)}<label>${L`Puntuación`}<input data-c="prop" data-k="puntos" data-i="" type="number" inputmode="numeric" min="0" max="999" value="${prop(c, 'puntos') || ''}" enterkeyhint="done"></label><p class="suave extra">${avisoGala(prop(c, 'puntos'))}</p></div>`;
  return '';
}
function ponProp(c, k, i, v) { // el rol, la alarma y «experimentado», por investigador
  c.prop = { ...c.prop }; if (i) { c.prop[k] = { ...c.prop[k], [i]: v }; if (!v) { delete c.prop[k][i]; if (k === 'rol' && c.prop.exp) { c.prop.exp = { ...c.prop.exp }; delete c.prop.exp[i]; } } } else if (v) c.prop[k] = v; else delete c.prop[k]; guarda();
}
function escribeProp(c, t) { // al escribir la puntuación no se repinta: se perdería el sitio del teclado
  ponProp(c, t.dataset.k, t.dataset.i, num(t.value)); if (t.tagName !== 'SELECT') t.closest('.propio').querySelector('.extra').textContent = avisoGala(prop(c, 'puntos'));
}
// Un escenario suelto que se juega siempre con su bolsa (SU_BOLSA), metido en otra campaña: se juega con la suya y al terminar vuelve la de la campaña, que espera en c.otra = { e: su id, bolsa }
const suBolsa = (c, e) => { const n = SU_BOLSA.find(n => llamado(e, [n])); return n && n !== c.oficial ? n : ''; };
function ponSuBolsa(c, e) { devuelveBolsa(c); c.otra = { e: e.id, bolsa: c.bolsa }; c.bolsa = iniciales(suBolsa(c, e), c.dificultad)[0].fichas; }
function devuelveBolsa(c) { if (c.otra) { c.bolsa = c.otra.bolsa; delete c.otra; } }
const avisoBolsa = (c, e) => c.otra ? `<div class="propio"><p>${L`Está puesta la bolsa de ${esc(nombreEsc(c, c.otra.e))}. La de la campaña está guardada y vuelve al marcarlo como terminado.`}</p><button data-a="devuelveBolsa" style="width:100%;margin-bottom:12px">${L`Volver ya a la de la campaña`}</button></div>`
  : e && suBolsa(c, e) ? `<div class="propio"><p>${L`Este escenario se juega siempre con su propia bolsa. La de la campaña se guarda hasta que lo termines.`}</p><button data-a="suBolsa" data-e="${e.id}" style="width:100%;margin-bottom:12px">${L`Poner la bolsa de este escenario`}</button></div>` : '';
const ORDENES_SUELTOS = {
  suBolsa: (d, c) => { ponSuBolsa(c, c.escenarios.find(x => x.id === d.e)); guarda(); pinta(); },
  devuelveBolsa: (d, c) => { devuelveBolsa(c); guarda(); pinta(); },
  prop: (d, c) => { ponProp(c, d.k, d.i, Math.min(d.k === 'alarma' ? 10 : 999, num(prop(c, d.k, d.i) + +d.d))); pinta(); },
  propExp: (d, c) => { ponProp(c, 'exp', d.i, prop(c, 'exp', d.i) ? 0 : 1); pinta(); },
};

// ---------- copias y papel ----------
function sanaProp(x, m) {
  const tope = { ali: 5, riv: 5, rol: 4, exp: 1, alarma: 10 }, n = (k, v) => Math.min(tope[k] || 999, num(v)), r = {};
  for (const k of ['son', 'pistas', 'ali', 'riv', 'puntos']) if (n(k, x[k])) r[k] = n(k, x[k]);
  for (const k of ['rol', 'exp', 'alarma']) if (x[k] && typeof x[k] === 'object') r[k] = Object.fromEntries(Object.entries(x[k]).map(([i, v]) => [m.get(i), n(k, v)]).filter(y => y[0] && y[1]));
  return r;
}
function hojaSueltos(c, blanco) { // detrás de las notas; el rol y la alarma van en la tabla de investigadores
  const v = k => blanco ? '' : prop(c, k) || '', l = (t, x) => `<div class="l">${t}: <b>${x}</b></div>`, fac = k => blanco ? '' : FACCIONES()[prop(c, k)], h = (t, x) => `<h2>${t}</h2>${x}`, algo = k => blanco || k.some(x => c.prop?.[x]);
  return (tiene(ABISMO)(c) && algo(['son']) ? h(esc(aIdioma(ABISMO[0])), l(L`Soñadores en el Abismo`, v('son'))) : '')
    + (tiene(FORTUNA)(c) && algo(['pistas']) ? h(esc(aIdioma(FORTUNA[0])), l(L`Pistas en El manantial de fortuna`, v('pistas'))) : '')
    + (tiene(GALA)(c) && algo(['ali', 'riv', 'puntos']) ? h(esc(aIdioma(GALA[0])), l(L`Facción aliada`, fac('ali')) + l(L`Facción rival`, fac('riv')) + l(L`Puntuación`, v('puntos'))) : '');
}
function cronicaSuelto(c, e) { // dentro del capítulo de su escenario, una línea por cosa
  if (llamado(e, ABISMO)) return prop(c, 'son') ? [`${L`Soñadores en el Abismo`}: ${prop(c, 'son')}.`] : [];
  if (llamado(e, FORTUNA)) return [...c.investigadores.filter(i => deFortuna(c, i)).map(i => `<b>${esc(i.nombre)}</b>: ${deFortuna(c, i)}.`), ...(prop(c, 'pistas') ? [`${L`Pistas en El manantial de fortuna`}: ${prop(c, 'pistas')}.`] : [])];
  if (llamado(e, GALA)) return [['ali', L`Facción aliada`], ['riv', L`Facción rival`]].filter(([k]) => prop(c, k)).map(([k, t]) => `${t}: ${FACCIONES()[prop(c, k)]}.`).concat(prop(c, 'puntos') ? `${L`Puntuación`}: ${prop(c, 'puntos')}.` : []);
  return [];
}
