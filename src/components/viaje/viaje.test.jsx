// Componentes del resumen del viaje.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { hotelEjemplo, vueloEjemplo } from '../../../jest/utilidades';
import { cotizar } from '../../utils/viaje';
import SelectorPasajeros from './SelectorPasajeros';
import Cotizacion from './Cotizacion';

const sinEspacios = (texto) => texto.replace(/\s/g, '');

describe('SelectorPasajeros', () => {
  it('suma y resta pasajeros', async () => {
    const onCambiar = jest.fn();
    render(<SelectorPasajeros valor={3} onCambiar={onCambiar} />);
    expect(screen.getByRole('group', { name: 'Pasajeros' })).toHaveTextContent('3');
    await userEvent.click(screen.getByRole('button', { name: 'Agregar un pasajero' }));
    await userEvent.click(screen.getByRole('button', { name: 'Quitar un pasajero' }));
    expect(onCambiar.mock.calls).toEqual([[4], [2]]);
  });

  it('respeta los límites de 1 y 6 pasajeros', () => {
    const { rerender } = render(<SelectorPasajeros valor={1} onCambiar={() => {}} />);
    expect(screen.getByRole('button', { name: 'Quitar un pasajero' })).toBeDisabled();
    rerender(<SelectorPasajeros valor={6} onCambiar={() => {}} />);
    expect(screen.getByRole('button', { name: 'Agregar un pasajero' })).toBeDisabled();
  });
});

describe('Cotizacion', () => {
  it('desglosa vuelos, hotel y total', () => {
    render(
      <Cotizacion
        cotizacion={cotizar({ vuelo: vueloEjemplo, hotel: hotelEjemplo, pasajeros: 3 })}
        vuelo={vueloEjemplo}
        hotel={hotelEjemplo}
      />
    );
    expect(screen.getByText(/Vuelos ·/)).toHaveTextContent('3 pasajeros');
    expect(screen.getByText(/Hotel ·/)).toHaveTextContent('2 habitaciones × 8 noches');
    // 289.000 × 3 + 58.000 × 2 × 8
    expect(sinEspacios(screen.getByTestId('total-viaje').textContent)).toBe('$1.795.000');
  });

  it('sin vuelo cotiza una noche de hotel como referencia', () => {
    render(
      <Cotizacion
        cotizacion={cotizar({ vuelo: null, hotel: hotelEjemplo, pasajeros: 2 })}
        vuelo={null}
        hotel={hotelEjemplo}
      />
    );
    expect(screen.queryByText(/Vuelos ·/)).not.toBeInTheDocument();
    expect(screen.getByText(/Hotel ·/)).toHaveTextContent('1 noche (referencia)');
    expect(sinEspacios(screen.getByTestId('total-viaje').textContent)).toBe('$58.000');
  });
});
