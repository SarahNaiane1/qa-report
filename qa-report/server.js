require('dotenv').config();

const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');
const crypto = require('crypto');
const evidencias = require('./demo-evidencias');

const app = express();
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';
const authUser = process.env.AUTH_USER || '';
const authPassword = process.env.AUTH_PASSWORD || '';
const demoUser = process.env.DEMO_USER || '';
const demoPassword = process.env.DEMO_PASSWORD || '';
const sessionCookie = 'qa_report_session';
const sessionLifetime = 8 * 60 * 60 * 1000;
const sessions = new Map();
const loginAttempts = new Map();
const passwordSalt = crypto.randomBytes(16);
const passwordHash = authPassword ? crypto.scryptSync(authPassword, passwordSalt, 64) : null;
const demoProject = {
  id: '00000000-0000-4000-8000-000000000001',
  proj: { nome: 'Loja virtual (demonstração)', versao: 'Sprint 12', amb: 'Homologação', resp: 'Equipe QA' }
};
const demoCases = [
  {
    id: '00000000-0000-4000-8000-000000000011',
    projectId: demoProject.id,
    criado: Date.now() - 3 * 86400000,
    titulo: 'Login com credenciais válidas',
    modulo: 'Autenticação',
    tipo: 'E2E',
    prio: 'Alta',
    status: 'Passou',
    pre: 'Usuário cadastrado e ativo',
    passos: '1. Acessar a página de login\n2. Informar credenciais válidas\n3. Clicar em Entrar',
    esperado: 'Usuário é levado ao dashboard',
    obtido: 'Usuário foi levado ao dashboard',
    bug: '',
    img: evidencias.loginOk,
    exec: Date.now() - 2 * 86400000
  },
  {
    id: '00000000-0000-4000-8000-000000000012',
    projectId: demoProject.id,
    criado: Date.now() - 2 * 86400000,
    titulo: 'Login com senha incorreta',
    modulo: 'Autenticação',
    tipo: 'E2E',
    prio: 'Alta',
    status: 'Falhou',
    pre: 'Usuário cadastrado e ativo',
    passos: '1. Acessar a página de login\n2. Informar uma senha inválida\n3. Clicar em Entrar',
    esperado: 'Exibir mensagem de credenciais inválidas',
    obtido: 'A tela permaneceu carregando',
    bug: 'A tela fica em loading infinito',
    img: evidencias.loginErro,
    exec: Date.now() - 86400000
  },
  {
    id: '00000000-0000-4000-8000-000000000013',
    projectId: demoProject.id,
    criado: Date.now() - 86400000,
    titulo: 'Cálculo do frete',
    modulo: 'Checkout',
    tipo: 'Unitário',
    prio: 'Média',
    status: 'Não executado',
    pre: 'Produto no carrinho',
    passos: '1. Abrir o carrinho\n2. Informar um CEP válido\n3. Clicar em Calcular',
    esperado: 'Exibir o valor do frete',
    obtido: 'Aguardando execução',
    bug: '',
    img: evidencias.frete,
    exec: 0
  }
];
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'qa_report',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'qa_report',
  allowPublicKeyRetrieval: true,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 3),
  charset: 'utf8mb4'
});

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('X-Frame-Options', 'DENY');
  res.set('Referrer-Policy', 'no-referrer');
  if (req.path.startsWith('/api/')) res.set('Cache-Control', 'no-store');
  next();
});
app.use(express.json({ limit: '8mb' }));

