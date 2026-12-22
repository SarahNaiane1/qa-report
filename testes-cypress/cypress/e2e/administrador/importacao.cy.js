import * as admin from '../../support/admin';

const junit = `<?xml version="1.0"?>
<testsuites><testsuite name="Login">
  <testcase name="Entra com senha correta" classname="Login"/>
  <testcase name="Bloqueia senha errada" classname="Login">
    <failure message="esperava erro">detalhe da falha</failure>
  </testcase>
</testsuite></testsuites>`;

const playwright = JSON.stringify({
  suites: [
    {
      title: 'carrinho.spec.ts',
      specs: [
        {
          title: 'adiciona produto',
          tests: [{ status: 'expected', results: [{ status: 'passed' }] }],
        },
      ],
    },
  ],
});

const enviar = (fileName, texto) =>
  cy
    .get('#imparq')
    .selectFile({ contents: Cypress.Buffer.from(texto), fileName }, { force: true });

admin.descreverAdmin('Administradora: importação de resultados', () => {
  let nome;
  let relatorio;

  beforeEach(() => {
    nome = admin.nomeDeTeste();
    admin.entrarComoAdmin();
    admin.criarRelatorio(nome).then((id) => (relatorio = id));
    admin.visitarInicio();
    admin.abrirRelatorio(nome);
  });

  afterEach(() => admin.apagarRelatorios(nome));

  it('Importa um XML JUnit', () => {
    enviar('resultado.xml', junit);

    cy.contains('Importação: 2 casos novos, 0 atualizados.').should('be.visible');
    cy.contains('#lista .it', 'Entra com senha correta').find('.st').should('have.text', 'Passou');
    cy.contains('#lista .it', 'Bloqueia senha errada').find('.st').should('have.text', 'Falhou');
    admin.casosDoRelatorio(relatorio).should('have.length', 2);
  });

  it('Atualiza os casos ao importar de novo, sem duplicar', () => {
    enviar('resultado.xml', junit);
    cy.contains('Importação: 2 casos novos, 0 atualizados.').should('be.visible');
    enviar('resultado.xml', junit);

    cy.contains('Importação: 0 casos novos, 2 atualizados.').should('be.visible');
    admin.casosDoRelatorio(relatorio).should('have.length', 2);
  });

  it('Importa um JSON do Playwright', () => {
    enviar('resultado.json', playwright);

    cy.contains('Importação: 1 casos novos, 0 atualizados.').should('be.visible');
    cy.contains('#lista .it', 'adiciona produto').find('.st').should('have.text', 'Passou');
  });

  it('Recusa um arquivo inválido', () => {
    enviar('quebrado.json', '{ isto não é json');

    cy.contains('Arquivo não importado').should('be.visible');
    admin.casosDoRelatorio(relatorio).should('have.length', 0);
  });
});
