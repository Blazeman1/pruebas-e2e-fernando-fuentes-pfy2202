// Tarjetas y controles de vuelos y hoteles (src/components/opciones).
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { hotelEjemplo, vueloEjemplo } from '../../../jest/utilidades';
import Disponibilidad from './Disponibilidad';
import BotonElegir from './BotonElegir';
import TarjetaVuelo from './TarjetaVuelo';
import TarjetaHotel from './TarjetaHotel';
import BarraLista from './BarraLista';

// Intl de Node puede separar "$" y el número con un espacio especial.
const sinEspacios = (texto) => texto.replace(/\s/g, '');

describe('Disponibilidad', () => {
  it.each([
    [0, 'Agotado'],
    [1, '¡Quedan 1 asiento!'],
    [3, '¡Quedan 3 asientos!'],
    [14, '14 asientos disponibles'],
  ])('con %i cupos muestra "%s"', (cantidad, texto) => {
    render(<Disponibilidad cantidad={cantidad} unidad="asiento" unidades="asientos" />);
    expect(screen.getByText(texto)).toBeInTheDocument();
  });
});

describe('BotonElegir', () => {
  it('ofrece elegir una opción disponible', async () => {
    const onElegir = jest.fn();
    render(<BotonElegir nombre="el vuelo LA100" elegido={false} disponible onElegir={onElegir} />);
    await userEvent.click(screen.getByRole('button', { name: 'Elegir el vuelo LA100' }));
    expect(onElegir).toHaveBeenCalled();
  });

  it('avisa que empezará un viaje nuevo si es de otro destino', () => {
    render(<BotonElegir nombre="el vuelo LA100" elegido={false} disponible otroDestino />);
    expect(screen.getByRole('button')).toHaveTextContent('Cambiar mi viaje a este');
  });

  it('se deshabilita sin cupos', () => {
    render(<BotonElegir nombre="el vuelo LA100" elegido={false} disponible={false} />);
    expect(screen.getByRole('button', { name: 'Sin cupos en el vuelo LA100' })).toBeDisabled();
  });

  it('si ya está elegida, muestra "En tu viaje" y permite quitarla', async () => {
    const onQuitar = jest.fn();
    render(<BotonElegir nombre="el vuelo LA100" elegido disponible onQuitar={onQuitar} />);
    expect(screen.getByText('En tu viaje')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Quitar el vuelo LA100 de mi viaje' }));
    expect(onQuitar).toHaveBeenCalled();
  });
});

describe('TarjetaVuelo', () => {
  it('muestra horario, ruta, escalas, fechas y precio', () => {
    render(<TarjetaVuelo vuelo={vueloEjemplo} elegido={false} onElegir={() => {}} />);
    const tarjeta = screen.getByRole('article', { name: 'Vuelo LATAM LA100' });
    expect(within(tarjeta).getByText('07:40')).toBeInTheDocument();
    expect(within(tarjeta).getByText('12:25')).toBeInTheDocument();
    expect(within(tarjeta).getByText('4 h 45 min')).toBeInTheDocument();
    expect(within(tarjeta).getByText('1 escala')).toBeInTheDocument();
    expect(within(tarjeta).getByText('8 noches · Maleta de 23 kg')).toBeInTheDocument();
    expect(sinEspacios(tarjeta.textContent)).toContain('$289.000');
  });

  it('marca la llegada al día siguiente y los vuelos directos', () => {
    render(
      <TarjetaVuelo
        vuelo={{ ...vueloEjemplo, escalas: 0, salida: '2026-12-12T22:30', llegada: '2026-12-13T07:05' }}
        elegido={false}
      />
    );
    expect(screen.getByTitle('Llega al día siguiente')).toHaveTextContent('+1');
    expect(screen.getByText('Directo')).toBeInTheDocument();
  });

  it('resalta el vuelo elegido', () => {
    render(<TarjetaVuelo vuelo={vueloEjemplo} elegido onQuitar={() => {}} />);
    expect(screen.getByRole('article')).toHaveClass('ring-2');
  });
});

describe('TarjetaHotel', () => {
  it('muestra categoría, calificación, servicios y fechas', () => {
    render(<TarjetaHotel hotel={hotelEjemplo} elegido={false} />);
    const tarjeta = screen.getByRole('article', { name: 'Hotel Casa Andina San Blas' });
    expect(within(tarjeta).getByText('3 estrellas')).toBeInTheDocument();
    expect(within(tarjeta).getByText('8.4')).toBeInTheDocument();
    expect(within(tarjeta).getByRole('list', { name: 'Servicios' })).toHaveTextContent('DesayunoWifi');
    expect(within(tarjeta).getByText(/Recibe huéspedes del/)).toBeInTheDocument();
  });

  it('con un vuelo elegido compatible indica las noches y el total', () => {
    render(<TarjetaHotel hotel={hotelEjemplo} vueloElegido={vueloEjemplo} elegido={false} />);
    expect(screen.getByText('✓ Disponible para las fechas de tu vuelo (8 noches).')).toBeInTheDocument();
    expect(sinEspacios(screen.getByText(/por 8 noches/).textContent)).toBe('$464.000por8noches');
  });

  it('advierte cuando el hotel no recibe huéspedes en las fechas del vuelo', () => {
    render(
      <TarjetaHotel
        hotel={{ ...hotelEjemplo, disponibleHasta: '2026-12-15' }}
        vueloElegido={vueloEjemplo}
        elegido={false}
      />
    );
    expect(screen.getByText('✕ No recibe huéspedes en las fechas de tu vuelo.')).toBeInTheDocument();
    expect(screen.queryByText(/por 8 noches/)).not.toBeInTheDocument();
  });
});

describe('BarraLista', () => {
  it('controla orden, filtro de cupos y muestra el conteo', async () => {
    const onOrden = jest.fn();
    const onSoloDisponibles = jest.fn();
    render(
      <BarraLista
        id="orden"
        orden="precio"
        opcionesOrden={[
          { valor: 'precio', texto: 'Menor precio' },
          { valor: 'salida', texto: 'Fecha de salida' },
        ]}
        onOrden={onOrden}
        soloDisponibles={false}
        onSoloDisponibles={onSoloDisponibles}
        mostrando={3}
        total={5}
      >
        <span>Filtro extra</span>
      </BarraLista>
    );
    await userEvent.selectOptions(screen.getByLabelText('Ordenar por'), 'salida');
    expect(onOrden).toHaveBeenCalledWith('salida');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Solo con cupos' }));
    expect(onSoloDisponibles).toHaveBeenCalledWith(true);
    expect(screen.getByText('Mostrando 3 de 5')).toBeInTheDocument();
    expect(screen.getByText('Filtro extra')).toBeInTheDocument();
  });
});
