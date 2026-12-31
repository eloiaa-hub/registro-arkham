// «¿De qué escenario es?»: se enfoca el icono de una carta y dice a qué escenario y campaña pertenece.
// La cámara (o una foto) se dibuja en un lienzo con un círculo; lo de dentro se compara en reconoce.js con los iconos de iconos-ffg/. Nada sale del móvil y funciona sin conexión.
const CIRCULO = .56, MIRA = .78, CERCA = .34, YA = .82; // del ancho del lienzo: el círculo y lo que se compara, un poco más ancho
let ojo = null; // la ventana abierta: { fuente, zoom, x, y, hilo… }

const PASOS_CAMARA = () => esAndroid ? [L`Abre Chrome, toca ⋮ y «Configuración».`, L`Toca «Configuración de sitios» y «Cámara».`, L`Busca ${`<b>${esc(location.hostname)}</b>`} en los bloqueados, tócalo y elige «Permitir».`]
  : esIOS ? [L`Abre los Ajustes del iPhone y busca Safari.`, L`Entra en «Cámara» y elige «Permitir».`] : [L`Pulsa el icono que hay a la izquierda de la dirección, arriba.`, L`Activa «Cámara».`, L`Recarga la página.`];

// ---------- los dibujos ----------
// Los iconos blancos del pie de la carta dicen de qué caja sale: la campaña (MARCAS), una expansión o un mazo de investigador (siluetas/p-*.webp) o un paquete de los antiguos, que lleva el icono de su escenario
const PAQUETES = { confines: ['Los confines de la tierra', 'Edge of the Earth'], llaves: ['Las llaves escarlata', 'The Scarlet Keys'], cicuta: ['La fiesta del valle de la cicuta', 'The Feast of Hemlock Vale'], sumergida: ['La ciudad sumergida', 'The Drowned City'], nathaniel: 'Nathaniel Cho', harvey: 'Harvey Walters', jacqueline: 'Jacqueline Fine', winifred: 'Winifred Habbamock', stella: 'Stella Clark', tommy: 'Tommy Muldoon', carolyn: 'Carolyn Fern', andre: 'André Patel', marie: 'Marie Lambeau', miguel: 'Miguel de la Cruz' };
const ANTIGUOS = 'the_miskatonic_museum essex_county_express blood_on_the_altar undimensioned_and_unseen where_doom_awaits lost_in_time_and_space echoes_of_the_past the_unspeakable_oath a_phantom_of_truth the_pallid_mask black_stars_rise dim_carcosa threads_of_fate the_boundary_beyond heart_of_the_elders the_city_of_archives the_depths_of_yoth shattered_aeons the_secret_name the_wages_of_sin for_the_greater_good union_and_disillusion in_the_clutches_of_chaos before_the_black_throne the_search_for_kadath a_thousand_shapes_of_horror dark_side_of_the_moon point_of_no_return where_the_gods_dwell weaver_of_the_cosmos in_too_deep devil_reef horror_in_high_gear a_light_in_the_fog the_lair_of_dagon into_the_maelstrom'.split(' ');
// Algunos sueltos tienen dos iconos: el de su escenario (MARCAS) y el de la expansión, que va antes del número de carta (siluetas/s-*.webp): el reloj de Maquinaciones por el tiempo, por ejemplo
const SEGUNDOS = 'maquinaciones laberintos excelsior fortuna guerra masa rastros rougarou'.split(' ').map(x => 's-' + x);
async function dibujosCamara() {
  await iconosListos; const w = 128, v = document.createElement('canvas'); v.width = v.height = w; const g = v.getContext('2d', { willReadFrequently: true });
  const saca = async (k, u, inv) => { const i = new Image; i.src = u; try { await i.decode(); } catch { return null; } const e = w / Math.max(i.width, i.height), a = i.width * e, b = i.height * e; g.clearRect(0, 0, w, w); g.drawImage(i, (w - a) / 2, (w - b) / 2, a, b); const d = g.getImageData(0, 0, w, w).data, tinta = new Uint8Array(w * w); for (let n = 0; n < tinta.length; n++) tinta[n] = d[4 * n + 3]; return { k, tinta, inv }; };
  const out = []; for (const k in ICONOS_MESA) out.push(await saca(k, iconoMesa(k)));
  if (out.length) {
    for (const n of [...new Set(Object.values(MARCAS)), ...SEGUNDOS, ...Object.keys(PAQUETES).map(x => 'p-' + x)]) {
      const d = await saca('campana:' + n, `iconos-ffg/siluetas/${n}.webp`, true); out.push(d); // en blanco, junto al número de la carta
      if (d && !(typeof PAQUETES[n.slice(2)] === 'string' && n.startsWith('p-'))) out.push({ ...d, inv: false }); // y en negro, como sale en las guías
    }
    for (const k of ANTIGUOS) out.push({ ...out.find(x => x?.k === k), k: 'paquete:' + k, inv: true });
  }
  return { dibujos: out.filter(Boolean), w };
}

