// FLUJO 2: elegir un destino y revisar sus vuelos y hoteles (API GraphQL simulada con MSW).
describe('Vuelos y hoteles de un destino', () => {
  it('al elegir un destino muestra su ficha, sus actividades y sus vuelos', () => {
    cy.visit('/');
    cy.findByRole('link', { name: 'Roma, Italia' }).click();

    // La ruta /destinos/roma redirige a la pestaña de vuelos.
    cy.location('pathname').should('eq', '/destinos/roma/vuelos');
    cy.findByRole('heading', { level: 1, name: 'Roma, Italia' }).should('be.visible');
    cy.findByText('Italiano').should('be.visible');
    cy.findByText('Coliseo y Foro Romano').should('be.visible');
    cy.title().should('eq', 'Roma, Italia · Rumbo Sur');

    cy.findAllByRole('article', { name: /^Vuelo / }).should('have.length', 5);
    cy.findAllByRole('article', { name: /^Vuelo / })
      .first()
      .within(() => {
        cy.contains('SCL').should('be.visible');
        cy.contains('FCO').should('be.visible');
        cy.findByText('por persona, ida y vuelta').should('be.visible');
      });
  });

  it('ordena los vuelos, filtra los agotados y cambia a la pestaña de hoteles', () => {
    cy.visit('/destinos/cusco/vuelos');
    cy.findAllByRole('article', { name: /^Vuelo / }).should('have.length', 5);

    // Orden por fecha de salida: el primero sale el 12 de diciembre.
    cy.findByLabelText('Ordenar por').select('Fecha de salida');
    cy.findAllByRole('article', { name: /^Vuelo / })
      .first()
      .should('contain', '12 dic 2026');

    // "Solo con cupos" oculta el vuelo agotado.
    cy.findByText('Solo con cupos').click(); // clic en la etiqueta, como una persona
    cy.findAllByRole('article', { name: /^Vuelo / }).should('have.length', 4);
    cy.findByText('Mostrando 4 de 5').should('be.visible');

    // Pestaña de hoteles (ruta anidada, sin nueva petición).
    cy.findByRole('link', { name: /^Hoteles/ }).click();
    cy.location('pathname').should('eq', '/destinos/cusco/hoteles');
    cy.findAllByRole('article', { name: /^Hotel / }).should('have.length', 4);
    cy.findAllByRole('article', { name: /^Hotel / })
      .first()
      .should('contain', 'por noche')
      .and('contain', 'Recibe huéspedes del');

    // El botón Atrás del navegador vuelve a los vuelos.
    cy.go('back');
    cy.location('pathname').should('eq', '/destinos/cusco/vuelos');
  });
});
