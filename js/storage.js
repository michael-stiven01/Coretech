/* ==========================================================================
   storage.js — Funciones de ayuda para LocalStorage
   --------------------------------------------------------------------------
   LocalStorage guarda datos en el navegador aunque se cierre la pestaña.
   Limitación clave: SOLO guarda texto (strings). Por eso:
     - al guardar convertimos con JSON.stringify(objeto) -> texto
     - al leer convertimos con JSON.parse(texto)         -> objeto

   Usamos un prefijo ("coretech:") para que nuestras claves no choquen
   con las de otros proyectos abiertos en el mismo navegador (por ejemplo,
   cuando se prueba con Live Server en localhost).
   ========================================================================== */

const PREFIJO_STORAGE = "coretech:";

/**
 * Guarda cualquier valor (objeto, arreglo, número...) bajo una clave.
 * El try/catch evita que la página se rompa si el navegador bloquea
 * el almacenamiento (modo privado estricto o cuota llena).
 */
function guardarEnStorage(clave, valor) {
  try {
    localStorage.setItem(PREFIJO_STORAGE + clave, JSON.stringify(valor));
  } catch (error) {
    console.warn("No se pudo guardar en LocalStorage:", error);
  }
}

/**
 * Lee un valor guardado. Si no existe (o el texto está dañado),
 * devuelve el "valorPorDefecto" para que el resto del código
 * siempre reciba algo usable y no un null inesperado.
 */
function leerDeStorage(clave, valorPorDefecto) {
  try {
    const texto = localStorage.getItem(PREFIJO_STORAGE + clave);
    return texto === null ? valorPorDefecto : JSON.parse(texto);
  } catch (error) {
    console.warn("No se pudo leer de LocalStorage:", error);
    return valorPorDefecto;
  }
}

/** Borra una clave concreta (lo usa el botón "Limpiar filtros"). */
function eliminarDeStorage(clave) {
  try {
    localStorage.removeItem(PREFIJO_STORAGE + clave);
  } catch (error) {
    console.warn("No se pudo eliminar de LocalStorage:", error);
  }
}
