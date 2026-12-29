# ❦ Sketchbook de vestuario · Robin Blackstone

Cuaderno de looks góticos y victorianos para Robin Blackstone, bruja de 26 años de la alta sociedad mágica.
El sitio se publica gratis con **GitHub Pages**, tiene los colores de Medianoche
y un reproductor de música que sigue sonando al pasar de una página a otra.

---

## 1. Ponerlo en línea (una sola vez)

1. En GitHub, creá un repositorio nuevo **público** llamado `robin-blackstone-sketchbook`.
   *(Si le ponés otro nombre, cambiá la línea `baseurl` en `_config.yml` para que coincida.)*
2. Entrá al repo → **Add file → Upload files** → arrastrá **todo el contenido** de esta carpeta
   (incluidas las carpetas `_data`, `_layouts`, `_looks`, `_plantilla` y `assets`) → **Commit changes**.
3. Andá a **Settings → Pages** → en *Source* elegí **Deploy from a branch** → rama `main`, carpeta `/ (root)` → **Save**.
4. En uno o dos minutos tu cuaderno va a estar en:
   `https://TU-USUARIO.github.io/robin-blackstone-sketchbook/`

## 2. Agregar un look nuevo

1. **Subí las imágenes:** entrá a `assets/img/looks/` → *Add file → Upload files* → subí una o varias
   (PNG, JPG o SVG; nombre sin espacios ni tildes, ej. `baile-de-invierno.png`).
2. **Creá la ficha:** abrí `_plantilla/nuevo-look.md`, copiá todo el texto.
3. Entrá a la carpeta `_looks` → *Add file → Create new file* → nombre: `baile-de-invierno.md` → pegá y completá.
4. **Commit changes.** Al minuto aparece en la galería.

## 3. Campos de cada look

| Campo | Dónde aparece | Ejemplo |
|---|---|---|
| `title` | Título en letra manuscrita (lámina y página) | `"Luto de medianoche"` |
| `fecha` | Ordena la galería · página del look | `2026-12-19` |
| `ocasion` | Subtítulo de la lámina · página del look | `"Cena formal en la mansión"` |
| `modista` | Abajo de la lámina ("Confección de…") · ficha | `"Madame Odile Vasseur"` |
| `estacion` | Ficha · encabezado de la lámina grande | `Invierno` |
| `donde_lo_use` | Ficha: "¿Dónde lo usé?" con links al foro | ver abajo |
| `imagenes` | Dentro del arco; la 1ª es la portada y en la página del look se pasan como páginas | ver abajo |
| `paleta` | Círculos de color en la página del look | `["#0e0a0c", "#5b1a2a"]` |
| `etiquetas` | Botones de filtro en la galería | `[gala, victoriano]` |
| `prendas` | Lista de prendas en la página del look | ver plantilla |

**Varias imágenes del mismo look** (frente, espalda, telas, detalles…). La primera es la que se ve en la galería;
en la página del look se pasan con las flechas ❮ ❯, las flechas del teclado o deslizando con el dedo:

```
imagenes:
  - assets/img/looks/luto.png
  - assets/img/looks/luto-espalda.png
  - assets/img/looks/luto-telas.png
```

**Temas del foro donde usó el look** (podés poner todos los que quieras, respetando los espacios):

```
donde_lo_use:
  - tema: "Cena de Año Nuevo en la mansión"
    link: "https://tu-foro.foroactivo.com/t123-cena-de-ano-nuevo"
  - tema: "El baile de los Rosier"
    link: "https://tu-foro.foroactivo.com/t456-el-baile"
```

Cualquier campo que no pongas simplemente no aparece (salvo `title` y `fecha`, que son obligatorios).

## 3 bis. Galería Blackstone (los cuadros)

La pestaña **Galería Blackstone** muestra todos los cuadros; al tocar uno, queda solo y ampliado, con su cartela a la derecha (en el celular, debajo).

1. Subí la pintura a `assets/img/cuadros/` y el marco a `assets/img/marcos/` (PNG con el centro transparente).
2. Copiá `_plantilla/nuevo-cuadro.md` dentro de `_cuadros` y completalo.

