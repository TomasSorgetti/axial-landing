# Contenido

Textos finales propuestos. El inglés no es una traducción literal: dice lo mismo como lo diría alguien que programa.

**Voz:** directa y sin festejos. Dice qué hace, qué falta y qué decidís vos. Español con voseo, como la app.

## Buscadores y redes

| | Español | Inglés |
|---|---|---|
| Título | Axial: del pedido al commit, con tests y revisión | Axial: from request to commit, tested and reviewed |
| Descripción | App de escritorio que guía a agentes de IA por un flujo de tests, controles y revisión. Vos aprobás; el commit sale a tu nombre. | Desktop app that takes AI agents through tests, checks and review. You approve, and the commit goes out under your name. |

## Menú

| Español | Inglés |
|---|---|
| Cómo funciona | How it works |
| Calidad | Quality |
| Modos | Modes |
| Preguntas | FAQ |
| Descargar | Download |

## Portada

| | Español | Inglés |
|---|---|---|
| Título | Del pedido al commit, en línea recta. | From request to commit, in a straight line. |
| Texto | Axial lleva a los agentes de IA por un flujo de tests, controles y revisión, con tus reglas. Vos ves lo importante y el commit sale a tu nombre. | Axial takes AI agents through tests, checks and review, following your rules. You see what matters, and the commit goes out under your name. |
| Botón principal | Descargar para Windows | Download for Windows |
| Botón secundario | Ver el recorrido | See how it works |
| Etapas de la ilustración | plan, tests, código, revisión, commit | plan, tests, code, review, commit |
| Nota | Para Windows y Linux. Necesitás git y Claude Code. | For Windows and Linux. You need git and Claude Code. |
| Descripción de la imagen | Hilos dispersos que se alinean al cruzar cinco etapas y salen como uno solo | Scattered threads that line up across five stages and come out as one |

> El prototipo decía «Todo queda en tu PC». No va: Axial no tiene servidor, pero Claude Code sí envía código a Anthropic.

## Video

**ES:** Mirá una tarea de principio a fin. **EN:** Watch a task from start to finish.

| Español | Inglés |
|---|---|
| Video de la app | App video |
| En preparación *(solo hasta que esté el video)* | In the works |

## Recorrido

**ES:** Siete etapas que no tenés que conducir. **EN:** Seven stages you don't have to steer.

| Etapa ES / EN | Español | Inglés | Quién ES / EN |
|---|---|---|---|
| Pedido / Request | Contás qué querés cambiar. Axial calcula el tamaño y el riesgo, y pregunta solo lo que cambia el resultado. | Say what you want to change. Axial sizes it up, rates the risk and asks only what affects the result. | Vos y el agente / You and the agent |
| Plan / Plan | Un cambio grande se divide en commits. Uno chico va directo al código. | A large change is split into commits. A small one goes straight to code. | El agente / The agent |
| Código / Code | El agente escribe primero los tests y después el código, en una copia aparte. Tu carpeta queda libre. | The agent writes the tests first and then the code, in a separate copy. Your folder stays free. | El agente / The agent |
| Controles / Checks | Corren los comandos de tu proyecto: tipos, lint, tests y build. | Your project's own commands run: types, lint, tests and build. | Axial, sin IA / Axial, no AI |
| Revisión / Review | Ves primero lo que puede romper algo, explicado. | You see what could break first, explained. | Vos / You |
| Commit / Commit | El mensaje ya viene escrito con tus convenciones. | The message is already written to your conventions. | Axial, sin IA / Axial, no AI |
| Pull request / Pull request | Queda abierto. El merge es tuyo. | It stays open. The merge is yours. | Vos / You |

| Desvío en el gráfico ES | EN |
|---|---|
| cambio chico, sin plan | small change, no plan |
| en rojo, se corrige | on red, it gets fixed |
| pedís cambios | you ask for changes |

En la versión vertical: «En rojo, vuelve a Código.» / "On red, it goes back to Code." y «Si pedís cambios, vuelve a
Código.» / "If you ask for changes, it goes back to Code."

