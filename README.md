# QA Report

Sistema web para registrar casos de teste, acompanhar a execução, anexar evidências e gerar relatórios de QA.

**Acesse:** <https://qa-report-pc39.onrender.com/login>

> Hospedado em plano gratuito: o primeiro acesso pode levar cerca de 1 minuto.
> Para conhecer o sistema, clique em **Entrar como visitante**.

## Funcionalidades

- Vários relatórios, cada um com projeto, versão/sprint, ambiente e responsável
- Casos de teste com pré-condições, passos, resultado esperado, resultado obtido, bug e evidência em imagem
- Tipos de teste (E2E, Integração e Unitário) e prioridades (Alta, Média e Baixa)
- Busca e filtro por status
- Indicadores, gráfico de resultados e pirâmide de testes
- Importação de resultados de testes automatizados
- Exportação em PDF e Excel
- Backup e restauração dos dados em arquivo JSON
- Acesso de demonstração somente para leitura

## Status dos casos

| Status | Quando usar | Conta como executado |
|---|---|---|
| Passou | O resultado foi o esperado | Sim |
| Falhou | O resultado foi diferente do esperado | Sim |
| Em correção | O defeito foi encontrado e está sendo corrigido | Sim |
| Em reteste | O bug foi corrigido e precisa ser testado de novo | Não |
| Bloqueado | Não foi possível concluir o teste | Sim |
| Não executado | Ainda não foi testado | Não |
| Não se aplica | Não vale para a versão ou ambiente | Não |

### Como os indicadores são calculados

- **Total de casos:** todos os casos do relatório.
- **Executados:** casos executados sobre o total, sem contar os "Não se aplica".
- **Aprovados:** casos "Passou" sobre o total, sem contar os "Não se aplica".
- **Falhas:** somente os casos com status "Falhou".

## Perfis de acesso

| Perfil | O que pode fazer |
|---|---|
| Administrador | Criar, editar, excluir, importar, exportar e restaurar backup |
| Visitante | Consultar exemplos fictícios, exportar e baixar o backup dos exemplos. Os botões de alteração ficam desabilitados |

Usuário de demonstração: `visitante` / `qa-demo-publico`.

## Importação de resultados

Disponível para o administrador, dentro de um relatório, no botão **Importar resultados**.

| Ferramenta | Formato | Como gerar |
|---|---|---|
| Playwright | JSON | `npx playwright test --reporter=json > resultado.json` |
| Cypress (com `mochawesome`) | JSON | `npx cypress run --reporter mochawesome --reporter-options html=false,json=true,overwrite=false` |
| Robot Framework | XML | Use o `output.xml` gerado pela execução |
| Outras ferramentas | XML JUnit | Exemplo com pytest: `pytest --junitxml=resultado.xml` |

Um caso com o mesmo nome e módulo de outro já existente é atualizado, sem duplicar.

## Backup

Na tela **Relatórios**, use **Baixar backup** para salvar todos os relatórios e casos em um arquivo JSON e **Restaurar backup** para recuperá-los. A restauração não apaga nada, mas substitui os itens que já existem.

O arquivo contém os dados e as evidências: não envie para o repositório.

## Tecnologias

- **Back-end:** Node.js, Express e mysql2
- **Front-end:** HTML, CSS e JavaScript
- **Banco de dados:** MySQL
- **Testes:** Cypress
- **Exportação:** ExcelJS, jsPDF e jsPDF-AutoTable (carregadas do cdnjs)

## Estrutura do projeto

```text
qa-report/
├── qa-report/       Aplicação web
│   ├── index.html
│   ├── login.html
│   ├── server.js
│   ├── demo-evidencias.js
│   ├── schema.sql
│   ├── package.json
│   └── .env.example
└── testes-cypress/  Testes automatizados E2E (Cypress)
```

## Como executar localmente

Pré-requisitos: Node.js e MySQL. A conta visitante funciona mesmo sem o MySQL.

1. Clone o repositório e entre na pasta:

   ```sh
   git clone https://github.com/SarahNaiane1/qa-report.git
   cd qa-report/qa-report
   ```

2. Crie o banco e as tabelas:

   ```sh
   mysql -u root -p < schema.sql
   ```

3. Crie o usuário da aplicação no MySQL, trocando `SENHA_FORTE`:

   ```sql
   CREATE USER 'qa_report'@'localhost' IDENTIFIED BY 'SENHA_FORTE';
   GRANT SELECT, INSERT, UPDATE, DELETE ON qa_report.* TO 'qa_report'@'localhost';
   ```

4. Copie `.env.example` para `.env` e preencha as senhas.

5. Instale e inicie:

   ```sh
   npm install
   npm start
   ```

6. Abra <http://127.0.0.1:3000>.

## Testes automatizados

Os testes E2E ficam em [testes-cypress](./testes-cypress). Para executá-los contra o site publicado:

```sh
cd testes-cypress
npm ci
npm run testar
```

Para executar localmente, configure `cypress.env.json` a partir de `cypress.env.example.json` e use:

```sh
npm run testar:local
```

## Variáveis de ambiente

| Variável | Descrição | Padrão |
|---|---|---|
| `PORT` | Porta do servidor | `3000` |
| `HOST` | Endereço de escuta. Em produção, `0.0.0.0` | `127.0.0.1` |
| `DB_HOST`, `DB_PORT` | Endereço do MySQL | `127.0.0.1`, `3306` |
| `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Acesso ao banco | `qa_report`, vazio, `qa_report` |
| `DB_CONNECTION_LIMIT` | Máximo de conexões com o banco | `3` |
| `AUTH_USER`, `AUTH_PASSWORD` | Conta administrativa (obrigatórias) | |
| `DEMO_USER`, `DEMO_PASSWORD` | Conta visitante (obrigatórias) | |
| `COOKIE_SECURE` | Use `true` em produção com HTTPS | desativado |



## Publicação

- **Aplicação:** Web Service no [Render](https://render.com), branch `main`, Root Directory `qa-report`.
- **Banco de dados:** MySQL no [Filess.io](https://filess.io). Como o banco já vem criado, execute o `schema.sql` sem os comandos `CREATE DATABASE` e `USE`.

## Segurança

- As credenciais do banco ficam apenas no servidor.
- A sessão expira em 8 horas e também é encerrada quando o servidor reinicia.
- Após 5 tentativas erradas, o login administrativo é bloqueado por 15 minutos.
- A conta visitante não acessa os dados do banco e não permite alterações.

## Limitações conhecidas

- Há uma única conta administrativa.
- No plano gratuito, o servidor é desligado após 15 minutos sem acessos.

## Autora

[SarahNaiane1](https://github.com/SarahNaiane1)