/* ==========================================================================
   catalogo.js — Lógica de la Vista de Proyectos / Catálogo
   --------------------------------------------------------------------------
   Responsabilidades:
     1. Cargar los productos con una PROMESA (simula pedirlos a un servidor).
     2. Llenar los <select> de filtros a partir de los datos.
     3. Filtrar por categoría y marca (botones "Filtrar" y "Limpiar filtros").
     4. Paginar: 10 productos por página.
     5. Abrir el sidebar "Ver detalle" con los 8 atributos.
     6. Recordar los filtros en LocalStorage (storage.js).

   Depende de: data.js (arreglo "productos") y storage.js.
   Por eso en catalogo.html se cargan ANTES que este archivo.
   ========================================================================== */

// ----- Constantes de configuración ----------------------------------------
const PRODUCTOS_POR_PAGINA = 10;
const CLAVE_STORAGE = "catalogo"; // clave usada en LocalStorage

// Las rutas de imagen en data.js parten de la raíz del proyecto.
// Como esta página vive en /pages/, hay que subir un nivel con "../".
const RUTA_RAIZ = "../";

// Intl.NumberFormat da formato de moneda colombiana: 1299000 -> "$ 1.299.000"
const formatoPesos = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

// ----- Estado de la vista -------------------------------------------------
// Un solo objeto guarda "cómo está" la página en cada momento.
// Todas las funciones leen de aquí, así nunca hay dos verdades distintas.
const estado = {
  todos: [], // los 20 productos tal como llegan de la promesa
  filtrados: [], // los que cumplen los filtros actuales
  paginaActual: 1,
  filtros: { categoria: "", marca: "" }, // "" significa "todas"
};

// ----- Referencias al DOM -------------------------------------------------
// Se buscan UNA sola vez y se reutilizan (buscar en el DOM tiene costo).
const grid = document.getElementById("catalogo-grid");
const textoEstado = document.getElementById("catalogo-estado");
const contenedorPaginacion = document.getElementById("paginacion");
const selectCategoria = document.getElementById("filtro-categoria");
const selectMarca = document.getElementById("filtro-marca");
const formularioFiltros = document.getElementById("form-filtros");
const botonLimpiar = document.getElementById("boton-limpiar");

const sidebar = document.getElementById("sidebar-detalle");
const fondoSidebar = document.getElementById("sidebar-fondo");
const contenidoSidebar = document.getElementById("detalle-contenido");
const botonCerrarSidebar = document.getElementById("detalle-cerrar");

// Guardamos qué botón abrió el sidebar para devolverle el foco al cerrar
// (así quien navega con teclado no "pierde" su lugar en la página).
let botonQueAbrio = null;

/* ==========================================================================
   1. CARGA ASÍNCRONA CON PROMESAS
   ========================================================================== */

/**
 * Devuelve una Promesa que "tarda" 700 ms en entregar los productos,
 * como si vinieran de una API real.
 *  - resolve(datos): la operación salió bien -> se ejecuta el .then()
 *  - reject(error):  algo falló              -> se ejecuta el .catch()
 */
function obtenerProductos() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // typeof evita un error si data.js no se cargó
      if (typeof productos !== "undefined" && productos.length > 0) {
        resolve([...productos]); // enviamos una COPIA para no alterar el original
      } else {
        reject(new Error("No se encontraron productos en data.js"));
      }
    }, 700);
  });
}

/** Mientras la promesa está pendiente, mostramos tarjetas "fantasma". */
function mostrarCargando() {
  grid.setAttribute("aria-busy", "true");
  textoEstado.textContent = "Cargando productos...";
  grid.innerHTML = "";
  for (let i = 0; i < PRODUCTOS_POR_PAGINA; i++) {
    const fantasma = document.createElement("li");
    fantasma.className = "tarjeta--cargando";
    fantasma.setAttribute("aria-hidden", "true");
    grid.appendChild(fantasma);
  }
}

/* ==========================================================================
   2. FILTROS
   ========================================================================== */

/**
 * Llena un <select> con valores únicos.
 * new Set() elimina repetidos: de 20 marcas con repeticiones quedan 6.
 */
function llenarSelect(select, valores) {
  const unicos = [...new Set(valores)].sort((a, b) => a.localeCompare(b, "es"));
  unicos.forEach((valor) => {
    const opcion = document.createElement("option");
    opcion.value = valor;
    opcion.textContent = valor;
    select.appendChild(opcion);
  });
}

/**
 * Devuelve SOLO los productos que cumplen los filtros.
 * Si un filtro está vacío ("") no descarta nada; por eso cada
 * condición empieza preguntando si el filtro tiene valor.
 */
