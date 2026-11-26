// La aplicación completa, con su BrowserRouter real.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('App', () => {
  beforeEach(() => window.history.pushState({}, '', '/'));

  it('navega por el menú entre Destinos y Mi viaje', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(await screen.findByRole('link', { name: 'Cusco, Perú' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Mi viaje' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Mi viaje' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/mi-viaje');
    await user.click(screen.getByRole('link', { name: 'Destinos' }));
    expect(await screen.findByRole('heading', { name: '¿A dónde quieres ir?' })).toBeInTheDocument();
  });

  it('una ruta desconocida muestra la página 404', () => {
    window.history.pushState({}, '', '/no-existe');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Esta ruta no lleva a ningún destino' })).toBeInTheDocument();
    expect(document.title).toBe('Página no encontrada · Rumbo Sur');
  });

  it('/destinos redirige al inicio', async () => {
    window.history.pushState({}, '', '/destinos');
    render(<App />);
    expect(await screen.findByRole('heading', { name: '¿A dónde quieres ir?' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });
});
