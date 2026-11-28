/* ==========================================================================
   main.js — Comportamiento común + Home
   --------------------------------------------------------------------------
   Se carga en las 3 páginas. Cada bloque comprueba primero si los
   elementos que necesita existen; si no (p. ej. el formulario no está en
   catalogo.html), simplemente no hace nada. Así un solo archivo sirve
   para todas las vistas sin errores en consola.

     1. Menú responsive (botón "Menú" en móvil)
     2. Año automático en el footer
     3. Testimonios pintados desde un arreglo de objetos
     4. Formulario de contacto: validación + envío con Promesa
   ========================================================================== */

/* ==========================================================================
   1. MENÚ RESPONSIVE
   ========================================================================== */
function iniciarMenu() {
  const boton = document.getElementById("nav-boton");
  const lista = document.getElementById("nav-lista");
  if (!boton || !lista) return;

  boton.addEventListener("click", () => {
    // toggle agrega la clase si no está y la quita si está; devuelve true/false
    const abierto = lista.classList.toggle("nav__lista--abierta");
    // aria-expanded le dice al lector de pantalla si el menú está abierto
    boton.setAttribute("aria-expanded", String(abierto));
  });

  // Al elegir una opción en móvil, el menú se cierra solo
  lista.addEventListener("click", (evento) => {
    if (evento.target.closest("a")) {
      lista.classList.remove("nav__lista--abierta");
      boton.setAttribute("aria-expanded", "false");
    }
  });
}

/* ==========================================================================
   2. AÑO DEL FOOTER
   ========================================================================== */
function pintarAnio() {
  // Así el © no queda desactualizado el próximo año
  document.querySelectorAll("[data-anio]").forEach((elemento) => {
    elemento.textContent = new Date().getFullYear();
  });
}

/* ==========================================================================
   3. TESTIMONIOS
   Arreglo de objetos -> se recorre con forEach -> se crea cada tarjeta.
   Para agregar un testimonio solo se añade un objeto al arreglo.
   ========================================================================== */
const testimonios = [
  {
    nombre: "Laura Gómez",
    detalle: "Diseñadora gráfica · Ciudad Jardín",
    texto:
      "Necesitaba un equipo para edición de video que no se calentara. Michael me explicó cada pieza y por qué la elegía. Seis meses después sigue igual de silencioso.",
  },
  {
    nombre: "Andrés Castillo",
    detalle: "Estudiante de ingeniería · San Fernando",
    texto:
      "Llegué con un presupuesto ajustado y salí con un PC para estudiar y jugar. Me ayudó a priorizar la tarjeta gráfica y dejar la mejora de RAM para después.",
  },
  {
    nombre: "Carolina Muñoz",
    detalle: "Contadora independiente · El Ingenio",
    texto:
      "Mi portátil estaba lentísimo. Con la limpieza y el cambio a SSD parece nuevo. Me entregó un informe con lo que hizo y fotos del antes y después.",
  },
  {
    nombre: "Julián Restrepo",
    detalle: "Streamer · Valle del Lili",
    texto:
      "El cableado quedó impecable y la prueba de estrés de 24 horas me dio confianza. Cuando tuve una duda con los drivers me respondió el mismo día.",
  },
  {
    nombre: "Diana Ortiz",
    detalle: "Gerente de oficina · Granada",
    texto:
      "Le encargamos cinco equipos para la oficina con monitores Samsung. Llegaron configurados, con las cuentas listas, y la instalación fue en una mañana.",
  },
];

function pintarTestimonios() {
  const contenedor = document.getElementById("testimonios-grid");
  if (!contenedor) return;

  testimonios.forEach((testimonio) => {
    // <figure> + <blockquote> + <figcaption> es el marcado semántico de una cita
    const figura = document.createElement("figure");
    figura.className = "testimonio";

    const cita = document.createElement("blockquote");
    cita.className = "testimonio__texto";
    cita.textContent = `«${testimonio.texto}»`;

    const pie = document.createElement("figcaption");
    const autor = document.createElement("p");
    autor.className = "testimonio__autor";
    autor.textContent = testimonio.nombre;
    const detalle = document.createElement("p");
    detalle.className = "testimonio__detalle";
    detalle.textContent = testimonio.detalle;

    pie.append(autor, detalle);
    figura.append(cita, pie);
    contenedor.appendChild(figura);
  });
}

/* ==========================================================================
   4. FORMULARIO DE CONTACTO
   ========================================================================== */

// Expresiones regulares (patrones de texto):
// Letras del español (con tildes, ñ y ü) y espacios. El + exige al menos uno.
const REGEX_LETRAS = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+$/;
// Algo@algo.algo, sin espacios. Dominio final de al menos 2 letras.
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
// Exactamente 10 dígitos (celular o fijo en Colombia: 300..., 602...)
const REGEX_TELEFONO = /^\d{10}$/;

const MAX_LETRAS = 20;

/**
 * Reglas de validación en un OBJETO: la clave es el "name" del input y
 * el valor es una función que recibe el texto y devuelve:
 *   - ""            -> el campo es válido
 *   - "un mensaje"  -> el error que verá el usuario
 * Ventaja: agregar un campo nuevo = agregar una regla, sin tocar el resto.
 */