function aplicarFiltros(lista, filtros) {
  return lista.filter((producto) => {
    const cumpleCategoria = !filtros.categoria || producto.categoria === filtros.categoria;
    const cumpleMarca = !filtros.marca || producto.marca === filtros.marca;
    return cumpleCategoria && cumpleMarca;
  });
}

/** Botón "Filtrar": lee los selects, filtra y vuelve a la página 1. */
function manejarFiltrar(evento) {
  evento.preventDefault(); // el <form> no debe recargar la página

  estado.filtros = {
    categoria: selectCategoria.value,
    marca: selectMarca.value,
  };
  estado.filtrados = aplicarFiltros(estado.todos, estado.filtros);
  estado.paginaActual = 1; // si no, podríamos quedar en una página que ya no existe

  guardarEstado();
  renderizar();
}

/** Botón "Limpiar filtros": todo vuelve al inicio y se borra lo guardado. */
function manejarLimpiar() {
  formularioFiltros.reset(); // los selects vuelven a "Todas"
  estado.filtros = { categoria: "", marca: "" };
  estado.filtrados = [...estado.todos];
  estado.paginaActual = 1;

  eliminarDeStorage(CLAVE_STORAGE);
  renderizar();
}

/* ==========================================================================
   3. PINTAR TARJETAS (manipulación del DOM)
   ========================================================================== */

/**
 * Crea UNA tarjeta con las 5 propiedades principales:
 * imagen, categoría, nombre, marca y precio.
 * Usamos createElement + textContent (y no innerHTML con datos) porque
 * textContent nunca interpreta HTML: es la forma segura de pintar datos.
 */
function crearTarjeta(producto) {
  const item = document.createElement("li");

  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta";

  const imagen = document.createElement("img");
  imagen.className = "tarjeta__imagen";
  imagen.src = RUTA_RAIZ + producto.imagen;
  imagen.alt = producto.nombre;
  imagen.loading = "lazy"; // la imagen se descarga cuando se va a ver
  imagen.width = 400;
  imagen.height = 300;

  const cuerpo = document.createElement("div");
  cuerpo.className = "tarjeta__cuerpo";

  const categoria = document.createElement("p");
  categoria.className = "tarjeta__categoria";
  categoria.textContent = producto.categoria;

  const nombre = document.createElement("h3");
  nombre.className = "tarjeta__nombre";
  nombre.textContent = producto.nombre;

  const marca = document.createElement("p");
  marca.className = "tarjeta__marca";
  marca.textContent = producto.marca;

  const precio = document.createElement("p");
  precio.className = "tarjeta__precio";
  precio.textContent = formatoPesos.format(producto.precio);

  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "boton boton--secundario tarjeta__boton";
  boton.textContent = "Ver detalle";
  // data-id guarda qué producto representa este botón (lo lee el clic)
  boton.dataset.id = producto.id;
  boton.setAttribute("aria-label", `Ver detalle de ${producto.nombre}`);

  cuerpo.append(categoria, nombre, marca, precio);
  tarjeta.append(imagen, cuerpo, boton);
  item.appendChild(tarjeta);
  return item;
}

/** Pinta solo los productos de la página actual. */
function renderizarProductos() {
  grid.innerHTML = ""; // vaciamos lo anterior antes de pintar
  grid.setAttribute("aria-busy", "false");

  const total = estado.filtrados.length;

  // Condicional: si el filtro no encontró nada, lo decimos claramente
  if (total === 0) {
    const vacio = document.createElement("li");
    vacio.className = "catalogo__vacio";
    vacio.textContent =
      "No hay productos con esa combinación de filtros. Prueba con otra marca o pulsa «Limpiar filtros».";
    grid.appendChild(vacio);
    textoEstado.textContent = "0 productos encontrados.";
    return;
  }

  // slice(inicio, fin) corta el arreglo: página 1 -> 0..10, página 2 -> 10..20
  const inicio = (estado.paginaActual - 1) * PRODUCTOS_POR_PAGINA;
  const fin = inicio + PRODUCTOS_POR_PAGINA;
  const productosPagina = estado.filtrados.slice(inicio, fin);

  productosPagina.forEach((producto) => {
    grid.appendChild(crearTarjeta(producto));
  });

  // Math.min evita decir "11–20 de 14" en la última página
  textoEstado.textContent = `Mostrando ${inicio + 1}–${Math.min(fin, total)} de ${total} productos.`;
}

/* ==========================================================================
   4. PAGINACIÓN
   ========================================================================== */

/** Crea un botón de paginación reutilizable. */
function crearBotonPagina(texto, pagina, opciones = {}) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "paginacion__boton";
  boton.textContent = texto;
  boton.dataset.pagina = pagina;
  boton.disabled = Boolean(opciones.deshabilitado);
  if (opciones.etiqueta) boton.setAttribute("aria-label", opciones.etiqueta);
  if (opciones.actual) boton.setAttribute("aria-current", "page");
  return boton;
}