| Campo | Qué es |
|---|---|
| `title`, `orden` | Título de la obra y su lugar en la pared (obligatorios) |
| `autor`, `anio`, `escuela`, `tecnica`, `adquisicion`, `ubicacion` | Datos de la cartela |
| `imagen` | La pintura |
| `marco` + `hueco` | El marco y cuánto ocupa de cada lado: `"arriba derecha abajo izquierda"` en % |
| `encuadre` | Opcional: qué parte se conserva si el marco recorta la pintura (`"right center"`, `"center top"`) |
| `enmarcado: true` | Si la imagen ya trae el marco incluido (reemplaza a `marco` y `hueco`) |
| `tamano` | `chico`, `mediano` o `grande` |
| `cortina: true` | Tapa la obra con una cortina de terciopelo que se corre al tocarla |
| `credito` | Crédito pequeño al pie de la cartela (autor y técnica reales, por ejemplo) |

La breve descripción va debajo de la segunda línea `---`. Sin `marco` ni `enmarcado`, el cuadro lleva un marco dorado sencillo.

## 4. Colores

El sitio usa siempre los colores de **Medianoche** (negro, burdeos, plata y oro). Ya no hay selector de temas.
Los colores están al principio de `assets/css/style.css`.
La paleta y la lista de canciones de White Christmas siguen guardadas en el repositorio, pero no se usan.

## 5. Música

El reproductor de arriba a la derecha suena en todas las páginas y **no se corta al cambiar de página**.
La lista de canciones está en `_data/canciones.yml`.

1. Subí los archivos a la carpeta `assets/musica/` (MP3 recomendado, nombre sin espacios ni tildes).
   Desde la web de GitHub cada archivo puede pesar hasta 25 MB.
2. Agregalos a `_data/canciones.yml`:

```
- titulo: "Danse Macabre · Saint-Saëns"
  archivo: assets/musica/danse-macabre.mp3
```

- **Volumen:** la barrita al lado de los botones ajusta el volumen y el parlante silencia o vuelve a activar el sonido.
  El volumen elegido se recuerda en cada navegador. (En iPhone el volumen se maneja solo con los botones del teléfono.)
- Empieza a sonar sola a los **15 segundos** (se cambia en `assets/js/sitio.js`, `SEGUNDOS_PARA_EMPEZAR`).
- Los navegadores no dejan que una página suene sin que la persona haya tocado algo antes. Si eso pasa,
  el botón ▶ titila y la música arranca con el primer clic en cualquier parte de la página.
- Si un archivo no existe o tiene un error, se salta y pasa a la siguiente canción.

## 6. Editar notas

Abrí cualquier archivo de `_looks`, tocá el lápiz ✏️, cambiá lo que quieras y hacé *Commit*.
Las notas van debajo de la segunda línea `---` y aceptan **negrita**, *cursiva* y listas con `-`.

El perfil de estilo de Robin (sus reglas de vestuario y su paleta) está en `perfil.md`.

## Estructura

```
_config.yml              configuración (nombre del sitio, baseurl)
index.html               portada + galería de láminas con filtros por etiqueta
perfil.md                página "Su estilo"
galeria.html             página "Galería Blackstone"
_looks/                  ← un archivo .md por look
_cuadros/                ← un archivo .md por cuadro
_plantilla/nuevo-look.md plantilla para copiar (no se publica)
_layouts/default.html    marco común: cabecera, reproductor y adornos
_layouts/look.html       página de cada look (lámina grande con pasador de imágenes + ficha + notas)
_data/canciones.yml          ← canciones del sitio
_data/canciones_navidad.yml  canciones de White Christmas (sin uso)
assets/musica/           ← archivos de música
assets/img/looks/        ← bocetos e imágenes
assets/img/cuadros/      ← pinturas de la galería
assets/img/marcos/       ← marcos de los cuadros
assets/css/style.css     todo el diseño, con los colores al principio
assets/js/sitio.js       navegación sin recargar, filtros, pasador, galería y reproductor
```

## Ajustes rápidos de diseño (en `assets/css/style.css`, sección 1)

- **Colores de Medianoche:** el primer bloque `:root` (`--papel-negro`, `--plata`, `--oro`…).
- **Difuminado de la imagen:** en `--mascara-arco`, cambiá `stdDeviation='4.5'`
  (más alto = borde más suave y ancho; más bajo = más nítido).
- **Segundos antes de que empiece la música:** `SEGUNDOS_PARA_EMPEZAR` en `assets/js/sitio.js`.

## Consejos

- La **fecha** ordena la galería (el más reciente primero) y numera las láminas.
- Las **etiquetas** se convierten en botones de filtro: usá palabras cortas (`gala`, `diario`, `luto`...).
- Para que la imagen llene bien el arco, usá imágenes verticales (proporción 2:3, ej. 1000×1500 px).
- Si algo no aparece, revisá la pestaña **Actions** del repo: si la compilación falló, suele ser
  un error de formato en el bloque de arriba (una comilla o sangría que falta).
