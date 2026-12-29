// Ajustes de este móvil, para el registro y la bolsa: { oscuro: papel oscuro, despierta: la pantalla no se apaga, teclado: el botón del micrófono abre el teclado }. Van aparte de las campañas y no entran en las copias
const Vista = (() => {
  const CLAVE = 'arkham.registro.vista'; let v = {}, cerrojo = null, pidiendo = false;
  try { v = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { /* sin permiso para guardar: valen los de fábrica */ }
  const pone = () => document.documentElement.classList.toggle('osc', !!v.oscuro);
  /** El navegador suelta la pantalla al cambiar de aplicación: se vuelve a pedir al regresar. Devuelve false si el móvil no deja, por ejemplo con el ahorro de batería. */
  async function despierta() {
    if (!v.despierta) { cerrojo?.release().catch(() => {}); cerrojo = null; return true; }
    if (!navigator.wakeLock || cerrojo || pidiendo || document.visibilityState !== 'visible') return true;
    pidiendo = true;
    try { const c = await navigator.wakeLock.request('screen'); if (!v.despierta) c.release().catch(() => {}); else { cerrojo = c; c.addEventListener('release', () => { if (cerrojo === c) cerrojo = null; }); } return true; } catch { return false; } finally { pidiendo = false; }
  }
  document.addEventListener('visibilitychange', despierta); pone(); despierta();
  return { get oscuro() { return !!v.oscuro; }, get despierta() { return !!v.despierta; }, get teclado() { return !!v.teclado; }, get encendida() { return !!cerrojo; }, puede: 'wakeLock' in navigator,
    cambia(k) { v[k] = !v[k]; try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch { /* dura hasta cerrar */ } pone(); return k === 'despierta' ? despierta() : Promise.resolve(true); } };
})();
