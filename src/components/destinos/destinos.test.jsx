// Componentes de destinos (datos de la API REST).
import { render, screen } from '@testing-library/react';
import { renderizarConRouter } from '../../../jest/utilidades';
import PostalDestino from './PostalDestino';
import TarjetaDestino from './TarjetaDestino';
import ListaActividades from './ListaActividades';

const destino = {
  id: 'cusco',
  nombre: 'Cusco',
  pais: 'Perú',
  continente: 'América del Sur',
  aeropuerto: 'CUZ',
  resumen: 'La antigua capital inca.',
  precioDesde: 246000,
  actividadesPopulares: [
    { nombre: 'Machu Picchu', tipo: 'Cultura' },
    { nombre: 'Valle Sagrado', tipo: 'Naturaleza' },
    { nombre: 'Montaña de Siete Colores', tipo: 'Aventura' },
    { nombre: 'Cocina andina', tipo: 'Gastronomía' },
  ],
};

describe('PostalDestino', () => {
  it('dibuja ciudad, país y código del aeropuerto', () => {
    render(<PostalDestino destino={destino} />);
    expect(screen.getByText('Cusco')).toBeInTheDocument();
    expect(screen.getByText('Perú')).toBeInTheDocument();
    expect(screen.getByText('CUZ')).toHaveAttribute('aria-hidden', 'true');
  });

  it('tiene una versión grande y una paleta por defecto', () => {
    const { container } = render(<PostalDestino destino={{ ...destino, continente: 'Antártida' }} grande />);
    expect(container.firstChild).toHaveClass('h-56');
    expect(container.firstChild).toHaveStyle({ backgroundImage: 'linear-gradient(135deg, #124e5c, #2a9d8f)' });
  });
});

describe('TarjetaDestino', () => {
  it('enlaza al destino y muestra 3 actividades, sus tipos y el precio', () => {
    renderizarConRouter(<TarjetaDestino destino={destino} />);
    expect(screen.getByRole('link', { name: 'Cusco, Perú' })).toHaveAttribute('href', '/destinos/cusco');
    expect(screen.getByText('Machu Picchu')).toBeInTheDocument();
    expect(screen.queryByText('Cocina andina')).not.toBeInTheDocument(); // solo las 3 primeras
    expect(screen.getByText('Gastronomía')).toBeInTheDocument(); // pero todos los tipos
    expect(screen.getByText(/Vuelos desde/).textContent.replace(/\s/g, '')).toBe('Vuelosdesde$246.000');
  });

  it('avisa cuando no hay vuelos disponibles', () => {
    renderizarConRouter(<TarjetaDestino destino={{ ...destino, precioDesde: null }} />);
    expect(screen.getByText('Sin vuelos disponibles')).toBeInTheDocument();
  });
});

describe('ListaActividades', () => {
  it('lista cada actividad con su tipo y detalle', () => {
    render(
      <ListaActividades
        actividades={[
          { nombre: 'Machu Picchu', tipo: 'Cultura', detalle: 'Día completo.' },
          { nombre: 'Feria', tipo: 'Ciudad' },
        ]}
      />
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('Día completo.')).toBeInTheDocument();
  });
});
