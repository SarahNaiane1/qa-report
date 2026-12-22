import * as admin from '../../support/admin';

const erro = { statusCode: 500, body: { error: 'Falha simulada' } };

admin.descreverAdmin('Administradora: falhas do sistema', () => {
  let nome;
  let relatorio;

  beforeEach(() => {
    nome = admin.nomeDeTeste();
    admin.entrarComoAdmin();
    admin.criarRelatorio(nome).then((id) => (relatorio = id));
  });

  afterEach(() => admin.apagarRelatorios(nome));

  it('Mantém o caso na tela quando a exclusão falha', () => {
    admin.criarCaso(relatorio, 'Caso que não sai');
    cy.intercept('DELETE', '/api/projects/*/cases/*', erro);
    admin.visitarInicio();
    admin.abrirRelatorio(nome);
    cy.contains('#lista .it', 'Caso que não sai').find('summary').click();
    cy.get('#lista [data-a="x"]').click().click();

    cy.contains('Erro ao excluir: Falha simulada').should('be.visible');
    cy.contains('#lista .it', 'Caso que não sai').should('exist');
  });

  it('Avisa quando não consegue gerar o backup', () => {
    cy.intercept('GET', '/api/projects/*/cases', erro);
    admin.visitarInicio();
    cy.get('#backup').click();

    cy.contains('Erro ao gerar o backup: Falha simulada').should('be.visible');
    cy.get('#backup').should('be.enabled');
  });

  it('Avisa quando o banco não responde ao abrir a tela', () => {
    cy.intercept('GET', '/api/projects', erro).as('lista');
    cy.visit('/');
    cy.wait('@lista');

    cy.contains('#reports-message', 'Não foi possível carregar os relatórios').should(
      'be.visible',
    );
  });
});
