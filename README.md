# Rumbo Sur — Pruebas unitarias con Jest, React Testing Library y MSW

Actividad formativa · **Desarrollo Frontend II (PFY2202)** · Experiencia 3, Semana 6
"Desarrollando y ejecutando pruebas unitarias" — Forma B (agencia de viajes)

**Autor:** Fernando Fuentes Allende — Duoc UC

Este repositorio toma la agencia de viajes **Rumbo Sur** de la semana 5 ([viajes-fernando-fuentes-pfy2202](https://github.com/Blazeman1/viajes-fernando-fuentes-pfy2202)) y le agrega **141 pruebas unitarias y de integración** con **Jest** y **React Testing Library**. Todas las respuestas del backend vienen de **MSW**.

**Cobertura:** 99,09 % de sentencias, 98,04 % de funciones y 99,64 % de líneas (la actividad exige al menos 50 %).

## Requisitos de la actividad

| Requisito | Implementación |
|---|---|
| Usar la agencia de viajes de la evaluación anterior | Mismo código de la semana 5. Solo se agregaron dos cambios para facilitar las pruebas (ver [Cambios al código](#cambios-al-código-para-poder-probarlo)) |
| Jest y React Testing Library | Jest 30 con `babel-jest` y entorno jsdom; `@testing-library/react`, `@testing-library/user-event` y `@testing-library/jest-dom` |
| MSW con respuestas mock para **todas** las integraciones con el backend | `jest/servidor.js` levanta `setupServer` de `msw/node` con los **mismos handlers** que usa el navegador: `GET /api/destinos`, `GET /api/destinos/:id` y las consultas GraphQL `OpcionesDeViaje` y `SeleccionViaje` (más cualquier otra consulta contra el esquema). Una petición sin handler hace fallar la prueba (`onUnhandledRequest: 'error'`) |
| Cobertura de al menos 50 % en sentencias, funciones y líneas | 99,09 % · 98,04 % · 99,64 %. `jest.config.js` exige un mínimo de 85 %: si la cobertura baja de eso, `npm test -- --coverage` falla |
| Repositorio `pruebas-unitarias-nombre-apellido-siglaCurso` | `pruebas-unitarias-fernando-fuentes-pfy2202` |

## Rúbrica y cómo se cumple

| # | Criterio | Implementación |
|---|---|---|
| 1 | **Jest** (25 pts) | Configurado en `jest.config.js` + `babel.config.cjs`. Usa aserciones (`expect`), funciones simuladas (`jest.fn`, `jest.spyOn`, `jest.mock`), temporizadores falsos (`jest.useFakeTimers`), módulos aislados (`jest.isolateModules`), pruebas parametrizadas (`it.each`) y un **umbral de cobertura** que hace fallar la ejecución si no se cumple. |
| 2 | **React Testing Library** (25 pts) | Se prueban **interacciones y flujos de datos en componentes complejos**: la app completa montada con `MemoryRouter` + Apollo + contexto, recorrida como un usuario (`userEvent`: clics, escribir, elegir opciones) y consultada por rol y nombre accesible (`getByRole`, `findByRole`). Incluye filtros que viajan por la URL, rutas anidadas, armado del viaje con cotización, errores del servidor con *Reintentar*, y hooks con `renderHook`. |
| 3 | **Cobertura con pruebas organizadas y documentadas** (50 pts) | 141 pruebas en 18 archivos, cada una junto al código que prueba, con un comentario que explica qué cubre. Cobertura total sobre 99 % (tabla abajo). |

## Cobertura

`npm test -- --coverage` (o `npm run test:coverage`):

| Métrica | Exigido | Obtenido |
|---|---|---|
| Sentencias (Stmts) | ≥ 50 % | **99,09 %** |
| Funciones (Funcs) | ≥ 50 % | **98,04 %** |
| Líneas (Lines) | ≥ 50 % | **99,64 %** |
| Ramas (Branch, no exigido) | — | 96,58 % |

Por carpeta:

| Carpeta | % Stmts | % Funcs | % Lines |
|---|---|---|---|
| `src` (App, main, config) | 92 | 83,33 | 95,45 |
| `src/api` | 98,94 | 100 | 100 |
| `src/components/*` | 100 | 100 | 100 |
| `src/context` | 100 | 100 | 100 |
| `src/hooks` | 100 | 100 | 100 |
| `src/mocks` | 100 | 100 | 100 |
| `src/pages` | 100 | 96,66 | 100 |
| `src/utils` | 98,03 | 93,33 | 100 |

El reporte detallado, archivo por archivo y línea por línea, queda en `coverage/index.html`.

**Qué se mide:** todo `src/`, salvo `src/mocks/browser.js`, que crea el Service Worker del navegador y no existe en Node. Ese archivo lo cubren las pruebas de punta a punta con Playwright.

## Configuración

El proyecto usa **Vite**, no Create React App. CRA trae Jest preconfigurado; con Vite hay que configurarlo a mano, y estos archivos lo hacen:

| Archivo | Para qué |
|---|---|
| `jest.config.js` | Entorno `jest-fixed-jsdom`, archivos de preparación, qué se transforma, qué se mide y el umbral de cobertura |
| `babel.config.cjs` | Traduce JSX e `import`/`export` para que Jest los ejecute en Node. Vite no usa este archivo |
| `jest/babel-import-meta-env.cjs` | Plugin propio de Babel: reemplaza `import.meta.env` (de Vite, inválido en CommonJS) por `globalThis.__VITE_ENV__` |
| `jest/entorno.js` | Define esas variables (`DEV`, `BASE_URL`…) antes de cada archivo de pruebas |
| `jest/servidor.js` | Servidor MSW para Node con los handlers de `src/mocks/handlers.js` |
| `jest/setupTests.js` | Matchers de jest-dom, inicio y cierre de MSW, latencia simulada en 0 y limpieza entre pruebas (handlers, caché, `localStorage`, escenario del simulador) |
| `jest/utilidades.jsx` | `renderizarApp(ruta)` monta la app completa en una ruta; `renderizarConRouter(ui)`, `guardarViaje(...)` y datos de ejemplo |

**Por qué `jest-fixed-jsdom`:** jsdom simula el navegador, pero reemplaza `fetch`, `Request`, `Response` y los *streams* por versiones incompletas que MSW 2 no puede usar. Esta variante, recomendada por la documentación de MSW, deja las clases nativas de Node.

**Dependencias que se transforman:** algunas dependencias de MSW (`rettime`, `until-async`, `@open-draft/*`) se publican solo como módulos ES, así que Babel también las traduce (`transformIgnorePatterns`).

## MSW en las pruebas

- **Mismo backend que en el navegador.** Las pruebas no reimplementan respuestas: usan `src/mocks/handlers.js`, que ejecuta las consultas GraphQL contra el esquema real de `src/mocks/esquema.js`. Si una prueba pasa, la integración con el mock funciona igual en la app.
- **Escenarios de falla.** El simulador de la app (`cambiarEscenario('error500' | 'red' | 'intermitente' | 'lento')`) se usa para probar errores, reintentos automáticos y recuperación.
- **Respuestas puntuales.** `servidor.use(...)` reemplaza un handler solo durante una prueba (por ejemplo, una consulta GraphQL que devuelve `errors`, o todo agotado); `resetHandlers()` lo deshace después de cada prueba.
- **Sin peticiones escondidas.** Con `onUnhandledRequest: 'error'`, cualquier petición que no tenga handler hace fallar la prueba.
- **MockedProvider de Apollo, como en la guía.** `Destino.test.jsx` incluye además dos pruebas con `MockedProvider` (respuesta y error simulados por Apollo, sin red), para comparar ambos enfoques.

## Organización de las pruebas

Cada archivo de pruebas está junto al código que prueba.

| Archivo | Pruebas | Tipo | Qué cubre |
|---|---|---|---|
| `src/utils/utils.test.js` | 6 | Unitaria | Formato de precios, fechas (sin desfase de zona horaria) y duraciones; cotización y validación del viaje |
| `src/api/api.test.js` | 16 | Integración con MSW | API REST y GraphQL: datos, campos pedidos, filtros, 404, `NOT_FOUND`, reintentos, error 500, caché de Apollo |
| `src/api/transporte.test.js` | 2 | Unitaria | Paso automático al modo en memoria |
| `src/api/bordes.test.js` | 8 | Unitaria + MSW | Respuestas que no son JSON, 4xx, tiempo agotado, cancelación, traducción de errores de Apollo |
| `src/mocks/mocks.test.js` | 10 | Unitaria | Simulador de fallas, API en memoria, esquema GraphQL |
| `src/hooks/hooks.test.jsx` | 7 | Hooks (`renderHook`) | `useApi`: carga, caché, peticiones compartidas, error y reintento, cambio de clave; `useTitulo` |
| `src/context/ViajeContext.test.jsx` | 10 | Hooks + contexto | Elegir, quitar, vaciar, límite de pasajeros, aviso con temporizador, persistencia en `localStorage` |
| `src/components/ui/ui.test.jsx` | 10 | Componentes | Etiqueta, Estrellas, EstadoVacio, EstadoError (cada tipo de error), Segmentado, Interruptor, esqueletos |
| `src/components/opciones/opciones.test.jsx` | 12 | Componentes | Disponibilidad, BotonElegir, TarjetaVuelo, TarjetaHotel (compatibilidad de fechas), BarraLista |
| `src/components/destinos/destinos.test.jsx` | 5 | Componentes | PostalDestino, TarjetaDestino, ListaActividades |
| `src/components/viaje/viaje.test.jsx` | 4 | Componentes | Selector de pasajeros y desglose de la cotización |
| `src/components/layout/layout.test.jsx` | 6 | Componentes | Estructura accesible, desplazamiento al cambiar de página, aviso de modo en memoria, panel del simulador |
| `src/pages/Inicio.test.jsx` | 7 | Integración (app completa) | Destinos por REST, filtros (también desde la URL), búsqueda, orden, estado vacío, error y reintento |
| `src/pages/Destino.test.jsx` | 6 | Integración + MockedProvider | Ficha REST + vuelos y hoteles GraphQL, pestañas anidadas, 404, error solo de GraphQL |
| `src/pages/OpcionesDeViaje.test.jsx` | 8 | Integración | Orden y filtros de vuelos y hoteles, elegir y quitar, viaje a otro destino, compatibilidad de fechas, agotados |
| `src/pages/MiViaje.test.jsx` | 9 | Integración | Consulta `SeleccionViaje`, total y pasajeros, falta de asientos, solicitud, elementos que ya no existen, error |
| `src/App.test.jsx` | 3 | Integración | Navegación con el `BrowserRouter` real, 404 y redirección |
| `src/main.test.jsx` | 5 | Integración | Arranque: con y sin Service Worker, respaldo en memoria y corte del ciclo de recargas |

**Cómo están escritas:**
- **Como un usuario.** Se busca por rol y nombre accesible (`getByRole('button', { name: 'Reintentar' })`), no por clases CSS.
- **Esperas explícitas.** Lo asíncrono se espera con `findBy…` o `waitFor`, no con pausas fijas.
- **Pruebas independientes.** Cada prueba parte limpia: sin datos en caché, sin viaje guardado y con el servidor en el escenario "normal".
- **Salida limpia.** La ejecución no muestra avisos de React (`act`) ni errores en la consola.

## Cambios al código para poder probarlo

1. **`App.jsx` exporta `RutasApp`.** Es el árbol de rutas sin el router: la app lo monta en `BrowserRouter` y las pruebas en `MemoryRouter`, con la ruta inicial que necesiten.
2. **`src/utils/navegador.js`.** El botón "Recargar sin caché" llama a `recargarPagina()` en vez de `window.location.reload()`. jsdom no permite simular `location.reload`, pero un módulo propio sí se puede reemplazar con `jest.mock`.

## Ejecución

Requiere Node.js 18 o superior.

```bash
npm install
npm test                  # 141 pruebas con Jest
npm test -- --coverage    # con reporte de cobertura (o: npm run test:coverage)
npm start                 # la aplicación → http://localhost:5173
npm run lint
npm run test:e2e          # pruebas de punta a punta con Playwright (requiere: npx playwright install)
```

**GitHub Actions** (`.github/workflows/pruebas.yml`) corre en cada push el lint, las pruebas de Jest con cobertura (con el reporte como artefacto) y la suite de Playwright en Chromium, Firefox, WebKit, Android e iPhone.

## La aplicación

La app es la de la semana 5: destinos por **API REST**, vuelos y hoteles por **API GraphQL** (Apollo Client), ambas simuladas con MSW, con navegación con **React Router 7** y estilos con **Tailwind CSS**. Su documentación completa (contrato de las APIs, simulador de fallas y compatibilidad entre navegadores) está en el [repositorio de la semana 5](https://github.com/Blazeman1/viajes-fernando-fuentes-pfy2202#readme).

```
jest/                  # configuración y utilidades de las pruebas
src/
├── api/               # clientes REST y GraphQL (+ pruebas)
├── components/        # componentes por área (+ una prueba por carpeta)
├── context/           # viaje del usuario (+ prueba)
├── hooks/             # useApi, useDestinos, useTitulo (+ prueba)
├── mocks/             # backend simulado con MSW (+ prueba)
├── pages/             # páginas (+ pruebas de integración)
└── utils/             # formato y lógica del viaje (+ prueba)
e2e/                   # pruebas de punta a punta (Playwright)
```
