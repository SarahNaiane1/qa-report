describe('Exportação e backup', () => {
  beforeEach(() => {
    cy.abrirRelatorioDemo();
  });

  it('baixa o relatório em PDF', () => {
    cy.get('#pdf').click();
    cy.readFile('cypress/downloads/relatorio-de-testes.pdf', 'binary').should(
      'have.length.greaterThan',
      1000,
    );
  });

  it('baixa o relatório em Excel', () => {
    cy.get('#xls').click();
    cy.readFile('cypress/downloads/casos-de-teste.xlsx', 'binary').should(
      'have.length.greaterThan',
      1000,
    );
  });

  it('gera o backup com os três casos', () => {
    cy.get('#back-reports').click();
    cy.get('#backup').click();
    const hoje = new Date().toISOString().slice(0, 10);
    cy.readFile(`cypress/downloads/qa-report-backup-${hoje}.json`).should((backup) => {
      expect(backup.app).to.eq('qa-report');
      expect(backup.relatorios).to.have.length(1);
      expect(backup.relatorios[0].casos).to.have.length(3);
    });
  });
});