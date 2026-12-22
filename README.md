
# QA Report

Sistema de relatórios de QA desenvolvido em Node.js com banco de dados MySQL.

Casos de teste, execução, evidências, importação de resultados (Playwright, Cypress, Robot Framework, JUnit) e exportação em PDF, Excel e CSV.

## 🌐 Acesso Online e Infraestrutura (Produção)

**Aplicação no ar:** QA Report: https://qa-report-pc39.onrender.com/

> Hospedado em plano gratuito: o primeiro acesso pode levar cerca de 1 minuto.
> Para conhecer o sistema, clique em **Entrar como visitante**.
* **Servidor / Hospedagem:** [Render](https://render.com) *(Web Service — Root Directory: `qa-report`)*
* **Banco de Dados (MySQL):** [Filess.io](https://filess.io)
* **Variáveis de Ambiente:** Configuradas no painel **Environment** do Render seguindo o modelo `.env.example`, acrescidas de `HOST=0.0.0.0` e `COOKIE_SECURE=true`.

> **Nota:** Por estar hospedado no plano gratuito do Render, o primeiro acesso após 15 minutos de inatividade pode levar cerca de 30 a 50 segundos para iniciar o servidor.

---

Após o login, a tela inicial lista os relatórios existentes e permite abrir ou criar um relatório.

## Executar localmente com MySQL

O painel usa uma API local em Node.js para acessar o MySQL. As credenciais ficam no servidor, nunca no navegador.

1. Instale o MySQL Community Server e o Node.js.
2. Crie o banco e as tabelas:

   ```sh
   mysql -u root -p < schema.sql
   ```

3. Crie um usuário para a aplicação no MySQL. Troque `SENHA_FORTE` por uma senha sua:

   ```sql
   CREATE USER 'qa_report'@'localhost' IDENTIFIED BY 'SENHA_FORTE';
   GRANT SELECT, INSERT, UPDATE, DELETE ON qa_report.* TO 'qa_report'@'localhost';
   ```

4. Copie `.env.example` para `.env` e configure `DB_PASSWORD` com a senha do MySQL. Defina também `AUTH_USER` e uma senha forte em `AUTH_PASSWORD` para sua conta administrativa.
5. Instale as dependências e inicie o painel:

   ```sh
   npm install
   npm start
   ```

6. Abra <http://127.0.0.1:3000>.

## Autenticação e Segurança

O login mostra a conta pública de demonstração configurada em `DEMO_USER` e `DEMO_PASSWORD` (por padrão, `visitante` / `qa-demo-publico`). Essas credenciais são públicas de propósito: use apenas para demonstração. Ela exibe exemplos fictícios, não acessa os dados do MySQL e não permite alterações. Sua conta administrativa usa `AUTH_USER` e `AUTH_PASSWORD`. A sessão expira após 8 horas; use **Sair** para encerrá-la antes. 

O limite de tentativas aplica-se somente à conta administrativa. Se ela bloquear durante o teste local, aguarde 15 minutos ou reinicie o servidor (`Ctrl+C` e depois `npm start`) para limpar o bloqueio em memória.

Por padrão, a aplicação inicia somente no próprio computador (`HOST=127.0.0.1`). Em produção (hospedagem com HTTPS), utiliza-se `HOST=0.0.0.0` e `COOKIE_SECURE=true`. Os exemplos da conta visitante são dados fixos de demonstração.

Se houver dados antigos no `localStorage` do navegador, o painel tenta importá-los automaticamente quando o banco ainda estiver vazio. O navegador guarda apenas qual relatório foi selecionado; casos e projetos ficam no MySQL.

As bibliotecas de PDF e Excel são carregadas do cdnjs, então a exportação precisa de internet.
