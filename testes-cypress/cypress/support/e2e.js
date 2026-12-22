// A conta visitante é pública e somente leitura: os testes não alteram o banco
const VISITANTE = Object.freeze({
  username: 'visitante',
  password: 'qa-demo-publico',
});

const DEMO = Object.freeze({
  relatorio: 'Loja virtual (demonstração)',
  quantidadeCasos: 3,
});

Cypress.Commands.add('entrarComoVisitante', () => {
  cy.request({
    method: 'POST',
    url: '/api/auth/login',
    body: VISITANTE,
  });
  cy.visit('/');
  cy.contains('h1', 'Relatórios').should('be.visible');
});

Cypress.Commands.add('abrirRelatorioDemo', () => {
  cy.entrarComoVisitante();
  cy.contains('.report-card', DEMO.relatorio)
    .contains('button', 'Abrir relatório')
    .click();
  cy.get('#report-detail').should('be.visible');
  cy.get('#lista .it').should('have.length', DEMO.quantidadeCasos);
});