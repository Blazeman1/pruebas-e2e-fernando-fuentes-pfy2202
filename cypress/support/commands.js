// Comandos propios de Cypress para acciones que se repiten en varias pruebas.

// Abre el panel "Simulador de API" (esquina inferior derecha) y elige cómo
// responde el servidor simulado: 'Normal', 'Servidor lento', 'Error 500'...
Cypress.Commands.add('elegirEscenario', (nombre) => {
  cy.contains('summary', 'Simulador de API').click();
  cy.findByRole('button', { name: nombre }).click();
});

// Verifica que la página no obligue a desplazarse hacia el lado.
Cypress.Commands.add('sinDesbordeHorizontal', () => {
  cy.document().then((doc) => {
    expect(doc.documentElement.scrollWidth, 'ancho del contenido').to.be.at.most(doc.documentElement.clientWidth);
  });
});

// El total del viaje, con o sin espacio entre "$" y el número (depende del navegador).
Cypress.Commands.add('totalDelViajeEs', (monto) => {
  cy.findByTestId('total-viaje')
    .invoke('text')
    .should('match', new RegExp(`^\\$\\s?${monto.replaceAll('.', '\\.')}$`));
});