/** Dibuja: [Anterior] [1] [2] ... [Siguiente] */
function renderizarPaginacion() {
  contenedorPaginacion.innerHTML = "";

  // Math.ceil redondea hacia arriba: 20/10 = 2 páginas, 14/10 = 1.4 -> 2
  const totalPaginas = Math.ceil(estado.filtrados.length / PRODUCTOS_POR_PAGINA);

  // Con una sola página la paginación sobra
  if (totalPaginas <= 1) return;

  contenedorPaginacion.appendChild(
    crearBotonPagina("Anterior", estado.paginaActual - 1, {
      deshabilitado: estado.paginaActual === 1,
      etiqueta: "Página anterior",
    })
  );

  for (let numero = 1; numero <= totalPaginas; numero++) {
    contenedorPaginacion.appendChild(
      crearBotonPagina(String(numero), numero, {
        actual: numero === estado.paginaActual,
        etiqueta: `Página ${numero}`,
      })
    );
  }

  contenedorPaginacion.appendChild(
    crearBotonPagina("Siguiente", estado.paginaActual + 1, {
      deshabilitado: estado.paginaActual === totalPaginas,
      etiqueta: "Página siguiente",
    })
  );
}

/**
 * Un solo listener para TODOS los botones de paginación
 * (delegación de eventos): escuchamos al contenedor y averiguamos
 * qué botón se pulsó con closest(). Así no hay que volver a añadir
 * listeners cada vez que se redibujan los botones.
 */
function manejarClicPaginacion(evento) {
  const boton = evento.target.closest("[data-pagina]");
  if (!boton || boton.disabled) return;

  estado.paginaActual = Number(boton.dataset.pagina);
  renderizar();

  // Llevamos la vista al inicio del listado para ver la nueva página
  document.getElementById("catalogo").scrollIntoView({ block: "start" });
}

/* ==========================================================================
   5. SIDEBAR "VER DETALLE"
   ========================================================================== */

/** Pinta los 8 atributos del producto dentro del sidebar. */
function pintarDetalle(producto) {
  contenidoSidebar.innerHTML = "";

  const imagen = document.createElement("img");
  imagen.className = "detalle__imagen";
  imagen.src = RUTA_RAIZ + producto.imagen;
  imagen.alt = producto.nombre;

  const nombre = document.createElement("h3");
  nombre.className = "detalle__nombre";
  nombre.textContent = producto.nombre;

  const precio = document.createElement("p");
  precio.className = "detalle__precio";
  precio.textContent = formatoPesos.format(producto.precio);

  // <dl> (lista de definición) es la etiqueta semántica para pares dato-valor
  const datos = document.createElement("dl");
  datos.className = "detalle__datos";

  // Operador ternario: una forma corta de if/else para elegir el texto
  const textoStock = producto.stock > 0 ? `${producto.stock} unidades` : "Agotado";

  // Arreglo de pares [etiqueta, valor] que recorremos para no repetir código
  const filas = [
    // padStart rellena con ceros: id 7 -> "CT-007"
    ["ID", `CT-${String(producto.id).padStart(3, "0")}`],
    ["Categoría", producto.categoria],
    ["Marca", producto.marca],
    ["Disponibilidad", textoStock],
  ];

  filas.forEach(([etiqueta, valor]) => {
    const dt = document.createElement("dt");
    dt.textContent = etiqueta;
    const dd = document.createElement("dd");
    dd.textContent = valor;
    datos.append(dt, dd);
  });

  const etiquetaStock = document.createElement("span");
  etiquetaStock.className =
    producto.stock > 0
      ? "etiqueta-stock etiqueta-stock--disponible"
      : "etiqueta-stock etiqueta-stock--agotado";
  etiquetaStock.textContent = producto.stock > 0 ? "Disponible" : "Agotado";

  const subtitulo = document.createElement("h4");
  subtitulo.className = "detalle__subtitulo";
  subtitulo.textContent = "Especificaciones";

  // especificaciones es un arreglo: un <li> por cada elemento
  const listaSpecs = document.createElement("ul");
  listaSpecs.className = "detalle__specs";
  producto.especificaciones.forEach((spec) => {
    const li = document.createElement("li");
    li.textContent = spec;
    listaSpecs.appendChild(li);
  });

  // Si está agotado, el llamado a la acción cambia de texto
  const accion = document.createElement("a");
  accion.className = "boton boton--primario detalle__accion";
  accion.href = "../index.html#contacto";
  accion.textContent = producto.stock > 0 ? "Solicitar cotización" : "Avisarme cuando llegue";

  contenidoSidebar.append(imagen, etiquetaStock, nombre, precio, datos, subtitulo, listaSpecs, accion);
}

