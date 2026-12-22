import * as admin from '../../support/admin';

admin.descreverAdmin('Administradora: fluxo completo', () => {
  const nome = admin.nomeDeTeste();

  after(() => {
    admin.entrarComoAdmin();
    admin.apagarRelatorios(nome);
  });

  it('Entra pela tela, cria um relatório, registra um resultado e sai', () => {
    admin.credenciais().then(({ ADMIN_USER, ADMIN_PASSWORD }) => {
      cy.visit('/login');
      cy.get('input[name="username"]').type(ADMIN_USER, { log: false });
      cy.get('input[name="password"]').type(ADMIN_PASSWORD, { log: false });
      cy.contains('button', /^Entrar$/).click();
    });
    cy.contains('Selecione um relatório para abrir.').should('be.visible');

    cy.window().then((janela) => cy.stub(janela, 'prompt').returns(nome));
    cy.get('#create-report').click();
    admin.abrirRelatorio(nome);

    cy.get('#novo').click();
    cy.get('#titulo').type('Finaliza uma compra');
    cy.contains('#form button', 'Salvar').click();
    cy.contains('#lista .it', 'Finaliza uma compra').find('summary').click();
    cy.contains('#lista .it', 'Finaliza uma compra').find('[data-s="Passou"]').click();
    cy.contains('#kpis .k', 'Aprovados: 1 de 1').should('contain', '100%');

    cy.get('#sair').click();
    cy.location('pathname').should('eq', '/login');
  });
});
