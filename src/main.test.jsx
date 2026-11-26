// Arranque de la aplicación (src/main.jsx): MSW con Service Worker o, si el
// navegador no lo permite, la API simulada en memoria. Nunca una página en blanco.
import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { servidor } from '../jest/servidor';

const MARCA = 'rumbo-sur-msw-arrancando';
let raiz; // la raíz de React que crea main.jsx, para desmontarla al final

// Carga main.jsx en un registro de módulos nuevo, como al abrir la página.
function arrancar({ worker } = {}) {
  jest.resetModules(); // olvida los módulos y los mocks del arranque anterior
  jest.isolateModules(() => {
    jest.doMock('react-dom/client', () => {
      const real = jest.requireActual('react-dom/client');
      return { ...real, createRoot: (elemento) => (raiz = real.createRoot(elemento)) };
    });
    if (worker) jest.doMock('./mocks/browser', () => ({ worker }));
    require('./main');
  });
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = false; // main.jsx monta React fuera de act()
  document.body.innerHTML = '<div id="root"></div>';
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  raiz?.unmount();
  raiz = undefined;
  delete navigator.serviceWorker;
  delete document.documentElement.dataset.modoApi;
  console.warn.mockRestore();
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
});

describe('main.jsx', () => {
  it('sin Service Worker (jsdom, ventanas privadas) usa la API en memoria', async () => {
    arrancar();
    expect(await screen.findByRole('link', { name: 'Cusco, Perú' })).toBeInTheDocument();
    expect(document.documentElement.dataset.modoApi).toBe('memoria');
    expect(screen.getByText(/La app sigue funcionando con la API simulada en memoria/)).toBeInTheDocument();
  });

  describe('con Service Worker', () => {
    beforeEach(() => {
      Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: {} });
    });

    it('inicia MSW y quita la marca de arranque cuando la página está estable', async () => {
      const worker = { start: jest.fn(() => Promise.resolve()) };
      arrancar({ worker });
      expect(await screen.findByRole('link', { name: 'Cusco, Perú' })).toBeInTheDocument();
      expect(worker.start).toHaveBeenCalledWith(
        expect.objectContaining({ serviceWorker: { url: '/mockServiceWorker.js' }, onUnhandledRequest: 'bypass' })
      );
      expect(document.documentElement.dataset.modoApi).toBe('service-worker');
      expect(sessionStorage.getItem(MARCA)).toBe('1');
      await waitFor(() => expect(sessionStorage.getItem(MARCA)).toBeNull(), { timeout: 3000 });
    });

    it('si una respuesta llega sin la marca de la API simulada, pasa sola al modo en memoria', async () => {
      // Como si el Service Worker dejara de interceptar: responde "otro servidor".
      servidor.use(http.get('*/api/destinos', () => HttpResponse.json([])));
      arrancar({ worker: { start: () => Promise.resolve() } });
      expect(await screen.findByRole('link', { name: 'Cusco, Perú' })).toBeInTheDocument();
      expect(document.documentElement.dataset.modoApi).toBe('memoria');
    });

    it('si MSW recargó la página durante su arranque, no lo vuelve a iniciar (corta el ciclo)', async () => {
      sessionStorage.setItem(MARCA, '1');
      const worker = { start: jest.fn() };
      arrancar({ worker });
      expect(await screen.findByRole('link', { name: 'Cusco, Perú' })).toBeInTheDocument();
      expect(worker.start).not.toHaveBeenCalled();
      expect(document.documentElement.dataset.modoApi).toBe('memoria');
      expect(sessionStorage.getItem(MARCA)).toBeNull();
    });

    it('si el Service Worker falla al iniciar, usa la API en memoria', async () => {
      arrancar({ worker: { start: () => Promise.reject(new Error('Bloqueado')) } });
      expect(await screen.findByRole('link', { name: 'Cusco, Perú' })).toBeInTheDocument();
      expect(document.documentElement.dataset.modoApi).toBe('memoria');
    });
  });
});
