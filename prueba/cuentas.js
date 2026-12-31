// Cuentas de la bolsa del caos: qué probabilidad hay de superar una prueba. Es exacta, no una simulación.
/**
 * Qué puede salir al revelar fichas hasta que ninguna pida otra. Las fichas no vuelven a la bolsa hasta que acaba la prueba.
 * clases: [{ n: cuántas hay, v: valor o null si no se sabe, o: pide sacar otra, fallo: falla siempre, helada: la segunda es fallo automático }]
 * Devuelve { sumas: Map(modificador → probabilidad), fallo, duda }, que suman 1; duda es lo que depende de un valor sin apuntar.
 */
function reparto(clases) {
  const r = { sumas: new Map(), fallo: 0, duda: 0 }, total = clases.reduce((a, c) => a + c.n, 0); if (!total) return null;
  const siguen = clases.filter(c => c.n && c.o && !c.fallo && c.v !== null), acaban = clases.filter(c => c.n && !siguen.includes(c));
  // cada estado es cuántas han salido de cada clase que pide otra; se avanza de ficha en ficha
  let nivel = new Map([[siguen.map(() => 0).join(), 1]]);
  for (let fuera = 0; nivel.size; fuera++) {
    const quedan = total - fuera, sig = new Map();
    for (const [clave, p] of nivel) {
      const c = clave ? clave.split(',').map(Number) : [], suma = siguen.reduce((a, s, i) => a + s.v * c[i], 0), pon = (v, q) => r.sumas.set(v, (r.sumas.get(v) || 0) + q);
      if (!quedan) { pon(suma, p); continue; }
      for (const a of acaban) { const q = p * a.n / quedan; if (a.fallo) r.fallo += q; else if (a.v === null) r.duda += q; else pon(suma + a.v, q); }
      siguen.forEach((s, i) => {
        const q = p * (s.n - c[i]) / quedan; if (!q) return; if (s.helada && c[i]) { r.fallo += q; return; }
        const k = c.map((x, j) => x + (j === i)).join(); sig.set(k, (sig.get(k) || 0) + q);
      });
    }
    nivel = sig;
  }
  return r;
}
/** Probabilidad [mínima, máxima] de superar la prueba; son distintas si falta algún valor. La habilidad nunca baja de 0. */
function supera(r, habilidad, dificultad) {
  let p = 0; for (const [m, q] of r.sumas) if (Math.max(0, habilidad + m) >= dificultad) p += q;
  return dificultad <= 0 ? [p + r.duda, p + r.duda] : [p, p + r.duda];
}
