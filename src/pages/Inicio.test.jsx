// Página de inicio: destinos desde la API REST (MSW), filtros y errores.
import { act, screen, within } from '@testing-library/react';
import { renderizarApp } from '../../jest/utilidades';
import { cambiarEscenario } from '../mocks/simulador';

const tarjetas = () => screen.getAllByRole('article');

describe('Inicio', () => {
  it('muestra el esqueleto y luego los 10 destinos con país y actividades', async () => {
    renderizarApp('/');
    expect(screen.getByRole('status', { name: 'Cargando destinos' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Cusco, Perú' })).toHaveAttribute('href', '/destinos/cusco');
    expect(tarjetas()).toHaveLength(10);
    expect(screen.getByText('10 destinos')).toBeInTheDocument();
    expect(screen.getByText('Machu Picchu')).toBeInTheDocument();
    expect(document.title).toBe('Destinos · Rumbo Sur');
  });

  it('filtra por continente y por tipo de actividad', async () => {
    const { user } = renderizarApp('/');
    await screen.findByRole('link', { name: 'Roma, Italia' });

    await user.click(screen.getByRole('button', { name: 'Europa' }));
    expect(tarjetas()).toHaveLength(2);
    expect(screen.getByText('2 de 10 destinos')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Todos' }));
    await user.selectOptions(screen.getByLabelText('Actividad'), 'Playa');
    expect(tarjetas()).toHaveLength(3);
  });

  it('lee los filtros desde la URL', async () => {
    renderizarApp('/?continente=Asia');
    expect(await screen.findByRole('link', { name: 'Tokio, Japón' })).toBeInTheDocument();
    expect(tarjetas()).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Asia' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('busca sin importar tildes ni mayúsculas', async () => {
    const { user } = renderizarApp('/');
    await screen.findByRole('link', { name: 'Cusco, Perú' });
    await user.type(screen.getByLabelText('Buscar destino o actividad'), 'RIO DE');
    expect(tarjetas()).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Río de Janeiro, Brasil' })).toBeInTheDocument();
  });

  it('ordena por menor precio y por nombre', async () => {
    const { user } = renderizarApp('/');
    await screen.findByRole('link', { name: 'Cusco, Perú' });
    await user.selectOptions(screen.getByLabelText('Orden'), 'precio');
    expect(within(tarjetas()[0]).getByRole('link')).toHaveTextContent('Buenos Aires, Argentina');
    await user.selectOptions(screen.getByLabelText('Orden'), 'nombre');
    expect(within(tarjetas()[0]).getByRole('link')).toHaveTextContent('Buenos Aires, Argentina');
    expect(within(tarjetas()[9]).getByRole('link')).toHaveTextContent('Tokio, Japón');
  });

  it('sin coincidencias ofrece limpiar los filtros', async () => {
    const { user } = renderizarApp('/?continente=Europa');
    await screen.findByRole('link', { name: 'Roma, Italia' });
    await user.type(screen.getByLabelText('Buscar destino o actividad'), 'xyz');
    expect(screen.getByText('Ningún destino coincide')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
    expect(tarjetas()).toHaveLength(10);
  });

  it('si el servidor falla muestra el error y se recupera al reintentar', async () => {
    cambiarEscenario('error500');
    const { user } = renderizarApp('/');
    expect(
      await screen.findByRole('heading', { name: 'El servidor tuvo un problema' }, { timeout: 4000 })
    ).toBeInTheDocument();
    // El panel del simulador está montado y se actualiza: el cambio va dentro de act().
    act(() => cambiarEscenario('normal'));
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('link', { name: 'Cusco, Perú' })).toBeInTheDocument();
  });
});
