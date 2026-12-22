// Apoio dos testes de administradora.
// Eles criam e apagam dados, por isso só rodam com o sistema no seu computador.
export const local = /^https?:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/.test(
  Cypress.config('baseUrl'),
);
export const descreverAdmin = local ? describe : describe.skip;

// Identificador único, para os testes nunca mexerem em relatórios que já existem
export const nomeDeTeste = () => `CY teste ${Date.now()}-${Cypress._.random(1000, 9999)}`;

const url = (id) => `/api/projects/${encodeURIComponent(id)}`;

export function credenciais() {
  return cy.env(['ADMIN_USER', 'ADMIN_PASSWORD']).then((env) => {
    if (!env.ADMIN_USER || !env.ADMIN_PASSWORD)
      throw new Error('Crie o arquivo cypress.env.json (veja cypress.env.example.json).');
    return cy.wrap(env, { log: false });
  });
}

export function entrarComoAdmin() {
  credenciais().then(({ ADMIN_USER, ADMIN_PASSWORD }) => {
    cy.request({
      method: 'POST',
      url: '/api/auth/login',
      body: { username: ADMIN_USER, password: ADMIN_PASSWORD },
      log: false,
    });
  });
}

export function visitarInicio() {
  cy.visit('/');
  cy.contains('Selecione um relatório para abrir.').should('be.visible');
}

export function criarRelatorio(nome) {
  const id = `cy-${Date.now()}-${Cypress._.random(100000)}`;
  cy.request('POST', '/api/projects', { id, proj: { nome, versao: '', amb: '', resp: '' } });
  return cy.wrap(id);
}

export function criarCaso(relatorioId, titulo, extra = {}) {
  const id = `cy-caso-${Date.now()}-${Cypress._.random(100000)}`;
  cy.request('PUT', `${url(relatorioId)}/cases/${id}`, {
    id,
    criado: Date.now(),
    titulo,
    modulo: 'Cypress',
    tipo: 'E2E',
    prio: 'Média',
    status: 'Não executado',
    ...extra,
  });
}

export function casosDoRelatorio(relatorioId) {
  return cy.request(`${url(relatorioId)}/cases`).its('body');
}

export function relatoriosComNome(nome) {
  return cy
    .request('/api/projects')
    .then(({ body }) => body.filter((r) => r.proj.nome === nome));
}

export function apagarRelatorios(nome) {
  relatoriosComNome(nome).then((lista) =>
    lista.forEach((r) => cy.request({ method: 'DELETE', url: url(r.id) })),
  );
}

export function abrirRelatorio(nome) {
  cy.contains('.report-card', nome).contains('button', 'Abrir relatório').click();
  cy.get('#report-detail').should('be.visible');
}
