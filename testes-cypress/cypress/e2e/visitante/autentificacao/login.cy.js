describe('Login', () => {
  it('envia para o login quem não está autenticado', () => {
    cy.visit('/');
    cy.location('pathname').should('eq', '/login');
  });

  it('entra com o botão "Entrar como visitante"', () => {
    cy.visit('/login');
    cy.contains('button', 'Entrar como visitante').click();
    cy.contains('h1', 'Relatórios').should('be.visible');
    cy.contains('somente leitura').should('be.visible');
  });

  it('mostra erro com usuário e senha inválidos', () => {
    // Não usa o usuário administrador, para não bloquear a sua conta
    cy.visit('/login');
    cy.get('input[name="username"]').type('usuario-inexistente');
    cy.get('input[name="password"]').type('senha-errada');
    cy.contains('button', /^Entrar$/).click();
    cy.get('#error').should('have.text', 'Usuário ou senha inválidos.');
    cy.location('pathname').should('eq', '/login');
  });

  it('sai do sistema pelo botão Sair', () => {
    cy.entrarComoVisitante();
    cy.get('#sair-home').click();
    cy.location('pathname').should('eq', '/login');
    cy.visit('/');
    cy.location('pathname').should('eq', '/login');
  });
});