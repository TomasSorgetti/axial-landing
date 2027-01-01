# Estilo

La landing usa la misma identidad que la app. Referencia: `design/prototipo/capturas/v3-identidad.png`.

**Idea:** entra violeta, sale aqua. Lo que está en proceso es violeta y lo verificado es aqua. Toda la página es oscura.

## Paleta

| Nombre | Valor | Token | Uso |
|---|---|---|---|
| Noche | `#07080D` | `night` | Fondo |
| Panel | `#0D0F17` | `panel` | Tarjetas |
| Relieve | `#151826` | `raised` | Selección |
| Línea | `#1E2130` | `line` | Divisiones y bordes de tarjetas |
| Línea fuerte | `#33364A` | `line-strong` | Bordes de botones |
| Luz | `#F3F4FB` | `light` | Texto y botón principal |
| Gris | `#B4B8CF` | `muted` | Texto secundario |
| Gris tenue | `#9A9FB8` | `subtle` | Notas y etiquetas |
| Tinta | `#0B0C14` | `ink` | Texto sobre el botón claro |
| Violeta | `#9B6BFF` | `progress` | En proceso |
| Aqua | `#4FE3D0` | `verified` | Verificado |
| Ámbar | `#F5C04A` | `caution` | Riesgo medio o espera una decisión |
| Coral | `#FF7F70` | `danger` | Riesgo alto o falla |

Contraste calculado según WCAG (mínimo para texto: 4,5):

| Color | Sobre Noche | Sobre Panel | Sobre Relieve |
|---|---|---|---|
| Luz | 18,2 | 17,4 | 16,1 |
| Gris | 10,2 | 9,7 | 9,0 |
| Gris tenue | 7,7 | 7,3 | 6,7 |
| Violeta | 5,7 | 5,4 | 5,0 |
| Aqua | 12,6 | 12,1 | 11,1 |
| Ámbar | 11,9 | 11,4 | 10,5 |
| Coral | 8,1 | 7,8 | 7,2 |

### Reglas de color

- El color siempre va con una palabra. Nunca informa solo.
- El degradado violeta a aqua aparece donde algo pasa de pedido a verificado: logo, ilustración de portada, gráfico del
  recorrido y borde del cuadro de pedido. No va en títulos, botones ni fondos.
- El botón principal es claro, no violeta. Uno por pantalla.
- El resplandor suave de fondo va solo en la portada.

## Tipografía

**Geist** para todo y **Geist Mono** para código, rutas, ramas y commits.

| Uso | Escritorio | Celular | Peso | Interlineado | Espaciado |
|---|---|---|---|---|---|
| Título de portada | 76 px | 44 px | 300 | 1,03 | -0,045em |
| Título de sección | 48 px | 32 px | 300 | 1,1 | -0,035em |
| Título de bloque | 20 px | 20 px | 500 | 1,35 | -0,01em |
| Texto de portada | 19 px | 19 px | 400 | 1,55 | 0 |
| Texto | 16 px | 16 px | 400 | 1,6 | 0 |
| Notas | 14 px | 14 px | 400 | 1,5 | 0 |
| Código | 14 px | 14 px | 400 | 1,6 | 0 |

Líneas de hasta 65 caracteres.

## Espacio y forma

- **Ancho:** hasta 1296 px de contenido, más 24 px de margen por lado en celular y 72 px en escritorio.
- **Entre secciones:** 144 px en escritorio y 88 px en celular.
- **Radios:** 18 px en tarjetas; botones y etiquetas, redondos.
- **Tarjetas:** fondo Panel y borde Línea, sin sombra.
- **Cortes:** 640 px (una columna), 860 px (menú plegado) y 1180 px (ilustración debajo del texto). El recorrido pasa a vertical
  por debajo de 1100 px.

No todo va en tarjetas: Preguntas y Tu PC son texto sobre el fondo. Así Calidad y Descarga se destacan.

## Componentes

| Componente | Variantes o estados |
|---|---|
| Botón | Principal y con borde. Alto mínimo de 44 px |
| Gráfico del recorrido | Horizontal y vertical. Panel, nodo con ícono, tres líneas de 4 px y desvíos punteados |
| Etiqueta de riesgo | Medio en el prototipo; alto y bajo con el mismo formato |
| Lista de controles | En verde y en rojo, con palabra |
| Fragmento de código | Líneas agregadas y quitadas, con `+` y `-` |
| Tarjeta de descarga | Disponible y próximamente |
| Selector de idioma | Botón redondo con ícono. El menú comparte forma con el del celular; la opción elegida lleva tilde aqua |
| Tabla de modos | La misma en todos los tamaños, más compacta en celular |

Íconos de trazo simple, de 1,5 px. Sin emojis.

## Logo

- Tres líneas que convergen en una. No se gira, no se deforma y no cambia de colores.
- En el sitio, `src/assets/logo.svg` es el símbolo a 32 px, con el trazo engrosado para que se lea.
- El ícono de la pestaña es `public/favicon.svg`. Para regenerar `favicon.ico`, borralo y compilá. `apple-touch-icon.png` es
  el de iOS, sin esquinas redondeadas porque las pone el sistema.
- No va junto a los logos de Claude o Anthropic como si fuera una alianza.

## Imágenes

- **Portada:** el SVG de `design/prototipo/fuente/v3/Marca3.dc.html`, con su diseño original. Es la versión elegida: al
  implementarla se puede aligerar el archivo, sin cambiar cómo se ve.
- **Revisión:** recreada en HTML con el proyecto ficticio `mi-tienda`. En inglés está traducida.
- **Redes:** una imagen de 1200 × 630 por idioma, con el logo, el lema y los hilos.

## Video

| Requisito | Valor |
|---|---|
| Formato | 16:9, 1920 × 1080, MP4 (H.264) y WebM |
| Duración sugerida | 45 a 90 segundos |
| Contenido | Una tarea completa con el proyecto ficticio `mi-tienda`, sin datos reales |
| Sonido | Tiene que entenderse sin audio |
| Textos | Subtítulos en español e inglés (`.vtt`), que todavía faltan |
| Portada | `axial-demo-es.webp` y `axial-demo-en.webp`, de 1280 × 720 y menos de 100 KB, hechas con cuadros del video |
| Carga | Con `preload="none"`: se baja recién al reproducir |
| Reproducción | La inicia la persona. No arranca sola |

## Movimiento

| Dónde | Qué |
|---|---|
| Portada | Pulsos de luz que recorren los hilos, lentos y continuos |
| Recorrido | Dos pulsos que recorren las líneas de izquierda a derecha |
| Botones y enlaces | Cambio de color en 150 ms |

Con movimiento reducido, todo queda quieto y completo. Nada aparece al bajar la página ni depende de una animación para
leerse.

## Accesibilidad

- Foco visible: contorno violeta de 2 px, separado 2 px.
- Todo se usa con teclado, incluidas las zonas que se desplazan de costado.
- Un solo `h1` y títulos en orden.
- Funciona a 320 px de ancho y con zoom de 200 %.
