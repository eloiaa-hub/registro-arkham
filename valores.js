// Valor de los símbolos en la carta de cada escenario: solo cifras y, si hace falta, de qué depende. Los textos de las cartas no van aquí.
// Una línea por escenario: nombre en español y en inglés, y sus dos caras, [Fácil / Normal, Difícil / Experto].
// En cada símbolo: v, lo que suma o resta; x, el valor cambia durante la partida; o, pide sacar otra ficha; t, de qué depende (traducciones en idiomas.js).
// El símbolo que no está es que no sale en la carta.
const VALORES = [
  ['El encuentro', 'The Gathering', [
    { craneo: { x: 1, t: 'X: enemigos Ghoul en tu lugar.' }, sectario: { v: -1 }, tablilla: { v: -2 } },
    { craneo: { v: -2 }, sectario: { v: 0, o: 1 }, tablilla: { v: -4 } }]],
  ['Las máscaras de medianoche', 'The Midnight Masks', [
    { craneo: { x: 1, t: 'X: la perdición del enemigo Sectario que más tenga.' }, sectario: { v: -2 }, tablilla: { v: -3 } },
    { craneo: { x: 1, t: 'X: toda la perdición en juego.' }, sectario: { v: -2, t: 'Si no hay enemigos Sectario en juego, saca otra ficha.' }, tablilla: { v: -4 } }]],
  ['El Devorador de las Profundidades', 'The Devourer Below', [
    { craneo: { x: 1, t: 'X: enemigos Monstruo en juego.' }, sectario: { v: -2 }, tablilla: { v: -3 }, primigenio: { v: -5, t: 'Si hay un enemigo Primigenio en juego, saca otra ficha.' } },
    { craneo: { v: -3 }, sectario: { v: -4 }, tablilla: { v: -5 }, primigenio: { v: -7, t: 'Si hay un enemigo Primigenio en juego, saca otra ficha.' } }]],
];
/** La carta de un escenario por su nombre, en español o en inglés y con o sin número delante, o null si no la tenemos. */
function cartaDe(nombre, dificultad) {
  const limpio = t => t.replace(/^[IVX\d]+(-[AB])?: /, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(), n = limpio(nombre || '');
  return VALORES.find(([es, en]) => limpio(es) === n || limpio(en) === n)?.[2][dificultad > 1 ? 1 : 0] || null;
}
