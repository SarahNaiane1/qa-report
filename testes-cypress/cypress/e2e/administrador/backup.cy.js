import * as admin from '../../support/admin';

admin.descreverAdmin('Administradora: backup e restauração', () => {
  let nome;

  beforeEach(() => {
    nome = admin.nomeDeTeste();
    admin.entrarComoAdmin();
  });

  afterEach(() => admin.apagarRelatorios(nome));

  it('Recupera um relatório excluído usando o backup', () => {
    admin.criarRelatorio(nome).then((id) => admin.criarCaso(id, 'Caso do backup'));
    admin.visitarInicio();
    cy.get('#backup').click();
    cy.contains('Backup baixado').should('be.visible');

    const hoje = new Date().toISOString().slice(0, 10);
    const arquivo = `${Cypress.config('downloadsFolder')}/qa-report-backup-${hoje}.json`;
    cy.readFile(arquivo).then((backup) => {
      // Restaura só o relatório do teste, sem tocar nos outros
      const meus = backup.relatorios.filter((r) => r.proj.nome === nome);
      expect(meus).to.have.length(1);
      expect(meus[0].casos).to.have.length(1);

      admin.apagarRelatorios(nome);
      cy.reload();
      cy.contains('Selecione um relatório para abrir.').should('be.visible');
      cy.contains('.report-card', nome).should('not.exist');

      cy.get('#restore-file').selectFile(
        {
          contents: Cypress.Buffer.from(JSON.stringify({ ...backup, relatorios: meus })),
          fileName: 'backup.json',
        },
        { force: true },
      );
    });

    cy.contains('.report-card', nome).should('be.visible');
    admin.abrirRelatorio(nome);
    cy.contains('#lista .it', 'Caso do backup').should('be.visible');
  });

  it('Recusa um arquivo que não é backup', () => {
    admin.visitarInicio();
    cy.get('#restore-file').selectFile(
      { contents: Cypress.Buffer.from('{"outra":"coisa"}'), fileName: 'outro.json' },
      { force: true },
    );

    cy.contains('Esse arquivo não é um backup do QA Report.').should('be.visible');
  });
});
