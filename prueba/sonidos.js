// Sonidos de la bolsa del caos, hechos con el sintetizador del navegador: no hay grabaciones.
// Cada uno recibe el audio, la salida y el momento en que empieza, y devuelve lo que dura.
const SONIDOS = (() => {
  /** Una voz: ondas sumadas que pasan por un filtro y un volumen. */
  const voz = (ac, sal, t, fin, tipo, frs, filtro) => {
    const a = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filtro; f.connect(a).connect(sal); a.gain.setValueAtTime(0, t);
    const os = frs.map(fr => { const o = ac.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(fr, t); o.connect(f); o.start(t); o.stop(fin); return o; }); return { a: a.gain, f, os };
  };
  return {
    /** La ficha sale de la bolsa: roce de tela y un «plop» que sube. */
    saca(ac, sal, t) {
      const n = ac.createBuffer(1, ac.sampleRate * .2, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = n; f.type = 'bandpass'; f.Q.value = 1.200; f.frequency.setValueAtTime(700, t); f.frequency.exponentialRampToValueAtTime(3800, t + .14);
      a.gain.setValueAtTime(.001, t); a.gain.exponentialRampToValueAtTime(.3, t + .09); a.gain.exponentialRampToValueAtTime(.001, t + .17); s.connect(f).connect(a).connect(sal); s.start(t); s.stop(t + .19);
      const u = t + .1, p = voz(ac, sal, u, u + .16, 'sine', [330], 6000); p.os[0].frequency.exponentialRampToValueAtTime(1050, u + .075); p.a.linearRampToValueAtTime(.5, u + .008); p.a.exponentialRampToValueAtTime(.001, u + .14);
      return .26;
    },
    /** Trompeta de fallo: cuatro notas que bajan, y la última se desinfla. */
    fallo(ac, sal, t) {
      [[233.1, 0, .3], [220, .36, .3], [207.7, .72, .3], [196, 1.080, 1.250]].forEach(([fr, en, dur], i) => {
        const u = t + en, fin = u + dur, largo = i === 3, { a, f, os } = voz(ac, sal, u, fin + .05, 'sawtooth', [fr, fr * 1.005], 380); f.Q.value = 3;
        a.linearRampToValueAtTime(.17, u + .035); a.setValueAtTime(.17, fin - (largo ? .5 : .1)); a.linearRampToValueAtTime(0, fin);
        // el «ua»: la sordina se abre y se cierra
        const n = largo ? 4 : 1, paso = dur / n; for (let j = 0; j < n; j++) { f.frequency.setValueAtTime(380, u + j * paso); f.frequency.exponentialRampToValueAtTime(largo && j ? 1300 : 2100, u + (j + .35) * paso); f.frequency.exponentialRampToValueAtTime(380, u + (j + 1) * paso); }
        for (const o of os) { const b = o.frequency.value === fr ? 1 : 1.005; o.frequency.setValueAtTime(fr * .95 * b, u); o.frequency.exponentialRampToValueAtTime(fr * b, u + .06); if (largo) { o.frequency.setValueAtTime(fr * b, fin - .7); o.frequency.exponentialRampToValueAtTime(fr * .8 * b, fin); } }
      });
      return 2.400;
    },
    /** Éxito: arpegio que sube y un acorde que brilla. */
    exito(ac, sal, t) {
      const campana = (fr, en, v, dur) => [[1, 1], [2, .35], [3.010, .16]].forEach(([m, p]) => { const u = t + en, { a } = voz(ac, sal, u, u + dur, 'triangle', [fr * m], 9000); a.linearRampToValueAtTime(v * p, u + .008); a.exponentialRampToValueAtTime(.0008, u + dur); });
      [523.3, 659.3, 784].forEach((fr, i) => campana(fr, i * .11, .3, .4)); [523.3, 784, 1046.5, 1318.5].forEach(fr => campana(fr, .34, .19, 1.500));
      return 1.850;
    },
  };
})();
