describe('Casos de teste', () => {
  beforeEach(() => {
    cy.abrirRelatorioDemo();
  });

  const casoDaLista = (titulo) => cy.contains('#lista .it', titulo);

  it('mostra os detalhes e a evidência do caso', () => {
    casoDaLista('Login com senha incorreta').within(() => {
      cy.get('summary').click();
      cy.contains('A tela fica em loading infinito').should('be.visible');
      cy.get('img[alt="Evidência"]')
        .scrollIntoView()
        .should('be.visible')
        .and(($img) => expect($img[0].naturalWidth).to.be.greaterThan(0));
    });
  });

  it('mostra a data de execução só em casos executados', () => {
    casoDaLista('Login com credenciais válidas').should('contain.text', 'Executado em');
    casoDaLista('Cálculo do frete').should('not.contain.text', 'Executado em');
  });

  it('volta para a lista de relatórios', () => {
    cy.get('#back-reports').click();
    cy.contains('h1', 'Relatórios').should('be.visible');
    cy.location('pathname').should('eq', '/');
  });
});
