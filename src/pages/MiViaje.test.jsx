// "Mi viaje": consulta SeleccionViaje (GraphQL), cotización y validaciones.
import { screen } from '@testing-library/react';
import { graphql, HttpResponse } from 'msw';
import { servidor } from '../../jest/servidor';
import { guardarViaje, renderizarApp } from '../../jest/utilidades';

const total = () => screen.getByTestId('total-viaje').textContent.replace(/\s/g, '');

describe('Mi viaje', () => {
  it('vacío invita a explorar destinos', () => {
    renderizarApp('/mi-viaje');
    expect(screen.getByText('Tu viaje está vacío')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Explorar destinos' })).toHaveAttribute('href', '/');
  });

  it('muestra vuelo, hotel y total; recalcula al cambiar pasajeros', async () => {
    // Cusco: vuelo más barato ($246.000, 7 noches) + Casa Andina ($58.000/noche)
    guardarViaje({
      destinoId: 'cusco',
      destinoNombre: 'Cusco',
      vueloId: 'cusco-v5',
      hotelId: 'cusco-h1',
      pasajeros: 2,
    });
    const { user } = renderizarApp('/mi-viaje');
    expect(screen.getByRole('status', { name: 'Cargando tu viaje' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 1, name: 'Cusco, Perú' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: /^Vuelo / })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Hotel Casa Andina San Blas' })).toBeInTheDocument();
    expect(total()).toBe('$898.000');

    await user.click(screen.getByRole('button', { name: 'Agregar un pasajero' }));
    expect(total()).toBe('$1.550.000');
  });

  it('advierte cuando no alcanzan los asientos y bloquea la reserva', async () => {
    // Cusco, segunda salida: quedan 3 asientos.
    guardarViaje({
      destinoId: 'cusco',
      destinoNombre: 'Cusco',
      vueloId: 'cusco-v2',
      hotelId: 'cusco-h1',
      pasajeros: 4,
    });
    renderizarApp('/mi-viaje');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El vuelo solo tiene 3 asientos disponibles para 4 pasajeros.'
    );
    expect(screen.getByRole('button', { name: 'Solicitar reserva' })).toBeDisabled();
  });

  it('con vuelo y hotel compatibles permite solicitar la reserva', async () => {
    guardarViaje({ destinoId: 'cusco', destinoNombre: 'Cusco', vueloId: 'cusco-v5', hotelId: 'cusco-h1' });
    const { user } = renderizarApp('/mi-viaje');
    await user.click(await screen.findByRole('button', { name: 'Solicitar reserva' }));
    expect(screen.getByRole('heading', { name: '¡Recibimos tu solicitud!' })).toBeInTheDocument();
    expect(screen.getByText(/^Solicitud RS-/)).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Explorar más destinos' }));
    expect(await screen.findByRole('heading', { name: '¿A dónde quieres ir?' })).toBeInTheDocument();
  });

  it('con solo el vuelo invita a elegir hotel', async () => {
    guardarViaje({ destinoId: 'roma', destinoNombre: 'Roma', vueloId: 'roma-v1' });
    renderizarApp('/mi-viaje');
    expect(await screen.findByText('Aún no eliges un hotel.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver hoteles' })).toHaveAttribute('href', '/destinos/roma/hoteles');
    expect(screen.getByText('Elige un vuelo y un hotel para solicitar la reserva.')).toBeInTheDocument();
  });

  it('con solo el hotel invita a elegir vuelo', async () => {
    guardarViaje({ destinoId: 'roma', destinoNombre: 'Roma', hotelId: 'roma-h1' });
    renderizarApp('/mi-viaje');
    expect(await screen.findByText('Aún no eliges un vuelo.')).toBeInTheDocument();
  });

  it('avisa si lo elegido ya no existe y permite quitarlo', async () => {
    guardarViaje({ destinoId: 'roma', destinoNombre: 'Roma', vueloId: 'roma-v99', hotelId: 'roma-h99' });
    const { user } = renderizarApp('/mi-viaje');
    expect(await screen.findByText(/El vuelo que habías elegido ya no existe/)).toBeInTheDocument();
    expect(screen.getByText(/El hotel que habías elegido ya no existe/)).toBeInTheDocument();
    const [quitarVuelo] = screen.getAllByRole('button', { name: 'Quitarlo' });
    await user.click(quitarVuelo);
    await user.click(await screen.findByRole('button', { name: 'Quitarlo' }));
    expect(await screen.findByText('Tu viaje está vacío')).toBeInTheDocument();
  });

  it('vaciar el viaje vuelve al estado vacío', async () => {
    guardarViaje({ destinoId: 'roma', destinoNombre: 'Roma', vueloId: 'roma-v1' });
    const { user } = renderizarApp('/mi-viaje');
    await user.click(await screen.findByRole('button', { name: 'Vaciar viaje' }));
    expect(screen.getByText('Tu viaje está vacío')).toBeInTheDocument();
  });

  it('si la consulta falla muestra el error y reintenta', async () => {
    servidor.use(graphql.query('SeleccionViaje', () => HttpResponse.error()));
    guardarViaje({ destinoId: 'roma', destinoNombre: 'Roma', vueloId: 'roma-v1' });
    const { user } = renderizarApp('/mi-viaje');
    expect(
      await screen.findByRole('heading', { name: 'Sin conexión con el servidor' }, { timeout: 4000 })
    ).toBeInTheDocument();
    servidor.resetHandlers();
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Roma, Italia' })).toBeInTheDocument();
  });
});