function cookieOptions(maxAge) {
  const secure = process.env.COOKIE_SECURE === 'true' ? '; Secure' : '';
  return `Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

function readSession(req) {
  const token = (req.headers.cookie || '')
    .split(';')
    .map(part => part.trim())
    .find(part => part.startsWith(sessionCookie + '='))
    ?.slice(sessionCookie.length + 1);
  if (!token) return null;
  const session = sessions.get(token);
  if (!session || session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  return session;
}

function requireAuth(req, res, next) {
  if (!readSession(req)) return res.status(401).json({ error: 'Faça login para continuar.' });
  next();
}

function requireWriteAccess(req, res, next) {
  if (readSession(req)?.role === 'demo') {
    return res.status(403).json({ error: 'A demonstração é somente para visualização.' });
  }
  next();
}

function getClientKey(req) {
  // No Render, o Cloudflare informa o IP de quem acessa; localmente vale o da conexão
  return req.get('cf-connecting-ip') || req.socket.remoteAddress || 'local';
}

app.get('/api/auth/session', (req, res) => {
  const session = readSession(req);
  res.json({ authenticated: Boolean(session), role: session?.role || null });
});

app.get('/api/auth/demo-info', (_req, res) => {
  res.json({ username: demoUser, password: demoPassword });
});

app.post('/api/auth/login', (req, res) => {
  const now = Date.now();
  const key = getClientKey(req);
  const { username, password } = req.body || {};
  const administrativeAttempt = typeof username === 'string' && username === authUser;
  let attempt = administrativeAttempt ? loginAttempts.get(key) : null;
  if (attempt && now - attempt.lastAttempt >= 15 * 60 * 1000) {
    loginAttempts.delete(key);
    attempt = null;
  }
  if (attempt?.blockedUntil > now) {
    res.set('Retry-After', String(Math.ceil((attempt.blockedUntil - now) / 1000)));
    return res.status(429).json({ error: 'Muitas tentativas. Aguarde 15 minutos e tente novamente.' });
  }

  const validInput = typeof username === 'string' && username.length <= 100 &&
    typeof password === 'string' && password.length <= 256;
  const adminLogin = validInput && username === authUser && passwordHash &&
    crypto.timingSafeEqual(crypto.scryptSync(password, passwordSalt, 64), passwordHash);
  const demoLogin = validInput && username === demoUser && password === demoPassword;
  if (!adminLogin && !demoLogin) {
    if (administrativeAttempt) {
      const failures = (attempt?.failures || 0) + 1;
      loginAttempts.set(key, {
        failures,
        blockedUntil: failures >= 5 ? now + 15 * 60 * 1000 : 0,
        lastAttempt: now
      });
    }
    return res.status(401).json({ error: 'Usuário ou senha inválidos.' });
  }

  if (adminLogin) loginAttempts.delete(key);
  const token = crypto.randomBytes(32).toString('base64url');
  sessions.set(token, { expiresAt: now + sessionLifetime, role: demoLogin ? 'demo' : 'admin' });
  res.set('Set-Cookie', `${sessionCookie}=${token}; ${cookieOptions(sessionLifetime / 1000)}`);
  res.sendStatus(204);
});

app.post('/api/auth/logout', (req, res) => {
  const token = (req.headers.cookie || '')
    .split(';')
    .map(part => part.trim())
    .find(part => part.startsWith(sessionCookie + '='))
    ?.slice(sessionCookie.length + 1);
  if (token) sessions.delete(token);
  res.set('Set-Cookie', `${sessionCookie}=; ${cookieOptions(0)}`);
  res.sendStatus(204);
});

app.use('/api', requireAuth);

function projectFromRow(row) {
  return {
    id: row.id,
    proj: {
      nome: row.name,
      versao: row.version,
      amb: row.environment,
      resp: row.owner
    }
  };
}

function caseFromRow(row) {
  return {
    id: row.id,
    projectId: row.project_id,
    criado: Number(row.created_at),
    titulo: row.title,
    modulo: row.module,
    tipo: row.test_type,
    prio: row.priority,
    status: row.status,
    pre: row.preconditions,
    passos: row.steps,
    esperado: row.expected,
    obtido: row.actual,
    bug: row.bug,
    img: row.image,
    exec: Number(row.executed_at)
  };
}

app.get('/api/projects', async (req, res, next) => {
  if (readSession(req)?.role === 'demo') return res.json([demoProject]);
  try {
    const [rows] = await pool.query('SELECT * FROM projects ORDER BY name, id');
    res.json(rows.map(projectFromRow));
  } catch (error) {
    next(error);
  }
});

app.post('/api/projects', requireWriteAccess, async (req, res, next) => {
  try {
    const { id, proj = {} } = req.body;
    if (typeof id !== 'string' || !id || typeof proj !== 'object' || proj === null) {
      return res.status(400).json({ error: 'Dados do projeto inválidos.' });
    }
    await pool.execute(
      'INSERT INTO projects (id, name, version, environment, owner) VALUES (?, ?, ?, ?, ?)',
      [id, proj.nome || '', proj.versao || '', proj.amb || '', proj.resp || '']
    );
    res.status(201).json({ id, proj });
  } catch (error) {
    next(error);
  }
});

app.put('/api/projects/:projectId', requireWriteAccess, async (req, res, next) => {
  try {
    const { proj = {} } = req.body;
    if (typeof proj !== 'object' || proj === null) {
      return res.status(400).json({ error: 'Dados do projeto inválidos.' });
    }
    const [rows] = await pool.execute('SELECT id FROM projects WHERE id = ?', [req.params.projectId]);
    if (!rows.length) return res.status(404).json({ error: 'Projeto não encontrado.' });
    await pool.execute(
      'UPDATE projects SET name = ?, version = ?, environment = ?, owner = ? WHERE id = ?',
      [proj.nome || '', proj.versao || '', proj.amb || '', proj.resp || '', req.params.projectId]
    );
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/projects/:projectId', requireWriteAccess, async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM projects WHERE id = ?', [req.params.projectId]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Projeto não encontrado.' });
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});

app.get('/api/projects/:projectId/cases', async (req, res, next) => {
  if (readSession(req)?.role === 'demo') {
    return res.json(req.params.projectId === demoProject.id ? demoCases : []);
  }
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM test_cases WHERE project_id = ? ORDER BY created_at, id',
      [req.params.projectId]
    );
    res.json(rows.map(caseFromRow));
  } catch (error) {
    next(error);
  }
});

app.put('/api/projects/:projectId/cases/:caseId', requireWriteAccess, async (req, res, next) => {
  try {
    const c = req.body;
    if (typeof c !== 'object' || c === null || c.id !== req.params.caseId ||
        typeof c.titulo !== 'string' || !c.titulo.trim()) {
      return res.status(400).json({ error: 'Dados do caso de teste inválidos.' });
    }
    await pool.execute(
      `INSERT INTO test_cases
        (project_id, id, created_at, title, module, test_type, priority, status,
         preconditions, steps, expected, actual, bug, image, executed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         created_at = VALUES(created_at), title = VALUES(title), module = VALUES(module),
         test_type = VALUES(test_type), priority = VALUES(priority), status = VALUES(status),
         preconditions = VALUES(preconditions), steps = VALUES(steps), expected = VALUES(expected),
         actual = VALUES(actual), bug = VALUES(bug), image = VALUES(image),
         executed_at = VALUES(executed_at)`,
      [
        req.params.projectId, c.id, c.criado || Date.now(), c.titulo, c.modulo || '',
        c.tipo || '', c.prio || '', c.status || '', c.pre || '', c.passos || '',
        c.esperado || '', c.obtido || '', c.bug || '', c.img || '', c.exec || 0
      ]
    );
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/projects/:projectId/cases/:caseId', requireWriteAccess, async (req, res, next) => {
  try {
    await pool.execute(
      'DELETE FROM test_cases WHERE project_id = ? AND id = ?',
      [req.params.projectId, req.params.caseId]
    );
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});

app.get('/login', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.sendFile(path.join(__dirname, 'login.html'));
});
app.get(['/', '/index.html'], (req, res, next) => {
  if (!readSession(req)) return res.redirect('/login');
  res.set('Cache-Control', 'no-store');
  res.sendFile(path.join(__dirname, 'index.html'), error => {
    if (error) next(error);
  });
});
app.use((_req, res) => res.sendStatus(404));
app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Erro no servidor ou na conexão com o MySQL.' });
});

async function start() {
  if (!authUser || !authPassword || !demoUser || !demoPassword) {
    throw new Error('Defina AUTH_USER, AUTH_PASSWORD, DEMO_USER e DEMO_PASSWORD no arquivo .env.');
  }
  if (authUser === demoUser) {
    throw new Error('AUTH_USER e DEMO_USER precisam ser diferentes.');
  }
  setInterval(() => {
    const now = Date.now();
    for (const [token, session] of sessions) {
      if (session.expiresAt <= now) sessions.delete(token);
    }
    for (const [key, attempt] of loginAttempts) {
      if (now - attempt.lastAttempt >= 15 * 60 * 1000) loginAttempts.delete(key);
    }
  }, 15 * 60 * 1000).unref();
  app.listen(port, host, () => {
    console.log(`QA Report disponível em http://${host}:${port}`);
  });
  pool.query('SELECT 1')
    .then(() => console.log('Conectado ao MySQL.'))
    .catch(error => console.error('Sem conexão com o MySQL:', error.code, error.message));
}

start().catch(error => {
  console.error('Não foi possível iniciar o servidor:', error.message);
  process.exitCode = 1;
});