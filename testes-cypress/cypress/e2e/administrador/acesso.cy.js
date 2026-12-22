import * as admin from '../../support/admin';

admin.descreverAdmin('Administradora: acesso', () => {
  it('Vê os botões de alteração habilitados', () => {
    const nome = admin.nomeDeTeste();
    admin.entrarComoAdmin();
    admin.criarRelatorio(nome);
    admin.visitarInicio();
    cy.get('#create-report').should('be.enabled');
    cy.get('#restore').should('be.enabled');
    admin.abrirRelatorio(nome);
    cy.get('#imp').should('be.enabled');
    cy.get('#novo').should('be.enabled');
    admin.apagarRelatorios(nome);
  });

  it('Bloqueia depois de 5 senhas erradas, sem afetar outros computadores', () => {
    // Endereços inventados: assim o teste não bloqueia o seu próprio acesso
    const faixa = `198.51.${Cypress._.random(0, 255)}`;
    const atacante = `${faixa}.1`;
    const outro = `${faixa}.2`;

    admin.credenciais().then(({ ADMIN_USER, ADMIN_PASSWORD }) => {
      const entrar = (password, ip) =>
        cy.request({
          method: 'POST',
          url: '/api/auth/login',
          headers: { 'CF-Connecting-IP': ip },
          body: { username: ADMIN_USER, password },
          failOnStatusCode: false,
          log: false,
        });

      Cypress._.times(5, () => entrar('senha-errada', atacante).its('status').should('eq', 401));
      entrar(ADMIN_PASSWORD, atacante).its('status').should('eq', 429);
      entrar(ADMIN_PASSWORD, outro).its('status').should('eq', 204);
    });
  });
});
