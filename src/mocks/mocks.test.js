// El backend simulado: simulador de fallas, modo en memoria y esquema GraphQL.
import { gql } from '@apollo/client';
import { CABECERA_MOCK } from '../config';
import { crearClienteGraphQL } from '../api/graphql';
import { crearFetchEnMemoria } from './memoria';
import {
  ESCENARIOS,
  cambiarEscenario,
  debeFallarUnaVez,
  latencias,
  obtenerEscenario,
  suscribirEscenario,
} from './simulador';

describe('simulador de fallas', () => {
  it('cambia de escenario, avisa a los suscriptores y lo guarda en sessionStorage', () => {
    const avisado = jest.fn();
    const desuscribir = suscribirEscenario(avisado);
    cambiarEscenario('lento');
    expect(obtenerEscenario()).toBe('lento');
    expect(sessionStorage.getItem('rumbo-sur-simulador')).toBe('lento');
    expect(avisado).toHaveBeenCalledTimes(1);
    desuscribir();
    cambiarEscenario('normal');
    expect(avisado).toHaveBeenCalledTimes(1);
  });

  it('ignora un escenario que no existe', () => {
    cambiarEscenario('apocalipsis');
    expect(obtenerEscenario()).toBe('normal');
    expect(Object.keys(ESCENARIOS)).toEqual(['normal', 'lento', 'intermitente', 'error500', 'red']);
  });

  it('en modo intermitente falla solo el primer intento de cada petición', () => {
    expect([debeFallarUnaVez('a'), debeFallarUnaVez('a'), debeFallarUnaVez('b')]).toEqual([true, false, true]);
  });

  it('recupera el escenario guardado al recargar y tolera un sessionStorage bloqueado', () => {
    sessionStorage.setItem('rumbo-sur-simulador', 'error500');
    jest.isolateModules(() => expect(require('./simulador').obtenerEscenario()).toBe('error500'));

    const espia = jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    jest.isolateModules(() => expect(require('./simulador').obtenerEscenario()).toBe('normal'));
    espia.mockRestore();
  });

  it('sigue funcionando si no puede guardar el escenario', () => {
    const espia = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('lleno');
    });
    cambiarEscenario('lento');
    expect(obtenerEscenario()).toBe('lento');
    espia.mockRestore();
  });
});

describe('API simulada en memoria (sin Service Worker)', () => {
  const fetchEnMemoria = crearFetchEnMemoria();

  it('responde con los mismos handlers y la marca de API simulada', async () => {
    const respuesta = await fetchEnMemoria('/api/destinos');
    expect(respuesta.headers.get(CABECERA_MOCK)).toBe('1');
    expect(await respuesta.json()).toHaveLength(10);
    const porRequest = await fetchEnMemoria(new Request('http://localhost/api/destinos/roma'));
    expect((await porRequest.json()).nombre).toBe('Roma');
  });

  it('una falla de red rechaza como lo haría fetch', async () => {
    cambiarEscenario('red');
    await expect(fetchEnMemoria('/api/destinos')).rejects.toThrow('Failed to fetch');
  });

  it('una ruta sin handler también rechaza', async () => {
    await expect(fetchEnMemoria('/api/no-existe')).rejects.toThrow('Failed to fetch');
  });

  it('respeta la cancelación (AbortController)', async () => {
    const yaCancelada = new AbortController();
    yaCancelada.abort();
    await expect(fetchEnMemoria('/api/destinos', { signal: yaCancelada.signal })).rejects.toMatchObject({
      name: 'AbortError',
    });

    latencias.normal = 1000;
    try {
      const control = new AbortController();
      const promesa = fetchEnMemoria('/api/destinos', { signal: control.signal });
      control.abort();
      await expect(promesa).rejects.toMatchObject({ name: 'AbortError' });
    } finally {
      latencias.normal = 0;
    }
  });
});

describe('esquema GraphQL', () => {
  it('destino(id) responde null si no existe y filtra hoteles por estrellas', async () => {
    const { data } = await crearClienteGraphQL().query({
      query: gql`
        query Extra {
          destino(id: "atlantida") {
            id
          }
          vuelo(id: "nada") {
            id
          }
          hotel(id: "nada") {
            id
          }
          hoteles(destinoId: "cusco", soloDisponibles: true) {
            id
            disponible
          }
        }
      `,
    });
    expect(data).toMatchObject({ destino: null, vuelo: null, hotel: null });
    expect(data.hoteles.every((h) => h.disponible)).toBe(true);
  });
});
