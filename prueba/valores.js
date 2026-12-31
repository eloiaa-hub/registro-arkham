// Valor de los símbolos en la carta de cada escenario: solo cifras y, si hace falta, de qué depende. Los textos de las cartas no van aquí.
// Una línea por escenario: nombre en español y en inglés, y sus dos caras, [Fácil / Normal, Difícil / Experto]; null si falta esa cara.
// En cada símbolo: v, lo que suma o resta; x, el valor cambia durante la partida; o, pide sacar otra ficha; t, de qué depende (traducciones en idiomas.js).
// El símbolo que no está es que no sale en la carta.
const VALORES = [
  ['El encuentro', 'The Gathering', [
    { craneo: { x: 1, t: 'X: enemigos Ghoul en tu Lugar.' }, sectario: { v: -1 }, tablilla: { v: -2 } },
    { craneo: { v: -2 }, sectario: { v: 0, o: 1 }, tablilla: { v: -4 } }]],
  ['Las máscaras de medianoche', 'The Midnight Masks', [
    { craneo: { x: 1, t: 'X: la perdición del enemigo Sectario que más tenga.' }, sectario: { v: -2 }, tablilla: { v: -3 } },
    { craneo: { x: 1, t: 'X: toda la perdición en juego.' }, sectario: { v: -2, t: 'Si no hay enemigos Sectario en juego, saca otra ficha.' }, tablilla: { v: -4 } }]],
  ['El Devorador de las Profundidades', 'The Devourer Below', [
    { craneo: { x: 1, t: 'X: enemigos Monstruo en juego.' }, sectario: { v: -2 }, tablilla: { v: -3 }, primigenio: { v: -5, t: 'Si hay un enemigo Primigenio en juego, saca otra ficha.' } },
    { craneo: { v: -3 }, sectario: { v: -4 }, tablilla: { v: -5 }, primigenio: { v: -7, t: 'Si hay un enemigo Primigenio en juego, saca otra ficha.' } }]],
  // El legado de Dunwich
  ['Actividad extracurricular', 'Extracurricular Activity', [
    { craneo: { v: -1 }, sectario: { v: -1, x: 1, t: '−1, o −3 con 10 cartas o más en tu pila de descartes.' }, primigenio: { x: 1, t: 'X: el coste total de las 2 primeras cartas de tu mazo, que se descartan.' } },
    { craneo: { v: -2 }, sectario: { v: -1, x: 1, t: '−1, o −5 con 10 cartas o más en tu pila de descartes.' }, primigenio: { x: 1, t: 'X: el coste total de las 3 primeras cartas de tu mazo, que se descartan.' } }]],
  ['La casa siempre gana', 'The House Always Wins', [
    { craneo: { v: -2, x: 1, t: '−2, o 0 si gastas 2 recursos.' }, sectario: { v: -3 }, tablilla: { v: -2 } },
    { craneo: { v: -3, x: 1, t: '−3, o 0 si gastas 3 recursos.' }, sectario: { v: -3 }, tablilla: { v: -2 } }]],
  ['El museo Miskatonic', 'The Miskatonic Museum', [
    { craneo: { v: -1, x: 1, t: '−1, o −3 si el Horrendo cazador está en tu Lugar.' }, sectario: { v: -1 }, tablilla: { v: -2 }, primigenio: { v: -3 } },
    { craneo: { v: -2, x: 1, t: '−2, o −4 si el Horrendo cazador está en tu Lugar.' }, sectario: { v: -3 }, tablilla: { v: -4 }, primigenio: { v: -5 } }]],
  ['El Essex County Express', 'The Essex County Express', [
    { craneo: { x: 1, t: 'X: el número del plan en curso.' }, sectario: { v: -1 }, tablilla: { v: -2 }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: el número del plan en curso más 1.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -4 }, primigenio: { v: -3 } }]],
  ['Sangre en el altar', 'Blood on the Altar', [
    { craneo: { x: 1, t: 'X: Lugares en juego sin carta de Encuentro debajo, 4 como mucho.' }, sectario: { v: -2 }, tablilla: { v: -2, t: 'Si estás en La cámara oculta, saca otra ficha.' }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: Lugares en juego sin carta de Encuentro debajo.' }, sectario: { v: -4 }, tablilla: { v: -3, o: 1 }, primigenio: { v: -3 } }]],
  ['Invisibles y sin dimensión', 'Undimensioned and Unseen', [
    { craneo: { x: 1, t: 'X: Progenies de Yog-Sothoth en juego.' }, sectario: { v: 0, o: 1 }, tablilla: { v: 0, x: 1, t: '0 si quitas todas las pistas de una Progenie de Yog-Sothoth en juego; si no, −4.' }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: 2 por cada Progenie de Yog-Sothoth en juego.' }, sectario: { v: 0, o: 1 }, tablilla: { v: 0, t: '0 si quitas todas las pistas de una Progenie de Yog-Sothoth en juego; si no, fallo automático.' }, primigenio: { v: -5 } }]],
  ['Donde aguarda la perdición', 'Where Doom Awaits', [
    { craneo: { v: -1, x: 1, t: '−1, o −3 si estás en un Lugar Alterado.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -2, x: 1, t: '−2, o −4 si está en juego el plan 2.' }, primigenio: { x: 1, t: 'X: el coste total de las 2 primeras cartas de tu mazo, que se descartan.' } },
    { craneo: { v: -2, x: 1, t: '−2, o −5 si estás en un Lugar Alterado.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -3, t: 'Con el plan 2 en juego, es fallo automático.' }, primigenio: { x: 1, t: 'X: el coste total de las 3 primeras cartas de tu mazo, que se descartan.' } }]],
  ['Perdidos en el tiempo y el espacio', 'Lost in Time and Space', [
    { craneo: { x: 1, t: 'X: Lugares Extradimensionales en juego, 5 como mucho.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -3 }, primigenio: { x: 1, t: 'X: el velo de tu Lugar.' } },
    { craneo: { x: 1, t: 'X: Lugares Extradimensionales en juego.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -5 }, primigenio: { x: 1, t: 'X: el doble del velo de tu Lugar.' } }]],
  // El camino a Carcosa
  ['Se cierra el telón', 'Curtain Call', [
    { craneo: { v: -1, x: 1, t: '−1, o −3 si tienes 3 de horror o más.' }, sectario: { v: -4 }, tablilla: { v: -4 }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: 'X: tu horror, 1 como mínimo.' }, sectario: { v: -5 }, tablilla: { v: -5 }, primigenio: { v: -5 } }]],
  ['El Último Rey', 'The Last King', [
    { craneo: { v: 0, o: 1 }, sectario: { v: -2 }, tablilla: { v: -4 }, primigenio: { x: 1, t: 'X: el velo de tu Lugar.' } },
    { craneo: { v: 0, o: 1 }, sectario: { v: -3 }, tablilla: { v: -4 }, primigenio: { x: 1, t: 'X: el velo de tu Lugar.' } }]],
  ['Ecos del pasado', 'Echoes of the Past', [
    { craneo: { x: 1, t: 'X: la perdición del enemigo que más tenga.' }, sectario: { v: -2 }, tablilla: { v: -2 }, primigenio: { v: -2 } },
    { craneo: { x: 1, t: 'X: toda la perdición sobre enemigos en juego.' }, sectario: { v: -4 }, tablilla: { v: -4 }, primigenio: { v: -4 } }]],
  ['El juramento inconfesable', 'The Unspeakable Oath', [
    { craneo: { v: -1 }, sectario: { x: 1, t: 'X: tu horror.' }, tablilla: { x: 1, t: 'X: el velo básico de tu Lugar.' }, primigenio: { v: 0, t: '0 si pones un Monstruo bajo el mazo de Acto; si no, fallo automático.' } },
    { craneo: { v: 0, o: 1, t: 'Saca otra ficha, solo una vez por prueba.' }, sectario: { x: 1, t: 'X: tu horror.' }, tablilla: { x: 1, t: 'X: el velo básico de tu Lugar.' }, primigenio: { v: 0, t: '0 si pones un Monstruo bajo el mazo de Acto; si no, fallo automático.' } }]],
  ['El Fantasma de la Verdad', 'A Phantom of Truth', [
    { craneo: { x: 1, t: 'X: toda la perdición en juego, 5 como mucho.' }, sectario: { v: -2 }, tablilla: { v: -3 }, primigenio: { v: -2 } },
    { craneo: { x: 1, t: 'X: toda la perdición en juego.' }, sectario: { v: -2 }, tablilla: { v: -4 }, primigenio: { v: -3 } }]],
  ['La máscara pálida', 'The Pallid Mask', [
    { craneo: { x: 1, t: 'X: Lugares de distancia hasta el Lugar inicial, 5 como mucho.' }, sectario: { v: -2 }, tablilla: { v: -2 }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: Lugares de distancia hasta el Lugar inicial.' }, sectario: { v: -3 }, tablilla: { v: -3 }, primigenio: { v: -4 } }]],
  ['Surgen estrellas negras', 'Black Stars Rise', [
    { craneo: { x: 1, t: 'X: la perdición del plan en juego que más tenga.' }, sectario: { v: 0, o: 1, t: 'Fallo automático si atacas o intentas evitar a un enemigo con perdición; si no, saca otra ficha.' }, tablilla: { v: 0, o: 1 }, primigenio: { v: -2 } },
    { craneo: { x: 1, t: 'X: toda la perdición sobre planes en juego.' }, sectario: { v: 0, o: 1, t: 'Fallo automático si hay un enemigo con perdición en tu Lugar; si no, saca otra ficha.' }, tablilla: { v: 0, o: 1 }, primigenio: { v: -3 } }]],
  ['Penumbrosa Carcosa', 'Dim Carcosa', [
    { craneo: { v: -2, x: 1, t: '−2, o −4 si no te queda cordura.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -3 }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: tu horror.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -5 }, primigenio: { v: -5 } }]],
  // La era olvidada
  ['Naturaleza salvaje', 'The Untamed Wilds', [
    { craneo: { x: 1, t: 'X: puntos de venganza en la zona de victoria.' }, sectario: { x: 1, t: 'X: Lugares en juego, 5 como mucho.' }, tablilla: { x: 1, t: 'X: cartas en el mazo de Exploración, 5 como mucho.' }, primigenio: { v: -2, t: 'Si estás envenenado, es fallo automático.' } },
    { craneo: { x: 1, t: 'X: 1 más los puntos de venganza en la zona de victoria.' }, sectario: { x: 1, t: 'X: Lugares en juego.' }, tablilla: { x: 1, t: 'X: cartas en el mazo de Exploración, 3 como mínimo.' }, primigenio: { v: -3, t: 'Si estás envenenado, es fallo automático.' } }]],
  ['La perdición de Eztli', 'The Doom of Eztli', [
    { craneo: { v: -1, x: 1, t: '−1, o −3 si hay perdición en tu Lugar.' }, sectario: { x: 1, t: 'X: Lugares con perdición.' }, tablilla: { x: 1, t: 'X: Lugares con perdición.' }, primigenio: { v: 0, o: 1 } },
    { craneo: { v: -2, x: 1, t: '−2, o −4 si hay perdición en tu Lugar.' }, sectario: { x: 1, t: 'X: toda la perdición sobre Lugares en juego.' }, tablilla: { x: 1, t: 'X: toda la perdición sobre Lugares en juego.' }, primigenio: { v: 0, o: 1 } }]],
  ['Los hilos del destino', 'Threads of Fate', [
    { craneo: { x: 1, t: 'X: la perdición del enemigo Sectario que más tenga.' }, sectario: { v: -2 }, tablilla: { v: -2 }, primigenio: { v: -2 } },
    { craneo: { x: 1, t: 'X: toda la perdición en juego.' }, sectario: { v: -2 }, tablilla: { v: -2 }, primigenio: { v: -3 } }]],
  ['El límite del otro lado', 'The Boundary Beyond', [
    { craneo: { v: -1, x: 1, t: '−1, o −3 si estás en un Lugar Antiguo.' }, sectario: { v: 0, o: 1 }, tablilla: { v: 0, o: 1 }, primigenio: { v: -4 } },
    { craneo: { v: -2, x: 1, t: '−2, o −4 si estás en un Lugar Antiguo.' }, sectario: { v: 0, o: 1 }, tablilla: { v: 0, o: 1 }, primigenio: { v: -4 } }]],
  // La carta de Fácil / Normal en español pone «3» en el primigenio, sin el signo: es una errata.
  ['El corazón de los ancianos', 'Heart of the Elders', [
    { craneo: { v: -1, x: 1, t: '−1, o −3 si estás en un Lugar Cueva.' }, sectario: { v: -2 }, tablilla: { v: -2, t: 'Si estás envenenado, es fallo automático.' }, primigenio: { v: -3 } },
    { craneo: { v: -2, x: 1, t: '−2, o −4 si estás en un Lugar Cueva.' }, sectario: { v: -3 }, tablilla: { v: -3, t: 'Si estás envenenado, es fallo automático.' }, primigenio: { v: -4 } }]],
  // La carta de Difícil / Experto en español pone «2» en el sectario y el primigenio, sin el signo: es una errata.
  ['La Ciudad de los Archivos', 'The City of Archives', [
    { craneo: { v: -1, x: 1, t: '−1, o −3 con 5 cartas o más en la mano.' }, sectario: { v: -2 }, tablilla: { v: -3 }, primigenio: { v: -2 } },
    { craneo: { v: -2, t: 'Con 5 cartas o más en la mano, es fallo automático.' }, sectario: { v: -2 }, tablilla: { v: -3 }, primigenio: { v: -2 } }]],
  ['Las profundidades de Yoth', 'The Depths of Yoth', [
    { craneo: { x: 1, t: 'X: el nivel de profundidad actual.' }, sectario: { v: 0, o: 1 }, tablilla: { v: 0, o: 1 }, primigenio: { v: -2, t: 'Con 3 puntos de venganza o más en la zona de victoria, es fallo automático.' } },
    { craneo: { x: 1, t: 'X: el nivel de profundidad actual.' }, sectario: { v: 0, o: 1 }, tablilla: { v: 0, o: 1 }, primigenio: { v: -4, t: 'Con 3 puntos de venganza o más en la zona de victoria, es fallo automático.' } }]],
  ['Eones destrozados', 'Shattered Aeons', [
    { craneo: { v: -2, x: 1, t: '−2, o −4 si la Reliquia de las eras está en tu Lugar.' }, sectario: { v: -2 }, tablilla: { v: -2, t: 'Si estás envenenado, es fallo automático.' }, primigenio: { v: -2 } },
    { craneo: { v: -3, x: 1, t: '−3, o −5 si la Reliquia de las eras está en tu Lugar.' }, sectario: { v: -3 }, tablilla: { v: -3, t: 'Si estás envenenado, es fallo automático.' }, primigenio: { v: -3 } }]],
  ['Vuelta atrás en el tiempo', 'Turn Back Time', [
    { craneo: { x: 1, t: 'X: Lugares con perdición.' }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: 'X: toda la perdición sobre Lugares en juego.' }, primigenio: { v: -6 } }]],
  // El círculo roto
  ['Desaparición en la finca del Crepúsculo', 'Disappearance at the Twilight Estate', [
    { craneo: { v: -3 } },
    { craneo: { v: -5 } }]],
  ['La hora bruja', 'The Witching Hour', [
    { craneo: { v: -1 }, tablilla: { v: -1 }, primigenio: { v: -3 } },
    { craneo: { v: -2 }, tablilla: { v: -2 }, primigenio: { v: -4 } }]],
  ['A las puertas de la muerte', 'At Death\'s Doorstep', [
    { craneo: { v: -1, x: 1, t: '−1, o −3 si tu Lugar está Embrujado.' }, tablilla: { v: -2 }, primigenio: { v: -2 } },
    { craneo: { v: -2, x: 1, t: '−2, o −4 si tu Lugar está Embrujado.' }, tablilla: { v: -3 }, primigenio: { v: -4 } }]],
  ['El nombre secreto', 'The Secret Name', [
    { craneo: { v: -1, x: 1, t: '−1, o −3 si estás en un Lugar Extradimensional.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -2 }, primigenio: { v: -3 } },
    { craneo: { v: -2, x: 1, t: '−2, o −4 si estás en un Lugar Extradimensional.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -3 }, primigenio: { v: -4 } }]],
  ['La paga del pecado', 'The Wages of Sin', [
    { craneo: { x: 1, t: 'X: 1 más las copias de Asuntos inacabados en la zona de victoria.' }, sectario: { v: -3 }, tablilla: { v: -3 }, primigenio: { v: -2 } },
    { craneo: { x: 1, o: 1, t: 'X: copias de Asuntos inacabados en la zona de victoria. Saca otra ficha.' }, sectario: { v: -4 }, tablilla: { v: -4 }, primigenio: { v: -2 } }]],
  ['Por el bien común', 'For the Greater Good', [
    { craneo: { x: 1, t: 'X: la perdición del enemigo Sectario que más tenga.' }, sectario: { v: -2, o: 1 }, tablilla: { v: -3 }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: toda la perdición sobre enemigos Sectario en juego.' }, sectario: { v: -2, o: 1 }, tablilla: { v: -3, t: 'Si no hay enemigos Sectario en juego, saca otra ficha.' }, primigenio: { v: -3, t: 'Si ningún enemigo Sectario en juego tiene perdición, saca otra ficha.' } }]],
  ['Unión y desilusión', 'Union and Disillusion', [
    { craneo: { v: -2, t: 'En una acción Círculo, saca otra ficha.' }, sectario: { v: -3 }, tablilla: { v: -3 }, primigenio: { v: -3 } },
    { craneo: { v: -3, t: 'En una acción Círculo, saca otra ficha.' }, sectario: { v: -4 }, tablilla: { v: -4 }, primigenio: { v: -4 } }]],
  ['En las garras del caos', 'In the Clutches of Chaos', [
    { craneo: { x: 1, t: 'X: perdición y brechas en tu Lugar.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -2 }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: 1 más la perdición y las brechas en tu Lugar.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -3 }, primigenio: { v: -4 } }]],
  ['Ante el trono negro', 'Before the Black Throne', [
    { craneo: { x: 1, t: 'X: la mitad de la perdición sobre Azathoth, hacia arriba y 2 como mínimo.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -2 }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: 'X: la perdición sobre Azathoth, 2 como mínimo.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -3 }, primigenio: { v: -6 } }]],
  // Los devoradores de sueños
  ['Más allá de las Puertas del Sueño', 'Beyond the Gates of Sleep', [
    { craneo: { x: 1, t: 'X: la mitad de las cartas de tu mano, hacia arriba.' }, sectario: { x: 1, t: 'X: Lugares «Bosque encantado» revelados.' }, tablilla: { v: -2 } },
    { craneo: { x: 1, t: 'X: las cartas de tu mano.' }, sectario: { x: 1, t: 'X: Lugares con el rasgo Bosque revelados.' }, tablilla: { v: -2 } }]],
  ['Pesadilla consciente', 'Waking Nightmare', [
    { craneo: { v: -1, x: 1, t: '−1, o −3 si estás enfrentado a un enemigo Personal.' }, sectario: { v: 0, o: 1 }, primigenio: { x: 1, t: 'X: Lugares infestados.' } },
    { craneo: { v: -2, x: 1, t: '−2, o −4 si estás enfrentado a un enemigo Personal.' }, sectario: { v: 0, o: 1 }, primigenio: { x: 1, t: 'X: 1 más los Lugares infestados.' } }]],
  ['La búsqueda de Kadath', 'The Search for Kadath', [
    { craneo: { x: 1, t: 'X: Señales de los dioses descubiertas.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -2 }, primigenio: { v: 2 } },
    { craneo: { x: 1, t: 'X: 1 más las Señales de los dioses descubiertas.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -3 }, primigenio: { v: 1 } }]],
  ['Mil formas de horror', 'A Thousand Shapes of Horror', [
    { craneo: { v: -1, x: 1, t: '−1, o −3 si estás en un Lugar Cementerio.' }, sectario: { v: 0, o: 1 }, tablilla: { v: 2 }, primigenio: { v: -2 } },
    { craneo: { v: -2, x: 1, t: '−2, o −4 si estás en un Lugar Cementerio.' }, sectario: { v: 0, o: 1 }, tablilla: { v: 1 }, primigenio: { v: -3 } }]],
  ['El lado oscuro de la luna', 'Dark Side of the Moon', [
    { craneo: { x: 1, t: 'X: la mitad de tu nivel de alarma, hacia arriba.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -1 }, primigenio: { v: 1 } },
    { craneo: { x: 1, t: 'X: tu nivel de alarma.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -2 }, primigenio: { v: 0 } }]],
  ['Punto sin retorno', 'Point of No Return', [
    { craneo: { x: 1, t: 'X: el daño sobre la carta de escenario.' }, sectario: { v: 0, o: 1 }, tablilla: { v: 1 }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: 1 más el daño sobre la carta de escenario.' }, sectario: { v: 0, o: 1 }, tablilla: { v: 0 }, primigenio: { v: -4 } }]],
  ['Donde moran los dioses', 'Where the Gods Dwell', [
    { craneo: { x: 1, t: 'X: el número del acto en curso.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -4 }, primigenio: { v: 0 } },
    { craneo: { x: 1, t: 'X: el número del acto en curso más el del plan en curso.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -6 }, primigenio: { v: -1 } }]],
  ['Tejedora del cosmos', 'Weaver of the Cosmos', [
    { craneo: { x: 1, t: 'X: la perdición del Lugar en juego que más tenga.' }, sectario: { v: 0, o: 1 }, tablilla: { v: 0 }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: toda la perdición sobre Lugares en juego.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -1 }, primigenio: { v: -4 } }]],
  // Vástagos de la sangre
  ['Río de sangre', 'River of Blood', [
    { craneo: { x: 1, t: 'X: el número del plan en curso.' }, tablilla: { v: -2 }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: el número del plan en curso más 1.' }, tablilla: { v: -3 }, primigenio: { v: -4 } }]],
  ['New Horizons', 'New Horizons', [
    { craneo: { x: 1, t: 'X: el número del acto en curso.' }, sectario: { v: -1, t: 'Si tienes una Sangre sellada en ti, saca otra ficha.' }, tablilla: { v: -3, x: 1, t: '−3, o −5 si tienes una Sangre sellada en ti.' }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: 'X: el número del acto en curso más 1.' }, sectario: { v: -2, t: 'Si tienes una Sangre sellada en ti, saca otra ficha.' }, tablilla: { v: -3, t: 'Si tienes una Sangre sellada en ti, es fallo automático.' }, primigenio: { v: -4 } }]],
  ['Dinero de sangre', 'Blood Money', [
    { craneo: { x: 1, t: 'X: 1 más las Sangres selladas en ti.' }, sectario: { v: -2 }, tablilla: { v: -3 }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: 'X: 2 más las Sangres selladas en ti.' }, sectario: { v: -3 }, tablilla: { v: -4 }, primigenio: { v: -5 } }]],
  // Hermanos de las cenizas
  ['Las llamas se propagan', 'Spreading Flames', [
    { craneo: { x: 1, t: 'X: el número del acto en curso.' }, tablilla: { v: -1, o: 1 }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: el número del acto en curso más 1.' }, tablilla: { v: -2, o: 1 }, primigenio: { v: -4 } }]],
  ['Humo y espejos', 'Smoke and Mirrors', [
    { craneo: { x: 1, t: 'X: enemigos Élite en la zona de victoria y bajo el acto.' }, sectario: { v: -1, t: 'Contra un enemigo Élite, saca otra ficha.' }, tablilla: { v: -3 }, primigenio: { x: 1, t: '−1 por cada pista que controles.' } },
    { craneo: { x: 1, t: 'X: 2 más los enemigos Élite en la zona de victoria y bajo el acto.' }, sectario: { v: -3, t: 'Contra un enemigo Élite, saca otra ficha.' }, tablilla: { v: -4 }, primigenio: { x: 1, t: '−2 por cada pista que controles.' } }]],
  ['Reina de las cenizas', 'Queen of Ash', [
    { craneo: { x: 1, t: 'X: Traiciones ¡Fuego! en juego.' }, sectario: { v: -2, t: 'Si atacas o evitas a un enemigo Sectario, saca otra ficha.' }, tablilla: { v: -2, x: 1, t: '−2, o −4 si estás en un Lugar del ritual.' }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: el doble de las Traiciones ¡Fuego! en juego.' }, sectario: { v: -3, t: 'Si atacas o evitas a un enemigo Sectario, saca otra ficha.' }, tablilla: { v: -4, t: 'Si estás en un Lugar del ritual, es fallo automático.' }, primigenio: { v: -5 } }]],
  // La conspiración de Innsmouth
  ['El pozo de la desesperación', 'The Pit of Despair', [
    { craneo: { v: -1, x: 1, t: '−1; −2 si tu Lugar está parcialmente inundado, −3 si está totalmente inundado.' }, sectario: { v: -2 }, tablilla: { v: -2 }, primigenio: { v: -3 } },
    { craneo: { v: -2, x: 1, t: '−2; −3 si tu Lugar está parcialmente inundado, −4 si está totalmente inundado.' }, sectario: { v: -2 }, tablilla: { v: -2 }, primigenio: { v: -3 } }]],
  ['La desaparición de Elina Harper', 'The Vanishing of Elina Harper', [
    { craneo: { x: 1, t: 'X: el número del plan en curso.' }, sectario: { v: -2 }, tablilla: { v: -3 }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: 'X: el número del plan en curso más 1.' }, sectario: { v: -2 }, tablilla: { v: -3 }, primigenio: { v: -4 } }]],
  ['Hasta el cuello', 'In Too Deep', [
    { craneo: { x: 1, t: '−1 por cada Lugar al este del tuyo, en la misma fila.' }, sectario: { v: -2 }, tablilla: { v: -3 }, primigenio: { x: 1, t: 'X: barreras entre tu Lugar y los que conectan con él.' } },
    { craneo: { x: 1, t: '−2 por cada Lugar al este del tuyo, en la misma fila.' }, sectario: { v: -4 }, tablilla: { v: -5 }, primigenio: { x: 1, t: 'X: el doble de las barreras entre tu Lugar y los que conectan con él.' } }]],
  ['Arrecife del Diablo', 'Devil Reef', [
    { craneo: { x: 1, t: 'X: llaves que controlan los investigadores.' }, sectario: { v: -2 }, tablilla: { v: -3 }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: 'X: 1 más las llaves que controlan los investigadores.' }, sectario: { v: -3 }, tablilla: { v: -4 }, primigenio: { v: -5 } }]],
  ['Horror a toda máquina', 'Horror in High Gear', [
    { craneo: { v: -1, x: 1, t: '−1, o −3 si quedan 6 Lugares o menos en el mazo de Carretera.' }, sectario: { v: -1 }, tablilla: { v: -2 }, primigenio: { v: -4 } },
    { craneo: { v: -2, x: 1, t: '−2, o −4 si quedan 6 Lugares o menos en el mazo de Carretera.' }, sectario: { v: -2 }, tablilla: { v: -3 }, primigenio: { v: -4 } }]],
  ['Una luz en la niebla', 'A Light in the Fog', [
    { craneo: { v: -1, t: 'Si tu Lugar está inundado, saca otra ficha.' }, sectario: { v: -2 }, tablilla: { v: -3 }, primigenio: { v: -4 } },
    { craneo: { v: -2, t: 'Si tu Lugar está inundado, saca otra ficha.' }, sectario: { v: -2 }, tablilla: { v: -3 }, primigenio: { v: -4 } }]],
  ['La guarida de Dagón', 'The Lair of Dagon', [
    { craneo: { x: 1, t: '−1 por cada llave sobre la carta de escenario.' }, sectario: { v: 0, o: 1, t: 'Si sale una Maldición en esta prueba, es fallo automático.' }, tablilla: { v: -3 }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: '−2 por cada llave sobre la carta de escenario.' }, sectario: { v: -2, o: 1, t: 'Si sale una Maldición en esta prueba, es fallo automático.' }, tablilla: { v: -3 }, primigenio: { v: -4 } }]],
  ['Hacia el remolino', 'Into the Maelstrom', [
    { craneo: { v: -1, x: 1, t: '−1, o −3 con 4 Lugares de Y’ha-nthlei sin inundar o más en juego.' }, sectario: { v: -3 }, tablilla: { v: -4 }, primigenio: { v: -5 } },
    { craneo: { v: -2, x: 1, t: '−2, o −4 con 4 Lugares de Y’ha-nthlei sin inundar o más en juego.' }, sectario: { v: -4 }, tablilla: { v: -5 }, primigenio: { v: -6 } }]],
  // Los confines de la tierra
  ['Hielo y muerte', 'Ice and Death', [
    { craneo: { x: 1, t: 'X: la mitad del valor de refugio de tu Lugar, hacia arriba.' }, sectario: { v: -2 }, tablilla: { v: -3 } },
    { craneo: { x: 1, t: 'X: el valor de refugio de tu Lugar.' }, sectario: { v: -2 }, tablilla: { v: -4 } }]],
  ['Espejismo letal', 'Fatal Mirage', [
    { craneo: { x: 1, t: 'X: cartas de Historia en la zona de victoria.' }, sectario: { v: -2 }, tablilla: { v: -3 }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: 'X: el número del plan en curso más las cartas de Historia en la zona de victoria.' }, sectario: { v: -2 }, tablilla: { v: -4 }, primigenio: { v: -5 } }]],
  ['Hacia los picos prohibidos', 'To the Forbidden Peaks', [
    { craneo: { x: 1, t: 'X: el nivel de tu Lugar.' }, sectario: { v: -1 }, tablilla: { v: -3 }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: 'X: 2 más el nivel de tu Lugar.' }, sectario: { v: -1 }, tablilla: { v: -4 }, primigenio: { v: -5 } }]],
  ['Ciudad de los antiguos', 'City of the Elder Things', [
    { craneo: { x: 1, t: 'X: llaves que controlas.' }, sectario: { v: -2 }, tablilla: { v: -3, t: 'Si ha salido una Helada en esta prueba, es fallo automático.' }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: 'X: 2 más las llaves que controlas.' }, sectario: { v: -2 }, tablilla: { v: -4, t: 'Si ha salido una Helada en esta prueba, es fallo automático.' }, primigenio: { v: -5 } }]],
  ['El corazón de la locura', 'The Heart of Madness', [
    { craneo: { v: -1, x: 1, t: '−1, o −3 si hay un enemigo Antiguo en tu Lugar.' }, sectario: { v: -1, t: 'Si hay un sello en tu Lugar, o es un Pilón de bruma, cuenta como una Helada.' }, tablilla: { v: -3 }, primigenio: { v: -4 } },
    { craneo: { v: -2, x: 1, t: '−2, o −4 si hay un enemigo Antiguo en tu Lugar.' }, sectario: { v: -1, t: 'Si hay un sello en tu Lugar, o es un Pilón de bruma, cuenta además como una Helada.' }, tablilla: { v: -3 }, primigenio: { v: -5 } }]],
  // Las llaves escarlata
  ['Acertijos y lluvia', 'Riddles and Rain', [
    { craneo: { v: -1, x: 1, t: '−1, o −3 si tienes 2 pistas o más.' }, tablilla: { v: -1, t: 'Si hay una carta pequeña Encubierto en tu Lugar, saca otra ficha.' }, primigenio: { v: -3 } },
    { craneo: { v: -2, x: 1, t: '−2, o −4 si tienes 2 pistas o más.' }, tablilla: { v: -2, t: 'Si hay una carta pequeña Encubierto en tu Lugar, saca otra ficha.' }, primigenio: { v: -4 } }]],
  ['Calor muerto', 'Dead Heat', [
    { craneo: { x: 1, t: '−1 por cada tantos civiles muertos como investigadores.' }, sectario: { v: -4 }, tablilla: { v: -1 }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: '−2 por cada tantos civiles muertos como investigadores.' }, sectario: { v: -6 }, tablilla: { v: -2 }, primigenio: { v: -4 } }]],
  ['Sombras sanguinas', 'Sanguine Shadows', [
    { craneo: { x: 1, t: 'X: objetivos sobre la carta de escenario.' }, sectario: { v: -5 }, tablilla: { v: -1, t: 'No cuentan los iconos ni los efectos de las cartas asignadas a la prueba.' }, primigenio: { v: -2 } },
    { craneo: { x: 1, t: 'X: 1 más los objetivos sobre la carta de escenario.' }, sectario: { v: -7 }, tablilla: { v: -2, t: 'No cuentan los iconos ni los efectos de las cartas asignadas a la prueba.' }, primigenio: { v: -3 } }]],
  ['Tratos en la oscuridad', 'Dealings in the Dark', [
    { craneo: { x: 1, t: 'X: las pistas del enemigo Sectario que más tenga, 3 como mucho. En el acto 3, X es 3.' }, sectario: { v: -5, x: 1, t: '−5, o −1 si pones 1 de perdición en el enemigo Sectario más cercano.' }, tablilla: { v: -3 }, primigenio: { v: -2 } },
    { craneo: { x: 1, t: 'X: todas las pistas sobre enemigos Sectario en juego, 4 como mucho. En el acto 3, X es 4.' }, sectario: { v: -7, x: 1, t: '−7, o −3 si pones 1 de perdición en el enemigo Sectario más cercano.' }, tablilla: { v: -4 }, primigenio: { v: -2 } }]],
  ['Bailar como locos', 'Dancing Mad', [
    { craneo: { x: 1, t: 'X: enemigos en las sombras, 3 como mucho.' }, sectario: { v: -4 }, tablilla: { v: -3 }, primigenio: { v: -1, x: 1, t: '−1. Con una carta pequeña Encubierto en tu Lugar, recibe 1 de daño o es −3.' } },
    { craneo: { x: 1, t: 'X: enemigos en las sombras, 5 como mucho.' }, sectario: { v: -6 }, tablilla: { v: -3 }, primigenio: { v: -1, x: 1, t: '−1. Con una carta pequeña Encubierto en tu Lugar, recibe 2 de daño o es −5.' } }]],
  ['Sobre hielo peligroso', 'On Thin Ice', [
    { craneo: { x: 1, t: 'X: Traiciones Riesgo en juego.' }, sectario: { v: -4 }, tablilla: { v: -2, x: 1, t: '−2, o −5 si la Quimera del vacío está en tu Lugar.' }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: 1 más las Traiciones Riesgo en juego.' }, sectario: { v: -5 }, tablilla: { v: -3, t: 'Si la Quimera del vacío está en tu Lugar, es fallo automático.' }, primigenio: { v: -4 } }]],
  ['Perros de guerra', 'Dogs of War', [
    { craneo: { v: -1, x: 1, t: '−1, o −3 si estás en un Lugar con un Locus de Llave.' }, sectario: { v: -3 }, tablilla: { v: -2 }, primigenio: { v: -2 } },
    { craneo: { v: -2, x: 1, t: '−2, o −4 si estás en un Lugar con un Locus de Llave.' }, sectario: { v: -5 }, tablilla: { v: -2 }, primigenio: { v: -3 } }]],
  ['Sombras de sufrimiento', 'Shades of Suffering', [
    { craneo: { x: 1, t: 'X: la mitad de las cargas de El cosechador de sombras, hacia arriba y 6 como mucho.' }, sectario: { v: -4 }, tablilla: { v: -1, t: 'Si hay un enemigo Geist en tu Lugar, saca otra ficha.' }, primigenio: { v: -4, x: 1, t: '−4, o 0 si pones 1 carga en El cosechador de sombras.' } },
    { craneo: { x: 1, t: 'X: las cargas de El cosechador de sombras.' }, sectario: { v: -5 }, tablilla: { v: -3, t: 'Si hay un enemigo Geist en tu Lugar, es fallo automático.' }, primigenio: { v: -6, x: 1, t: '−6, o −3 si pones 1 carga en El cosechador de sombras.' } }]],
  ['Sin rastro', 'Without a Trace', [
    { craneo: { x: 1, t: 'X: la mitad de los Lugares en juego, hacia abajo.' }, sectario: { v: -4 }, tablilla: { x: 1, t: 'X: tus vaciados apartados, 5 como mucho.' }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: Lugares en juego.' }, sectario: { v: -6 }, tablilla: { x: 1, t: 'X: 1 más tus vaciados apartados.' }, primigenio: { v: -3 } }]],
  ['El congreso de las Llaves', 'Congress of the Keys', [
    { craneo: { x: 1, t: 'X: el número del acto en curso.' }, sectario: { v: -5, x: 1, t: '−5, o −2 si pones Inestable una Llave Estable que controles.' }, tablilla: { v: -2, t: 'Si atacas a un enemigo Ser del exterior preparado, es fallo automático.' }, primigenio: { v: -3, t: 'No cuentan los iconos ni los efectos de las cartas asignadas a la prueba.' } },
    { craneo: { x: 1, t: 'X: el número del acto en curso más 1.' }, sectario: { v: -7, x: 1, t: '−7, o −4 si pones Inestable una Llave Estable que controles.' }, tablilla: { v: -2, t: 'Si hay un enemigo Ser del exterior preparado en tu Lugar, es fallo automático.' }, primigenio: { v: -4, t: 'No cuentan los iconos ni los efectos de las cartas asignadas a la prueba.' } }]],
  // La fiesta del valle de la cicuta
  ['Escrito en la roca', 'Written in Rock', [
    { craneo: { x: 1, t: 'X: el número de columna de tu Lugar.' }, sectario: { v: -1, x: 1, t: '−1 en el acto 1, −2 en el acto 2.' }, tablilla: { v: -2, x: 1, t: '−2 en el acto 1, −3 en el acto 2.' }, primigenio: { v: -3, x: 1, t: '−3 en el acto 1, −4 en el acto 2.' } },
    { craneo: { x: 1, t: 'X: el doble del número de columna de tu Lugar.' }, sectario: { v: -3 }, tablilla: { v: -4 }, primigenio: { v: -5 } }]],
  ['La Casa Cicuta', 'Hemlock House', [
    { craneo: { x: 1, t: 'X: el número de tu piso, 1 como mínimo.' }, sectario: { v: -1 }, tablilla: { v: -3 }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: 'X: el doble del número de tu piso, 2 como mínimo.' }, sectario: { v: -2 }, tablilla: { v: -4 }, primigenio: { v: -5 } }]],
  ['El páramo silencioso', 'The Silent Heath', [
    { craneo: { x: 1, t: 'X: la mitad de los enemigos Insecto en juego y en la zona de victoria, hacia arriba.' }, sectario: { v: -1 }, tablilla: { v: -3 }, primigenio: { v: -2, t: 'Si estás en un Lugar Guarida, saca otra ficha.' } },
    { craneo: { x: 1, t: 'X: enemigos Insecto en juego y en la zona de victoria.' }, sectario: { v: -3 }, tablilla: { v: -5 }, primigenio: { v: -4, t: 'Si estás en un Lugar Guarida, es fallo automático.' } }]],
  ['La hermana perdida', 'The Lost Sister', [
    { craneo: { x: 1, t: 'X: la mitad de los Lugares Cueva revelados, hacia arriba.' }, sectario: { v: -1 }, tablilla: { v: -2, x: 1, t: '−2, o −4 si estás en un Lugar Cueva.' }, primigenio: { v: -2, t: 'Si hay un enemigo Abominación en tu Lugar, saca otra ficha.' } },
    { craneo: { x: 1, t: 'X: Lugares Cueva revelados.' }, sectario: { v: -1 }, tablilla: { v: -4, x: 1, t: '−4, o −6 si estás en un Lugar Cueva.' }, primigenio: { v: -3, t: 'Si hay un enemigo Abominación en tu Lugar, es fallo automático.' } }]],
  ['La cosa de las profundidades', 'The Thing in the Depths', [
    { craneo: { x: 1, t: 'X: la mitad de los Lugares Hundido en juego, hacia arriba.' }, sectario: { v: -1 }, tablilla: { v: -3 }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: 'X: Lugares Hundido en juego.' }, sectario: { v: -3 }, tablilla: { v: -5 }, primigenio: { v: -5 } }]],
  ['La hondonada retorcida', 'The Twisted Hollow', [
    { craneo: { x: 1, t: 'X: el nivel de oscuridad.' }, sectario: { v: -1 }, tablilla: { v: -3 }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: 'X: el doble del nivel de oscuridad.' }, sectario: { v: -3 }, tablilla: { v: -4 }, primigenio: { v: -5 } }]],
  ['La noche más larga', 'The Longest Night', [
    { craneo: { x: 1, t: 'X: la mitad de la perdición en juego, hacia arriba.' }, sectario: { v: -2 }, tablilla: { v: -1, o: 1 }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: 'X: toda la perdición en juego.' }, sectario: { v: -3 }, tablilla: { v: -4 }, primigenio: { v: -5 } }]],
  ['El destino del Valle', 'Fate of the Vale', [
    { craneo: { x: 1, t: 'X: el número del acto en curso más 1.' }, sectario: { v: -4 }, tablilla: { v: -5, x: 1, t: '−5, o 0 si pones 1 de perdición en tu investigador.' }, primigenio: { v: -2, t: 'Si atacas o evitas al Emisario cósmico, saca otra ficha.' } },
    { craneo: { x: 1, t: 'X: enemigos Color en juego.' }, sectario: { v: -6 }, tablilla: { v: -8, x: 1, t: '−8, o −3 si pones 1 de perdición en tu investigador.' }, primigenio: { v: -5, t: 'Si atacas o evitas al Emisario cósmico, es fallo automático.' } }]],
  // La ciudad sumergida
  ['Un último trabajo', 'One Last Job', [
    { craneo: { x: 1, t: 'X: enemigos Criminal en juego, 4 como mucho.' }, tablilla: { v: -2, x: 1, t: '−2, o −4 si hay un enemigo Criminal en tu Lugar.' }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: 1 más los enemigos Criminal en juego.' }, tablilla: { v: -3, x: 1, t: '−3, o −5 si hay un enemigo Criminal en tu Lugar.' }, primigenio: { v: -4 } }]],
  ['La muralla occidental', 'The Western Wall', [
    { craneo: { x: 1, t: 'X: el nivel de tu Lugar.' }, sectario: { v: -3 }, tablilla: { v: -3 }, primigenio: { v: -3, x: 1, t: '−3, o −5 si tu Lugar está totalmente inundado.' } },
    { craneo: { x: 1, t: 'X: 2 más el nivel de tu Lugar.' }, sectario: { v: -5 }, tablilla: { v: -5 }, primigenio: { v: -5, t: 'Si tu Lugar está totalmente inundado, es fallo automático.' } }]],
  ['El barrio sumergido', 'The Drowned Quarter', [
    { craneo: { x: 1, t: 'X: la mitad de los Lugares revelados, hacia abajo.' }, sectario: { v: -2 }, tablilla: { v: -4 }, primigenio: { v: -3, x: 1, t: '−3, o −5 si tu Lugar no está inundado.' } },
    { craneo: { x: 1, t: 'X: Lugares revelados.' }, sectario: { v: -3 }, tablilla: { v: -4 }, primigenio: { v: -4, x: 1, t: '−4, o −6 si tu Lugar no está inundado.' } }]],
  ['El apiario', 'The Apiary', [
    { craneo: { x: 1, t: 'X: la mitad de la perdición sobre enemigos y Apoyos en juego, hacia abajo y 4 como mucho.' }, sectario: { v: -1, t: 'Si hay un enemigo Sectario en tu Lugar, saca otra ficha.' }, tablilla: { v: -3 }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: 'X: toda la perdición sobre enemigos y Apoyos en juego, 8 como mucho.' }, sectario: { v: -3, t: 'Si hay un enemigo Sectario en tu Lugar, saca otra ficha.' }, tablilla: { v: -5 }, primigenio: { v: -6 } }]],
  ['La gran cámara', 'The Grand Vault', [
    { craneo: { x: 1, t: 'X: la mitad de los Lugares activados, hacia abajo.' }, sectario: { v: -3 }, tablilla: { v: -2, x: 1, t: '−2; −3 si tu Lugar está parcialmente inundado, −4 si está totalmente inundado.' }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: 'X: Lugares activados.' }, sectario: { v: -4 }, tablilla: { v: -3, x: 1, t: '−3; −4 si tu Lugar está parcialmente inundado, −5 si está totalmente inundado.' }, primigenio: { v: -5 } }]],
  ['La corte de los antiguos', 'Court of the Ancients', [
    { craneo: { x: 1, t: 'X: cartas Símbolo en la zona de victoria.' }, sectario: { v: -2, x: 1, t: '−2, o −4 si hay un enemigo Polizón en tu Lugar.' }, tablilla: { v: -2, t: 'Si tu Lugar está inundado, saca otra ficha.' }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: 'X: 1 más las cartas Símbolo en la zona de victoria.' }, sectario: { v: -3, x: 1, t: '−3, o −5 si hay un enemigo Polizón en tu Lugar.' }, tablilla: { v: -3, t: 'Si tu Lugar está inundado, saca otra ficha.' }, primigenio: { v: -5 } }]],
  ['Cañones de obsidiana', 'Obsidian Canyons', [
    { craneo: { x: 1, t: 'X: la intensidad de la tormenta.' }, sectario: { v: -4 }, tablilla: { x: 1, t: '−1 por cada cielo abierto adyacente a tu Lugar.' }, primigenio: { v: -2, t: 'Si hay un enemigo en tu Lugar, saca otra ficha.' } },
    { craneo: { x: 1, t: 'X: 2 más la intensidad de la tormenta.' }, sectario: { v: -6 }, tablilla: { x: 1, t: '−2 por cada cielo abierto adyacente a tu Lugar.' }, primigenio: { v: -4, t: 'Si hay un enemigo en tu Lugar, saca otra ficha.' } }]],
  ['Sepulcro del durmiente', 'Sepulchre of the Sleeper', [
    { craneo: { x: 1, t: 'X: la perturbación actual, 6 como mucho.' }, sectario: { v: -4 }, tablilla: { v: -4 }, primigenio: { v: -3, o: 1 } },
    { craneo: { x: 1, t: 'X: la perturbación actual.' }, sectario: { v: -6 }, tablilla: { v: -6 }, primigenio: { v: -4, o: 1 } }]],
  ['La perdición de Arkham, parte I', 'The Doom of Arkham, Part I', [
    { craneo: { x: 1, t: 'X: la mitad de los Lugares sin cartas de escenario debajo, hacia arriba.' }, sectario: { v: -3 }, tablilla: { v: -3 }, primigenio: { v: -2, t: 'Si tu Lugar está inundado, saca otra ficha.' } },
    { craneo: { x: 1, t: 'X: Lugares sin cartas de escenario debajo.' }, sectario: { v: -5 }, tablilla: { v: -5 }, primigenio: { v: -4, t: 'Si tu Lugar está inundado, saca otra ficha.' } }]],
  ['La perdición de Arkham, parte II', 'The Doom of Arkham, Part II', [
    { craneo: { x: 1, t: 'X: la furia de Cthulhu.' }, sectario: { v: -3 }, tablilla: { v: -3 }, primigenio: { v: -1, o: 1 } },
    { craneo: { x: 1, t: 'X: 2 más la furia de Cthulhu.' }, sectario: { v: -5 }, tablilla: { v: -5 }, primigenio: { v: -3, o: 1 } }]],
  // Escenarios sueltos
  ['La maldición del Rougarou', 'Curse of the Rougarou', [
    { craneo: { v: -2, x: 1, t: '−2, o −4 si estás en un Lugar Bayou.' }, sectario: { v: -2, t: 'Si el Rougarou está en tu Lugar, saca otra ficha.' }, tablilla: { v: 0, o: 1 }, primigenio: { v: -4 } },
    { craneo: { v: -3, x: 1, t: '−3, o −6 si estás en un Lugar Bayou.' }, sectario: { v: -3, t: 'Si el Rougarou está en tu Lugar, saca otra ficha.' }, tablilla: { v: 0, o: 1 }, primigenio: { v: -4 } }]],
  ['Carnevale de horrores', 'Carnevale of Horrors', [
    { craneo: { v: -2, x: 1, t: '−2, y −1 más por cada Carnavalero inocente bajo el mazo de Plan.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -3 }, primigenio: { v: -4 } },
    { craneo: { v: -2, x: 1, t: '−2, y −1 más por cada Carnavalero inocente bajo los mazos de Acto y Plan.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -4 }, primigenio: { v: -6 } }]],
  ['Guardianes del abismo', 'Guardians of the Abyss', [
    { craneo: { x: 1, t: 'X: la fuerza del Abismo.' }, sectario: { v: 0, o: 1 }, tablilla: { v: 0, x: 1, t: '0 en El letargo eterno, −1 en El usurpador de la noche. Sin bonificadores a tu habilidad.' }, primigenio: { v: -5, x: 1, t: '−5 en El letargo eterno (o 1 de fuerza al Abismo y la superas), −4 en El usurpador de la noche.' } },
    { craneo: { x: 1, t: 'X: 1 más la fuerza del Abismo.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -2, x: 1, t: '−2 en El letargo eterno, −3 en El usurpador de la noche. Sin bonificadores a tu habilidad.' }, primigenio: { v: -6, x: 1, t: '−6 en El letargo eterno (o 1 de fuerza al Abismo y la superas), −5 en El usurpador de la noche.' } }]],
  ['El letargo eterno', 'The Eternal Slumber', [
    { craneo: { x: 1, t: 'X: la fuerza del Abismo.' }, sectario: { v: 0, o: 1 }, tablilla: { v: 0, t: 'No cuentan los bonificadores a tu habilidad en esta prueba.' }, primigenio: { v: -5, t: 'O suma 1 a la fuerza del Abismo y superas la prueba.' } },
    { craneo: { x: 1, t: 'X: 1 más la fuerza del Abismo.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -2, t: 'No cuentan los bonificadores a tu habilidad en esta prueba.' }, primigenio: { v: -6, t: 'O suma 1 a la fuerza del Abismo y superas la prueba.' } }]],
  ['El usurpador de la noche', 'The Night\'s Usurper', [
    { craneo: { x: 1, t: 'X: la fuerza del Abismo.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -1, t: 'No cuentan los bonificadores a tu habilidad en esta prueba.' }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: 'X: 1 más la fuerza del Abismo.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -3, t: 'No cuentan los bonificadores a tu habilidad en esta prueba.' }, primigenio: { v: -5 } }]],
  ['Asesinato en el Hotel Excelsior', 'Murder at the Excelsior Hotel', [
    { craneo: { x: 1, t: 'X: enemigos Cliente en juego.' }, sectario: { v: -1, t: 'Con un enemigo Inocente en la zona de victoria, saca otra ficha.' }, tablilla: { v: -3, x: 1, t: '−3, o −1 si pones una de tus pistas en tu Lugar.' }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: enemigos Inocente en juego.' }, sectario: { v: -2, t: 'Con un enemigo Inocente en la zona de victoria, saca otra ficha.' }, tablilla: { v: -5, x: 1, t: '−5, o −2 si pones una de tus pistas en tu Lugar.' }, primigenio: { v: -3 } }]],
  ['Los laberintos de la demencia', 'The Labyrinths of Lunacy', [
    { craneo: { v: -1, o: 1 }, sectario: { v: -3 }, tablilla: { v: -4 }, primigenio: { v: -4 } },
    { craneo: { v: -1, o: 1 }, sectario: { v: -3 }, tablilla: { v: -4 }, primigenio: { v: -4 } }]],
  ['La masa que lo devoraba todo', 'The Blob That Ate Everything', [
    { craneo: { x: 1, t: '−1 por cada 5 cartas devoradas por el Sujeto 8L-08.' }, sectario: { v: -2 }, tablilla: { v: -3 }, primigenio: { v: -5, x: 1, t: '−5, y +1 por cada carta de tu mano que des a devorar, 5 como mucho.' } },
    { craneo: { x: 1, t: '−1 por cada 3 cartas devoradas por el Sujeto 8L-08.' }, sectario: { v: -3 }, tablilla: { v: -4 }, primigenio: { v: -7, x: 1, t: '−7, y +1 por cada carta de tu mano que des a devorar, 7 como mucho.' } }]],
  ['La guerra de los dioses exteriores', 'War of the Outer Gods', [
    { craneo: { x: 1, t: '−1 por cada pista que tengas.' }, sectario: { v: -3 }, tablilla: { v: -3 }, primigenio: { v: -4 } },
    { craneo: { x: 1, t: '−2 por cada pista que tengas.' }, sectario: { v: -4 }, tablilla: { v: -4 }, primigenio: { v: -5 } }]],
  ['Maquinaciones por el tiempo', 'Machinations Through Time', [
    { craneo: { x: 1, t: 'X: 1 más las cartas de Historia en la zona de victoria.' }, sectario: { v: -1, t: 'Si estás en Tíndalos, es fallo automático.' }, tablilla: { v: -2, x: 1, t: '−2, o −4 con un Apoyo Científico en tu Lugar.' }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: 2 más las cartas de Historia en la zona de victoria.' }, sectario: { v: -2, t: 'Si estás en Tíndalos, es fallo automático.' }, tablilla: { v: -3, x: 1, t: '−3, o −6 con un Apoyo Científico en tu Lugar.' }, primigenio: { v: -4 } }]],
  ['Fortuna e insensatez', 'Fortune and Folly', [
    { craneo: { x: 1, t: 'X: la mitad de tu nivel de alarma, hacia arriba.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -3 }, primigenio: { v: -5, t: 'O sube 1 tu nivel de alarma y superas la prueba.' } },
    { craneo: { x: 1, t: 'X: tu nivel de alarma.' }, sectario: { v: 0, o: 1 }, tablilla: { v: -4 }, primigenio: { v: -6, t: 'O sube 1 tu nivel de alarma y superas la prueba.' } }]],
  ['La gala del ecuador del invierno', 'The Midwinter Gala', [
    { craneo: { x: 1, t: 'X: el número del plan en curso.' }, sectario: { x: 1, t: 'X: Apoyos Invitado en tu Lugar, 5 como mucho.' }, tablilla: { v: -2, x: 1, t: '−2, o −4 si estás en un Lugar Privado.' }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: el número del plan en curso más 1.' }, sectario: { x: 1, t: 'X: Apoyos de Historia en tu Lugar.' }, tablilla: { v: -3, x: 1, t: '−3, o −5 si estás en un Lugar Privado.' }, primigenio: { v: -4 } }]],
  ['Rodaje letal', 'Film Fatale', [
    { craneo: { x: 1, t: 'X: el número del plan en curso más 1.' }, sectario: { v: -3, x: 1, t: '−3, o −5 si hay un enemigo Monstruo en tu Lugar.' }, tablilla: { v: -3, t: 'Si hay un enemigo Saturniano en tu Lugar, saca otra ficha.' }, primigenio: { v: -3 } },
    { craneo: { x: 1, t: 'X: el número del plan en curso más 2.' }, sectario: { v: -4, x: 1, t: '−4, o −6 si hay un enemigo Monstruo en tu Lugar.' }, tablilla: { v: -4, t: 'Si hay un enemigo Saturniano en tu Lugar, saca otra ficha.' }, primigenio: { v: -4 } }]],
  ['Rastros a ninguna parte', 'Traces to Nowhere', [
    { craneo: { v: -2, t: 'Si fallas y hay un enemigo Monstruo en tu Lugar, te ataca.' }, sectario: { v: -1, t: 'Si hay un enemigo Sindicato en tu Lugar, saca otra ficha.' }, tablilla: { v: -2, x: 1, t: '−2, o −4 si estás en un Lugar Sobrenatural.' }, primigenio: { v: -4, t: 'Si fallas, 1 horror a un Apoyo Testigo en juego.' } },
    { craneo: { v: -3, t: 'Al terminar la prueba, si hay un enemigo Monstruo en tu Lugar, te ataca.' }, sectario: { v: -2, t: 'Si hay un enemigo Sindicato en tu Lugar, saca otra ficha.' }, tablilla: { v: -3, x: 1, t: '−3, o −5 si estás en un Lugar Sobrenatural.' }, primigenio: { v: -5, t: 'Si fallas, algo abduce un Apoyo Aliado o Testigo.' } }]],
  ['Barkham Horror: La intromisión de Miaulathotep', 'Barkham Horror: The Meddling of Meowlathotep', [
    { craneo: { x: 1, t: 'X: la mitad de los Meowsk en juego, en la zona de victoria y vinculados a Miaulathotep, hacia arriba.' }, sectario: { v: -2 }, tablilla: { v: -2 }, primigenio: { v: -5 } },
    { craneo: { x: 1, t: 'X: Meowsk en juego, en la zona de victoria y vinculados a Miaulathotep.' }, sectario: { v: -2 }, tablilla: { v: -2 }, primigenio: { v: -7 } }]],
];
/** La carta de un escenario por su nombre, en español o en inglés y con o sin número, «Prólogo» o «Regreso a» delante (esas cajas usan la carta de escenario original) y «primera parte» detrás, o null si no la tenemos. */
function cartaDe(nombre, dificultad) {
  const limpio = t => t.replace(/^((Prólogo|Prologue|[IVX\d]+(-[AB])?): )?(Regreso a |Return to )?|, (primera parte|segunda parte|Part [12])$/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(), n = limpio(nombre || '');
  return VALORES.find(([es, en]) => limpio(es) === n || limpio(en) === n)?.[2][dificultad > 1 ? 1 : 0] || null;
}
