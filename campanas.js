// Campañas oficiales: solo los nombres de los escenarios e interludios y su orden, según las guías de campaña en español.
// Una línea por elemento; «~» delante = interludio, prólogo o epílogo. libre = el orden lo deciden los jugadores; cap = capítulo del juego (sin él, el 1).
const CAMPANAS = [
  { n: 'La noche de la fanática', e: 'I: El encuentro|II: Las máscaras de medianoche|III: El Devorador de las Profundidades' },
  { n: 'El legado de Dunwich', e: '~Prólogo|I-A: Actividad extracurricular|I-B: La casa siempre gana|~Interludio I: El destino de Armitage|II: El museo Miskatonic|III: El Essex County Express|IV: Sangre en el altar|~Interludio II: Los supervivientes|V: Invisibles y sin dimensión|VI: Donde aguarda la perdición|VII: Perdidos en el tiempo y el espacio|~Epílogo' },
  { n: 'El camino a Carcosa', e: '~Prólogo|I: Se cierra el telón|II: El Último Rey|~Interludio I: Recompensa de la demencia|III: Ecos del pasado|IV: El juramento inconfesable|~Interludio II: Alma perdida|V: El Fantasma de la Verdad|VI: La máscara pálida|VII: Surgen estrellas negras|VIII: Penumbrosa Carcosa|~Epílogo' },
  { n: 'La era olvidada', e: '~Prólogo|I: Naturaleza salvaje|~Interludio I: Noches inquietas|II: La perdición de Eztli|~Interludio II: Fin de la expedición|III: Los hilos del destino|IV: El límite del otro lado|~Interludio III: La atracción de la jungla|V-A: El corazón de los ancianos, primera parte|V-B: El corazón de los ancianos, segunda parte|VI: La Ciudad de los Archivos|~Interludio IV: Los que son prisioneros|VII: Las profundidades de Yoth|~Interludio V: La oscuridad|VIII: Eones destrozados|IX: Vuelta atrás en el tiempo|~Epílogo' },
  { n: 'El círculo roto', e: 'Prólogo: Desaparición en la finca del Crepúsculo|I: La hora bruja|II: A las puertas de la muerte|~Interludio I: Rastro de los perdidos|~Interludio II: El precio del progreso|III: El nombre secreto|IV: La paga del pecado|V: Por el bien común|~Interludio III: El Círculo Interno|VI: Unión y desilusión|VII: En las garras del caos|~Interludio IV: Giro del destino|VIII: Ante el trono negro|~Epílogo' },
  { n: 'Los devoradores de sueños', e: '~Prólogo|1-A: Más allá de las Puertas del Sueño|1-B: Pesadilla consciente|~Interludio I: El gato negro|2-A: La búsqueda de Kadath|2-B: Mil formas de horror|~Interludio II: Los onironautas|3-A: El lado oscuro de la luna|3-B: Punto sin retorno|~Interludio III: Los Primigenios|4-A: Donde moran los dioses|4-B: Tejedora del cosmos|~Epílogo' },
  { n: 'La conspiración de Innsmouth', e: 'I: El pozo de la desesperación|~Interludio I: Piezas del puzle|II: La desaparición de Elina Harper|~Interludio II: La sicigia|III: Hasta el cuello|IV: Arrecife del Diablo|~Interludio III: Bajo las olas|V: Horror a toda máquina|VI: Una luz en la niebla|VII: La guarida de Dagón|~Interludio IV: Verdades ocultas|VIII: Hacia el remolino|~Epílogo' },
  { n: 'Los confines de la tierra', e: 'Hielo y muerte|Espejismo letal|Hacia los picos prohibidos|Ciudad de los antiguos|El corazón de la locura|~Epílogo' },
  { n: 'Las llaves escarlata', libre: 1, e: 'Acertijos y lluvia|Calor muerto|Sombras sanguinas|Tratos en la oscuridad|Bailar como locos|Sobre hielo peligroso|Perros de guerra|Sombras de sufrimiento|Sin rastro|El congreso de las Llaves|~Epílogo' },
  { n: 'La fiesta del valle de la cicuta', libre: 1, e: 'Escrito en la roca|La Casa Cicuta|El páramo silencioso|La hermana perdida|La cosa de las profundidades|La hondonada retorcida|La noche más larga|El destino del Valle' },
  { n: 'La ciudad sumergida', libre: 1, e: '~Prólogo|Un último trabajo|~Interludio I: Una oferta que no puedes rechazar|~Interludio II: Expedición a R’lyeh|La muralla occidental|El barrio sumergido|El apiario|La gran cámara|La corte de los antiguos|Cañones de obsidiana|Sepulcro del durmiente|~Interludio III: El despertar|~Interludio IV: Regreso a Arkham|La perdición de Arkham, parte I|La perdición de Arkham, parte II|~Epílogo' },
  { cap: 2, n: 'Hermanos de las cenizas', e: 'I: Las llamas se propagan|II: Humo y espejos|III: Reina de las cenizas' },
  { cap: 2, n: 'Vástagos de la sangre', e: '~Prólogo|I: Río de sangre|II: New Horizons|~Interludio: Amigos en las bajas esferas|III: Dinero de sangre|~Epílogo' },
];
const SUELTOS = ['La maldición del Rougarou', 'Carnevale de horrores', 'Guardianes del abismo', 'Asesinato en el Hotel Excelsior', 'Los laberintos de la demencia', 'La masa que lo devoraba todo', 'La guerra de los dioses exteriores', 'Barkham Horror: La intromisión de Miaulathotep', 'Maquinaciones por el tiempo', 'Fortuna e insensatez', 'La gala del ecuador del invierno', 'Rodaje letal', 'Rastros a ninguna parte'];
// Escenarios sueltos del capítulo 2; los demás son del 1
const SUELTOS2 = ['Rastros a ninguna parte'];
// Los que usan siempre su bolsa, también dentro de una campaña; los demás, la de la campaña
const SU_BOLSA = ['Rastros a ninguna parte', 'Rodaje letal'];
// Interludio de un escenario suelto, en español y en inglés: se añade detrás de él
const INTERLUDIOS = { 'Rastros a ninguna parte': ['~Interludio: El Culpable', '~Interlude: The Culprit'] };
// Cajas «Regreso a…»: la misma campaña, con cada escenario en su versión nueva
for (const n of ['La noche de la fanática', 'El legado de Dunwich', 'El camino a Carcosa', 'La era olvidada', 'El círculo roto'])
  CAMPANAS.push({ regreso: 1, n: `Regreso a ${n}`, e: CAMPANAS.find(c => c.n === n).e.split('|').map(l => l[0] === '~' ? l : l.replace(/^([^:]+: )/, '$1Regreso a ')).join('|') });
