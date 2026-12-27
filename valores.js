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
];
/** La carta de un escenario por su nombre, en español o en inglés y con o sin número o «Prólogo» delante y «primera parte» detrás, o null si no la tenemos. */
function cartaDe(nombre, dificultad) {
  const limpio = t => t.replace(/^(Prólogo|Prologue|[IVX\d]+(-[AB])?): |, (primera parte|segunda parte|Part [12])$/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(), n = limpio(nombre || '');
  return VALORES.find(([es, en]) => limpio(es) === n || limpio(en) === n)?.[2][dificultad > 1 ? 1 : 0] || null;
}
