# QA Report

Casos de teste, execução, evidências, importação de resultados (Playwright, Cypress, Robot Framework, JUnit) e exportação em PDF, Excel e CSV.

## Observações
- Não tem build nem backend. O projeto é o `index.html`.
- As bibliotecas de PDF e Excel carregam do cdnjs, então precisa de internet.
- Os dados ficam no localStorage de cada navegador (cerca de 5 MB, e as evidências ocupam espaço). Para dados compartilhados entre pessoas, é preciso um banco (ex.: Supabase ou Firebase).
