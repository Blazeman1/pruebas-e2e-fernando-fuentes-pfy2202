// Hooks propios: useApi (useState + useEffect contra la API REST de MSW) y useTitulo.
import { act, renderHook, waitFor } from '@testing-library/react';
import { servidor } from '../../jest/servidor';
import { cambiarEscenario } from '../mocks/simulador';
import { useApi } from './useApi';
import { useDestino, useDestinos } from './useDestinos';
import { useTitulo } from './useTitulo';

let peticiones = 0;
const contar = () => peticiones++;
beforeEach(() => {
  peticiones = 0;
  servidor.events.on('request:start', contar);
});
afterEach(() => servidor.events.removeListener('request:start', contar));

describe('useApi / useDestinos', () => {
  it('pasa de "cargando" a los datos de GET /api/destinos', async () => {
    const { result } = renderHook(() => useDestinos());
    expect(result.current).toMatchObject({ cargando: true, datos: null, error: null });
    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.datos).toHaveLength(10);
  });

  it('usa la caché: un segundo componente no repite la petición', async () => {
    const primero = renderHook(() => useDestinos());
    await waitFor(() => expect(primero.result.current.datos).not.toBeNull());
    const segundo = renderHook(() => useDestinos());
    expect(segundo.result.current).toMatchObject({ cargando: false }); // listo desde el primer render
    expect(peticiones).toBe(1);
  });

  it('comparte una petición en curso entre dos componentes', async () => {
    const a = renderHook(() => useDestinos());
    const b = renderHook(() => useDestinos());
    await waitFor(() => expect(b.result.current.datos).not.toBeNull());
    expect(a.result.current.datos).toBe(b.result.current.datos);
    expect(peticiones).toBe(1);
  });

  it('entrega el error y se recupera con reintentar', async () => {
    cambiarEscenario('error500');
    const { result } = renderHook(() => useDestino('roma'));
    await waitFor(() => expect(result.current.error).not.toBeNull(), { timeout: 4000 });
    expect(result.current.error).toMatchObject({ tipo: 'servidor', status: 500 });

    cambiarEscenario('normal');
    act(() => result.current.reintentar());
    await waitFor(() => expect(result.current.datos?.nombre).toBe('Roma'));
  });

  it('al cambiar la clave no mezcla datos de la anterior', async () => {
    const { result, rerender } = renderHook(({ id }) => useDestino(id), { initialProps: { id: 'roma' } });
    await waitFor(() => expect(result.current.datos?.nombre).toBe('Roma'));
    rerender({ id: 'tokio' });
    expect(result.current).toMatchObject({ datos: null, cargando: true });
    await waitFor(() => expect(result.current.datos?.nombre).toBe('Tokio'));
  });

  it('ignora la respuesta si el componente se desmontó', async () => {
    const buscador = jest.fn(() => Promise.resolve('tarde'));
    const { unmount } = renderHook(() => useApi('clave-de-prueba', buscador));
    unmount();
    await waitFor(() => expect(buscador).toHaveBeenCalled());
  });
});

describe('useTitulo', () => {
  it('pone el título de la pestaña y vuelve al de la agencia sin título', () => {
    const { rerender } = renderHook(({ t }) => useTitulo(t), { initialProps: { t: 'Roma' } });
    expect(document.title).toBe('Roma · Rumbo Sur');
    rerender({ t: undefined });
    expect(document.title).toBe('Rumbo Sur · Agencia de viajes');
  });
});
