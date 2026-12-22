describe('Segurança da API', () => {
  it('recusa quem não fez login', () => {
    cy.request({ url: '/api/projects', failOnStatusCode: false })
      .its('status')
      .should('eq', 401);
  });

  it('impede o visitante de gravar dados', () => {
    cy.request('POST', '/api/auth/login', {
      username: 'visitante',
      password: 'qa-demo-publico',
    });
    cy.request({
      method: 'POST',
      url: '/api/projects',
      body: { id: 'teste-cypress', proj: {} },
      failOnStatusCode: false,
    }).then(({ status, body }) => {
      expect(status).to.eq(403);
      expect(body.error).to.eq('A demonstração é somente para visualização.');
    });
  });
});