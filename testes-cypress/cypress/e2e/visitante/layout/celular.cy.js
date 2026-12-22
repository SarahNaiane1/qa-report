describe('Layout no celular', () => {
  beforeEach(() => {
    cy.abrirRelatorioDemo();
  });

  it('se ajusta à tela de celular', () => {
    cy.viewport(390, 844);
    cy.document().should((doc) => {
      expect(doc.documentElement.scrollWidth).to.be.at.most(390);
    });
    ['#back-reports', '#xls', '#pdf', '#novo', '#sair'].forEach((botao) => {
      cy.get(botao).scrollIntoView().should('be.visible');
    });
  });
});