// Estado global del viaje: useState + useEffect (persistencia y aviso temporal).
import { act, renderHook } from '@testing-library/react';
import { hotelEjemplo, vueloEjemplo, guardarViaje } from '../../jest/utilidades';
import { ViajeProvider, useViaje } from './ViajeContext';

const usar = () => renderHook(() => useViaje(), { wrapper: ViajeProvider });
const guardado = () => JSON.parse(localStorage.getItem('rumbo-sur-viaje'));

describe('ViajeContext', () => {
  it('empieza vacío con 2 pasajeros', () => {
    const { result } = usar();
    expect(result.current.viaje).toEqual({
      destinoId: null,
      destinoNombre: null,
      vueloId: null,
      hotelId: null,
      pasajeros: 2,
    });
    expect(result.current.elementos).toBe(0);
  });

  it('elige vuelo y hotel del mismo destino, avisa y guarda en localStorage', () => {
    const { result } = usar();
    act(() => result.current.elegirVuelo(vueloEjemplo, 'Cusco'));
    expect(result.current.aviso.texto).toBe('Vuelo agregado a tu viaje a Cusco.');
    act(() => result.current.elegirHotel(hotelEjemplo, 'Cusco'));
    expect(result.current.viaje).toMatchObject({ destinoId: 'cusco', vueloId: 'cusco-v1', hotelId: 'cusco-h1' });
    expect(result.current.elementos).toBe(2);
    expect(guardado()).toMatchObject({ vueloId: 'cusco-v1', hotelId: 'cusco-h1' });
  });

  it('elegir algo de OTRO destino empieza un viaje nuevo (conserva los pasajeros)', () => {
    const { result } = usar();
    act(() => {
      result.current.cambiarPasajeros(4);
      result.current.elegirVuelo(vueloEjemplo, 'Cusco');
      result.current.elegirHotel(hotelEjemplo, 'Cusco');
    });
    act(() => result.current.elegirHotel({ ...hotelEjemplo, id: 'roma-h1', destinoId: 'roma' }, 'Roma'));
    expect(result.current.viaje).toEqual({
      destinoId: 'roma',
      destinoNombre: 'Roma',
      vueloId: null,
      hotelId: 'roma-h1',
      pasajeros: 4,
    });
  });

  it('quitar el vuelo deja el hotel; quitar ambos vacía el viaje', () => {
    const { result } = usar();
    act(() => {
      result.current.elegirVuelo(vueloEjemplo, 'Cusco');
      result.current.elegirHotel(hotelEjemplo, 'Cusco');
    });
    act(() => result.current.quitarVuelo());
    expect(result.current.viaje).toMatchObject({ destinoId: 'cusco', vueloId: null, hotelId: 'cusco-h1' });
    act(() => result.current.quitarHotel());
    expect(result.current.viaje.destinoId).toBeNull();
  });

  it('vaciar borra la selección y conserva los pasajeros', () => {
    const { result } = usar();
    act(() => {
      result.current.cambiarPasajeros(5);
      result.current.elegirVuelo(vueloEjemplo, 'Cusco');
    });
    act(() => result.current.vaciar());
    expect(result.current.viaje).toMatchObject({ vueloId: null, pasajeros: 5 });
  });

  it('limita los pasajeros entre 1 y 6', () => {
    const { result } = usar();
    act(() => result.current.cambiarPasajeros(0));
    expect(result.current.viaje.pasajeros).toBe(1);
    act(() => result.current.cambiarPasajeros(9));
    expect(result.current.viaje.pasajeros).toBe(6);
  });

  it('el aviso se cierra solo a los 4 segundos o con cerrarAviso', () => {
    jest.useFakeTimers();
    try {
      const { result } = usar();
      act(() => result.current.elegirVuelo(vueloEjemplo, 'Cusco'));
      act(() => jest.advanceTimersByTime(3999));
      expect(result.current.aviso).not.toBeNull();
      act(() => jest.advanceTimersByTime(1));
      expect(result.current.aviso).toBeNull();

      act(() => result.current.elegirHotel(hotelEjemplo, 'Cusco'));
      act(() => result.current.cerrarAviso());
      expect(result.current.aviso).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });

  it('recupera el viaje guardado al recargar', () => {
    guardarViaje({ destinoId: 'roma', destinoNombre: 'Roma', vueloId: 'roma-v2', pasajeros: 3 });
    const { result } = usar();
    expect(result.current.viaje).toMatchObject({ destinoId: 'roma', vueloId: 'roma-v2', pasajeros: 3 });
  });

  it('ignora un valor guardado dañado y sobrevive a un localStorage que falla', () => {
    localStorage.setItem('rumbo-sur-viaje', '{no es json');
    const espia = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    try {
      const { result } = usar();
      expect(result.current.viaje.destinoId).toBeNull();
      act(() => result.current.elegirVuelo(vueloEjemplo, 'Cusco')); // no lanza error
      expect(result.current.viaje.vueloId).toBe('cusco-v1');
    } finally {
      espia.mockRestore();
    }
  });

  it('useViaje fuera del proveedor explica el error', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useViaje())).toThrow('useViaje debe usarse dentro de <ViajeProvider>.');
    console.error.mockRestore();
  });
});
