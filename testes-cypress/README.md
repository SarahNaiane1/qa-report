# Testes do QA Report (Cypress)
 
52 cenários automatizados de ponta a ponta para o [QA Report](https://qa-report-pc39.onrender.com/login),
um sistema de registro de casos de teste e evidências.
 
| Perfil | Cenários | Onde roda |
|---|---|---|
| Visitante (somente leitura) | 21 | site publicado ou computador |
| Administradora (cria e apaga dados) | 31 | somente no computador |
 
A estratégia, os riscos priorizados e o que ficou de fora estão no [plano de testes](PLANO-DE-TESTES.md).
 
## O que os testes mostram
 
- Fluxo completo pela interface, do login ao resultado registrado
- Permissões por perfil e testes de API
- Simulação de falhas do servidor com `cy.intercept`
- Segurança: HTML não executa, sessão encerrada e bloqueio de senha
- Importação de resultados do Robot Framework, JUnit, Playwright e Cypress
- Dados de teste criados antes de cada cenário e apagados depois
 
## Como executar
 
```sh
npm ci
```
 
### Todos os cenários, no computador
 
1. Na pasta `qa-report` (a do sistema), configure o `.env` e rode `npm start`. De preferência, use um banco de testes.
2. Nesta pasta, copie `cypress.env.example.json` para `cypress.env.json` e preencha com o usuário e a senha de administradora do `.env`. Esse arquivo não vai para o GitHub.
3. Rode:
 
```sh
npm run testar:local
```
 
### Somente visitante, no site publicado
 
```sh
npm run testar
```
 
Os cenários de administradora aparecem como pendentes, para não alterar dados reais.
 
### Interface do Cypress
 
```sh
npm run abrir
```
 
## Visitante (21 cenários)
 
### Login
`cypress/e2e/visitante/autenticação/login.cy.js`
 
- Envia para o login quem não está autenticado
- Entra com o botão "Entrar como visitante"
- Mostra erro com usuário e senha inválidos
- Sai do sistema pelo botão Sair
 
### Segurança da API
`cypress/e2e/visitante/autenticação/api.cy.js`
 
- Recusa quem não fez login
- Impede o visitante de gravar dados
 
### Permissões
`cypress/e2e/visitante/permissoes/visitante.cy.js`
 
- Desabilita criar e restaurar na lista de relatórios
- Desabilita as ações de alteração dentro do relatório
 
### Indicadores e gráficos
`cypress/e2e/visitante/relatorio/indicadores.cy.js`
 
- Calcula os indicadores
- Mostra os três casos no gráfico de resultados
- Soma três casos na pirâmide de testes
 
### Busca e filtro
`cypress/e2e/visitante/relatorio/busca-e-filtro.cy.js`
 
- Filtra por status
- Busca um caso pelo nome
- Combina a busca com o filtro de status
 
### Casos de teste
`cypress/e2e/visitante/relatorio/casos.cy.js`
 
- Mostra os detalhes e a evidência do caso
- Mostra a data de execução só em casos executados
- Volta para a lista de relatórios
 
### Exportação e backup
`cypress/e2e/visitante/exportação/arquivo.cy.js`
 
- Baixa o relatório em PDF
- Baixa o relatório em Excel
- Gera o backup com os três casos
 
### Layout no celular
`cypress/e2e/visitante/layout/celular.cy.js`
 
- Se ajusta à tela de celular
 
## Administradora (31 cenários)
 
### Fluxo completo
`cypress/e2e/administrador/fluxo-completo.cy.js`
 
- Entra pela tela, cria um relatório, registra um resultado e sai
 
### Acesso
`cypress/e2e/administrador/acesso.cy.js`
 
- Vê os botões de alteração habilitados
- Bloqueia depois de 5 senhas erradas, sem afetar outros computadores
 
### Segurança
`cypress/e2e/administrador/seguranca.cy.js`
 
- Mostra código HTML como texto, sem executar
- Recusa na API um caso sem título
- Encerra o acesso de verdade ao sair
 
### Relatórios
`cypress/e2e/administrador/relatorios.cy.js`
 
- Cria um relatório
- Salva os dados do projeto
- Mantém o relatório quando a exclusão é cancelada
- Exclui um relatório depois da confirmação
 
### Casos de teste
`cypress/e2e/administrador/casos.cy.js`
 
- Cadastra um caso de teste
- Não salva um caso sem título
- Anexa uma imagem de evidência
- Edita um caso de teste
- Exclui um caso somente depois da confirmação
- Muda o status e atualiza a porcentagem de aprovados
- Mantém a janela aberta quando o banco não salva
 
### Importação
`cypress/e2e/administrador/importacao.cy.js`
 
- Importa um XML JUnit
- Atualiza os casos ao importar de novo, sem duplicar
- Importa um JSON do Playwright
- Recusa um arquivo inválido
 
### Importação avançada
`cypress/e2e/administrador/importacao-avancada.cy.js`
 
- Importa um XML do Robot Framework
- Importa um JSON do Cypress
- Preserva o status "Em correção" ao importar uma nova falha
 
### Backup
`cypress/e2e/administrador/backup.cy.js`
 
- Recupera um relatório excluído usando o backup
- Recusa um arquivo que não é backup
 
### Regras da restauração
`cypress/e2e/administrador/restauracao.cy.js`
 
- Não grava nada quando a restauração é cancelada
- Substitui o que já existe, sem duplicar
 
### Falhas do sistema
`cypress/e2e/administrador/falhas.cy.js`
 
- Mantém o caso na tela quando a exclusão falha
- Avisa quando não consegue gerar o backup
- Avisa quando o banco não responde ao abrir a tela
 