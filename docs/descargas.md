# Descargas

## Estado

| Sistema | Estado | Archivo |
|---|---|---|
| Windows 10 y 11 | Disponible, 123 MB | `Axial-Setup.exe` |
| Ubuntu, Debian y derivadas | Disponible, 104 MB | `Axial-Setup.deb` |
| Otras distribuciones de Linux | Disponible, 121 MB | `Axial-Setup.AppImage` |

Los tres enlaces se comprobaron el 2027-01-01 con la versión 0.1.1. Siempre bajan la última:

```text
https://github.com/TomasSorgetti/axial-releases/releases/latest/download/<archivo>
```

La versión de Linux es de 64 bits y todavía no se probó en una PC real, según el README de `axial-releases`. Por eso la
tarjeta avisa que tiene pocas pruebas. Cuando se pruebe, hay que quitar esa frase de los dos idiomas.

Los archivos quedan en GitHub. No se copian a este repo ni al sitio.

## Comportamiento

1. Las dos tarjetas se ven siempre, en cualquier sistema.
2. El botón de la portada se adapta al sistema de la visita:

| Visita desde | Botón de la portada |
|---|---|
| Windows | Descargar para Windows |
| Linux | Descargar para Linux, que baja a la sección para elegir el formato |
| macOS | Ver descargas, con el aviso de que no hay versión |
| Celular o tablet | Ver descargas, con el aviso de abrirla en una PC |

- Android se identifica como Linux: hay que descartarlo primero.
- El HTML sale con el botón de Windows. Sin JavaScript, el enlace funciona igual.
- El botón de descarga es un enlace común. Nada se baja solo.
- Si se apaga un sistema en la configuración, su tarjeta dice «Próximamente», sin botón.

## Configuración

Un solo archivo, `src/config/downloads.ts`, define los dos sistemas:

```ts
windows: { available: true, url: `${latest}/Axial-Setup.exe`, size: "123 MB" },
linux: {
  available: true,
  url: `${latest}/Axial-Setup.deb`,
  size: "104 MB",
  command: "sudo apt install ./Axial-Setup.deb",
  alternative: { url: `${latest}/Axial-Setup.AppImage`, size: "121 MB" },
},
```

Para retirar un sistema alcanza con `{ available: false }`. Los tamaños se actualizan a mano cuando cambien bastante.

## Seguridad

- El instalador de Windows no está firmado. El aviso va al lado del botón, antes de descargar.
- El aviso no explica cómo saltear la advertencia de Windows.
- «Ver versiones y notas» lleva a GitHub, donde se pueden revisar los archivos publicados.
