import * as admin from '../../support/admin';

const robot = `<?xml version="1.0"?>
<robot><suite name="Pagamento">
  <test name="Paga com cartao"><status status="PASS"/></test>
  <test name="Paga com boleto"><status status="FAIL">boleto recusado</status></test>
</suite></robot>`;

const cypress = JSON.stringify({
  results: [
    {
      suites: [
        {
          title: 'Carrinho',
          tests: [
            { title: 'remove item', state: 'passed' },
            { title: 'aplica cupom', state: 'failed', err: { message: 'cupom recusado' } },
          ],
        },
      ],
    },
  ],
});

const enviar = (fileName, texto) =>
  cy
    .get('#imparq')
    .selectFile({ contents: Cypress.Buffer.from(texto), fileName }, { force: true });

const conferirStatus = (titulo, status) =>
  cy.contains('#lista .it', titulo).find('.st').should('have.text', status);

admin.descreverAdmin('Administradora: importação avançada', () => {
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

  it('Importa um XML do Robot Framework', () => {
    abrir();
    enviar('output.xml', robot);

    cy.contains('Importação: 2 casos novos, 0 atualizados.').should('be.visible');
    conferirStatus('Paga com cartao', 'Passou');
    conferirStatus('Paga com boleto', 'Falhou');
  });

  it('Importa um JSON do Cypress', () => {
    abrir();
    enviar('mochawesome.json', cypress);

    cy.contains('Importação: 2 casos novos, 0 atualizados.').should('be.visible');
    conferirStatus('remove item', 'Passou');
    conferirStatus('aplica cupom', 'Falhou');
  });

  it('Preserva o status "Em correção" ao importar uma nova falha', () => {
    admin.criarCaso(relatorio, 'Paga com boleto', {
      modulo: 'Pagamento',
      status: 'Em correção',
    });
    abrir();
    enviar('output.xml', robot);

    cy.contains('Importação: 1 casos novos, 1 atualizados.').should('be.visible');
    conferirStatus('Paga com boleto', 'Em correção');
  });
});
