describe('Indicadores e gráficos', () => {
  beforeEach(() => {
    cy.abrirRelatorioDemo();
  });

  it('calcula os indicadores', () => {
    cy.contains('.k', 'Total de casos').find('b').should('have.text', '3');
    cy.contains('.k', 'Executados').find('b').should('have.text', '2 de 3');
    cy.contains('.k', 'Aprovados: 1 de 3 casos').find('b').should('have.text', '33%');
    cy.contains('.k', 'Falhas').find('b').should('have.text', '1');
    cy.contains('.k', 'Bugs registrados').find('b').should('have.text', '1');
  });

  it('mostra os três casos no gráfico de resultados', () => {
    cy.get('#dist .bar').should('have.length', 7);
    ['Passou', 'Falhou', 'Não executado'].forEach((status) => {
      cy.contains('#dist .bar', status).find('span').last().should('have.text', '1');
    });
    cy.contains('#dist .bar', 'Bloqueado').find('span').last().should('have.text', '0');
  });

  it('soma três casos na pirâmide de testes', () => {
    cy.get('#pir div')
      .should('have.length', 3)
      .then(($niveis) => {
        const total = [...$niveis].reduce(
          (soma, nivel) => soma + Number(nivel.textContent.split(':')[1]),
          0,
        );
        expect(total).to.eq(3);
      });
  });
});