// ---------- la ventana ----------
function cierraOjo() { if (!ojo) return; const o = ojo; ojo = null; cancelAnimationFrame(o.pinta); o.hilo?.terminate(); o.pista?.stop(); if (o.url) URL.revokeObjectURL(o.url); }
function abreCamara(foto) {
  cierraOjo(); const o = ojo = { zoom: foto ? 1 : 4, x: 0, y: 0, n: 0, antes: {}, foto };
  ventana(`<h2>${L`¿De qué escenario es?`}</h2><div class="visor"><canvas id="visor" role="img" aria-label="${L`Lo que ve la cámara`}"></canvas><p id="visorTxt">${L`Preparando…`}</p></div>
    <label class="acerca"><span>${L`Acercar`}</span><input type="range" id="acerca" min="1" max="${foto ? 16 : 10}" step=".1" value="${o.zoom}"></label>
    <p class="suave" id="ojoTxt" role="status">${foto ? L`Arrastra la foto y acércala hasta que el icono llene el círculo.` : L`Pon el icono de la carta dentro del círculo, derecho y sin reflejos. Si se ve borroso, separa un poco el móvil y usa «Acercar».`}</p>
    <div class="fila"><button class="prim" data-a="captura" disabled>${foto ? L`Identificar` : L`Capturar`}</button><button data-a="luz" hidden aria-pressed="false">${L`Luz`}</button><button data-a="fotoCarta">${foto ? L`Otra foto` : L`Usar una foto`}</button><button data-a="cierra">${L`Cerrar`}</button></div>`, cierraOjo);
  const c = $('#visor'), z = $('#acerca'); c.width = c.height = Math.min(1000, Math.round(c.clientWidth * Math.min(2, devicePixelRatio || 1)));
  z.oninput = () => { o.zoom = +z.value; };
  // Arrastrar mueve la foto; con dos dedos se acerca, también la cámara
  const dedos = new Map; let lejos = 0;
  c.onpointerdown = e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); c.setPointerCapture(e.pointerId); lejos = 0; };
  c.onpointerup = c.onpointercancel = e => { dedos.delete(e.pointerId); lejos = 0; };
  c.onpointermove = e => {
    const a = dedos.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]);
    if (dedos.size === 2) { const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (lejos) { o.zoom = Math.min(+z.max, Math.max(1, o.zoom * d / lejos)); z.value = o.zoom; } lejos = d; }
    else if (o.foto) { const l = ladoVisto(o) / c.clientWidth; o.x -= dx * l; o.y -= dy * l; }
  };
  arranca(o, foto).catch(() => { if (ojo === o) fallaCamara('ocupado'); });
}
const tamano = o => [o.fuente.videoWidth || o.fuente.naturalWidth || 0, o.fuente.videoHeight || o.fuente.naturalHeight || 0];
const ladoVisto = o => o.fuente ? Math.min(...tamano(o)) / o.zoom : 1;
/** El cuadrado de la imagen que se ve, sin salirse: con la foto, el centro del círculo puede llegar hasta el borde. */
function encuadre(o, parte = 1) { const [a, b] = tamano(o), l = ladoVisto(o); o.x = Math.max(-a / 2, Math.min(a / 2, o.x)); o.y = Math.max(-b / 2, Math.min(b / 2, o.y)); return [a / 2 + o.x - l * parte / 2, b / 2 + o.y - l * parte / 2, l * parte]; }
function pintaVisor(o) {
  if (ojo !== o) return; o.pinta = requestAnimationFrame(() => pintaVisor(o)); const c = $('#visor'); if (!c || !tamano(o)[0]) return;
  const g = c.getContext('2d'), w = c.width, [x, y, l] = encuadre(o); g.fillStyle = '#000'; g.fillRect(0, 0, w, w); g.drawImage(o.fuente, x, y, l, l, 0, 0, w, w);
  g.fillStyle = '#0c1210a0'; g.beginPath(); g.rect(0, 0, w, w); g.moveTo(w / 2 + w * CIRCULO / 2, w / 2); g.arc(w / 2, w / 2, w * CIRCULO / 2, 0, 2 * Math.PI); g.fill('evenodd'); g.lineWidth = w * .008; g.strokeStyle = '#e8c66a'; g.beginPath(); g.arc(w / 2, w / 2, w * CIRCULO / 2, 0, 7); g.stroke();
}
async function arranca(o, foto) {
  const dibujos = dibujosCamara(); dibujos.catch(() => {});
  if (foto) { const i = new Image; o.url = i.src = URL.createObjectURL(foto); try { await i.decode(); } catch { if (ojo === o) { dlg.close(); aviso(L`No se ha podido abrir esa imagen.`); } return; } o.fuente = i; }
  else {
    if (!navigator.mediaDevices?.getUserMedia) { fallaCamara('no hay'); return; }
    let f; try { f = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 1440 } } }); }
    catch (e) { if (ojo === o) fallaCamara(e.name === 'NotAllowedError' ? 'permiso' : e.name === 'NotFoundError' ? 'no hay' : 'ocupado'); return; }
    const p = f.getVideoTracks()[0]; if (ojo !== o) { p.stop(); return; } // se ha cerrado mientras preguntaba
    o.pista = p; p.onended = () => { if (ojo === o) fallaCamara('ocupado'); };
    const v = document.createElement('video'); v.muted = v.playsInline = true; v.srcObject = f; await v.play(); if (ojo !== o) return; o.fuente = v;
    const k = p.getCapabilities?.() || {}; if (k.focusMode?.includes('continuous')) p.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {}); if (k.torch) dlg.querySelector('[data-a=luz]').hidden = false;
  }
  pintaVisor(o); const d = await dibujos; if (ojo !== o) return; if (!d.dibujos.length) { dlg.close(); aviso(L`Faltan los iconos. Abre el registro una vez con conexión.`); return; }
  $('#visorTxt').remove(); o.hilo = new Worker('reconoce.js'); o.hilo.onerror = () => { if (ojo === o) { dlg.close(); aviso(L`Este navegador no puede identificar iconos.`); } }; o.hilo.onmessage = e => llega(o, e.data); o.hilo.postMessage(d);
  dlg.querySelector('[data-a=captura]').disabled = false; if (!foto) mira(o);
}
/** Manda al hilo lo que hay en el círculo. */
function mira(o) {
  if (o.pide) { const cerca = o.paso > 3; o.hilo.postMessage({ gris: cerca ? o.grisCerca : o.gris, w: 160, giro: o.paso % 4 * Math.PI / 2, cerca, n: o.n }); return; }
  if (!tamano(o)[0]) { setTimeout(() => ojo === o && !o.pide && mira(o), 200); return; }
  o.cerca = !o.cerca; o.hilo.postMessage({ gris: gris(o, o.cerca), w: 160, giro: 0, cerca: o.cerca, n: o.n }); // una vez el círculo y otra solo su centro, ampliado: el icono del pie mide unos 2 mm
}
function gris(o, cerca) {
  const w = 160, v = document.createElement('canvas'); v.width = v.height = w; const g = v.getContext('2d', { willReadFrequently: true }), [x, y, l] = encuadre(o, MIRA * (cerca ? CERCA : 1)); g.fillStyle = '#888'; g.fillRect(0, 0, w, w); g.imageSmoothingQuality = 'high'; g.drawImage(o.fuente, x, y, l, l, 0, 0, w, w);
  const d = g.getImageData(0, 0, w, w).data, out = new Uint8Array(w * w); for (let i = 0; i < out.length; i++) out[i] = d[4 * i] * .3 + d[4 * i + 1] * .59 + d[4 * i + 2] * .11; return out;
}
/** Lo visto de cerca solo vale si en el círculo entero no hay ya un icono claro (YA): dentro de uno grande hay huecos que parecen iconos blancos. */
/** Sin pulsar nada, la cámara enseña el resultado cuando está segura dos veces seguidas. Al pulsar «Capturar» se prueba esa imagen en las cuatro posiciones (la carta puede estar tumbada) y se enseña lo más parecido. */
function llega(o, { l, seguro, n, cerca }) {
  if (ojo !== o || n !== o.n) return; if (!cerca) o.grande = l[0]?.p || 0; else if (o.grande >= YA) seguro = false;
  if (o.pide) {
    if (l.length && !(o.mejor?.l[0].p >= l[0].p)) o.mejor = { l, seguro }; if (seguro) o.mejor = { l, seguro };
    if (!seguro && ++o.paso < (o.mejor?.l[0].p >= YA ? 4 : 8)) mira(o); else resultado(o.mejor?.l || [], !!o.mejor?.seguro, o.foto); return;
  }
  if (seguro && o.antes[cerca] === l[0].k) { resultado(l, true); return; }
  o.antes[cerca] = seguro ? l[0].k : ''; setTimeout(() => { if (ojo === o && !o.pide) mira(o); }, 60);
}
function captura() { const o = ojo; if (!o?.hilo || o.pide || !tamano(o)[0]) return; o.n++; o.gris = gris(o); o.grisCerca = gris(o, true); o.pide = true; o.paso = 0; $('#ojoTxt').textContent = L`Buscando…`; dlg.querySelector('[data-a=captura]').disabled = true; mira(o); }
function fallaCamara(que) {
  const lista = l => `<ol>${l.map(x => `<li>${x}</li>`).join('')}</ol>`; dlg.onclose = null; cierraOjo();
  const [t, h] = { permiso: [L`La cámara está bloqueada`, `<p>${L`Pulsa «Probar otra vez» y elige «Permitir». Si el navegador ya no lo pregunta:`}</p>${lista(PASOS_CAMARA())}`], 'no hay': [L`No encuentro ninguna cámara`, ''], ocupado: [L`La cámara no responde`, `<p>${L`Puede que la esté usando otra aplicación. Ciérrala y prueba otra vez.`}</p>`] }[que];
  ventana(`<h2>${t}</h2>${h}<p>${L`También puedes usar una foto de la carta.`}</p><div class="fila"><button class="prim" data-a="fotoCarta">${L`Usar una foto`}</button><button data-a="camara">${L`Probar otra vez`}</button><button data-a="cierra">${L`Cerrar`}</button></div>`);
}
const fotoCarta = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = () => { if (i.files[0]) abreCamara(i.files[0]); }; i.click(); };

