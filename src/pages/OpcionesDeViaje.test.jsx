// Pestañas de vuelos y hoteles: orden, filtros y selección del viaje.
import { screen, within } from '@testing-library/react';
import { delay, graphql, HttpResponse } from 'msw';
import { servidor } from '../../jest/servidor';
import { guardarViaje, hotelEjemplo, renderizarApp, vueloEjemplo } from '../../jest/utilidades';

const vuelos = () => screen.getAllByRole('article', { name: /^Vuelo / });
const hoteles = () => screen.getAllByRole('article', { name: /^Hotel / });
const precioDe = (tarjeta) => Number(within(tarjeta).getByText(/^\$/).textContent.replace(/\D/g, ''));

describe('Vuelos del destino', () => {
  it('ordena por precio (por defecto), salida y duración', async () => {
    const { user } = renderizarApp('/destinos/cusco/vuelos');
    await screen.findAllByRole('article', { name: /^Vuelo / });
    const precios = vuelos().map(precioDe);
    expect(precios).toEqual([...precios].sort((a, b) => a - b));

    await user.selectOptions(screen.getByLabelText('Ordenar por'), 'salida');
    expect(within(vuelos()[0]).getByText('sáb, 12 dic 2026')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Ordenar por'), 'duracion');
    expect(within(vuelos()[4]).getByText('7 h 15 min')).toBeInTheDocument(); // el de escala extra, al final
  });

  it('"Solo con cupos" oculta los vuelos agotados', async () => {
    const { user } = renderizarApp('/destinos/cusco/vuelos');
    await screen.findAllByRole('article', { name: /^Vuelo / });
    await user.click(screen.getByRole('checkbox', { name: 'Solo con cupos' }));
    expect(vuelos()).toHaveLength(4);
    expect(screen.getByText('Mostrando 4 de 5')).toBeInTheDocument();
  });

  it('elegir un vuelo lo agrega al viaje, avisa y actualiza el menú', async () => {
    const { user } = renderizarApp('/destinos/cusco/vuelos');
    await screen.findAllByRole('article', { name: /^Vuelo / });
    await user.click(screen.getAllByRole('button', { name: /^Elegir el vuelo/ })[0]);

    expect(screen.getByText('Vuelo agregado a tu viaje a Cusco.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Mi viaje/ })).toHaveTextContent('1');
    expect(within(vuelos()[0]).getByText('En tu viaje')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cerrar aviso' }));
    expect(screen.queryByText('Vuelo agregado a tu viaje a Cusco.')).not.toBeInTheDocument();

    await user.click(within(vuelos()[0]).getByRole('button', { name: /^Quitar/ }));
    expect(screen.getByRole('link', { name: /Mi viaje/ })).not.toHaveTextContent('1');
  });

  it('avisa si el viaje actual es a otro destino', async () => {
    guardarViaje({ destinoId: 'roma', destinoNombre: 'Roma', vueloId: 'roma-v1' });
    renderizarApp('/destinos/cusco/vuelos');
    expect(await screen.findByText(/Tu viaje actual es a Roma/)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^Elegir el vuelo/ })[0]).toHaveTextContent('Cambiar mi viaje a este');
  });
});

describe('Hoteles del destino', () => {
  it('ordena por precio, calificación y estrellas', async () => {
    const { user } = renderizarApp('/destinos/roma/hoteles');
    await screen.findAllByRole('article', { name: /^Hotel / });
    expect(hoteles()[0]).toHaveAccessibleName('Hotel Ostello Termini');
    await user.selectOptions(screen.getByLabelText('Ordenar por'), 'estrellas');
    expect(hoteles()[0]).toHaveAccessibleName('Hotel Hotel Villa Borghese');
    await user.selectOptions(screen.getByLabelText('Ordenar por'), 'calificacion');
    expect(hoteles()[0]).toHaveAccessibleName('Hotel Hotel Villa Borghese');
  });

  it('con un vuelo elegido filtra los hoteles compatibles con sus fechas', async () => {
    // Vuelo de Cusco del 13 de febrero: solo 2 hoteles reciben huéspedes esas fechas.
    guardarViaje({ destinoId: 'cusco', destinoNombre: 'Cusco', vueloId: 'cusco-v5' });
    const { user } = renderizarApp('/destinos/cusco/hoteles');
    await screen.findAllByRole('article', { name: /^Hotel / });
    expect(screen.getAllByText(/Disponible para las fechas de tu vuelo/)).toHaveLength(2);

    await user.click(screen.getByRole('checkbox', { name: 'Para las fechas de mi vuelo' }));
    expect(hoteles()).toHaveLength(2);
    await user.click(screen.getByRole('checkbox', { name: 'Solo con cupos' }));
    expect(hoteles()).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Elegir el hotel Casa Andina San Blas' }));
    expect(screen.getByRole('link', { name: /Mi viaje/ })).toHaveTextContent('2');
  });

  it('sin resultados explica cómo ver más opciones', async () => {
    // El servidor responde que todo está agotado.
    servidor.use(
      graphql.query('OpcionesDeViaje', () =>
        HttpResponse.json({
          data: {
            vuelos: [{ __typename: 'Vuelo', ...vueloEjemplo, asientosDisponibles: 0, disponible: false }],
            hoteles: [{ __typename: 'Hotel', ...hotelEjemplo, habitacionesDisponibles: 0, disponible: false }],
          },
        })
      )
    );
    const { user } = renderizarApp('/destinos/cusco/vuelos');
    await screen.findAllByRole('article', { name: /^Vuelo / });
    await user.click(screen.getByRole('checkbox', { name: 'Solo con cupos' }));
    expect(screen.getByText('No hay vuelos con cupos')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /^Hoteles/ }));
    expect(screen.getByRole('button', { name: 'Sin cupos en el hotel Casa Andina San Blas' })).toBeDisabled();
    await user.click(screen.getByRole('checkbox', { name: 'Solo con cupos' }));
    expect(screen.getByText('No hay hoteles con esos filtros')).toBeInTheDocument();
  });

  it('muestra la carga, un error con reintento y avisa si el viaje es a otro destino', async () => {
    guardarViaje({ destinoId: 'roma', destinoNombre: 'Roma', hotelId: 'roma-h1' });
    servidor.use(
      graphql.query('OpcionesDeViaje', async () => {
        await delay(200); // da tiempo de ver el esqueleto de carga
        return HttpResponse.json({ errors: [{ message: 'Caído.' }] });
      })
    );
    const { user } = renderizarApp('/destinos/cusco/hoteles');
    expect(await screen.findByRole('status', { name: 'Cargando hoteles' })).toBeInTheDocument();
    expect(await screen.findByText('Caído.')).toBeInTheDocument();

    servidor.resetHandlers();
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByText(/Tu viaje actual es a Roma/)).toBeInTheDocument();
    expect(hoteles()).toHaveLength(4);
  });
});
