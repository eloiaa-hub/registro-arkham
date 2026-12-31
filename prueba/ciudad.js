// R’lyeh en La ciudad sumergida: mapa, símbolos traducidos y la tarea de cada investigador. Lo usa app.js, de donde salen L, esc, guarda, pinta y las notas.
// En la campaña, mapa = { lugar: true si está tachado } y sig = { número de símbolo: texto traducido }. En cada investigador, tarea = su número en TAREAS (0, ninguna) y prog = su progreso.
// Los símbolos van por su número, contados por filas en la hoja oficial: sus dibujos son de FFG y aquí no salen. Tampoco lo que significan.
const LUGARES = [['muralla', 'La muralla occidental'], ['barrio', 'El barrio sumergido'], ['apiario', 'El apiario'], ['camara', 'La gran cámara'], ['corte', 'La corte de los antiguos'], ['canones', 'Cañones de obsidiana'], ['sepulcro', 'Sepulcro del durmiente']]; // se llaman como sus escenarios
const SIGNOS = 26, TAREAS = () => ['', L`Caminar con fe`, L`Como en casa, en ningún sitio`, L`Cumplir las normas`, L`Demostrar tu valía`, L`No hacer daño`, L`Sondear las profundidades`, L`Sueños de destrucción`, L`Un buen dinero`]; // al guardarse por número, una nueva iría al final

const conCiudad = c => esDe(c, /ciudad sumergida/i), signo26 = (c, n) => c.sig?.[n] || '', traducidos = c => Object.values(c.sig || {}).filter(x => x.trim()).length;
const numeros = () => Array.from({ length: SIGNOS }, (_, i) => i + 1);
// Lo que solo se apunta al final no se enseña hasta llegar a ese escenario, para no destripar nada
const enPerdicion = c => c.escenarios.some(e => clave(aEspanol(e.nombre)) === clave('La perdición de Arkham, parte I') && (e.hecho || e === escActual(c)));

// ---------- pantalla ----------
function pantallaCiudad(c) {
  return `<h3>${L`Mapa de R’lyeh`} <small>${L`${LUGARES.filter(([k]) => c.mapa?.[k]).length} de ${LUGARES.length} tachados`}</small></h3><div class="tachar">${LUGARES.map(([k, t]) => `<button data-a="tachaLugar" data-k="${k}" aria-pressed="${!!c.mapa?.[k]}">${esc(aIdioma(t))}</button>`).join('')}</div>
    ${artefactos(c)}
    <h3 class="rec">${L`Símbolos traducidos`} <small id="cuantos">${L`${traducidos(c)} de ${SIGNOS}`}</small></h3><p class="suave">${L`Cuenta los símbolos por filas en la hoja oficial: el primero de arriba a la izquierda es el 1.`}</p>
    <div class="signos">${numeros().map(n => `<label><b>${n}</b><input data-c="signo" data-i="${n}" value="${esc(signo26(c, n))}" aria-label="${L`Símbolo ${n}`}" maxlength="60" autocapitalize="sentences" enterkeyhint="done"></label>`).join('')}</div>`;
}
function resumenCiudad(c) { // en las notas y antes de empezar: lleva a la pestaña
  if (!conCiudad(c)) return ''; const quedan = LUGARES.filter(([k]) => !c.mapa?.[k]), a = ARTEFACTOS.filter(([k]) => arte(c, k) === 1);
  return `<button class="lleva equipo" data-a="aCiudad"><b class="tt">R’lyeh</b><span>${L`Sin tachar en el mapa`}: ${esc(quedan.map(x => aIdioma(x[1])).join(', ')) || L`ninguno`}</span><span>${L`Artefactos obtenidos`}: ${a.map(x => x[1]).join(', ') || L`ninguno`}</span><span>${L`Símbolos traducidos`}: ${L`${traducidos(c)} de ${SIGNOS}`}</span></button>`;
}
function tarea(c, i) { // en la ficha del investigador
  if (!conCiudad(c)) return ''; const otras = c.investigadores.filter(x => x !== i).map(x => x.tarea);
  return `<label>${L`Tarea`}<select data-c="inv.tarea" data-i="${i.id}">${TAREAS().map((t, k) => `<option value="${k}"${k === (i.tarea || 0) ? ' selected' : ''}${k && otras.includes(k) ? ' disabled' : ''}>${t || L`Sin elegir`}</option>`).join('')}</select></label>${i.tarea || i.prog ? paso('inv', 'prog', i.id, i.prog || 0, L`Progreso de la tarea`) : ''}`;
}
const tareaDe = i => i.tarea || i.prog ? `${TAREAS()[i.tarea || 0] || L`Tarea`}: ${i.prog || 0}` : '';
const ORDENES_CIUDAD = {
  aCiudad: (d, c) => { location.hash = `#/${c.id}/ciudad`; },
  tachaLugar: (d, c) => { c.mapa = { ...c.mapa }; if (c.mapa[d.k]) delete c.mapa[d.k]; else c.mapa[d.k] = true; guarda(); pinta(); },
};
function escribeSigno(c, n, t) { // al escribir no se repinta: se perdería el sitio del teclado
  c.sig = { ...c.sig, [n]: t }; if (!t.trim()) delete c.sig[n]; guarda(); $('#cuantos').textContent = L`${traducidos(c)} de ${SIGNOS}`;
}

// ---------- copias y papel ----------
const sanaMapa = x => Object.fromEntries(LUGARES.filter(([k]) => x[k] === true).map(([k]) => [k, true]));
const sanaSignos = x => Object.fromEntries(numeros().map(n => [n, txt(x[n]).trim().slice(0, 60)]).filter(y => y[1]));
function hojaCiudad(c, blanco) {
  if (!conCiudad(c)) return ''; const d = blanco ? {} : c;
  return `<h2>${L`Mapa de R’lyeh`}</h2><p>${LUGARES.map(([k, t]) => d.mapa?.[k] ? `<s>${esc(aIdioma(t))}</s>` : esc(aIdioma(t))).join(' · ')}</p>
    <h2>${L`Símbolos traducidos`}</h2><div class="signos">${numeros().map(n => `<div class="l"><b>${n}</b> ${esc(signo26(d, n))}</div>`).join('')}</div>`;
}
function cronicaCiudad(c) {
  const l = LUGARES.filter(([k]) => c.mapa?.[k]), s = numeros().filter(n => signo26(c, n)); if (!conCiudad(c) || (!l.length && !s.length)) return '';
  return `<section class="cap"><h2>R’lyeh</h2>${l.length ? `<p>${L`Tachado en el mapa`}: ${l.map(x => esc(aIdioma(x[1]))).join(', ')}</p>` : ''}${s.length ? `<p>${L`Símbolos traducidos`}: ${s.map(n => `${n}, ${esc(signo26(c, n))}`).join(' · ')}</p>` : ''}</section>`;
}