**Cierre ES:** El programa decide el paso. El modelo hace el trabajo.
**Cierre EN:** The program decides the step. The model does the work.

## Calidad

**ES:** La calidad no depende de que el agente se acuerde. **EN:** Quality doesn't depend on the agent remembering.

| Español | Inglés |
|---|---|
| **Tests primero.** Si el cambio toca lógica y tu proyecto tiene tests, se escriben antes que el código. Primero tienen que fallar y después, pasar. | **Tests first.** When a change touches logic and your project has tests, they are written before the code. They must fail first, then pass. |
| **En rojo, se corrige.** Axial corre los controles y le devuelve al agente solo lo que falló. Si no lo resuelve, te deja un pull request en borrador que dice qué falla. | **Red gets fixed.** Axial runs the checks and hands back only what failed. If the agent can't fix it, you get a draft pull request that says what fails. |
| **Otro agente revisa.** Con riesgo medio o alto, una sesión nueva lee el cambio con una lista de seguridad basada en OWASP. | **A second agent reviews.** For medium or high risk, a fresh session reads the change against a security list based on OWASP. |
| **Lo revisado es lo que se commitea.** Si cambia un solo byte después de la revisión, se revisa de nuevo. | **What you reviewed is what gets committed.** If a single byte changes after the review, it is reviewed again. |

## Revisión

**ES:** Empezá por lo que puede romper algo. **EN:** Start with what could break something.

| Español | Inglés |
|---|---|
| Los archivos van ordenados por riesgo: alto, medio y bajo. | Files are sorted by risk: high, medium and low. |
| Cada uno dice qué cambia y qué podría romper. | Each one says what changes and what it could break. |
| Lo menos importante va plegado, nunca escondido. | The rest is folded, never hidden. |

**Pie de la imagen ES:** Recreación de la pantalla de revisión con un proyecto de ejemplo.
**Pie de la imagen EN:** Translated recreation of the review screen with a sample project.

Los textos dentro de las muestras de interfaz están en el prototipo.

## Modos

**ES:** Elegís cuánto aprobar. **EN:** Choose how much you approve.

| | Con aprobación / With approval | Automático / Automatic |
|---|---|---|
| Plan / Plan | Lo aprobás si el cambio es mediano o grande / You approve it for medium and large changes | Sigue solo / Continues on its own |
| Controles / Checks | Obligatorios / Required | Obligatorios / Required |
| Commit / Commit | Revisás y confirmás cada uno / You review and confirm each one | Lo crea solo / Created for you |
| Pull request / Pull request | Lo abrís con un botón / You open it with one click | Queda abierto / Left open |
| Merge / Merge | Tuyo / Yours | Tuyo / Yours |

**Nota ES:** El automático frena si falta una decisión tuya, hay un conflicto de git o se llega a un límite de uso. También frena ante migraciones, permisos o borrado de datos, salvo que lo desactives en el proyecto. Si un control sigue en rojo, el pull request queda en borrador.

**Nota EN:** Automatic mode stops if a decision is yours to make, there is a git conflict or a usage limit is reached. It also stops for migrations, permissions or data deletion, unless you turn that off for the project. If a check stays red, the pull request is left as a draft.

## Tu PC y tus reglas

**ES:** Tu máquina, tu cuenta, tus reglas. **EN:** Your machine, your account, your rules.

| Español | Inglés |
|---|---|
| **Sin servidor propio ni telemetría.** El historial y la memoria del proyecto se guardan en tu PC. | **No Axial server, no telemetry.** Project history and memory are stored on your PC. |
| **Tu sesión de Claude Code.** Axial usa la que ya tenés instalada. No ve ni guarda tus credenciales. | **Your Claude Code session.** Axial uses the one you already have. It never sees or stores your credentials. |
| **Tus reglas, como están.** Lee las instrucciones y convenciones que ya escribiste en el repo. | **Your rules, as they are.** It reads the instructions and conventions already in your repo. |
| **Tu nombre en cada commit.** Con tu usuario de git y sin mencionar a ninguna IA. | **Your name on every commit.** With your git user and no mention of AI. |

## Descarga

