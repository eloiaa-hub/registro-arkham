# Registro de campaña

El registro de tus campañas de *Arkham Horror: El juego de cartas*, en el móvil. Hecho por **Castelló Tenebrós**.

**Abrirlo:** https://eloiaa-hub.github.io/registro-arkham/

- Notas dictadas con el micrófono o escritas, todas juntas en «Notas de campaña»; la crónica las reparte por escenarios.
- Investigadores en pestañas, con los nombres del juego sugeridos al escribir, su clase, su salud, su cordura, sus traumas y un historial de la experiencia ganada y gastada.
- Bolsa del caos para jugar, con las fichas de la campaña: se mete la mano o se agita, se sacan varias de golpe y se sellan fichas. El sorteo no depende del gesto, y hay siete diseños de bolsa. En cada escenario se apunta cuánto valen el cráneo, el sectario, la tablilla y el primigenio, y el total los cuenta; también se puede guardar una foto de la carta, que no sale del móvil. También se abre suelta, sin campaña, desde la pantalla inicial.
- Lo propio de algunas campañas: Duda y Convicción, Persiguiendo al Extranjero, Pruebas de Kadath, Recuerdos descubiertos, Furia de Yig, los suministros de cada investigador, el equipo de la expedición, Recuerdos recuperados, las listas de sospechosos y escondites para tachar, el viaje de Las llaves escarlata (`viaje.js`: tiempo, ciudades y llaves), el valle de La fiesta del valle de la cicuta (`valle.js`: días y noches, zonas y personajes), R’lyeh en La ciudad sumergida (`ciudad.js`: mapa, artefactos, símbolos traducidos por su número y la tarea de cada investigador), lo que piden tres escenarios independientes (`sueltos.js`: Guardianes del abismo, Fortuna e insensatez y La gala del ecuador del invierno) y las listas de nombres de las hojas oficiales (sectarios, sacrificados, VIP, personas desaparecidas).
- Preparar la mesa, en «Antes de empezar» (`mesa.js`, `conjuntos.js` y `planos.js`): los conjuntos de encuentros de cada escenario, para marcarlos según salen de su caja, y un esquema de la colocación inicial de los lugares. Con el icono de cada conjunto (`iconos-ffg/`).
- «¿De qué escenario es?» (`camara.js` y `reconoce.js`): se enfoca con la cámara el icono de una carta, o se abre una foto, y dice su escenario y su campaña. Compara la forma con los iconos guardados, sin inteligencia artificial y sin conexión; la imagen no sale del móvil.
- Secciones propias en las notas de cualquier campaña, con el nombre que se quiera.
- Un resumen «Antes de empezar» para cada escenario.
- Cartas de historia de cada investigador: apoyos ganados, debilidades y cartas perdidas.
- Crónica de la campaña en PDF, para compartirla con el grupo al acabar.
- En español, valenciano e inglés; el dictado sigue el idioma elegido.
- Hoja A4 para imprimir o guardar en PDF, rellena o en blanco.
- Se instala en el móvil y funciona sin internet.
- Investigadores, escenarios y campañas fanmade: se guardan en el móvil para usarlos en otras campañas y viajan en las copias.
- Papel oscuro y pantalla siempre encendida, opcionales (`vista.js`).
- Botón para guardar o enviar una copia, y una página de ayuda muy breve (`ayuda.html`).

Todo se guarda en tu navegador y no se envía a ningún sitio. Guarda una copia de vez en cuando: la aplicación te lo propone al terminar cada escenario.

> Proyecto de aficionados, gratuito y sin ánimo de lucro. No tiene relación con Fantasy Flight Games ni con Asmodee, ni está aprobado por ellos. *Arkham Horror: El juego de cartas* y sus marcas son de Fantasy Flight Games.

## Archivos

Es una página sin dependencias ni pasos de construcción: `index.html` (página y estilos), `app.js` (el programa), `ayuda.html` (la ayuda, en los tres idiomas), `bolsa.html` y `bolsa.js` (la bolsa del caos para jugar), `bolsas.js` (sus diseños; los de cuero abiertos son imágenes de un modelo 3D propio, en `bolsas/`), `sonidos.js` (sus sonidos), `cuentas.js` (la probabilidad de superar una prueba), `idiomas.js` (textos en inglés y valenciano), `campanas.js` (campañas y escenarios), `valores.js` (valor de los símbolos en cada escenario) y `sw.js` (uso sin conexión). Para probarla en tu ordenador, abre un servidor en la carpeta: `python -m http.server`.

## Licencias

- Código, icono de la aplicación y dibujo de las fichas: [MIT](LICENSE).
- El logotipo de Castelló Tenebrós (`castello-tenebros.webp` y, a un solo color, `bolsa-logo.webp` y el de las miniaturas de `bolsas/`) es de Castelló Tenebrós y no entra en la licencia MIT.
- Iconos de campañas, escenarios y conjuntos de encuentros (`iconos-ffg/`): son © de Fantasy Flight Games y no entran en la licencia MIT. Van en su propia carpeta, con [cómo quitarlos](iconos-ffg/LEEME.md).
- Símbolos del juego, también los que llevan las fichas: son de Fantasy Flight Games y no entran en ninguna de estas licencias. `fuentes/SimbolosArkham.ttf` lleva los de la tipografía de fans «AH LCG icon font», de i.a.m (2018), que no indica licencia. `fuentes/CifrasArkham.ttf` son las cifras de esa misma tipografía; se puede borrar y salen las de Crimson Pro.
- Crimson Pro (con una [modificación](fuentes/CAMBIOS-CrimsonPro.txt)) y Teutonic: [SIL Open Font License 1.1](fuentes/).
