# Plano de testes: QA Report

## Objetivo
Garantir que o registro de resultados seja confiável, que os dados não se percam e que
somente a administradora consiga alterá-los.

## Riscos priorizados

| Risco | Impacto | Como é testado |
|---|---|---|
| Perder dados | Alto | backup, restauração, falha ao salvar e ao excluir |
| Alteração sem permissão | Alto | visitante somente leitura, sessão, bloqueio de senha |
| Indicador errado | Alto | porcentagem de aprovados e status fora da conta |
| Código malicioso em um campo | Alto | HTML exibido como texto |
| Importação incorreta | Médio | Robot, JUnit, Playwright, Cypress e arquivo inválido |
| Uso no celular | Baixo | layout em tela pequena (visitante) |

## Ambientes
- **Visitante:** pode rodar no site publicado, porque não altera dados.
- **Administradora:** roda somente no computador, porque cria e apaga dados.
  O ideal é usar um banco separado para testes.

## Técnicas usadas
- Testes de ponta a ponta pela interface.
- Testes de API (permissão e validação).
- Simulação de falhas com `cy.intercept`.
- Dados criados pela API antes de cada teste e apagados depois.

## Fora do escopo
Desempenho, acessibilidade e outros navegadores ainda não são testados.