| | Español | Inglés |
|---|---|---|
| Título | Descargá Axial | Download Axial |
| Windows | Windows 10 u 11 · 123 MB | Windows 10 or 11 · 123 MB |
| Botón Windows | Descargar para Windows | Download for Windows |
| Nota Windows | Se instala solo para tu usuario, sin permisos de administrador. Todavía no está firmado: Windows va a avisar que el editor es desconocido. Bajalo solo de acá. | Installs for your user only, no administrator rights needed. It isn't signed yet, so Windows will warn about an unknown publisher. Only download it from here. |
| Linux | Ubuntu, Debian y derivadas · 104 MB | Ubuntu, Debian and derivatives · 104 MB |
| Botón Linux | Descargar para Linux | Download for Linux |
| Nota Linux | Para equipos de 64 bits. Es una versión nueva y todavía tiene pocas pruebas. | For 64-bit computers. This version is new and has had little testing so far. |
| Segundo formato | AppImage para otras distribuciones · 121 MB | AppImage for other distributions · 121 MB |
| Versiones | Ver versiones y notas | See versions and notes |
| Celular | Axial es para computadora. Abrí esta página en tu PC para descargarla. | Axial runs on a computer. Open this page on yours to download it. |
| macOS | Todavía no hay una versión para macOS. | There is no macOS version yet. |

**Qué necesitás / What you need**

| Español | Inglés |
|---|---|
| git 2.40 o posterior | git 2.40 or later |
| Claude Code 2.1.241 o posterior, con tu sesión iniciada | Claude Code 2.1.241 or later, signed in |
| Opcional: la herramienta de GitHub (`gh`), para crear el pull request y limpiar las ramas mergeadas | Optional: the GitHub CLI (`gh`), to create the pull request and clean up merged branches |

## Preguntas

| Español | Inglés |
|---|---|
| **¿Necesito una cuenta de Axial?** No. Usás tu propia sesión de Claude Code. | **Do I need an Axial account?** No. You use your own Claude Code session. |
| **¿Mi código sale de mi PC?** Axial no tiene servidor. Claude Code envía a Anthropic lo que necesita para trabajar, igual que cuando lo usás solo. Además, el agente puede consultar documentación de librerías en Context7; lo podés apagar en cada proyecto. | **Does my code leave my PC?** Axial has no server. Claude Code sends Anthropic what it needs to work, just as it does on its own. The agent can also look up library docs in Context7, which you can turn off per project. |
| **¿Consume mi plan de Claude?** Sí. Cada etapa usa un modelo acorde a la tarea y podés fijar una reserva que Axial no gasta. Los controles y git no usan IA. | **Does it use my Claude plan?** Yes. Each stage uses a model suited to the task, and you can set a reserve Axial won't spend. Checks and git use no AI. |
| **¿Puede tocar mi rama principal?** No hace merge. Trabaja en una rama por tarea y nunca fuerza un push. | **Can it touch my main branch?** It never merges. It works on one branch per task and never force-pushes. |
| **¿Sirve si mi proyecto no tiene tests?** Sí, con los controles que tengas. Queda escrito por qué no se hicieron tests. | **Does it work if my project has no tests?** Yes, with whatever checks you have. It notes why no tests were written. |
| **¿Reemplaza mi editor?** No. Podés seguir usando tu carpeta y tu editor mientras Axial trabaja en su copia. | **Does it replace my editor?** No. Keep using your folder and editor while Axial works in its own copy. |

## Pie

| Español | Inglés |
|---|---|
| Del pedido al commit, en línea recta. | From request to commit, in a straight line. |
| Producto | Product |
| Video | Video |
| Privacidad | Privacy |
| Descargas | Downloads |
| Linux (.deb) | Linux (.deb) |
| Linux (AppImage) | Linux (AppImage) |
| Versiones y notas | Versions and notes |
| Idioma | Language |
| Axial es un proyecto independiente. No está afiliado a Anthropic ni cuenta con su respaldo. | Axial is an independent project. It is not affiliated with or endorsed by Anthropic. |
| Todos los derechos reservados. | All rights reserved. |
