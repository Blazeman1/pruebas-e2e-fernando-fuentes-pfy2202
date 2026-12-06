// FLUJO 5: el mismo recorrido en la pantalla de un teléfono.
describe('En un teléfono', () => {
  beforeEach(() => {
    cy.viewport('iphone-x'); // 375 × 812
  });

  it('se explora un destino y se arma el viaje sin desplazarse hacia el lado', () => {
    cy.visit('/');
    cy.get('main article').should('have.length', 10);
    cy.sinDesbordeHorizontal();

    cy.findByRole('link', { name: 'Rapa Nui, Chile' }).click();
    cy.findByRole('heading', { level: 1, name: 'Rapa Nui, Chile' }).should('be.visible');
    cy.findAllByRole('article', { name: /^Vuelo / }).should('have.length', 5);
    cy.sinDesbordeHorizontal();

    // Por fecha de salida, el primer vuelo con cupos tiene 12 asientos.
    cy.findByLabelText('Ordenar por').select('Fecha de salida');
    cy.findAllByRole('button', { name: /^Elegir el vuelo/ })
      .first()
      .click();
    cy.findByRole('link', { name: /Mi viaje/ }).click();
    cy.findByRole('heading', { level: 1, name: 'Rapa Nui, Chile' }).should('be.visible');
    cy.findByTestId('total-viaje').should('be.visible');
    cy.findByRole('alert').should('not.exist'); // hay asientos para los 2 pasajeros
    cy.sinDesbordeHorizontal();
  });
});
