import * as admin from '../../support/admin';

admin.descreverAdmin('Administradora: segurança', () => {
  let nome;
  let relatorio;

  beforeEach(() => {
    nome = admin.nomeDeTeste();
    admin.entrarComoAdmin();
    admin.criarRelatorio(nome).then((id) => (relatorio = id));
  });

  afterEach(() => {
    admin.entrarComoAdmin();
    admin.apagarRelatorios(nome);
  });

  it('Mostra código HTML como texto, sem executar', () => {
    const titulo = '<img src=x onerror="window.invadido=true">';
    admin.criarCaso(relatorio, titulo);
    admin.visitarInicio();
    admin.abrirRelatorio(nome);

    cy.get('#lista .it summary b').should('have.text', titulo);
    cy.get('#lista summary img').should('not.exist');
    cy.window().its('invadido').should('be.undefined');
  });

  it('Recusa na API um caso sem título', () => {
    cy.request({
      method: 'PUT',
      url: `/api/projects/${relatorio}/cases/sem-titulo`,
      body: { id: 'sem-titulo', titulo: '   ' },
      failOnStatusCode: false,
    })
      .its('status')
      .should('eq', 400);
    admin.casosDoRelatorio(relatorio).should('have.length', 0);
  });

  it('Encerra o acesso de verdade ao sair', () => {
    admin.visitarInicio();
    cy.get('#sair-home').click();
    cy.location('pathname').should('eq', '/login');

    cy.request({ url: '/api/projects', failOnStatusCode: false }).its('status').should('eq', 401);
    cy.visit('/');
    cy.location('pathname').should('eq', '/login');
  });
});
