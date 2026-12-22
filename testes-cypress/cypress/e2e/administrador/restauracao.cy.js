import * as admin from '../../support/admin';

const backupCom = (id, nome, titulo) => ({
  contents: Cypress.Buffer.from(
    JSON.stringify({
      app: 'qa-report',
      versao: 1,
      relatorios: [
        {
          id,
          proj: { nome, versao: '', amb: '', resp: '' },
          casos: [{ id: 'caso-1', criado: 1, titulo, status: 'Passou' }],
        },
      ],
    }),
  ),
  fileName: 'backup.json',
});

admin.descreverAdmin('Administradora: regras da restauração', () => {
  let nome;

  beforeEach(() => {
    nome = admin.nomeDeTeste();
    admin.entrarComoAdmin();
  });

  afterEach(() => admin.apagarRelatorios(nome));

  it('Não grava nada quando a restauração é cancelada', () => {
    admin.visitarInicio();
    const confirmar = cy.stub().as('confirmar').returns(false);
    cy.on('window:confirm', confirmar);
    cy.get('#restore-file').selectFile(backupCom(`cy-${Date.now()}`, nome, 'Caso'), {
      force: true,
    });

    cy.get('@confirmar').should('have.been.calledOnce');
    admin.relatoriosComNome(nome).should('have.length', 0);
  });

  it('Substitui o que já existe, sem duplicar', () => {
    admin.criarRelatorio(nome).then((id) => {
      cy.request('PUT', `/api/projects/${id}/cases/caso-1`, {
        id: 'caso-1',
        criado: 1,
        titulo: 'Versão atual',
        status: 'Falhou',
      });
      admin.visitarInicio();
      cy.intercept('PUT', '/api/projects/*/cases/*').as('gravar');
      cy.get('#restore-file').selectFile(backupCom(id, nome, 'Versão do backup'), {
        force: true,
      });
      cy.wait('@gravar');

      admin.casosDoRelatorio(id).should((casos) => {
        expect(casos).to.have.length(1);
        expect(casos[0].titulo).to.eq('Versão do backup');
      });
      admin.relatoriosComNome(nome).should('have.length', 1);
    });
  });
});
