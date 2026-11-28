# Coretech · Ensamble de equipos y accesorios

Sitio web estático de **Coretech**, el emprendimiento de **Michael Vergara**, técnico en ensamblaje de equipos en Cali. Muestra el perfil del técnico, un catálogo de 20 productos de cómputo con filtros, paginación y panel de detalle, y la propuesta de valor del servicio de ensamble.

Es el proyecto final de la asignatura **Desarrollo de Aplicaciones Web** de la Institución Universitaria Antonio José Camacho (UNIAJC), en la línea de negocio *3.4 Equipos de computación y accesorios*.

Está hecho solo con **HTML5, CSS3 y JavaScript (ES6+)**, sin frameworks, librerías ni proceso de compilación.

---

## Tabla de contenido

1. [Procedimiento para poner en funcionamiento el proyecto](#procedimiento-para-poner-en-funcionamiento-el-proyecto)
2. [Descripción de las vistas](#descripción-de-las-vistas)
3. [Requerimientos por vista](#requerimientos-por-vista)
4. [Características de las partes del sistema](#características-de-las-partes-del-sistema)
5. [Maquetación](#maquetación)
6. [Estructura del proyecto](#estructura-del-proyecto)
7. [Módulos JavaScript](#módulos-javascript)
8. [Modelo de datos](#modelo-de-datos)
9. [Decisiones de diseño](#decisiones-de-diseño)
10. [Cumplimiento de la rúbrica](#cumplimiento-de-la-rúbrica)
11. [Créditos](#créditos)

---

## Procedimiento para poner en funcionamiento el proyecto

**Requisitos:** un navegador actualizado (Chrome, Edge o Firefox) y, para clonar, [Git](https://git-scm.com/). No hay que instalar dependencias ni compilar.

1. Clonar el repositorio:

   ```bash
   git clone https://github.com/michael-stiven01/coretech.git
   ```

2. Entrar a la carpeta:

   ```bash
   cd coretech
   ```

3. Abrir el proyecto con cualquiera de estas dos opciones:
   - **Doble clic en `index.html`.** Los scripts son clásicos (no módulos ES), así que no se necesita servidor.
   - **Live Server** (extensión de VS Code): clic derecho sobre `index.html` → *Open with Live Server*. Recarga solo al guardar.

4. Navegar entre las vistas con el menú superior.

> Sin Git: en GitHub, botón **Code** → **Download ZIP**, descomprimir y abrir `index.html`.
> La tipografía se descarga de Google Fonts. Sin internet la página funciona con la fuente del sistema.

---

## Descripción de las vistas

El sistema tiene **3 páginas**. Dos de ellas incluyen un componente con maquetación propia: el formulario de contacto (en el Home) y el detalle de producto (en el Catálogo).

### 1. Home (`index.html`)

Es la puerta de entrada. Presenta al técnico y su negocio con un banner y dos llamados a la acción, cuenta su trayectoria, enlaza sus redes, recibe solicitudes mediante un formulario y muestra testimonios de clientes.

| Sección | Qué contiene |
|---|---|
| Header y navbar | Logo de texto y menú a todas las secciones. En móvil se pliega tras un botón «Menú». |
| Banner | Rol, título, descripción, imagen y **2 botones CTA**: «Ver catálogo» y «Cotizar mi equipo». |
| Biografía | Texto de presentación y línea de tiempo con **4 hitos** (2019, 2021, 2023, 2026). |
| Redes sociales | GitHub, LinkedIn e Instagram. |
| Contacto | Formulario con nombre, apellidos, correo, teléfono y descripción, más datos de contacto. |
| Testimonios | **5 testimonios** generados desde un arreglo de objetos. |
| Footer | Resumen del negocio, navegación y contacto. |

**Reglas del formulario** (validación propia en `main.js`, el atributo `novalidate` desactiva la del navegador):

| Campo | Regla |
|---|---|
| Nombre / Apellidos | Solo letras (incluye tildes, ñ y espacios), máximo 20 caracteres. Lo que no es letra se borra mientras se escribe. |
| Correo | Formato `usuario@dominio.ext`. |
| Teléfono | Solo números y exactamente 10 dígitos. Lo que no es dígito se borra mientras se escribe. |
| Descripción | Obligatoria, mínimo 15 caracteres. |

Al enviar: se validan todos los campos y el foco va al primer error. Si todo está bien, el botón pasa a «Enviando...» mientras se resuelve una **Promesa** que simula el servidor. Luego se guarda la solicitud en LocalStorage, aparece el **mensaje de agradecimiento** con el nombre de la persona y el formulario se limpia.

### 2. Catálogo (`pages/catalogo.html`)

Lista los 20 equipos y accesorios en tarjetas. El usuario navega por páginas, filtra por categoría y marca, y consulta la ficha completa de un producto en un panel lateral.

- **Carga asíncrona:** los productos llegan mediante una Promesa que tarda 700 ms, como si vinieran de una API. Mientras tanto se ven tarjetas de carga.
- **Tarjetas:** cada producto muestra **5 propiedades**: imagen, categoría, nombre, marca y precio.
- **Paginación:** 10 productos por página, con botones Anterior, números de página y Siguiente.
- **Filtros:** dos `<select>`, *Categoría* y *Marca*, que se llenan automáticamente con los valores de `data.js`. Tienen botones **Filtrar** y **Limpiar filtros**.
- **Ver detalle:** cada tarjeta tiene un botón que abre un **sidebar lateral** con los **8 atributos** del producto. Se cierra con el botón «Cerrar», con clic fuera o con la tecla `Esc`.
- **Persistencia:** los filtros aplicados se guardan en LocalStorage y se recuperan al recargar. La lista siempre abre en la primera página, con los 10 primeros productos del resultado.

### 3. Propuesta de valor (`pages/propuesta-valor.html`)

Explica por qué elegir Coretech: cómo se ensambla un equipo, qué garantías incluye y cuánto cuesta mantenerlo.

- **Sección principal:** el proceso de ensamble a la medida en 4 pasos, con imagen del taller.
- **Sección secundaria:** garantías incluidas y una **tabla** de planes de mantenimiento, cerrada con un llamado a cotizar.
- **Footer.**

---

## Requerimientos por vista

### Vista 1: Presentación y biografía (`index.html`)

- Título de la página, header con logo y navbar hacia las demás secciones.
- Banner de presentación con imagen representativa y descripción del perfil.
- Dos botones de llamado a la acción: ver el catálogo e ir a contacto.
- Biografía con mínimo 3 elementos.
- Mínimo 2 redes sociales.
- Footer con información de resumen.

### Vista 2: Formulario de contacto (`index.html#contacto`)

- Campos: nombre, apellidos, correo, teléfono y descripción del proyecto.
- Todos los campos son obligatorios.
- Nombre y apellidos: solo letras, máximo 20 caracteres.
- Correo: solo direcciones con formato válido.
- Teléfono: solo números.
- Botón «Enviar email» y mensaje de agradecimiento al diligenciar el formulario.
- Mínimo 5 testimonios.

### Vista 3: Listado de productos (`pages/catalogo.html`)

- Título de la página.
- Carga inicial de los 10 primeros productos y acceso a los demás con paginación.
- Cada producto en una tarjeta con 5 atributos obligatorios.
- Cada tarjeta con un botón para ver el detalle.
- Filtro por 2 atributos, al menos uno de ellos con un selector.
- Botones «Filtrar» y «Limpiar filtros».

### Vista 4: Detalle de producto (panel lateral del catálogo)

- Se abre en un sidebar al pulsar «Ver detalle».
- Carga toda la información del producto: sus 8 atributos.
- Se puede cerrar para volver al listado.

### Vista 5: Propuesta de valor (`pages/propuesta-valor.html`)

- Título de la página.
- Mínimo 2 secciones: una principal y una secundaria.
- Footer.

---

## Características de las partes del sistema

| Parte | Característica principal |
|---|---|
| Header y navbar | Fijo al hacer scroll, marca la página actual y en móvil se pliega tras el botón «Menú». |
| Banner | Dos columnas con CSS Grid; en pantallas pequeñas pasa a una. |
| Biografía | Línea de tiempo en una lista ordenada (`<ol>`). |
| Formulario | Validación en JavaScript, mensajes de error por campo y envío simulado con una Promesa. |
| Testimonios | Tarjetas generadas desde un arreglo de objetos. |
| Filtros | Dos `<select>` que se llenan automáticamente desde los datos. |
| Tarjetas de producto | Grid adaptable, creadas con `createElement`. |
| Paginación | Botones generados según la cantidad de resultados, 10 por página. |
| Sidebar de detalle | Panel deslizante que se cierra con «Cerrar», clic fuera o `Esc`. |
| Persistencia | Filtros y solicitudes de contacto guardados en LocalStorage. |
| Footer | Resumen del negocio, navegación y contacto en las 3 páginas. |

---

## Maquetación

Wireframes dibujados a mano, con las etiquetas semánticas de cada bloque, para todas las vistas del proyecto.

| Hoja | Vista | Alcance |
|---|---|---|
| 1 | Presentación y biografía | Página completa |
| 2 | Catálogo | Página completa |
| 3 | Propuesta de valor | Página completa |
| 4 | Formulario de contacto | Ampliación de una sección de la página de inicio |
| 5 | Detalle de producto | Ampliación del panel lateral del catálogo |

Las hojas 4 y 5 amplían componentes que viven dentro de las páginas de las hojas 1 y 2, por eso no repiten el header ni el footer.

**[Ver la maquetación en PDF](docs/maquetacion.pdf)**

---

## Estructura del proyecto

```
coretech/
├── index.html              Home (banner, biografía, redes, contacto, testimonios)
├── pages/
│   ├── catalogo.html       Catálogo con filtros, paginación y sidebar
│   └── propuesta-valor.html Propuesta de valor
├── css/
│   ├── styles.css          Variables, reset, layout con Flexbox y Grid, componentes
│   └── sidebar.css         Panel lateral "Ver detalle"
├── js/
│   ├── data.js             Arreglo de 20 productos (8 atributos cada uno)
│   ├── storage.js          Funciones de ayuda para LocalStorage
│   ├── main.js             Menú, testimonios y validación del formulario
│   └── catalogo.js         Promesa de carga, filtros, paginación y sidebar
├── img/
│   ├── perfil.webp         Imagen del banner
│   ├── taller.webp         Imagen de la propuesta de valor
│   └── productos/          20 imágenes de producto
├── docs/
│   └── maquetacion.pdf     Maquetación hecha a mano
└── README.md
```

---

## Módulos JavaScript

Los scripts se cargan en orden al final del `<body>`. Así, cuando se ejecutan, el HTML ya existe y las funciones que necesitan ya están definidas.

| Archivo | Responsabilidad | Conceptos que demuestra |
|---|---|---|
| `data.js` | Declara `productos`, un arreglo de 20 objetos. | Arreglos, objetos, arreglos anidados. |
| `storage.js` | `guardarEnStorage`, `leerDeStorage` y `eliminarDeStorage`, con prefijo `coretech:` y `try/catch`. | LocalStorage, `JSON.stringify` y `JSON.parse`, manejo de errores. |
| `main.js` | Menú responsive, año del footer, testimonios y formulario. | Eventos `click`, `input`, `blur` y `submit`; expresiones regulares; `async/await`; `try/catch/finally`; `FormData`. |
| `catalogo.js` | Promesa de carga, filtros, paginación, sidebar y persistencia. | `new Promise`, `.then/.catch`, `filter`, `map`, `find`, `slice`, `Set`, `forEach`, delegación de eventos, `createElement`, `Intl.NumberFormat`. |

### Flujo del catálogo

```
iniciarCatalogo()
  ├─ registra eventos (filtrar, limpiar, paginación, ver detalle, cerrar, Esc)
  ├─ mostrarCargando()
  └─ obtenerProductos()  ── Promesa (700 ms)
        ├─ .then  → llenarSelect() ×2 → restaurarEstado() → aplicarFiltros() → renderizar()
        └─ .catch → mensaje de error

renderizar()
  ├─ renderizarProductos()   corta el arreglo con slice() según la página
  └─ renderizarPaginacion()  calcula el total con Math.ceil(total / 10)
```

Todo el estado de la vista vive en un solo objeto (`estado`): la lista completa, la lista filtrada, la página actual y los filtros. Cada acción del usuario modifica ese objeto y vuelve a llamar a `renderizar()`.

---

## Modelo de datos

Cada producto de `js/data.js` tiene exactamente 8 atributos:

| Atributo | Tipo | Ejemplo | Se muestra en |
|---|---|---|---|
| `id` | número | `6` | Detalle (como `CT-006`) |
| `nombre` | texto | `"GeForce RTX 5070 Founders Edition"` | Tarjeta y detalle |
| `categoria` | texto | `"Componentes"` | Tarjeta, detalle, filtro |
| `precio` | número (COP) | `3199000` | Tarjeta y detalle (`$ 3.199.000`) |
| `marca` | texto | `"NVIDIA"` | Tarjeta, detalle, filtro |
| `especificaciones` | arreglo de textos | `["12 GB de memoria GDDR7", ...]` | Detalle |
| `stock` | número | `5` (`0` = agotado) | Detalle |
| `imagen` | texto (ruta) | `"img/productos/nvidia-rtx-5070-fe.webp"` | Tarjeta y detalle |

**Catálogo:** 4 categorías (Laptops, Componentes, Monitores, Periféricos) y 6 marcas (ASUS, Corsair, Logitech G, MSI, NVIDIA, Samsung).

---

## Decisiones de diseño

- **Paleta:** combina superficies oscuras (header, banner, footer) con contenido sobre fondo claro, y un único acento azul (`#2563d9`). Sin degradados, sin iconos decorativos ni emojis.
- **Tipografía:** IBM Plex Sans para el texto e IBM Plex Mono para los detalles técnicos (rol, años, categorías).
- **Variables CSS:** colores, espacios y radios están en `:root`. Para cambiar el azul de la marca basta editar una línea.
- **Nomenclatura BEM:** por ejemplo `bloque__elemento--modificador` (`.tarjeta__precio`, `.boton--primario`), para que cada clase diga a qué pertenece.
- **Layout:** Grid para estructuras de 2D (banner, tarjetas, formulario, footer) y Flexbox para alinear en una dirección (navbar, botones, filtros).
- **Responsive:** puntos de quiebre en 900 px, 720 px y 520 px. El grid de tarjetas usa `auto-fill` y se adapta sin media queries.
- **Accesibilidad:** HTML semántico, enlace «Saltar al contenido», `label` en cada campo, `aria-live` en mensajes, `aria-invalid` en errores, foco visible y respeto por `prefers-reduced-motion`. El sidebar mueve el foco al abrirse y lo devuelve al cerrarse.
- **Seguridad básica:** los datos se pintan con `textContent`, que nunca interpreta HTML, y no con `innerHTML`.

---

## Cumplimiento de la rúbrica

| Ítem | Dónde está |
|---|---|
| Banner | `index.html` → `.banner` |
| Navbar | `<nav>` en las 3 páginas, responsive en `main.js` → `iniciarMenu()` |
| Biografía (mín. 3 elementos) | `index.html` → `#biografia`, 4 hitos |
| Redes sociales (mín. 2) y 2 CTA | `index.html` → `.redes` y `.banner__acciones` |
| Footer con resumen | Las 3 páginas |
| Formulario con validaciones | `index.html` → `#form-contacto` y `main.js` |
| Testimonios (mín. 5) | `main.js` → arreglo `testimonios` |
| Lista de elementos y filtros (2, uno select) | `catalogo.html` y `catalogo.js` |
| Paginación de 10 elementos | `catalogo.js` → `PRODUCTOS_POR_PAGINA` |
| Detalle en sidebar (8 atributos) | `catalogo.js` → `pintarDetalle()` y `sidebar.css` |
| Propuesta de valor (2 secciones + footer) | `pages/propuesta-valor.html` |
| Promesas | `catalogo.js` → `obtenerProductos()` y `main.js` → `simularEnvio()` |
| LocalStorage | `storage.js`, usado en el catálogo y el formulario |

---

## Créditos

- Desarrollo: **Michael Vergara** · [GitHub](https://github.com/michael-stiven01)
- Docente: Ing. Pablo Julián Salamanca · UNIAJC
- Imágenes generadas con IA (Higgsfield, GPT Image) para fines académicos. No representan fotografías oficiales de los fabricantes.
- Los nombres de productos y marcas pertenecen a sus respectivos dueños. Los precios son de referencia.
- Los datos de contacto (`contacto@coretech.example`, `300 000 0000`), los testimonios y los enlaces de LinkedIn e Instagram son ficticios.
