# Estructura

Una página por idioma: `/es/` y `/en/`. Los textos están en [contenido](contenido.md) y el resultado se ve en
`design/prototipo/landing/`.

| # | Sección | Ancla | Pregunta que contesta |
|---|---|---|---|
| 0 | Menú | | ¿Dónde estoy y cómo la bajo? |
| 1 | Portada | | ¿Qué es? |
| 2 | Video | `#video` | ¿Cómo se ve en uso? |
| 3 | Recorrido | `#flow` | ¿Cómo funciona? |
| 4 | Calidad | `#quality` | ¿Por qué el código sale mejor? |
| 5 | Revisión | `#review` | ¿Qué tengo que mirar yo? |
| 6 | Modos | `#modes` | ¿Cuánto control tengo? |
| 7 | Tu PC y tus reglas | `#privacy` | ¿Qué pasa con mi código y mi cuenta? |
| 8 | Descarga | `#download` | ¿Qué necesito y dónde está? |
| 9 | Preguntas | `#faq` | ¿Y si...? |
| 10 | Pie | | Aviso legal y enlaces |

Las anclas son iguales en los dos idiomas.

El orden va de entender a confiar y de confiar a descargar. Calidad y Revisión van antes que Modos porque son el motivo
para elegir Axial; el modo es un detalle de uso.

## 0. Menú

Logo, Cómo funciona, Calidad, Modos, Preguntas, idioma y «Descargar». Fijo arriba. En el celular quedan el logo, el
idioma y un botón que abre los enlaces.

## 1. Portada

```text
┌──────────────────────────────────────────────────────────┐
│ axial        Cómo funciona  Calidad  Modos   ES  [Bajar] │
│                                                          │
│ Del pedido al            plan tests código revisión commit
│ commit, en               ╲╲╲  │   │    │     │     │     │
│ línea recta.             ═══──┼───┼────┼─────┼─────┼════▶ │
│ Una oración.             ╱╱╱  │   │    │     │     │     │
│ [Descargar] [Recorrido]                                  │
│ Para Windows y Linux · Qué necesitás                     │
└──────────────────────────────────────────────────────────┘
```

Los tests van antes que el código porque así trabaja la app: los escribe primero, comprueba que fallen y después escribe el
código que los hace pasar.

La ilustración cuenta la idea sin texto: los hilos entran dispersos en
violeta, cruzan las etapas y salen alineados en aqua. En el celular va debajo del texto, recortada a las tres últimas etapas.

## 2. Video

La app en uso, a todo el ancho y en 16:9, justo debajo de la portada. Muestra una tarea de principio a fin: se entiende más
rápido que con texto. Antes de reproducirlo se ve una composición con dos pantallas reales de la app y un botón grande. Los requisitos están en [estilo](estilo.md#video).

## 3. Recorrido

Un gráfico de automatización, más sobrio que la portada: **tres líneas**, como las del logo, entran en violeta, cruzan los
paneles, se unen en Revisión y salen como una sola en aqua. Cada panel es una etapa, con su ícono y, debajo, una
explicación y quién trabaja: el agente, Axial o vos.

La trama de muchos hilos queda solo en la portada. Repetirla acá cansaba la vista.

Tres líneas punteadas muestran los desvíos que hace la app:

| Desvío | De | A | Color |
|---|---|---|---|
| Cambio chico, sin plan | Pedido | Código | Gris |
| En rojo, se corrige | Controles | Código | Coral |
| Pedís cambios | Revisión | Código | Ámbar |

- **Desde 1100 px:** el gráfico va en horizontal.
- **Menos de 1100 px:** se convierte en una línea vertical con los mismos nodos, y los dos regresos pasan a texto.

Cierra con la idea central: el programa decide el paso, el modelo hace el trabajo.

## 4. Calidad

Es el centro de la página. Cuatro bloques en dos columnas, cada uno con una muestra chica de interfaz:

| Bloque | Muestra |
|---|---|
| Tests primero | Un test que falla y después pasa |
| En rojo, se corrige | Lista de controles: tipos, lint, tests y build |
| Otro agente revisa | Un hallazgo con su archivo |
| Lo revisado es lo que se commitea | La misma huella en Revisión y en Commit |

## 5. Revisión

La pantalla de revisión en grande, con tres notas: lo riesgoso primero, qué cambia y qué podría romper, y lo demás
plegado pero a la vista. Está recreada
en HTML, así que en el celular se reacomoda y se lee.

## 6. Modos

Tabla que compara Con aprobación y Automático, con cinco filas: plan, controles, commit, pull request y merge. Las
filas de controles y merge son iguales en los dos: eso es lo que da confianza. Debajo, cuándo frena el automático.

## 7. Tu PC y tus reglas

Cuatro puntos: sin servidor propio ni telemetría, tu sesión de Claude Code, tus reglas y tu nombre en los commits.

## 8. Descarga

Dos tarjetas iguales, Windows y Linux, y al lado los requisitos. El comportamiento está en [descargas](descargas.md).

## 9. Preguntas

Seis preguntas en dos columnas, debajo del título y con las respuestas a la vista. Son cortas: plegarlas dejaba la sección
vacía y sumaba un clic. En celular, una columna.

## 10. Pie

Arriba, el lema con las tres líneas de la marca y un botón a las descargas. Debajo, el logo con el aviso de que es un
proyecto independiente de Anthropic, y tres grupos de enlaces: producto, descargas e idioma. Al final, los derechos.

## Qué no lleva

- Testimonios, cantidad de usuarios o logos de clientes: no existen todavía.
- Porcentajes de mejora o de ahorro: no están medidos.
- Codex: está escrito en la app, pero no se puede elegir.
- Precios, blog y registro por email.
- Enlace al código: el repo de la app es privado.