const reglas = {
  nombre: (valor) => validarSoloLetras(valor, "El nombre es obligatorio."),
  apellidos: (valor) => validarSoloLetras(valor, "Los apellidos son obligatorios."),
  correo: (valor) => {
    if (valor === "") return "El correo es obligatorio.";
    if (!REGEX_CORREO.test(valor)) return "Escribe un correo válido, por ejemplo nombre@dominio.com.";
    return "";
  },
  telefono: (valor) => {
    if (valor === "") return "El teléfono es obligatorio.";
    if (!REGEX_TELEFONO.test(valor)) return "El teléfono debe tener 10 dígitos, solo números.";
    return "";
  },
  descripcion: (valor) => {
    if (valor === "") return "Cuéntame qué necesitas.";
    if (valor.length < 15) return "Dame un poco más de detalle (mínimo 15 caracteres).";
    return "";
  },
};

/**
 * Regla compartida por nombre y apellidos (una función, dos usos).
 * Recibe el mensaje de "vacío" porque cambia el género/número:
 * "El nombre es obligatorio" vs. "Los apellidos son obligatorios".
 */
function validarSoloLetras(valor, mensajeVacio) {
  if (valor === "") return mensajeVacio;
  if (!REGEX_LETRAS.test(valor)) return "Solo se admiten letras y espacios.";
  if (valor.length > MAX_LETRAS) return `Máximo ${MAX_LETRAS} caracteres.`;
  return "";
}

/**
 * Valida UN campo, pinta (o borra) su mensaje de error y
 * devuelve true si es válido.
 */
function validarCampo(input) {
  const regla = reglas[input.name];
  if (!regla) return true; // campos sin regla se consideran válidos

  const mensaje = regla(input.value.trim()); // trim quita espacios al inicio y final
  const contenedor = input.closest(".campo");
  const textoError = contenedor.querySelector(".campo__error");

  textoError.textContent = mensaje;
  contenedor.classList.toggle("campo--error", mensaje !== "");
  // aria-invalid hace que el lector de pantalla anuncie "no válido"
  input.setAttribute("aria-invalid", String(mensaje !== ""));

  return mensaje === "";
}

/**
 * Filtra lo que el usuario TECLEA o PEGA, en tiempo real (evento "input"):
 *  - nombre/apellidos: borra todo lo que no sea letra o espacio y corta a 20
 *  - telefono: borra todo lo que no sea dígito y corta a 10
 * Así el campo nunca contiene caracteres prohibidos.
 */
function filtrarEntrada(input) {
  if (input.name === "nombre" || input.name === "apellidos") {
    input.value = input.value.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]/g, "").slice(0, MAX_LETRAS);
  }
  if (input.name === "telefono") {
    input.value = input.value.replace(/\D/g, "").slice(0, 10); // \D = "no dígito"
  }
}

/**
 * Simula el envío a un servidor con una PROMESA.
 * Tarda 1,2 s y luego resuelve. En un proyecto real aquí iría un fetch().
 */
function simularEnvio(datos) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ ok: true, recibido: datos });
    }, 1200);
  });
}

function iniciarFormulario() {
  const formulario = document.getElementById("form-contacto");
  if (!formulario) return;

  const botonEnviar = formulario.querySelector("[type='submit']");
  const mensajeExito = document.getElementById("mensaje-exito");
  const campos = formulario.querySelectorAll("input, textarea");

  campos.forEach((campo) => {
    // Mientras escribe: filtramos y, si ya mostraba error, revalidamos
    // para que el mensaje desaparezca apenas lo corrija.
    campo.addEventListener("input", () => {
      filtrarEntrada(campo);
      if (campo.getAttribute("aria-invalid") === "true") validarCampo(campo);
    });
    // Al salir del campo (blur) validamos, solo si escribió algo,
    // para no regañar a quien apenas está recorriendo el formulario.
    campo.addEventListener("blur", () => {
      if (campo.value.trim() !== "") validarCampo(campo);
    });
  });

  // async permite usar "await" para esperar la promesa de envío
  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault(); // sin esto el navegador recargaría la página
    mensajeExito.hidden = true;

    // Validamos TODOS los campos (no solo hasta el primer error)
    // para que el usuario vea de una vez todo lo que falta.
    let primerInvalido = null;
    campos.forEach((campo) => {
      const valido = validarCampo(campo);
      if (!valido && !primerInvalido) primerInvalido = campo;
    });

    if (primerInvalido) {
      primerInvalido.focus(); // llevamos al usuario al primer error
      return;
    }

    // Object.fromEntries convierte los datos del formulario en un objeto:
    // { nombre: "...", apellidos: "...", correo: "...", ... }
    const datos = Object.fromEntries(new FormData(formulario));
    Object.keys(datos).forEach((clave) => (datos[clave] = datos[clave].trim()));

    botonEnviar.disabled = true; // evita doble envío por doble clic
    botonEnviar.textContent = "Enviando...";

    try {
      await simularEnvio(datos);

      // Guardamos el mensaje en LocalStorage (historial de solicitudes)
      const historial = leerDeStorage("mensajes", []);
      historial.push({ ...datos, fecha: new Date().toISOString() });
      guardarEnStorage("mensajes", historial);

      mensajeExito.textContent = `¡Gracias, ${datos.nombre}! Recibí tu solicitud y te responderé a ${datos.correo} en menos de 24 horas hábiles.`;
      mensajeExito.hidden = false;

      formulario.reset(); // limpia todos los inputs
      campos.forEach((campo) => campo.removeAttribute("aria-invalid"));
    } catch (error) {
      mensajeExito.textContent = "No se pudo enviar el mensaje. Inténtalo de nuevo en unos minutos.";
      mensajeExito.hidden = false;
    } finally {
      // finally se ejecuta SIEMPRE, haya salido bien o mal
      botonEnviar.disabled = false;
      botonEnviar.textContent = "Enviar email";
    }
  });
}

/* ==========================================================================
   ARRANQUE
   ========================================================================== */
iniciarMenu();
pintarAnio();
pintarTestimonios();
iniciarFormulario();
