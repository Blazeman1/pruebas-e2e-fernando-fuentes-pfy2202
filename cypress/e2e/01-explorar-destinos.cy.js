// FLUJO 1: explorar los destinos de la agencia (API REST simulada con MSW).
describe('Explorar destinos', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('muestra los destinos con su país y sus actividades populares', () => {
    cy.findByRole('heading', { level: 1, name: '¿A dónde quieres ir?' }).should('be.visible');
    cy.findByRole('navigation', { name: 'Principal' }).within(() => {
      cy.findByRole('link', { name: 'Destinos' }).should('have.attr', 'aria-current', 'page');
      cy.findByRole('link', { name: 'Mi viaje' }).should('be.visible');
    });

    // Los 10 destinos que entrega GET /api/destinos.
    cy.get('main article').should('have.length', 10);
    cy.findByText('10 destinos').should('be.visible');
    cy.findByRole('link', { name: 'Cusco, Perú' })
      .closest('article')
      .within(() => {
        cy.findByText('Machu Picchu').should('be.visible');
        cy.findByText('Valle Sagrado').should('be.visible');
        cy.contains('Vuelos desde').should('be.visible');
      });
  });

  it('filtra por continente y actividad, busca por texto y limpia los filtros', () => {
    cy.get('main article').should('have.length', 10);

    // Continente: el filtro queda en la URL.
    cy.findByRole('button', { name: 'Europa' }).click();
    cy.location('search').should('eq', '?continente=Europa');
    cy.get('main article').should('have.length', 2);
    cy.findByRole('link', { name: 'Madrid, España' }).should('be.visible');
    cy.findByRole('link', { name: 'Roma, Italia' }).should('be.visible');

    // Actividad.
    cy.findByRole('button', { name: 'Todos' }).click();
    cy.findByLabelText('Actividad').select('Playa');
    cy.get('main article').should('have.length', 3);

    // Búsqueda sin tildes ni mayúsculas: "rio de" encuentra "Río de Janeiro".
    cy.findByLabelText('Actividad').select('Todas');
    cy.findByLabelText('Buscar destino o actividad').type('RIO DE');
    cy.get('main article').should('have.length', 1);
    cy.findByRole('link', { name: 'Río de Janeiro, Brasil' }).should('be.visible');

    // Sin coincidencias: la app ofrece limpiar los filtros.
    cy.findByLabelText('Buscar destino o actividad').clear();
    cy.findByLabelText('Buscar destino o actividad').type('xyz');
    cy.findByText('Ningún destino coincide').should('be.visible');
    cy.findByRole('button', { name: 'Limpiar filtros' }).click();
    cy.get('main article').should('have.length', 10);
  });
});