/** Abre el sidebar con el producto cuyo id recibe. */
function abrirDetalle(id, boton) {
  // find() devuelve el PRIMER objeto que cumple la condición
  const producto = estado.todos.find((p) => p.id === id);
  if (!producto) return;

  pintarDetalle(producto);
  botonQueAbrio = boton;

  sidebar.classList.add("sidebar--abierto");
  sidebar.setAttribute("aria-hidden", "false");
  fondoSidebar.hidden = false;

  // inert desactiva el resto de la página mientras el panel está abierto
  document.querySelectorAll("[data-fondo-inerte]").forEach((zona) => (zona.inert = true));
  document.body.style.overflow = "hidden"; // evita que la página de atrás haga scroll

  botonCerrarSidebar.focus();
  contenidoSidebar.scrollTop = 0;
}

/** Cierra el sidebar y devuelve el foco al botón que lo abrió. */
function cerrarDetalle() {
  if (!sidebar.classList.contains("sidebar--abierto")) return;

  sidebar.classList.remove("sidebar--abierto");
  sidebar.setAttribute("aria-hidden", "true");
  fondoSidebar.hidden = true;

  document.querySelectorAll("[data-fondo-inerte]").forEach((zona) => (zona.inert = false));
  document.body.style.overflow = "";

  if (botonQueAbrio) botonQueAbrio.focus();
}

/** Delegación de eventos: un listener en el grid para todos los "Ver detalle". */
function manejarClicGrid(evento) {
  const boton = evento.target.closest("button[data-id]");
  if (!boton) return;
  // dataset siempre entrega texto; Number() lo convierte para comparar con id
  abrirDetalle(Number(boton.dataset.id), boton);
}

/* ==========================================================================
   6. PERSISTENCIA (LocalStorage)
   ========================================================================== */

/**
 * Guarda SOLO los filtros. La página actual no se guarda a propósito:
 * la lista siempre debe cargar mostrando los 10 primeros productos.
 */
function guardarEstado() {
  guardarEnStorage(CLAVE_STORAGE, { filtros: estado.filtros });
}

/** Recupera los filtros guardados y los refleja en los selects. */
function restaurarEstado() {
  const guardado = leerDeStorage(CLAVE_STORAGE, null);
  if (!guardado) return;

  estado.filtros = guardado.filtros || { categoria: "", marca: "" };
  selectCategoria.value = estado.filtros.categoria;
  selectMarca.value = estado.filtros.marca;

  // Si el valor guardado ya no existe en el select, el navegador lo deja
  // vacío; sincronizamos el estado con lo que realmente quedó seleccionado.
  estado.filtros.categoria = selectCategoria.value;
  estado.filtros.marca = selectMarca.value;
}

/* ==========================================================================
   7. ARRANQUE
   ========================================================================== */

/** Redibuja todo lo que depende del estado. */
function renderizar() {
  // Protección: si la página actual no existe en los resultados, volvemos a la 1
  const totalPaginas = Math.max(1, Math.ceil(estado.filtrados.length / PRODUCTOS_POR_PAGINA));
  if (estado.paginaActual > totalPaginas) estado.paginaActual = 1;

  renderizarProductos();
  renderizarPaginacion();
}

function iniciarCatalogo() {
  // Eventos (se registran una sola vez)
  formularioFiltros.addEventListener("submit", manejarFiltrar);
  botonLimpiar.addEventListener("click", manejarLimpiar);
  contenedorPaginacion.addEventListener("click", manejarClicPaginacion);
  grid.addEventListener("click", manejarClicGrid);
  botonCerrarSidebar.addEventListener("click", cerrarDetalle);
  fondoSidebar.addEventListener("click", cerrarDetalle);
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") cerrarDetalle();
  });

  mostrarCargando();

  // Consumimos la promesa:
  //   .then   -> llegaron los datos
  //   .catch  -> hubo un error
  obtenerProductos()
    .then((lista) => {
      estado.todos = lista;

      // map() transforma cada producto en solo su categoría / marca
      llenarSelect(selectCategoria, lista.map((p) => p.categoria));
      llenarSelect(selectMarca, lista.map((p) => p.marca));

      restaurarEstado();
      estado.filtrados = aplicarFiltros(estado.todos, estado.filtros);
      renderizar();
    })
    .catch((error) => {
      console.error(error);
      grid.setAttribute("aria-busy", "false");
      grid.innerHTML = "";
      textoEstado.textContent =
        "No pudimos cargar el catálogo. Recarga la página para intentarlo de nuevo.";
    });
}

// El <script> está al final del <body>, así que el DOM ya existe aquí.
iniciarCatalogo();