// Marca de agua de cada campaña y escenario suelto: iconos-ffg/siluetas/<nombre>.webp. Son de FFG, como el resto de esa carpeta
const MARCAS = { 'La noche de la fanática': 'fanatica', 'El legado de Dunwich': 'dunwich', 'El camino a Carcosa': 'carcosa', 'La era olvidada': 'era', 'El círculo roto': 'circulo', 'Los devoradores de sueños': 'suenos', 'La conspiración de Innsmouth': 'innsmouth', 'Los confines de la tierra': 'confines', 'Las llaves escarlata': 'llaves', 'La fiesta del valle de la cicuta': 'cicuta', 'La ciudad sumergida': 'sumergida', 'Hermanos de las cenizas': 'cenizas', 'Vástagos de la sangre': 'vastagos', 'La maldición del Rougarou': 'rougarou', 'Carnevale de horrores': 'carnevale', 'Guardianes del abismo': 'guardianes', 'Asesinato en el Hotel Excelsior': 'excelsior', 'Los laberintos de la demencia': 'laberintos', 'La masa que lo devoraba todo': 'masa', 'La guerra de los dioses exteriores': 'guerra', 'Barkham Horror: La intromisión de Miaulathotep': 'barkham', 'Maquinaciones por el tiempo': 'maquinaciones', 'Fortuna e insensatez': 'fortuna', 'La gala del ecuador del invierno': 'gala', 'Rodaje letal': 'rodaje', 'Rastros a ninguna parte': 'rastros', 'Regreso a La noche de la fanática': 'r-fanatica', 'Regreso a El legado de Dunwich': 'r-dunwich', 'Regreso a El camino a Carcosa': 'r-carcosa', 'Regreso a La era olvidada': 'r-era', 'Regreso a El círculo roto': 'r-circulo' };
// Bolsa del caos con la que empieza cada campaña en Fácil, Normal, Difícil y Experto, según su guía. Son números y símbolos: c cráneo, s sectario, t tablilla, p primigenio, f fallo automático, a símbolo arcano, e escarcha, g sangre.
// Los escenarios sueltos, como manda su guía al jugarlos aparte; null: la guía no trae esa dificultad (se usa la de al lado, ver iniciales).
// Con «partes», la campaña lleva una bolsa distinta en cada mitad. Las de «Regreso a…» usan la de la campaña original.
const BOLSAS = (() => {
  const N = ['+1 +1 0 0 0 -1 -1 -1 -2 -2', '+1 0 0 -1 -1 -1 -2 -2 -3 -4', '0 0 0 -1 -1 -2 -2 -3 -3 -4 -5', '0 -1 -1 -2 -2 -3 -3 -4 -4 -5 -6 -8'], con = (s, l = N) => l.map(x => x && `${x} ${s}`);
  return {
    'La noche de la fanática': con('c c s t f a'),
    'El legado de Dunwich': con('c c s f a'),
    'El camino a Carcosa': con('c c c f a'),
    'La era olvidada': con('c c p f a', ['+1 +1 0 0 0 -1 -1 -2 -3', '+1 0 0 0 -1 -2 -2 -3 -5', '+1 0 0 -1 -2 -3 -3 -4 -6', '0 -1 -2 -2 -3 -3 -4 -4 -6 -8']),
    'El círculo roto': con('c c f a', ['+1 +1 0 0 0 -1 -1 -2 -3', '+1 0 0 -1 -1 -2 -2 -3 -4', '0 0 -1 -1 -2 -2 -3 -4 -5', '0 -1 -1 -2 -2 -3 -4 -6 -8']),
    'Los devoradores de sueños': { partes: {
      'La búsqueda onírica': con('s t t f a', ['+1 +1 0 0 0 -1 -1 -2 -2', '+1 0 0 -1 -1 -2 -2 -3 -4', '0 0 -1 -1 -2 -2 -3 -3 -4 -5', '0 -1 -1 -2 -2 -3 -4 -4 -5 -6 -8']),
      'La red de los sueños': con('c c s p p f a') } },
    'La conspiración de Innsmouth': con('c c s s t t p p f a'),
    'Los confines de la tierra': con('c c s t f a', ['+1 +1 +1 0 0 -1 -1 -1 -2 -2', '+1 0 0 -1 -1 -1 -2 -2 -3 -4 e', '0 0 -1 -1 -2 -2 -3 -4 -4 -5 e e', '0 -1 -2 -2 -3 -4 -4 -5 -7 e e e']),
    'Las llaves escarlata': con('c c t p f a'),
    'La fiesta del valle de la cicuta': con('c c a', ['+1 +1 0 0 0 -1 -1 -1 -2 -2 -3', '+1 0 0 -1 -1 -1 -2 -2 -3 -3 -4', '0 0 0 -1 -1 -2 -2 -3 -3 -5 -5 -7', '0 -1 -1 -2 -2 -3 -3 -4 -5 -5 -6 -6 -8']),
    'La ciudad sumergida': con('c c t p f a'),
    'Hermanos de las cenizas': con('c c t p f a'),
    'Vástagos de la sangre': con('c c t p f a', N.map((x, d) => x + ['', '', ' g', ' g g'][d])),
    'Rastros a ninguna parte': con('c c s s t t p f a', ['+1 +1 0 0 0 -1 -1 -2 -3', '+1 0 0 -1 -1 -2 -2 -3 -4', '0 0 -1 -1 -2 -2 -3 -4 -5', '0 -1 -2 -2 -3 -3 -4 -5 -7']),
    'La maldición del Rougarou': [null, '+1 +1 0 0 0 -1 -1 -1 -2 -2 -3 -3 -4 -4 -5 -6 c c s s t p f a', '+1 0 0 0 -1 -1 -1 -2 -2 -3 -3 -4 -4 -5 -5 -6 -8 c c c s s t p f a', null],
    'Carnevale de horrores': con('c c c s t p f a', [null, '+1 0 0 0 -1 -1 -1 -2 -3 -4 -6', '+1 0 0 0 -1 -1 -3 -4 -5 -6 -7', null]),
    'Guardianes del abismo': con('c c c s t p f a', [null, '+1 +1 0 0 -1 -1 -1 -2 -2 -3 -3 -4 -6', '+1 0 0 -1 -1 -1 -2 -2 -2 -3 -3 -4 -4 -5 -7', null]),
    'Asesinato en el Hotel Excelsior': con('c c s t p f a', [null, '+1 0 -1 -1 -2 -3 -3 -4', '0 -1 -2 -3 -4 -4 -5 -6', null]),
    // cada grupo añade dos fichas de un símbolo
    'Los laberintos de la demencia': { partes: Object.fromEntries([['Grupo A', 'p p'], ['Grupo B', 't t'], ['Grupo C', 's s']].map(([g, s]) => [g, con(`c c ${s} f a`, [null, '+1 0 0 0 -1 -1 -1 -2 -2 -3 -4 -5', '+1 0 -1 -1 -1 -2 -2 -2 -3 -4 -5 -6', null])])) },
    'La masa que lo devoraba todo': con('c c s t p f a', [null, '+1 0 0 0 -1 -2 -2 -3 -4 -5', '0 0 0 -1 -1 -2 -3 -4 -5 -6', null]),
    'La guerra de los dioses exteriores': con('c c c f a', [N[0], N[1], '0 0 -1 -1 -2 -2 -3 -4 -5 -6', '0 -1 -2 -3 -4 -5 -6 -7 -8']),
    'Barkham Horror: La intromisión de Miaulathotep': con('c c s t p f a'),
    'Maquinaciones por el tiempo': ['+1 +1 +1 0 0 0 0 -1 -1 -1 -2 -2 c s t p f a', `${N[1]} c c s t p f a`, '0 0 -1 -1 -1 -2 -3 -4 -6 c c s t p p f a', '0 -1 -1 -2 -3 -4 -5 -6 -8 c c s t p p f a'],
    'Fortuna e insensatez': con('c c s t p f a', [null, '+1 0 0 -1 -2 -2 -3 -3 -4 -5', '0 0 -1 -1 -2 -2 -3 -3 -6 -7', null]),
    'La gala del ecuador del invierno': [null, `${N[1]} c c s t p f a`, '0 0 -1 -1 -1 -2 -3 -4 -6 c c s t p p f a', '0 -1 -1 -2 -3 -4 -5 -6 -8 c c s t p p f a'],
    'Rodaje letal': con('c c f a', [null, N[1], '0 0 -1 -1 -1 -2 -3 -4 -6', null]),
  };
})();
// Nombres que el dictado suele escribir mal. Los nuevos, SIEMPRE al final: las campañas ya empezadas reciben solo los que se han añadido después (nombresAlDia, en app.js). En pantalla salen por orden alfabético
const NOMBRES = ['Yog-Sothoth', 'Cthulhu', 'Azathoth', 'Hastur', 'Nyarlathotep', 'Shub-Niggurath', 'Arkham', 'Miskatonic', 'Necronomicón', 'Umôrdhoth', 'Yig', 'Leng', 'Mi-Go', 'Shoggoth', 'Kadath'];
