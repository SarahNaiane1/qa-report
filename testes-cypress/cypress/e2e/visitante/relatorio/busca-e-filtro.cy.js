describe('Busca e filtro', () => {
  beforeEach(() => {
    cy.abrirRelatorioDemo();
  });

  it('filtra por status', () => {
    cy.get('#f-st').select('Falhou');
    cy.get('#lista .it')
      .should('have.length', 1)
      .and('contain', 'Login com senha incorreta');
  });

  it('busca um caso pelo nome', () => {
    cy.get('#busca').type('frete');
    cy.get('#lista .it').should('have.length', 1).and('contain', 'Cálculo do frete');
    cy.get('#busca').clear().type('caso que nao existe');
    cy.contains('Nenhum caso com esse filtro.').should('be.visible');
  });

  it('combina a busca com o filtro de status', () => {
    cy.get('#busca').type('login');
    cy.get('#lista .it').should('have.length', 2);
    cy.get('#f-st').select('Passou');
    cy.get('#lista .it').should('have.length', 1).and('contain', 'Login com credenciais válidas');
    cy.get('#busca').clear().type('frete');
    cy.contains('Nenhum caso com esse filtro.').should('be.visible');
  });
});
