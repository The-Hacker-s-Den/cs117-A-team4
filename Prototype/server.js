const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 4173;
const ROOT = __dirname;
const DB_DIR = path.join(ROOT, 'db');
const USERS_DB_PATH = path.join(DB_DIR, 'users.json');
const SESSIONS_DB_PATH = path.join(DB_DIR, 'sessions.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password, salt, expectedHash) {
  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

function ensureDbFiles() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(USERS_DB_PATH)) {
    const demo1 = hashPassword('cirqle123');
    const demo2 = hashPassword('cirqle123');
    const seedUsers = [
      {
        id: 'u-demo-student',
        name: 'Zainab Tariq',
        email: 'zainab@seecs.edu.pk',
        cmsId: '589102',
        role: 'student',
        gpaRange: '< 2.0 (Seeking Support)',
        courses: ['CS-117 AoICT', 'MATH-101 Calculus', 'CS-212 OOP'],
        studyStyle: 'Problem-Solving & Discussion',
        salt: demo1.salt,
        passwordHash: demo1.hash,
        createdAt: new Date().toISOString()
      },
      {
        id: 'u-demo-mod',
        name: 'Shaheer Ahmad Mirza',
        email: 'shaheer@seecs.edu.pk',
        cmsId: '586378',
        role: 'moderator',
        gpaRange: '> 3.0 (Can Support Peers)',
        courses: ['CS-117 AoICT', 'CS-212 OOP'],
        studyStyle: 'Structured & Goal-Driven',
        salt: demo2.salt,
        passwordHash: demo2.hash,
        createdAt: new Date().toISOString()
      }
    ];
    fs.writeFileSync(USERS_DB_PATH, JSON.stringify(seedUsers, null, 2), 'utf-8');
  }
  if (!fs.existsSync(SESSIONS_DB_PATH)) {
    fs.writeFileSync(SESSIONS_DB_PATH, JSON.stringify({}, null, 2), 'utf-8');
  }
}

function readJson(filePath, fallback) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return fallback;
  }
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

function sanitizeUser(user) {
  const { salt, passwordHash, ...safe } = user;
  return safe;
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const cookies = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      cookies[k] = v;
    }
  });
  return cookies;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1e6) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
  });
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    ...extraHeaders
  });
  res.end(JSON.stringify(payload));
}

ensureDbFiles();

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  // API Routes
  if (urlPath === '/api/signup' && req.method === 'POST') {
    try {
      const { name, email, cmsId, password, role, gpaRange, courses, studyStyle } = await readBody(req);
      if (!name || !email || !password || password.length < 6) {
        return sendJson(res, 400, { error: 'Name, email, and a password of at least 6 characters are required.' });
      }

      const normalizedEmail = String(email).trim().toLowerCase();
      const users = readJson(USERS_DB_PATH, []);
      if (users.some((u) => u.email === normalizedEmail)) {
        return sendJson(res, 409, { error: 'An account with this email already exists.' });
      }

      const { salt, hash } = hashPassword(String(password));
      const newUser = {
        id: 'u-' + crypto.randomUUID(),
        name: String(name).trim(),
        email: normalizedEmail,
        cmsId: String(cmsId || '000000').trim(),
        role: ['student', 'moderator', 'tutor'].includes(role) ? role : 'student',
        gpaRange: String(gpaRange || '< 2.0 (Seeking Support)'),
        courses: Array.isArray(courses) && courses.length ? courses : ['CS-117 AoICT'],
        studyStyle: String(studyStyle || 'Problem-Solving & Discussion'),
        salt,
        passwordHash: hash,
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      writeJson(USERS_DB_PATH, users);

      const token = crypto.randomBytes(32).toString('hex');
      const sessions = readJson(SESSIONS_DB_PATH, {});
      sessions[token] = { userId: newUser.id, createdAt: Date.now() };
      writeJson(SESSIONS_DB_PATH, sessions);

      return sendJson(
        res,
        201,
        { user: sanitizeUser(newUser) },
        { 'Set-Cookie': `cirqle_session=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=604800` }
      );
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Bad request' });
    }
  }

  if (urlPath === '/api/login' && req.method === 'POST') {
    try {
      const { email, password } = await readBody(req);
      if (!email || !password) {
        return sendJson(res, 400, { error: 'Email and password are required.' });
      }

      const normalizedEmail = String(email).trim().toLowerCase();
      const users = readJson(USERS_DB_PATH, []);
      const user = users.find((u) => u.email === normalizedEmail);
      if (!user || !verifyPassword(String(password), user.salt, user.passwordHash)) {
        return sendJson(res, 401, { error: 'Invalid email or password.' });
      }

      const token = crypto.randomBytes(32).toString('hex');
      const sessions = readJson(SESSIONS_DB_PATH, {});
      sessions[token] = { userId: user.id, createdAt: Date.now() };
      writeJson(SESSIONS_DB_PATH, sessions);

      return sendJson(
        res,
        200,
        { user: sanitizeUser(user) },
        { 'Set-Cookie': `cirqle_session=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=604800` }
      );
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Bad request' });
    }
  }

  if (urlPath === '/api/logout' && req.method === 'POST') {
    const cookies = parseCookies(req);
    if (cookies.cirqle_session) {
      const sessions = readJson(SESSIONS_DB_PATH, {});
      delete sessions[cookies.cirqle_session];
      writeJson(SESSIONS_DB_PATH, sessions);
    }
    return sendJson(
      res,
      200,
      { ok: true },
      { 'Set-Cookie': 'cirqle_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0' }
    );
  }

  if (urlPath === '/api/me' && req.method === 'GET') {
    const cookies = parseCookies(req);
    const token = cookies.cirqle_session;
    if (!token) return sendJson(res, 200, { user: null });

    const sessions = readJson(SESSIONS_DB_PATH, {});
    const sess = sessions[token];
    if (!sess) return sendJson(res, 200, { user: null });

    const users = readJson(USERS_DB_PATH, []);
    const user = users.find((u) => u.id === sess.userId);
    return sendJson(res, 200, { user: user ? sanitizeUser(user) : null });
  }

  // Static files
  let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
  if (!filePath.startsWith(ROOT) || filePath.startsWith(DB_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      filePath = path.join(ROOT, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        res.writeHead(500);
        res.end('Internal Server Error');
        return;
      }
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    });
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Cirqle prototype running at http://127.0.0.1:${PORT}`);
});