// ---------- el resultado ----------
/** Dónde sale un conjunto: [[campaña o caja, [escenarios]]], con la caja de la que es primero. */
function saleEn(k) {
  const en = Object.keys(MESA).filter(n => MESA[n].some(g => g[1].split(' ').some(x => x.split(':')[0] === k))), quedan = new Set(en), out = [];
  for (const c of CAMPANAS) { const l = c.e.split('|').filter(x => x[0] !== '~' && en.includes(nombreCorto({ nombre: x }).replace(/^Prologo: |^Prólogo: /, ''))); if (l.length) out.push([c.n, l.map(aIdioma)]); l.forEach(x => quedan.delete(nombreCorto({ nombre: x }).replace(/^Prólogo: /, ''))); }
  for (const n of SUELTOS) if (quedan.delete(n)) out.push([n, [L`Escenario suelto`]]);
  const caja = CAJAS[CONJUNTOS[k][2]], suya = n => suyas({ nombre: n, oficial: n })[0] === caja || suyas({ nombre: n, oficial: n }).slice(2).includes(caja); return out.sort((a, b) => suya(b[0]) - suya(a[0]));
}
const [TIPO, CUAL] = [k => k.split(':')[0], k => k.split(':').pop()], dePaquete = k => { const x = PAQUETES[CUAL(k).slice(2)]; return typeof x === 'string' ? [x, L`Mazo de investigador`] : [x[IDIOMA === 'en' ? 1 : 0], L`Expansión de investigadores`]; };
const deCampana = k => Object.keys(MARCAS).find(n => MARCAS[n] === CUAL(k).replace(/^s-/, '')), esMazo = k => TIPO(k) === 'campana' && CUAL(k).startsWith('p-');
const nombreIcono = k => esMazo(k) ? dePaquete(k)[0] : TIPO(k) === 'campana' ? aIdioma(deCampana(k)) : CONJUNTOS[CUAL(k)][IDIOMA === 'en' ? 1 : 0];
const dibujoIcono = k => TIPO(k) === 'campana' ? `iconos-ffg/siluetas/${CUAL(k)}.webp` : iconoMesa(CUAL(k));
const cajaDe = k => esc(tituloMesa(CAJAS[CONJUNTOS[CUAL(k)][2]]));
/** Lo primero que hay que saber de un conjunto: su escenario si es de uno solo, o su caja si se usa en varios. Las cajas «Regreso a…» no cuentan como otro escenario. */
function pertenece(k, l) {
  const b = t => `<b>${t}</b>`, vale = l.filter(([c]) => !/^Regreso a /.test(c)), n = (vale.length ? vale : l).flatMap(([c, e]) => e.map(x => [c, x])), mio = clave(CONJUNTOS[k][IDIOMA === 'en' ? 1 : 0]), propio = n.find(([c, e]) => clave(e) === mio || SUELTOS.includes(c) && clave(c) === clave(CONJUNTOS[k][0]));
  const [c, e] = propio || n[0] || []; if (!c || !propio && n.length > 1) return n.length ? L`Pertenece a ${b(cajaDe(k))} y se usa en ${n.length} escenarios.` : L`Pertenece a ${b(cajaDe(k))}.`;
  if (SUELTOS.includes(c)) return propio ? L`Es un escenario suelto.` : L`Pertenece a ${b(esc(aIdioma(c)))}.`;
  return propio ? L`Es el escenario ${b(esc(e))}, de ${b(esc(aIdioma(c)))}.` : L`Pertenece al escenario ${b(esc(e))}, de ${b(esc(aIdioma(c)))}.`;
}
function fichaIcono(k) {
  const cab = (t, p) => `<div class="hallazgo"><img src="${dibujoIcono(k)}" alt=""><div><h3>${esc(nombreIcono(k))}</h3><p class="suave">${t}</p></div></div>${p ? `<p class="pertenece">${p}</p>` : ''}`, pie = `<p class="suave">${L`Es el icono de la expansión, el pequeño y blanco del pie de las cartas. Dice de qué caja sale la carta; para saber el escenario, enfoca el icono grande.`}</p>`;
  if (esMazo(k)) return cab(dePaquete(k)[1]) + pie;
  if (TIPO(k) === 'campana') return SUELTOS.includes(deCampana(k)) ? cab(L`Escenario suelto`) : cab(L`Campaña`) + pie;
  if (TIPO(k) === 'paquete') return cab(L`Paquete de cartas`, L`Pertenece a ${`<b>${cajaDe(k)}</b>`}.`) + pie;
  const l = saleEn(k), propio = Object.keys(MESA).some(n => clave(n) === clave(CONJUNTOS[k][0]));
  return cab(`${propio ? L`Icono de un escenario` : L`Conjunto de encuentros`} · ${cajaDe(k)}`, pertenece(k, l)) + (l.flatMap(x => x[1]).length > 1 ? `<h4 class="saleen">${L`Se usa en`}</h4><ul class="saleen">${l.map(([c, e]) => `<li><b>${esc(aIdioma(c))}</b>${e.map(x => `<span>${esc(x)}</span>`).join('')}</li>`).join('')}</ul>` : '');
}
const bajoIcono = k => esMazo(k) ? dePaquete(k)[1] : TIPO(k) === 'campana' ? '' : cajaDe(k);
function resultado(l, seguro, foto) {
  dlg.onclose = null; cierraOjo(); navigator.vibrate?.(40);
  const vale = l.filter((x, i) => x.p > .45 && l.findIndex(y => nombreIcono(y.k) === nombreIcono(x.k)) === i), iguales = vale.filter(x => x.igual).map(x => x.k), otros = vale.filter(x => !x.igual).slice(0, 6).map(x => x.k), sale = seguro || vale[0]?.p >= .78;
  const reja = ks => `<div class="parecidos">${ks.map(k => `<button data-a="verIcono" data-k="${esc(k)}"><img src="${dibujoIcono(k)}" alt=""><span>${esc(nombreIcono(k))}</span>${bajoIcono(k) && bajoIcono(k) !== esc(nombreIcono(k)) ? `<small>${bajoIcono(k)}</small>` : ''}</button>`).join('')}</div>`;
  ventana(`<h2>${!vale.length ? L`No veo ningún icono` : seguro ? L`Lo he encontrado` : sale ? L`Creo que es este` : L`No estoy seguro`}</h2>
    ${!vale.length ? `<p>${L`Prueba con más luz y con el icono dentro del círculo.`}</p>` : sale ? `<div id="hallado1">${iguales.map(fichaIcono).join('')}</div>${otros.length ? `<details${seguro ? '' : ' open'}><summary><h3>${L`¿No es este?`}</h3></summary>${reja(otros)}</details>` : ''}` : `<p>${L`Toca el que lleva la carta, si está, o prueba otra vez.`}</p>${reja([...iguales, ...otros])}<div id="hallado1"></div>`}
    <div class="fila"><button class="prim" data-a="camara">${foto ? L`Usar la cámara` : L`Otra carta`}</button>${foto ? `<button data-a="fotoCarta">${L`Otra foto`}</button>` : ''}<button data-a="cierra">${L`Cerrar`}</button></div>`);
}
const HAZ_CAMARA = { camara: () => abreCamara(), captura, fotoCarta, verIcono: d => { const h = $('#hallado1'); h.innerHTML = fichaIcono(d.k); h.scrollIntoView({ block: 'nearest' }); }, luz: async d => { const b = dlg.querySelector('[data-a=luz]'), va = b.getAttribute('aria-pressed') !== 'true'; try { await ojo.pista.applyConstraints({ advanced: [{ torch: va }] }); b.setAttribute('aria-pressed', va); } catch { b.hidden = true; } } };
document.addEventListener('visibilitychange', () => { if (document.hidden && ojo?.pista) { cierraOjo(); dlg.close(); } }); // al salir de la aplicación, la cámara se apaga
