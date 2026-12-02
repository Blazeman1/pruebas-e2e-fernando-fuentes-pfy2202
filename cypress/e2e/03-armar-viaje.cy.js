// FLUJO 3: armar un viaje (vuelo + hotel), cotizarlo y solicitar la reserva.
describe('Armar un viaje', () => {
  it('elige vuelo y hotel compatibles, cambia los pasajeros y solicita la reserva', () => {
    cy.visit('/destinos/cusco/vuelos');

    // Vuelo más barato con cupos (la lista viene ordenada por precio).
    cy.findAllByRole('button', { name: /^Elegir el vuelo/ })
      .first()
      .click();
    cy.findByText('Vuelo agregado a tu viaje a Cusco.').should('be.visible');
    cy.findByRole('link', { name: /Mi viaje/ }).should('contain', '1');

    // Solo los hoteles que reciben huéspedes en las fechas de ese vuelo.
    cy.findByRole('link', { name: /^Hoteles/ }).click();
    cy.findByText('Para las fechas de mi vuelo').click();
    cy.findAllByRole('article', { name: /^Hotel / }).should('have.length', 2);
    cy.findAllByRole('button', { name: /^Elegir el hotel/ })
      .first()
      .click();
    cy.findByRole('link', { name: /Mi viaje/ }).should('contain', '2');

    // Mi viaje: 2 pasajeros → $246.000 × 2 + $58.000 × 1 habitación × 7 noches.
    cy.findByRole('link', { name: /Mi viaje/ }).click();
    cy.location('pathname').should('eq', '/mi-viaje');
    cy.findByRole('heading', { level: 1, name: 'Cusco, Perú' }).should('be.visible');
    cy.totalDelViajeEs('898.000');

    // 3 pasajeros → 2 habitaciones: $246.000 × 3 + $58.000 × 2 × 7.
    cy.findByRole('button', { name: 'Agregar un pasajero' }).click();
    cy.totalDelViajeEs('1.550.000');

    // El viaje queda guardado al recargar la página.
    cy.reload();
    cy.totalDelViajeEs('1.550.000');

    cy.findByRole('button', { name: 'Solicitar reserva' }).click();
    cy.findByRole('heading', { name: '¡Recibimos tu solicitud!' }).should('be.visible');
    cy.contains(/^Solicitud RS-/).should('be.visible');
  });

  it('advierte cuando no alcanzan los asientos y no deja reservar', () => {
    cy.visit('/destinos/cusco/vuelos');
    cy.findByLabelText('Ordenar por').select('Fecha de salida');
    // La segunda salida de Cusco tiene 3 asientos.
    cy.findAllByRole('button', { name: /^Elegir el vuelo/ })
      .eq(1)
      .click();
    cy.findByRole('link', { name: /Mi viaje/ }).click();

    cy.findByRole('button', { name: 'Agregar un pasajero' }).click();
    cy.findByRole('button', { name: 'Agregar un pasajero' }).click();
    cy.findByRole('alert').should('contain', 'El vuelo solo tiene 3 asientos disponibles para 4 pasajeros.');
    cy.findByRole('button', { name: 'Solicitar reserva' }).should('be.disabled');

    // Vaciar el viaje.
    cy.findByRole('button', { name: 'Vaciar viaje' }).click();
    cy.findByText('Tu viaje está vacío').should('be.visible');
  });
});
