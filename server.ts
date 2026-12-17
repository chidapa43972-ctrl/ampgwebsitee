import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import dotenv from 'dotenv';
import { INITIAL_CMS_DATA } from './src/constants/cmsSeed.ts';
import type { CmsDatabase } from './src/types/cms.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface StoredAuth {
  salt: string;
  hash: string;
  createdAt: string;
}

interface ServerStore {
  cms: CmsDatabase;
  adminAuth: StoredAuth | null;
}

function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function readStore(): ServerStore {
  try {
    ensureDirectories();
    if (!fs.existsSync(STORE_PATH)) {
      const initial: ServerStore = {
        cms: structuredClone(INITIAL_CMS_DATA),
        adminAuth: null,
      };
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ServerStore>;
    const cms = parsed.cms
      ? {
          ...structuredClone(INITIAL_CMS_DATA),
          ...parsed.cms,
          songs: parsed.cms.songs ?? structuredClone(INITIAL_CMS_DATA.songs),
        }
      : structuredClone(INITIAL_CMS_DATA);
    return {
      cms,
      adminAuth: parsed.adminAuth ?? null,
    };
  } catch {
    const fallback: ServerStore = {
      cms: structuredClone(INITIAL_CMS_DATA),
      adminAuth: null,
    };
    return fallback;
  }
}

function writeStore(store: ServerStore) {
  ensureDirectories();
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function hashPasswordScrypt(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = crypto.createHash('sha256').update(a).digest();
  const bufB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyStoredPassword(password: string, auth: StoredAuth): boolean {
  const derived = crypto.scryptSync(password, auth.salt, 64);
  const expected = Buffer.from(auth.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signToken(payload: { role: 'admin'; iat: number; exp: number }): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  if (!timingSafeEqualStr(sig, expectedSig)) return false;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return payload.role === 'admin' && typeof payload.exp === 'number' && payload.exp > Date.now();
  } catch {
    return false;
  }
}

function sanitizePublicCms(cms: CmsDatabase): CmsDatabase {
  return {
    profiles: cms.profiles
      .filter((p) => p.status === 'published')
      .sort((a, b) => a.orderIndex - b.orderIndex),
    news: cms.news
      .filter((n) => n.status === 'published')
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    schedules: cms.schedules
      .filter((s) => s.status === 'published')
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate)),
    hashtags: cms.hashtags.filter((h) => h.status === 'published'),
    achievements: cms.achievements
      .filter((a) => a.status === 'published')
      .sort((a, b) => b.year.localeCompare(a.year)),
    events: cms.events.filter((e) => e.status === 'published'),
    venues: cms.venues,
    seatingSections: cms.seatingSections,
    galleries: cms.galleries
      .filter((g) => g.status === 'published')
      .sort((a, b) => b.takenAt.localeCompare(a.takenAt)),
    songs: (cms.songs || []).filter((s) => s.status === 'published'),
    translations: cms.translations,
    settings: cms.settings,
  };
}

const ALLOWED_COLLECTIONS = new Set<keyof CmsDatabase>([
  'profiles',
  'news',
  'schedules',
  'hashtags',
  'achievements',
  'events',
  'venues',
  'seatingSections',
  'galleries',
  'songs',
  'translations',
  'settings',
]);

async function startServer() {
  ensureDirectories();
  const app = express();

  app.use(express.json({ limit: '6mb' }));
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Public published data endpoint
  app.get('/api/public', (_req, res) => {
    const store = readStore();
    res.json({
      data: sanitizePublicCms(store.cms),
      mode: 'local-preview',
    });
  });

  // Admin auth status
  app.get('/api/admin/auth-status', (_req, res) => {
    const store = readStore();
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const envManaged = envPasscode.length > 0;
    const setupRequired = !envManaged && !store.adminAuth;
    res.json({ setupRequired, envManaged });
  });

  // First-run admin password claim (only when ADMIN_PASSCODE is unset and unclaimed)
  app.post('/api/admin/setup', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      res.status(409).json({ error: 'Admin passcode is managed via server environment.' });
      return;
    }

    const store = readStore();
    if (store.adminAuth) {
      res.status(409).json({ error: 'Admin password has already been claimed.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasswordScrypt(password, salt);
    store.adminAuth = {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };
    writeStore(store);

    const token = signToken({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });
    res.json({ token });
  });

  // Admin login
  app.post('/api/admin/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }

    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const store = readStore();

    let authorized = false;
    if (envPasscode.length > 0) {
      authorized = timingSafeEqualStr(password, envPasscode);
    } else if (store.adminAuth) {
      authorized = verifyStoredPassword(password, store.adminAuth);
    } else {
      res.status(409).json({ error: 'Admin setup required before login.' });
      return;
    }

    if (!authorized) {
      res.status(401).json({ error: 'Invalid admin credentials.' });
      return;
    }

    const token = signToken({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });
    res.json({ token });
  });

  // Auth middleware for protected /api/admin/* endpoints
  const requireAdmin: express.RequestHandler = (req, res, next) => {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const token = header.slice('Bearer '.length).trim();
    if (!verifyToken(token)) {
      res.status(401).json({ error: 'Session expired or invalid.' });
      return;
    }
    next();
  };

  // Change stored admin password while signed in
  app.post('/api/admin/change-password', requireAdmin, (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      res.status(409).json({ error: 'Admin passcode is managed via server environment.' });
      return;
    }

    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword.trim() : '';
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword.trim() : '';

    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be between 8 and 128 characters long.' });
      return;
    }

    const store = readStore();
    if (store.adminAuth) {
      if (!currentPassword || !verifyStoredPassword(currentPassword, store.adminAuth)) {
        res.status(401).json({ error: 'Current password is incorrect.' });
        return;
      }
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasswordScrypt(newPassword, salt);
    store.adminAuth = {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };
    writeStore(store);
    res.json({ ok: true });
  });

  // Full admin dataset (includes drafts)
  app.get('/api/admin/data', requireAdmin, (_req, res) => {
    const store = readStore();
    res.json({ data: store.cms });
  });

  // Update a specific collection or settings
  app.put('/api/admin/collection/:key', requireAdmin, (req, res) => {
    const key = req.params.key as keyof CmsDatabase;
    if (!ALLOWED_COLLECTIONS.has(key)) {
      res.status(400).json({ error: 'Unsupported collection key.' });
      return;
    }
    const payload = req.body?.value;
    if (payload === undefined || payload === null) {
      res.status(400).json({ error: 'Missing value payload.' });
      return;
    }
    if (key === 'settings' && (typeof payload !== 'object' || Array.isArray(payload))) {
      res.status(400).json({ error: 'Settings payload must be an object.' });
      return;
    }
    if (key !== 'settings' && !Array.isArray(payload)) {
      res.status(400).json({ error: 'Collection payload must be an array.' });
      return;
    }

    const store = readStore();
    (store.cms as unknown as Record<string, unknown>)[key] = payload;
    writeStore(store);
    res.json({ data: store.cms });
  });

  // Reset store to initial seeded data
  app.post('/api/admin/reset-seed', requireAdmin, (_req, res) => {
    const store = readStore();
    store.cms = structuredClone(INITIAL_CMS_DATA);
    writeStore(store);
    res.json({ data: store.cms });
  });

  // Secure image upload endpoint
  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType : '';
    const dataBase64 = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64 : '';

    const extMap: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
    };

    const ext = extMap[mimeType];
    if (!ext) {
      res.status(400).json({ error: 'Only JPEG, PNG, and WebP images are permitted.' });
      return;
    }

    const cleanBase64 = dataBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.length === 0 || buffer.length > 3 * 1024 * 1024) {
      res.status(400).json({ error: 'Image size must be between 1 byte and 3 MB.' });
      return;
    }

    const safeFileName = `${crypto.randomUUID()}${ext}`;
    const resolvedTarget = path.resolve(UPLOADS_DIR, safeFileName);
    if (!resolvedTarget.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }

    fs.writeFileSync(resolvedTarget, buffer);
    res.json({ url: `/uploads/${safeFileName}` });
  });

  const httpServer = http.createServer(app);

  // Mount Vite in dev or serve static dist in production
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if ("document" in globalThis) {
  document.querySelectorAll("style[data-vite-dev-id]").forEach((el) => {
    sheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
}
let lastInsertedStyle;
function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement("afterend", style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
function removeStyle(id) {
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id="' + CSS.escape(id) + '"]').forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
function injectQuery(url, queryToInject) {
  if (url[0] !== "." && url[0] !== "/") return url;
  const pathname = url.replace(/[?#].*$/, "");
  const { search, hash } = new URL(url, "http://vite.dev");
  return pathname + "?" + queryToInject + (search ? "&" + search.slice(1) : "") + (hash || "");
}
class ErrorOverlay extends HTMLElement {}
export { ErrorOverlay, createHotContext, injectQuery, removeStyle, updateStyle };
`);
    });

    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`almond progress server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup error:', err);
  process.exit(1);
});
