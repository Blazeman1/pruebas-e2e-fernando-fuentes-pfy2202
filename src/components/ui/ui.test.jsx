// Componentes genéricos de la interfaz (src/components/ui).
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderizarConRouter } from '../../../jest/utilidades';
import { ApiError } from '../../api/errores';
import Etiqueta from './Etiqueta';
import Estrellas from './Estrellas';
import EstadoVacio from './EstadoVacio';
import EstadoError from './EstadoError';
import Segmentado from './Segmentado';
import Interruptor from './Interruptor';
import { EsqueletoFicha, EsqueletoLista, EsqueletoTarjetas } from './Esqueletos';

describe('Etiqueta', () => {
  it('muestra el tipo de actividad con su color', () => {
    render(<Etiqueta tipo="Playa" />);
    expect(screen.getByText('Playa')).toHaveClass('bg-sky-50');
  });

  it('usa el color neutro para un tipo desconocido y acepta otro texto', () => {
    render(<Etiqueta tipo="Otro">Personalizado</Etiqueta>);
    expect(screen.getByText('Personalizado')).toHaveClass('bg-slate-100');
  });
});

describe('Estrellas', () => {
  it('anuncia la categoría al lector de pantalla y dibuja 5 estrellas', () => {
    const { container } = render(<Estrellas cantidad={4} />);
    expect(screen.getByText('4 estrellas')).toHaveClass('sr-only');
    expect(container.querySelectorAll('svg')).toHaveLength(5);
    expect(container.querySelectorAll('svg.fill-current')).toHaveLength(4);
  });
});

describe('EstadoVacio', () => {
  it('muestra título, explicación y acción', () => {
    render(
      <EstadoVacio titulo="Sin resultados" accion={<button type="button">Limpiar</button>}>
        Prueba otra cosa.
      </EstadoVacio>
    );
    expect(screen.getByText('Sin resultados')).toBeInTheDocument();
    expect(screen.getByText('Prueba otra cosa.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Limpiar' })).toBeInTheDocument();
  });
});

describe('EstadoError', () => {
  it.each([
    ['servidor', 'El servidor tuvo un problema'],
    ['red', 'Sin conexión con el servidor'],
    ['tiempo', 'El servidor está tardando demasiado'],
    ['consulta', 'La consulta no es válida'],
    ['desconocido', 'Algo salió mal'],
  ])('explica el error de tipo "%s"', (tipo, titulo) => {
    renderizarConRouter(<EstadoError error={new ApiError(tipo, 'Detalle del error')} onReintentar={() => {}} />);
    expect(screen.getByRole('alert')).toHaveTextContent(titulo);
    expect(screen.getByText('Detalle del error')).toBeInTheDocument();
  });

  it('ofrece Reintentar y muestra el detalle técnico', async () => {
    const onReintentar = jest.fn();
    const { user } = renderizarConRouter(
      <EstadoError
        error={new ApiError('servidor', 'Falló', { status: 500, intentos: 3 })}
        onReintentar={onReintentar}
      />
    );
    expect(screen.getByText('Detalle técnico: código 500 · 3 intentos')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onReintentar).toHaveBeenCalledTimes(1);
  });

  it('ante un 404 no ofrece Reintentar, solo volver a los destinos', () => {
    renderizarConRouter(
      <EstadoError error={new ApiError('no-encontrado', 'No existe', { status: 404 })} onReintentar={() => {}} />
    );
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver todos los destinos' })).toHaveAttribute('href', '/');
  });
});

describe('Segmentado', () => {
  const opciones = [
    { valor: 'todos', texto: 'Todos' },
    { valor: 'Europa', texto: 'Europa' },
  ];

  it('marca la opción activa con aria-pressed y avisa el cambio', async () => {
    const onCambiar = jest.fn();
    render(<Segmentado etiqueta="Continente" opciones={opciones} valor="todos" onCambiar={onCambiar} />);
    expect(screen.getByRole('group', { name: 'Continente' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Europa' })).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(screen.getByRole('button', { name: 'Europa' }));
    expect(onCambiar).toHaveBeenCalledWith('Europa');
  });
});

describe('Interruptor', () => {
  it('es una casilla real que avisa su nuevo valor', async () => {
    const onCambiar = jest.fn();
    render(<Interruptor etiqueta="Solo con cupos" activo={false} onCambiar={onCambiar} />);
    const casilla = screen.getByRole('checkbox', { name: 'Solo con cupos' });
    expect(casilla).not.toBeChecked();
    await userEvent.click(casilla);
    expect(onCambiar).toHaveBeenCalledWith(true);
  });
});

describe('Esqueletos de carga', () => {
  it('anuncian la carga con role="status"', () => {
    render(
      <>
        <EsqueletoTarjetas cantidad={2} />
        <EsqueletoLista etiqueta="Cargando vuelos" />
        <EsqueletoFicha />
      </>
    );
    expect(screen.getByRole('status', { name: 'Cargando destinos' })).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Cargando vuelos' })).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Cargando destino' })).toBeInTheDocument();
  });
});
