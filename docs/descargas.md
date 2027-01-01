# Descargas

## Estado

| Sistema | Estado | Archivo |
|---|---|---|
| Windows 10 y 11 | **Disponible** (v0.1.0, 123 MB) | `Axial-Setup.exe` |
| Linux | **No existe todavía** | A definir en la app |

Enlace fijo de Windows, comprobado el 2027-01-01. Siempre baja la última versión:

```text
https://github.com/TomasSorgetti/axial-releases/releases/latest/download/Axial-Setup.exe
```

Los archivos quedan en GitHub. No se copian a este repo ni al sitio.

## Comportamiento

1. Las dos tarjetas se ven siempre, en cualquier sistema.
2. El botón de la portada se adapta al sistema de la visita:

| Visita desde | Botón de la portada |
|---|---|
| Windows | Descargar para Windows |
| Linux, mientras no haya versión | Ver descargas, que baja a la sección |
| Linux, cuando exista | Descargar para Linux |
| macOS | Ver descargas, con el aviso de que no hay versión |
| Celular o tablet | Ver descargas, con el aviso de abrirla en una PC |

- Android se identifica como Linux: hay que descartarlo primero.
- El HTML sale con el botón de Windows. Sin JavaScript, el enlace funciona igual.
- El botón de descarga es un enlace común. Nada se baja solo.
- «Próximamente» es texto, no un botón apagado.

El prototipo muestra siempre el botón de Windows: la detección se agrega al implementar.

## Configuración

Un solo archivo, `src/config/downloads.ts`, define los dos sistemas:

```ts
const latest =
  "https://github.com/TomasSorgetti/axial-releases/releases/latest/download";

export const releasesUrl =
  "https://github.com/TomasSorgetti/axial-releases/releases";

export const downloads = {
  windows: { available: true, url: `${latest}/Axial-Setup.exe`, size: "123 MB" },
  linux: { available: false },
} as const;
```

Habilitar Linux es cambiar esa línea. Los textos de los dos estados ya están en [contenido](contenido.md). El tamaño se
actualiza a mano cuando cambie bastante.

## Qué falta en la app para Linux

Se hace en el repo de la app, no acá:

1. **Inicio de sesión:** abrir la terminal para entrar a Claude Code hoy funciona solo en Windows
   (`node-process-runner.ts`).
2. **Instalador:** sumar `linux` a `electron-builder.yml`. Se propone AppImage, un solo archivo que sirve para varias
   distribuciones; `.deb` puede venir después.
3. **Publicación:** sumar un trabajo en Ubuntu al workflow, con sus tests, y subir el archivo con un nombre fijo,
   `Axial-Linux.AppImage`, junto con `latest-linux.yml` para las actualizaciones.
4. **Prueba real:** instalar, iniciar sesión, completar una tarea y actualizar en al menos una distribución.
5. **Textos:** quitar «solo Windows» de la documentación de la app.

Recién ahí se habilita el botón, con el enlace comprobado.

## Seguridad

- El instalador de Windows no está firmado. El aviso va al lado del botón, antes de descargar.
- El aviso no explica cómo saltear la advertencia de Windows.
- «Ver versiones y notas» lleva a GitHub, donde se pueden revisar los archivos publicados.
