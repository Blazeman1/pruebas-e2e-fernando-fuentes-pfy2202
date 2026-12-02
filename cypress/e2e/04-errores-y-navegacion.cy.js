// FLUJO 4: errores del servidor y rutas que no existen.
describe('Errores y navegación', () => {
  it('si el servidor falla muestra un mensaje claro y se recupera al reintentar', () => {
    cy.visit('/');
    cy.get('main article').should('have.length', 10);

    // Desde el simulador de la app, el servidor pasa a responder siempre 500.
    cy.elegirEscenario('Error 500');
    cy.findByRole('link', { name: 'Madrid, España' }).click();
    // La app reintenta dos veces antes de rendirse.
    cy.findByRole('heading', { name: 'El servidor tuvo un problema' }, { timeout: 15000 }).should('be.visible');
    cy.findByText(/código 500 · 3 intentos/).should('be.visible');

    // El servidor vuelve a la normalidad y el usuario reintenta.
    cy.elegirEscenario('Normal');
    cy.findByRole('button', { name: 'Reintentar' }).click();
    cy.findByRole('heading', { level: 1, name: 'Madrid, España' }).should('be.visible');
    // Los vuelos (GraphQL) también habían fallado: su sección ofrece su propio Reintentar.
    cy.findByRole('button', { name: 'Reintentar' }).click();
    cy.findAllByRole('article', { name: /^Vuelo / }).should('have.length', 5);
  });

  it('informa un destino inexistente y una ruta desconocida', () => {
    cy.visit('/destinos/atlantida');
    cy.findByRole('heading', { name: 'No encontramos lo que buscas' }).should('be.visible');
    cy.findByText('No existe el destino "atlantida".').should('be.visible');
    cy.findByRole('button', { name: 'Reintentar' }).should('not.exist'); // un 404 no se reintenta

    cy.visit('/esta-ruta-no-existe');
    cy.findByRole('heading', { name: 'Esta ruta no lleva a ningún destino' }).should('be.visible');
    cy.findByRole('link', { name: 'Ver destinos' }).click();
    cy.location('pathname').should('eq', '/');
    cy.get('main article').should('have.length', 10);
  });
});
