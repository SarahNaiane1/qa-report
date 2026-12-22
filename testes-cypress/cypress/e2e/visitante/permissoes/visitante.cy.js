describe('Permissões do visitante', () => {
  it('desabilita criar e restaurar na lista de relatórios', () => {
    cy.entrarComoVisitante();
    cy.get('#create-report').should('be.visible').and('be.disabled');
    cy.get('#restore').should('be.visible').and('be.disabled');
    cy.get('#backup').should('be.enabled');
  });

  it('desabilita as ações de alteração dentro do relatório', () => {
    cy.abrirRelatorioDemo();
    ['#imp', '#novo', '#r-novo', '#r-excluir', '#r-lista'].forEach((seletor) => {
      cy.get(seletor).should('be.disabled');
    });
    ['#p-nome', '#p-versao', '#p-amb', '#p-resp'].forEach((seletor) => {
      cy.get(seletor).should('be.disabled');
    });
    cy.get('#lista .it').first().find('summary').click();
    cy.get('#lista .it').first().find('.ac button').should('have.length', 9).and('be.disabled');
    cy.get('#xls').should('be.enabled');
    cy.get('#pdf').should('be.enabled');
  });
});