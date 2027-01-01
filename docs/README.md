# Landing de Axial: planificación

Página para presentar Axial y descargarla, en español e inglés.

| Documento | Responde |
|---|---|
| [Estructura](estructura.md) | Qué secciones lleva, en qué orden y por qué |
| [Contenido](contenido.md) | Los textos en los dos idiomas |
| [Estilo](estilo.md) | Paleta, tipografía, componentes y movimiento |
| [Descargas](descargas.md) | Cómo funcionan Windows y Linux |
| [Implementación](implementacion.md) | Qué se toca en este repo, en qué orden y cómo se da por terminado |

El prototipo de la página completa está en [`design/prototipo/landing/`](../design/prototipo/landing/): abrí `es.html` o
`en.html` en el navegador. El resto de la referencia visual, en [`design/`](../design/README.md).

## Resumen

- **Objetivo:** que quien programa con Claude Code entienda qué hace Axial y la descargue.
- **Mensaje:** los agentes escriben el código; un flujo fijo de tests, controles y revisión cuida la calidad.
- **Lema:** «Del pedido al commit, en línea recta.»
- **Acción principal:** descargar. Aparece en el menú, en la portada y en su sección.
- **Forma:** una sola página por idioma, oscura.
- **Nombre:** «Axial» en los textos y `axial` en el logotipo, como en la app.

## Para quién

Una persona que programa en su PC, con sus propias reglas y su cuenta de Claude. Hoy conduce cada paso a mano, lee diffs
enteros para encontrar lo importante y escribe los commits.

No es para quien busca un editor de código, trabajo en equipo o una herramienta sin instalar nada.

## Decisiones pendientes

| # | Decisión | Mientras tanto | Bloquea |
|---|---|---|---|
| 1 | **Linux:** la app todavía no genera una versión | Se muestra como «Próximamente» | Habilitar ese botón |
| 2 | **Precio:** ningún documento dice si es gratis | La landing no lo menciona | Nada |
| 3 | **Condiciones de Claude Code:** la app dejó anotado releerlas antes de publicar | No se usan logos ni nombres de Anthropic como marca propia | Publicar |
| 4 | **Nombre y logo:** no se verificó si ya están registrados | Se usan igual en desarrollo | Publicar |
| 5 | **Video de la app:** se está realizando | El prototipo muestra la pantalla de inicio de la app | Publicar |
| 6 | **Dominio y hosting** | Sin `SITE_URL` no hay sitemap ni direcciones absolutas | Publicar |
| 7 | **Contacto o soporte:** no hay un canal definido | El pie no lleva contacto | Nada |

## De dónde salen los datos

Del repo de la app, leído el 2027-01-01: `README.md`, `docs/producto.md`, `docs/flujo.md`, `docs/decisiones.md`,
`design/README.md`, `electron-builder.yml` y el workflow de versiones. Si la app cambia, mandan esos archivos.
