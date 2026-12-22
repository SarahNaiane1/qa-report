import * as admin from '../../support/admin';

admin.descreverAdmin('Administradora: casos de teste', () => {
  let nome;
  let relatorio;

  beforeEach(() => {
    nome = admin.nomeDeTeste();
    admin.entrarComoAdmin();
    admin.criarRelatorio(nome).then((id) => (relatorio = id));
  });

  afterEach(() => admin.apagarRelatorios(nome));

  const abrir = () => {
    admin.visitarInicio();
    admin.abrirRelatorio(nome);
  };

  it('Cadastra um caso de teste', () => {
    abrir();
    cy.get('#novo').click();
    cy.get('#titulo').type('Login com senha correta');
    cy.get('#modulo').type('Autenticação');
    cy.get('#passos').type('1. Abrir o login');
    cy.get('#esperado').type('Acesso liberado');
    cy.contains('#form button', 'Salvar').click();

    cy.get('#dlg').should('not.have.attr', 'open');
    cy.contains('#lista .it', 'Login com senha correta').should('contain', 'Autenticação');
    admin.casosDoRelatorio(relatorio).should('have.length', 1);
  });

  it('Não salva um caso sem título', () => {
    abrir();
    cy.get('#novo').click();
    cy.contains('#form button', 'Salvar').click();

    cy.get('#dlg').should('have.attr', 'open');
    cy.get('#titulo:invalid').should('exist');
    admin.casosDoRelatorio(relatorio).should('have.length', 0);
  });

  it('Anexa uma imagem de evidência', () => {
    abrir();
    cy.get('#novo').click();
    cy.get('#titulo').type('Caso com evidência');
    cy.get('#arq').selectFile({
      contents: Cypress.Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNgYPgPAAEDAQAIicLsAAAAAElFTkSuQmCC',
        'base64',
      ),
      fileName: 'evidencia.png',
      mimeType: 'image/png',
    });
    cy.contains('#form button', 'Salvar').click();

    cy.contains('#lista .it', 'Caso com evidência').find('summary').click();
    cy.get('#lista img[alt="Evidência"]').should('be.visible');
  });

  it('Edita um caso de teste', () => {
    admin.criarCaso(relatorio, 'Título antigo');
    abrir();
    cy.contains('#lista .it', 'Título antigo').find('summary').click();
    cy.get('#lista [data-a="e"]').click();
    cy.get('#titulo').should('have.value', 'Título antigo').clear().type('Título novo');
    cy.contains('#form button', 'Salvar').click();

    cy.contains('#lista .it', 'Título novo').should('be.visible');
    admin.casosDoRelatorio(relatorio).its('0.titulo').should('eq', 'Título novo');
  });

  it('Exclui um caso somente depois da confirmação', () => {
    admin.criarCaso(relatorio, 'Caso para excluir');
    abrir();
    cy.contains('#lista .it', 'Caso para excluir').find('summary').click();
    cy.get('#lista [data-a="x"]').click();
    cy.get('#lista [data-a="x"]').should('have.text', 'Confirmar exclusão').click();

    cy.get('#lista .it').should('not.exist');
    admin.casosDoRelatorio(relatorio).should('have.length', 0);
  });

  it('Muda o status e atualiza a porcentagem de aprovados', () => {
    admin.criarCaso(relatorio, 'Primeiro caso');
    admin.criarCaso(relatorio, 'Segundo caso');
    abrir();
    cy.contains('#kpis .k', 'Aprovados: 0 de 2').should('contain', '0%');

    cy.contains('#lista .it', 'Primeiro caso').find('summary').click();
    cy.contains('#lista .it', 'Primeiro caso').find('[data-s="Passou"]').click();
    cy.contains('#kpis .k', 'Aprovados: 1 de 2').should('contain', '50%');

    // "Não se aplica" sai da conta
    cy.contains('#lista .it', 'Segundo caso').find('summary').click();
    cy.contains('#lista .it', 'Segundo caso').find('[data-s="Não se aplica"]').click();
    cy.contains('#kpis .k', 'Aprovados: 1 de 1').should('contain', '100%');
  });

  it('Mantém a janela aberta quando o banco não salva', () => {
    cy.intercept('PUT', '/api/projects/*/cases/*', {
      statusCode: 500,
      body: { error: 'Falha simulada' },
    }).as('salvar');
    abrir();
    const aviso = cy.stub().as('alerta');
    cy.on('window:alert', aviso);
    cy.get('#novo').click();
    cy.get('#titulo').type('Não pode se perder');
    cy.contains('#form button', 'Salvar').click();

    cy.wait('@salvar');
    cy.get('@alerta').should('have.been.calledWithMatch', 'Não foi possível salvar');
    cy.get('#dlg').should('have.attr', 'open');
    cy.get('#titulo').should('have.value', 'Não pode se perder');
  });
});
