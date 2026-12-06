# Rumbo Sur — Calidad en componentes frontend: Jest, RTL, MSW, Cypress y linting

Actividad formativa · **Desarrollo Frontend II (PFY2202)** · Experiencia 3, Semana 7
"Garantizando la calidad en componentes frontend" — Forma B (agencia de viajes)

**Autor:** Fernando Fuentes Allende — Duoc UC

Este repositorio toma la agencia de viajes **Rumbo Sur** (destinos por API REST, vuelos y hoteles por API GraphQL, ambas simuladas con MSW) y le aplica tres capas de calidad:

| Capa | Herramientas | Resultado |
|---|---|---|
| Pruebas unitarias e integradas | **Jest** + **React Testing Library** + **MSW** | 141 pruebas · cobertura **99,1 %** de sentencias, **98,04 %** de funciones y **99,64 %** de líneas |
| Pruebas end-to-end (E2E) | **Cypress** (+ Testing Library para Cypress) | **9 pruebas E2E en 5 archivos**, que recorren los flujos principales de un usuario |
| Linting | **ESLint** (con reglas de React, hooks y Cypress) + **Prettier** | Todo el código cumple las reglas y el formato. Ambos se revisan en cada push |

Base: [pruebas-unitarias-fernando-fuentes-pfy2202](https://github.com/Blazeman1/pruebas-unitarias-fernando-fuentes-pfy2202) (semana 6), que a su vez parte de [viajes-fernando-fuentes-pfy2202](https://github.com/Blazeman1/viajes-fernando-fuentes-pfy2202) (semana 5).

## Requisitos de la actividad

| Requisito | Implementación |
|---|---|
| Usar la agencia de viajes de la evaluación anterior | Mismo código. Solo se corrigió un error que encontraron las pruebas E2E (ver [Error encontrado](#error-encontrado-por-las-pruebas-e2e)) |
| Jest y React Testing Library | Jest 30 con `babel-jest` y entorno jsdom; `@testing-library/react`, `user-event` y `jest-dom` |
| MSW con respuestas mock de **todas** las integraciones con el backend | Las mismas respuestas en los tres niveles: `msw/node` en Jest y el Service Worker de MSW en Cypress y en la app. Cubren `GET /api/destinos`, `GET /api/destinos/:id` y las consultas GraphQL `OpcionesDeViaje` y `SeleccionViaje` |
| Cobertura de al menos **60 %** en Stmts, Funcs y Lines | 99,1 % · 98,04 % · 99,64 %. `jest.config.js` exige un mínimo de 85 % |
| Cypress para pruebas E2E | `cypress.config.js`, `cypress/support/`, `cypress/e2e/`; scripts `cy:open`, `cy:run` y `test:e2e` |
| Al menos **4** pruebas E2E que simulen acciones del usuario | **9** pruebas en 5 archivos (tabla abajo) |
| Repositorio `pruebas-e2e-nombre-apellido-siglaCurso` | `pruebas-e2e-fernando-fuentes-pfy2202` |

## Rúbrica y cómo se cumple

| # | Criterio | Implementación |
|---|---|---|
| 1 | **Jest** (15 pts) | Configurado a mano para Vite (`jest.config.js`, `babel.config.cjs`, carpeta `jest/`). Usa funciones simuladas (`jest.fn`, `spyOn`, `mock`), temporizadores falsos, módulos aislados y pruebas con varios casos (`it.each`), con un umbral de cobertura que hace fallar la ejecución si no se cumple. |
| 2 | **React Testing Library** (15 pts) | La mayoría de las pruebas montan la app completa (rutas + Apollo + contexto) y la recorren como un usuario con `userEvent`, buscando por rol y nombre accesible. Cubren filtros que viajan por la URL, pestañas anidadas, el armado del viaje con su cotización, y errores del servidor con *Reintentar*. |
| 3 | **Cobertura con pruebas organizadas y documentadas** (20 pts) | **99,1 / 98,04 / 99,64 %** (el nivel máximo pide 90 %). 18 archivos de pruebas, cada uno junto al código que prueba y con comentarios. |
| 4 | **Cypress** (20 pts) | Configurado con `baseUrl`, Testing Library para Cypress, comandos propios y reintento en CI. Las pruebas cubren los casos comunes de la app: explorar, filtrar, ver vuelos y hoteles, armar y reservar un viaje, errores del servidor, rutas inexistentes y uso en teléfono. Corre en GitHub Actions en cada push. |
| 5 | **Pruebas E2E** (30 pts) | 9 pruebas, más de las 4 que pide la pauta. Cubren los **flujos principales**: explorar destinos (REST), revisar vuelos y hoteles (GraphQL), armar el viaje y manejar errores. |

## Pruebas E2E con Cypress

### Cómo ejecutarlas

Como en la guía, con dos terminales:

```bash
npm start           # terminal 1: la app en http://localhost:5173 (con MSW)
npm run cy:open     # terminal 2: abre Cypress → E2E Testing → elegir navegador → elegir un archivo
```

O sin ventanas, en un solo comando (levanta la app, corre todas las pruebas y la detiene):

```bash
npm run test:e2e    # levanta la app en 127.0.0.1:5173, corre `cypress run` y la detiene
```

### Las pruebas

| Archivo (`cypress/e2e/`) | Prueba | Acciones del usuario |
|---|---|---|
| `01-explorar-destinos.cy.js` | Muestra los destinos con su país y actividades populares | Abre la app; ve los 10 destinos de la API REST, con país, actividades y precio |
| | Filtra por continente y actividad, busca y limpia los filtros | Hace clic en "Europa" (el filtro queda en la URL), elige "Playa", escribe "RIO DE", sin resultados pulsa "Limpiar filtros" |
| `02-vuelos-y-hoteles.cy.js` | Al elegir un destino muestra su ficha, sus actividades y sus vuelos | Hace clic en "Roma, Italia"; ve la ficha (REST) y los 5 vuelos (GraphQL) con ruta y precio |
| | Ordena los vuelos, filtra los agotados y cambia a la pestaña de hoteles | Ordena por fecha, activa "Solo con cupos", abre "Hoteles", vuelve con el botón Atrás |
| `03-armar-viaje.cy.js` | Elige vuelo y hotel compatibles, cambia los pasajeros y solicita la reserva | Elige el vuelo más barato, filtra los hoteles para sus fechas, elige uno, revisa el total ($898.000), agrega un pasajero ($1.550.000), recarga la página (el viaje sigue) y solicita la reserva |
| | Advierte cuando no alcanzan los asientos | Elige un vuelo con 3 asientos, sube a 4 pasajeros: aparece la alerta y "Solicitar reserva" queda deshabilitado; luego vacía el viaje |
| `04-errores-y-navegacion.cy.js` | Mensaje claro si el servidor falla y recuperación al reintentar | En el simulador elige "Error 500", entra a Madrid y ve "El servidor tuvo un problema"; vuelve a "Normal" y pulsa *Reintentar* |
| | Destino inexistente y ruta desconocida | Abre `/destinos/atlantida` (404 de la API) y una ruta que no existe; vuelve con "Ver destinos" |
| `05-telefono.cy.js` | En un teléfono se explora y se arma el viaje sin desbordes | En pantalla de iPhone X: explora, elige un vuelo de Rapa Nui y abre "Mi viaje", sin desplazamiento lateral |

### Cómo están construidas

- **MSW también en Cypress.** La app abierta por Cypress es la misma de `npm start`: sus peticiones las responde el Service Worker de MSW. Por eso los datos son predecibles (10 destinos, 5 vuelos por destino, totales exactos), como en la prueba de la guía que espera 5 géneros.
- **Consultas como un usuario.** Con `@testing-library/cypress` se usan `cy.findByRole`, `cy.findByLabelText` y `cy.findByText`, las mismas consultas de React Testing Library, en vez de clases CSS que cambian con el diseño.
- **Errores simulados desde la propia app.** El panel "Simulador de API" cambia cómo responde el servidor (como el género "Drama" con error de la guía). El comando `cy.elegirEscenario('Error 500')` lo usa como lo haría una persona.
- **Comandos propios** (`cypress/support/commands.js`): `elegirEscenario`, `sinDesbordeHorizontal` y `totalDelViajeEs`.
- **Sin esperas fijas.** No hay `cy.wait(ms)`: Cypress reintenta cada consulta hasta que se cumple (máximo 10 s, `defaultCommandTimeout`). La regla de ESLint `cypress/no-unnecessary-waiting` lo vigila.
- **Configuración** (`cypress.config.js`): `baseUrl` (para escribir `cy.visit('/')`), `scrollBehavior: 'center'` (el encabezado fijo no tapa el elemento con el que se interactúa) y 1 reintento por prueba en CI.

### Error encontrado por las pruebas E2E

Al preparar la prueba de filtros apareció un error real que las pruebas unitarias no detectaban. Si el usuario hacía clic en "Todos" y **de inmediato** elegía "Playa", a veces aparecía "Ningún destino coincide".

- **Causa.** React Router 7 aplica cada cambio de URL dentro de `startTransition`, así que la página recibe los parámetros nuevos un instante después. El segundo filtro partía de la URL anterior (`?continente=Europa`) y volvía a activar Europa.
- **Por qué no lo veía Jest.** React Testing Library espera a que termine cada interacción, así que ese intervalo nunca ocurre. En un navegador real sí ocurre.
- **Corrección.** `Inicio.jsx` guarda el último cambio pedido hasta que la página lo confirma. La prueba E2E de filtros fallaba de forma intermitente sin la corrección y pasa siempre con ella.

## Linting

| Herramienta | Qué revisa | Comando |
|---|---|---|
| **ESLint** (`eslint.config.js`) | Errores y malas prácticas: reglas recomendadas de JavaScript, de los hooks de React (dependencias de `useEffect`, orden de los hooks) y de React Refresh; para Cypress, el plugin oficial (`eslint-plugin-cypress`); y `eslint-config-prettier` para que ESLint no choque con el formato | `npm run lint` |
| **Prettier** (`.prettierrc.json`) | Formato uniforme: comillas simples, punto y coma, sangría de 2 espacios y líneas de hasta 120 caracteres | `npm run format:check` (revisar) · `npm run format` (corregir) |

- **Configuración por tipo de archivo.** Cada tipo de archivo tiene sus globales: navegador para la app; Jest para las pruebas unitarias; `cy`, `describe` e `it` para Cypress; Node para las configuraciones. Por eso las pruebas de Cypress **no necesitan** el comentario `/* eslint-disable no-undef */` de la guía.
- **Un ejemplo real.** Al escribir las pruebas, ESLint marcó `cy.findByLabelText(...).clear().type('xyz')` con la regla `cypress/unsafe-to-chain-command`: encadenar comandos después de una acción puede fallar si la página se vuelve a dibujar entre medio. Se separó en dos líneas.
- **En GitHub Actions** el flujo falla si ESLint encuentra un error o si algún archivo no tiene el formato de Prettier.

## Pruebas unitarias e integradas (Jest + RTL + MSW)

```bash
npm test                  # 141 pruebas
npm test -- --coverage    # con cobertura (o: npm run test:coverage) → reporte en coverage/index.html
```

| Métrica | Exigido | Obtenido |
|---|---|---|
| Sentencias (Stmts) | ≥ 60 % | **99,1 %** |
| Funciones (Funcs) | ≥ 60 % | **98,04 %** |
| Líneas (Lines) | ≥ 60 % | **99,64 %** |
| Ramas (no exigido) | — | 96,59 % |

| Grupo | Archivos | Pruebas | Qué cubren |
|---|---|---|---|
| Lógica y clientes de API | `utils/`, `api/` (3 archivos) | 32 | Formato de precios y fechas, cotización, APIs REST y GraphQL contra MSW, reintentos, tiempo agotado, cancelación, errores |
| Backend simulado | `mocks/mocks.test.js` | 10 | Simulador de fallas, modo en memoria, esquema GraphQL |
| Hooks y contexto | `hooks/`, `context/` | 17 | `useApi` (caché, error, reintento), `useTitulo`, `ViajeContext` (temporizador, `localStorage`) |
| Componentes | `components/*/` (5 archivos) | 44 | Tarjetas, botones, filtros, estados de carga y error, panel del simulador |
| Páginas y app completa | `pages/` (4 archivos), `App.test.jsx`, `main.test.jsx` | 38 | Flujos completos con `MemoryRouter` + Apollo + MSW, `MockedProvider` de Apollo (como en la guía) y arranque con y sin Service Worker |

La configuración para Vite (plugin de Babel para `import.meta.env`, entorno `jest-fixed-jsdom` para MSW y servidor MSW de Node) está documentada en los comentarios de `jest.config.js` y de la carpeta `jest/`.

### Pruebas unitarias frente a E2E

| | Jest + RTL | Cypress |
|---|---|---|
| Qué ejecuta | Componentes en Node, con un navegador simulado (jsdom) | La app real en un navegador real |
| Backend | `msw/node` | Service Worker de MSW |
| Velocidad | 141 pruebas en ~15 s | 9 pruebas en ~1 min |
| Sirve para | Cada componente, hook y función; casos borde; cobertura | Flujos completos del usuario y lo que solo pasa en un navegador (como el error de los filtros) |

## Compatibilidad entre navegadores (Playwright)

De la semana 5 se mantienen las pruebas de compatibilidad con Playwright: 12 escenarios en Chromium, Firefox, WebKit, Android e iPhone, que encontraron y corrigieron dos errores de Firefox e iPhone. Se ejecutan con `npm run test:navegadores` y en GitHub Actions. La pauta pide Cypress para las pruebas E2E: Playwright queda como verificación adicional entre navegadores.

## GitHub Actions

`.github/workflows/pruebas.yml` (flujo **Calidad**) corre en cada push a `main`:

1. `npm run lint` y `npm run format:check`.
2. `npm run test:coverage`, con el reporte como artefacto **cobertura**.
3. Cypress en Chrome con `npm run test:e2e:ci`: igual que `npm run test:e2e`, levanta la app en `127.0.0.1:5173` con `start-server-and-test`, espera a que responda, corre las pruebas y la apaga. Si falla, las capturas quedan como artefacto. La primera versión del flujo usaba la acción `cypress-io/github-action@v6`, cuya espera del servidor fallaba de inmediato con *Socket closed before the connection was established*.
4. Playwright en los 5 navegadores.

## Ejecución

Requiere Node.js 20 o superior.

```bash
npm install
npm start                 # la aplicación → http://localhost:5173
npm test                  # Jest
npm test -- --coverage
npm run cy:open           # Cypress con interfaz (con npm start corriendo)
npm run test:e2e          # Cypress sin interfaz (levanta la app solo)
npm run lint
npm run format:check
```

## Estructura

```
cypress/
├── e2e/                 # 9 pruebas E2E en 5 archivos (flujos del usuario)
└── support/             # Testing Library para Cypress + comandos propios
cypress.config.js
jest/                    # configuración y utilidades de Jest
jest.config.js · babel.config.cjs
eslint.config.js · .prettierrc.json · .prettierignore
e2e/ · playwright.config.js   # compatibilidad entre navegadores (Playwright)
src/
├── api/ · components/ · context/ · hooks/ · mocks/ · pages/ · utils/
│   └── *.test.js(x)     # cada prueba de Jest junto a su código
└── main.jsx · App.jsx · config.js
```
