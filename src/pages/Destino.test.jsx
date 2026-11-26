// Ficha del destino (REST) + vuelos y hoteles (GraphQL), con rutas anidadas.
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { MockedProvider } from '@apollo/client/testing/react';
import { graphql, HttpResponse } from 'msw';
import { servidor } from '../../jest/servidor';
import { renderizarApp, vueloEjemplo } from '../../jest/utilidades';
import { OPCIONES_DE_VIAJE } from '../api/graphql';
import { ViajeProvider } from '../context/ViajeContext';
import Destino from './Destino';
import VuelosDestino from './VuelosDestino';

const vuelos = () => screen.getAllByRole('article', { name: /^Vuelo / });
const hoteles = () => screen.getAllByRole('article', { name: /^Hotel / });

describe('Destino (MSW: REST + GraphQL)', () => {
  it('redirige a la pestaña de vuelos y muestra ficha, actividades y vuelos', async () => {
    renderizarApp('/destinos/roma');
    expect(screen.getByRole('status', { name: 'Cargando destino' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 1, name: 'Roma, Italia' })).toBeInTheDocument();
    expect(screen.getByText('Italiano')).toBeInTheDocument();
    expect(screen.getByText('Coliseo y Foro Romano')).toBeInTheDocument();
    expect(await screen.findAllByRole('article', { name: /^Vuelo / })).toHaveLength(5);
    expect(screen.getByRole('link', { name: /^Vuelos/ })).toHaveTextContent('Vuelos 5');
    expect(screen.getByRole('link', { name: /^Vuelos/ })).toHaveAttribute('aria-current', 'page');
    expect(document.title).toBe('Roma, Italia · Rumbo Sur');
  });

  it('cambia a la pestaña de hoteles sin volver a pedir los datos', async () => {
    const { user } = renderizarApp('/destinos/tokio/vuelos');
    await screen.findAllByRole('article', { name: /^Vuelo / });
    await user.click(screen.getByRole('link', { name: /^Hoteles/ }));
    expect(hoteles()).toHaveLength(4);
    expect(screen.getByRole('link', { name: /^Hoteles/ })).toHaveAttribute('aria-current', 'page');
  });

  it('informa un destino inexistente (404 de la API REST)', async () => {
    renderizarApp('/destinos/atlantida');
    expect(await screen.findByRole('heading', { name: 'No encontramos lo que buscas' })).toBeInTheDocument();
    expect(screen.getByText('No existe el destino "atlantida".')).toBeInTheDocument();
  });

  it('si solo falla GraphQL, la ficha se ve y la pestaña ofrece reintentar', async () => {
    servidor.use(
      graphql.query('OpcionesDeViaje', () =>
        HttpResponse.json({ errors: [{ message: 'Servicio de reservas no disponible.' }] })
      )
    );
    const { user } = renderizarApp('/destinos/madrid/vuelos');
    expect(await screen.findByRole('heading', { level: 1, name: 'Madrid, España' })).toBeInTheDocument();
    expect(await screen.findByText('Servicio de reservas no disponible.')).toBeInTheDocument();

    servidor.resetHandlers(); // el servicio vuelve
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findAllByRole('article', { name: /^Vuelo / })).toHaveLength(5);
  });
});

// Igual que en la guía de la semana: la respuesta GraphQL la entrega
// MockedProvider de Apollo (sin red); la ficha REST la sigue entregando MSW.
describe('Destino con MockedProvider (Apollo)', () => {
  function renderizarConMocks(mocks) {
    return render(
      <MockedProvider mocks={mocks}>
        <ViajeProvider>
          <MemoryRouter initialEntries={['/destinos/cusco/vuelos']}>
            <Routes>
              <Route path="destinos/:id" element={<Destino />}>
                <Route path="vuelos" element={<VuelosDestino />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </ViajeProvider>
      </MockedProvider>
    );
  }

  it('muestra los vuelos que entrega el mock de la consulta', async () => {
    const vuelo = { __typename: 'Vuelo', ...vueloEjemplo };
    renderizarConMocks([
      {
        request: { query: OPCIONES_DE_VIAJE, variables: { destinoId: 'cusco' } },
        result: { data: { vuelos: [vuelo], hoteles: [] } },
      },
    ]);
    expect(await screen.findByRole('article', { name: 'Vuelo LATAM LA100' })).toBeInTheDocument();
    expect(vuelos()).toHaveLength(1);
  });

  it('muestra el error que entrega el mock de la consulta', async () => {
    renderizarConMocks([
      {
        request: { query: OPCIONES_DE_VIAJE, variables: { destinoId: 'cusco' } },
        error: new TypeError('Failed to fetch'),
      },
    ]);
    expect(await screen.findByRole('heading', { name: 'Sin conexión con el servidor' })).toBeInTheDocument();
  });
});
