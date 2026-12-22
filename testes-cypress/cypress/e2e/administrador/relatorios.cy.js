import * as admin from '../../support/admin';

admin.descreverAdmin('Administradora: relatórios', () => {
  let nome;

  beforeEach(() => {
    nome = admin.nomeDeTeste();
    admin.entrarComoAdmin();
  });

  afterEach(() => admin.apagarRelatorios(nome));

  it('Cria um relatório', () => {
    admin.visitarInicio();
    cy.window().then((janela) => cy.stub(janela, 'prompt').returns(nome));
    cy.get('#create-report').click();

    cy.contains('.report-card', nome).should('be.visible');
    admin.relatoriosComNome(nome).should('have.length', 1);
  });

  it('Salva os dados do projeto', () => {
    admin.criarRelatorio(nome);
    cy.intercept('PUT', '/api/projects/*').as('salvarProjeto');
    admin.visitarInicio();
    admin.abrirRelatorio(nome);
    cy.get('#p-versao').type('2.0').blur();
    cy.wait('@salvarProjeto').its('response.statusCode').should('eq', 204);

    admin.relatoriosComNome(nome).its('0.proj.versao').should('eq', '2.0');
  });

  it('Mantém o relatório quando a exclusão é cancelada', () => {
    // Um segundo relatório garante que a exclusão esteja disponível
    admin.criarRelatorio(nome);
    admin.criarRelatorio(nome);
    admin.visitarInicio();
    cy.get('.report-card').contains('h2', nome).parents('.report-card').find('button').click();
    const confirmar = cy.stub().as('confirmar').returns(false);
    cy.on('window:confirm', confirmar);
    cy.get('#r-excluir').click();

    cy.get('@confirmar').should('have.been.calledOnce');
    admin.relatoriosComNome(nome).should('have.length', 2);
  });

  it('Exclui um relatório depois da confirmação', () => {
    admin.criarRelatorio(`${nome} extra`);
    admin.criarRelatorio(nome);
    admin.visitarInicio();
    cy.contains('.report-card h2', new RegExp(`^${nome}$`))
      .parents('.report-card')
      .find('button')
      .click();
    cy.get('#r-excluir').click(); // o Cypress confirma a pergunta automaticamente

    cy.contains('#reports-message', 'Relatório excluído.').should('be.visible');
    admin.relatoriosComNome(nome).should('have.length', 0);
    admin.apagarRelatorios(`${nome} extra`);
  });
});
