# Implementación

## Base

Este repo ya resuelve rutas por idioma, selector, redirección según el navegador, página 404, sitemap, datos para
buscadores y cabeceras de seguridad. La landing se construye encima, sin librerías de interfaz, a partir del prototipo en `design/prototipo/landing/`. Usa Astro 5 y Tailwind 4.

## Qué se toca

| Archivo | Cambio |
|---|---|
| `src/styles/global.css` | Tokens de [estilo](estilo.md) y fuentes |
| `src/config/downloads.ts` | Nuevo. Enlaces y estado por sistema |
| `src/i18n/messages/{es,en}.json` y `types.ts` | Textos de [contenido](contenido.md); se quitan los de ejemplo |
| `src/pages/[lang]/index.astro` | Ensambla las secciones |
| `src/components/landing/` | Nuevo. Un componente por sección |
| `src/layouts/` | Menú, pie y fondo nuevos |
| `src/components/LanguagePicker.astro` | Solo estilos |
| `src/components/SeoSchema.astro` | Suma la app como `SoftwareApplication`, sin precio ni puntajes |
| `public/` | Ícono, imágenes para redes |
| `tests/` | Textos nuevos y descargas |
| `package.json`, `README.md`, `src/pages/404.astro`, `[notFound].astro` | Quitar «AstroLang» |

`src/pages/[lang]/404.astro` tiene una nota que pide borrarlo: se puede aprovechar este cambio.

## Cuidados

- **Estilos en línea:** la política de seguridad solo admite estilos en archivos. Un atributo `style="..."` o `define:vars`
  se ignora en producción, aunque en desarrollo se vea bien. El prototipo los usa en todos lados: sirve para copiar
  medidas, pero cada estilo pasa a clases de Tailwind.
- **Fuentes:** instalar `@fontsource-variable/geist` y `@fontsource-variable/geist-mono`. Google Fonts está bloqueado por la
  misma política.
- **Listas de textos:** `t()` devuelve solo cadenas. Las secciones con varios ítems usan claves con nombre, como
  `flow.plan.title`, no arreglos.
- **Idiomas:** `types.ts` y el cruce entre los dos JSON ya hacen fallar la verificación de tipos si falta una clave.
- **Español:** el sitio declara `es_ES` para redes, pero los textos usan voseo. Conviene `es_AR`; la dirección sigue
  siendo `/es/`.
- **Peso del SVG:** la portada trae más de 40 KB de trazos. Servirla como archivo aparte, sin cambiar el diseño.
- **Video:** la política de seguridad solo admite archivos del propio sitio. Un video de YouTube o Vimeo queda bloqueado
  salvo que se agregue su dominio. Conviene alojarlo con el sitio y revisar el tamaño máximo por archivo del hosting.
- **Dominio:** definir `SITE_URL` al compilar.

## Etapas

Cada una es un commit que funciona solo.

| # | Etapa | Termina cuando |
|---|---|---|
| 1 | Identidad: tokens, fuentes, ícono, menú, pie y nombre | No queda «AstroLang» y las dos páginas abren con el estilo nuevo |
| 2 | Portada y descargas | El botón cambia según el sistema y funciona sin JavaScript |
| 3 | Video, Recorrido y Calidad | El video se reproduce con subtítulos, el recorrido se lee entero en celular y las cuatro tarjetas quedan de a dos en escritorio |
| 4 | Revisión, Modos y Tu PC | La pantalla de revisión y la tabla se leen en celular |
| 5 | Preguntas, buscadores y redes | Las preguntas ocupan dos columnas y hay título, descripción e imagen por idioma |
| 6 | Revisión final | Se cumple la lista de abajo |

## Listo para publicar

- [ ] `npm test`, `npm run check` y `npm run build` sin errores. `check` necesita instalar `@astrojs/check` y `typescript`.
- [ ] Las dos páginas tienen las mismas secciones y ningún texto sin traducir.
- [ ] Cambiar de idioma lleva a la misma página.
- [ ] El enlace de Windows baja el instalador. Linux dice «Próximamente» o baja una versión probada.
- [ ] Revisado a 320, 768 y 1440 px, con teclado y con movimiento reducido.
- [ ] Sin errores de la política de seguridad en la consola, con la versión compilada.
- [ ] Lighthouse en celular: 95 o más en rendimiento, accesibilidad y buscadores.
- [ ] Resueltas las decisiones que bloquean publicar, en el [índice](README.md#decisiones-pendientes).
- [ ] Cada afirmación de la página sigue siendo cierta en la última versión de la app.
