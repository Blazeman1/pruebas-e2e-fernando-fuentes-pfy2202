// Utilidades compartidas por las pruebas de React Testing Library.
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ApolloProvider } from '@apollo/client/react';
import { crearClienteGraphQL } from '../src/api/graphql';
import { ViajeProvider } from '../src/context/ViajeContext';
import { RutasApp } from '../src/App';

/**
 * Monta la aplicación completa en una ruta, como la ve el usuario:
 * Apollo (contra MSW) + contexto del viaje + MemoryRouter + todas las rutas.
 * Devuelve las consultas de RTL y `user` (userEvent) para interactuar.
 */
export function renderizarApp(ruta = '/') {
  const user = userEvent.setup();
  const resultado = render(
    <ApolloProvider client={crearClienteGraphQL()}>
      <ViajeProvider>
        <MemoryRouter initialEntries={[ruta]}>
          <RutasApp />
        </MemoryRouter>
      </ViajeProvider>
    </ApolloProvider>
  );
  return { user, ...resultado };
}

/** Monta un componente suelto que usa Link/NavLink (necesitan un router). */
export function renderizarConRouter(ui, { ruta = '/' } = {}) {
  const user = userEvent.setup();
  return { user, ...render(<MemoryRouter initialEntries={[ruta]}>{ui}</MemoryRouter>) };
}

/** Deja un viaje guardado en localStorage, como si el usuario ya lo hubiera armado. */
export function guardarViaje(viaje) {
  localStorage.setItem(
    'rumbo-sur-viaje',
    JSON.stringify({ destinoId: null, destinoNombre: null, vueloId: null, hotelId: null, pasajeros: 2, ...viaje })
  );
}

// Datos de ejemplo con la forma que entrega la API GraphQL.
export const vueloEjemplo = {
  id: 'cusco-v1',
  destinoId: 'cusco',
  aerolinea: 'LATAM',
  numero: 'LA100',
  origen: 'SCL',
  destino: 'CUZ',
  salida: '2026-12-12T07:40',
  llegada: '2026-12-12T12:25',
  regreso: '2026-12-20',
  duracionMin: 285,
  escalas: 1,
  clase: 'Económica',
  equipaje: 'Maleta de 23 kg',
  precio: 289000,
  asientosDisponibles: 14,
  disponible: true,
};

export const hotelEjemplo = {
  id: 'cusco-h1',
  destinoId: 'cusco',
  nombre: 'Casa Andina San Blas',
  barrio: 'San Blas',
  estrellas: 3,
  calificacion: 8.4,
  servicios: ['Desayuno', 'Wifi'],
  precioNoche: 58000,
  disponibleDesde: '2026-12-01',
  disponibleHasta: '2027-03-15',
  habitacionesDisponibles: 8,
  disponible: true,
};
