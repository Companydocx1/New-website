import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  clearLoginFailures,
  checkLoginRateLimit,
  countActiveSessions,
  createAdminSession,
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_USERNAME,
  extractBearerToken,
  getAuthorizedAdminEmails,
  getEnvAdminPassword,
  hashPassword,
  isEnvPasswordConfigured,
  isValidAdminIdentifier,
  recordLoginFailure,
  requireAdminAuth,
  revokeAllSessionsExcept,
  revokeSessionToken,
  validateNewPasswordStrength,
  verifyAdminSessionToken,
  verifyGoogleFirebaseIdToken,
  verifyPasswordHash,
  verifyPlaintextConstantTime,
} from './server/auth.ts';
import type { AuthenticatedRequest } from './server/auth.ts';
import {
  readStore,
  sanitizeId,
  validateCategoryPayload,
  validateClientPayload,
  validateEnquiryUpdatePayload,
  validateNewEnquiryPayload,
  validateOfferPayload,
  validateReviewPayload,
  validateServicePayload,
  validateSiteSettingsPayload,
  writeStore,
} from './server/store.ts';
import type { StoredRecord } from './server/store.ts';
import { buildSeedCatalogRecords } from './server/seedCatalog.ts';

function ensureInitialCatalogSeeded(): void {
  const store = readStore();
  if (
    store.catalogSeeded ||
    Object.keys(store.categories).length > 0 ||
    Object.keys(store.services).length > 0
  ) {
    return;
  }
  const { categories, services } = buildSeedCatalogRecords();
  store.categories = categories;
  store.services = services;
  store.catalogSeeded = true;
  writeStore(store);
  console.log(
    `Seeded initial catalog: ${Object.keys(categories).length} categories, ${Object.keys(services).length} services.`,
  );
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const distDir = path.resolve(__dirname, 'dist');
const distIndexFile = path.resolve(distDir, 'index.html');
const IS_PROD =
  process.env.NODE_ENV === 'production' ||
  (process.env.NODE_ENV !== 'development' && fs.existsSync(distIndexFile));

const enquiryRateMap = new Map<string, { count: number; resetAt: number }>();
const ENQUIRY_MAX_PER_WINDOW = 12;
const ENQUIRY_WINDOW_MS = 10 * 60 * 1000;

function allowPublicEnquiry(ipRaw: string | undefined): boolean {
  const ip = (ipRaw || 'unknown').slice(0, 64);
  const now = Date.now();
  const bucket = enquiryRateMap.get(ip);
  if (!bucket || bucket.resetAt <= now) {
    enquiryRateMap.set(ip, { count: 1, resetAt: now + ENQUIRY_WINDOW_MS });
    return true;
  }
  if (bucket.count >= ENQUIRY_MAX_PER_WINDOW) return false;
  bucket.count += 1;
  return true;
}

function asPlainObject(body: unknown): StoredRecord | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  return body as StoredRecord;
}

async function createApp() {
  ensureInitialCatalogSeeded();
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  // Baseline security headers (no X-Frame-Options so embedded previews keep working)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Prevent caching of sensitive auth & admin responses
  app.use(['/api/auth', '/api/admin'], (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    next();
  });

  // Railway / platform health check endpoint
  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      ok: true,
      status: 'healthy',
      mode: IS_PROD ? 'production' : 'development',
    });
  });

  // --- Authentication Endpoints ---
  app.get('/api/auth/status', (_req, res) => {
    const store = readStore();
    const envConfigured = isEnvPasswordConfigured();
    const storeConfigured = Boolean(store.adminCredential?.passwordHash);
    res.json({
      setupRequired: !envConfigured && !storeConfigured,
      envConfigured,
      adminUsername: store.adminCredential?.username || DEFAULT_ADMIN_USERNAME,
      adminEmail: store.adminCredential?.email || DEFAULT_ADMIN_EMAIL,
    });
  });

  let setupInProgress = false;

  app.post('/api/auth/setup', async (req, res) => {
    if (isEnvPasswordConfigured()) {
      res.status(409).json({
        error: 'Administrator password is already managed by server environment configuration.',
      });
      return;
    }
    const existingStore = readStore();
    if (existingStore.adminCredential?.passwordHash) {
      res.status(409).json({
        error: 'Administrator account has already been set up. Please sign in.',
      });
      return;
    }
    if (setupInProgress) {
      res.status(409).json({ error: 'Setup is already in progress. Please wait.' });
      return;
    }

    const body = asPlainObject(req.body);
    if (!body) {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    const usernameRaw = typeof body.username === 'string' ? body.username.trim() : DEFAULT_ADMIN_USERNAME;
    const emailRaw = typeof body.email === 'string' ? body.email.trim().toLowerCase() : DEFAULT_ADMIN_EMAIL;
    const password = typeof body.password === 'string' ? body.password : '';

    if (usernameRaw.length < 3 || usernameRaw.length > 60) {
      res.status(400).json({ error: 'Username must be between 3 and 60 characters.' });
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emailRaw) || emailRaw.length > 160) {
      res.status(400).json({ error: 'Please enter a valid administrator email address.' });
      return;
    }
    const strengthErr = validateNewPasswordStrength(password);
    if (strengthErr) {
      res.status(400).json({ error: strengthErr });
      return;
    }

    setupInProgress = true;
    try {
      const passwordHash = await hashPassword(password);
      // Re-check after async hashing to prevent concurrent claim races
      const freshStore = readStore();
      if (isEnvPasswordConfigured() || freshStore.adminCredential?.passwordHash) {
        res.status(409).json({
          error: 'Administrator account has already been configured. Please sign in.',
        });
        return;
      }
      const nowIso = new Date().toISOString();
      freshStore.adminCredential = {
        username: usernameRaw,
        email: emailRaw,
        role: 'admin',
        passwordHash,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      writeStore(freshStore);
      const { token, session } = createAdminSession({
        username: usernameRaw,
        email: emailRaw,
        authSource: 'store',
      });
      res.status(201).json({
        token,
        session,
        message: 'Administrator password securely hashed and saved.',
      });
    } finally {
      setupInProgress = false;
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const body = asPlainObject(req.body);
    if (!body) {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }
    const identifier = typeof body.identifier === 'string' ? body.identifier.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!identifier || !password) {
      res.status(400).json({ error: 'Enter your username/email and password.' });
      return;
    }

    const limitStatus = checkLoginRateLimit(req, identifier);
    if (!limitStatus.allowed) {
      res.setHeader('Retry-After', String(limitStatus.retryAfterSeconds));
      res.status(429).json({
        error: `Too many failed sign-in attempts. Please wait ${Math.ceil(limitStatus.retryAfterSeconds / 60)} minute(s) before trying again.`,
      });
      return;
    }

    const store = readStore();
    const envPass = getEnvAdminPassword();
    const storedCred = store.adminCredential;

    if (!envPass && !storedCred?.passwordHash) {
      res.status(409).json({
        error: 'Administrator account has not been initialized yet. Complete first-time setup first.',
        code: 'SETUP_REQUIRED',
      });
      return;
    }

    const identifierOk = isValidAdminIdentifier(identifier, storedCred);
    let passwordOk = false;
    let authSource: 'env' | 'store' = 'store';

    if (envPass) {
      // Configured process.env password always overrides any claimed fallback hash
      authSource = 'env';
      passwordOk = identifierOk && verifyPlaintextConstantTime(password, envPass);
    } else if (storedCred?.passwordHash) {
      authSource = 'store';
      passwordOk = await verifyPasswordHash(password, storedCred.passwordHash);
      if (!identifierOk) passwordOk = false;
    }

    if (!passwordOk) {
      recordLoginFailure(req, identifier);
      res.status(401).json({
        error: 'Invalid username/email or password.',
        code: 'INVALID_CREDENTIALS',
      });
      return;
    }

    clearLoginFailures(req, identifier);
    const { token, session } = createAdminSession({
      username: storedCred?.username || DEFAULT_ADMIN_USERNAME,
      email: storedCred?.email || DEFAULT_ADMIN_EMAIL,
      authSource,
    });

    res.status(200).json({ token, session });
  });

  app.post('/api/auth/google', async (req, res) => {
    const body = asPlainObject(req.body);
    const idToken = typeof body?.idToken === 'string' ? body.idToken.trim() : '';
    if (!idToken) {
      res.status(400).json({ error: 'Missing Google sign-in token.' });
      return;
    }

    const limitStatus = checkLoginRateLimit(req, 'google-oauth');
    if (!limitStatus.allowed) {
      res.setHeader('Retry-After', String(limitStatus.retryAfterSeconds));
      res.status(429).json({
        error: `Too many sign-in attempts. Please wait ${Math.ceil(limitStatus.retryAfterSeconds / 60)} minute(s).`,
      });
      return;
    }

    const verification = await verifyGoogleFirebaseIdToken(idToken);
    if (!verification.ok) {
      recordLoginFailure(req, 'google-oauth');
      res.status(verification.status).json({ error: verification.error });
      return;
    }

    const store = readStore();
    const allowedEmails = getAuthorizedAdminEmails(store.adminCredential);
    if (!allowedEmails.has(verification.identity.email)) {
      recordLoginFailure(req, 'google-oauth');
      res.status(403).json({
        error: `The Google account "${verification.identity.email}" is not authorized to access this admin console.`,
      });
      return;
    }

    clearLoginFailures(req, 'google-oauth');
    const { token, session } = createAdminSession({
      username: verification.identity.displayName || verification.identity.email.split('@')[0],
      email: verification.identity.email,
      authSource: 'google',
    });

    res.status(200).json({ token, session });
  });

  app.get('/api/auth/session', (req: AuthenticatedRequest, res) => {
    const token = extractBearerToken(req);
    const session = verifyAdminSessionToken(token);
    if (!session) {
      res.status(401).json({ authenticated: false, error: 'Session invalid or expired.' });
      return;
    }
    res.status(200).json({
      authenticated: true,
      session,
      activeSessions: countActiveSessions(),
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    revokeSessionToken(token);
    res.status(200).json({ ok: true });
  });

  app.post('/api/auth/logout-all', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    const revoked = revokeAllSessionsExcept(req.adminRawToken);
    res.status(200).json({ ok: true, revokedCount: revoked });
  });

  app.post('/api/auth/change-password', requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    const body = asPlainObject(req.body);
    if (!body) {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    if (isEnvPasswordConfigured()) {
      res.status(409).json({
        error: 'Your password is set via the ADMIN_PASSWORD server environment variable. Update it in your hosting Secrets panel.',
      });
      return;
    }

    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    if (!currentPassword) {
      res.status(400).json({ error: 'Enter your current password.' });
      return;
    }
    const strengthErr = validateNewPasswordStrength(newPassword);
    if (strengthErr) {
      res.status(400).json({ error: strengthErr });
      return;
    }
    if (currentPassword === newPassword) {
      res.status(400).json({ error: 'Choose a new password different from your current one.' });
      return;
    }

    const store = readStore();
    if (!store.adminCredential?.passwordHash) {
      res.status(409).json({ error: 'No stored administrator credential found.' });
      return;
    }

    const validCurrent = await verifyPasswordHash(currentPassword, store.adminCredential.passwordHash);
    if (!validCurrent) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    const newHash = await hashPassword(newPassword);
    store.adminCredential = {
      ...store.adminCredential,
      passwordHash: newHash,
      updatedAt: new Date().toISOString(),
    };
    writeStore(store);

    // Revoke all previous sessions and issue a fresh token for the current admin
    revokeAllSessionsExcept(null);
    const { token, session } = createAdminSession({
      username: store.adminCredential.username,
      email: store.adminCredential.email,
      authSource: 'store',
    });

    res.status(200).json({
      ok: true,
      token,
      session,
      message: 'Password updated and all other active sessions signed out.',
    });
  });

  // --- Public Non-PII Data & Enquiry Intake ---
  app.get('/api/public/data', (_req, res) => {
    const store = readStore();
    const publicServices = Object.values(store.services).filter(
      (s) => s.deleted !== true,
    );
    const publicOffers = Object.values(store.offers).filter(
      (o) => o.deleted !== true,
    );
    const publicClients = Object.values(store.clients).filter(
      (c) => c.deleted !== true,
    );
    const publicReviews = Object.values(store.reviews).filter(
      (r) => r.deleted !== true,
    );

    const publicCategories = Object.values(store.categories).sort(
      (a, b) => (Number(a.sortOrder) || 99) - (Number(b.sortOrder) || 99),
    );

    res.status(200).json({
      settings: store.settings,
      categories: publicCategories,
      services: publicServices,
      offers: publicOffers,
      clients: publicClients,
      reviews: publicReviews,
    });
  });

  app.post('/api/public/enquiries', (req, res) => {
    if (!allowPublicEnquiry(req.ip)) {
      res.status(429).json({
        error: 'Too many enquiries submitted recently. Please wait a few minutes or reach us on WhatsApp.',
      });
      return;
    }
    const body = asPlainObject(req.body);
    if (!body) {
      res.status(400).json({ error: 'Invalid enquiry payload.' });
      return;
    }
    const validated = validateNewEnquiryPayload(body, false);
    if ('error' in validated) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const store = readStore();
    store.enquiries[String(validated.id)] = validated;
    writeStore(store);

    // Return the submitted confirmation receipt only (never expose other enquiries)
    res.status(201).json({ enquiry: validated });
  });

  // --- Protected Admin API Routes (Every route strictly requires valid Bearer session) ---
  const adminRouter = express.Router();
  adminRouter.use(requireAdminAuth);

  adminRouter.get('/data', (req: AuthenticatedRequest, res) => {
    const store = readStore();
    const enquiries = Object.values(store.enquiries).sort((a, b) =>
      String(b.submittedAtIso || '').localeCompare(String(a.submittedAtIso || '')),
    );
    res.status(200).json({
      settings: store.settings,
      categories: Object.values(store.categories).sort(
        (a, b) => (Number(a.sortOrder) || 99) - (Number(b.sortOrder) || 99),
      ),
      services: Object.values(store.services),
      offers: Object.values(store.offers),
      clients: Object.values(store.clients),
      reviews: Object.values(store.reviews),
      enquiries,
      activeSessions: countActiveSessions(),
      session: req.adminSession,
    });
  });

  adminRouter.put('/settings', (req, res) => {
    const body = asPlainObject(req.body);
    if (!body) {
      res.status(400).json({ error: 'Invalid settings payload.' });
      return;
    }
    const validated = validateSiteSettingsPayload(body);
    if ('error' in validated) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const store = readStore();
    store.settings = validated;
    writeStore(store);
    res.status(200).json({ settings: validated });
  });

  // Categories CRUD
  adminRouter.put('/categories/:id', (req, res) => {
    const id = sanitizeId(req.params.id);
    const body = asPlainObject(req.body);
    if (!id || !body) {
      res.status(400).json({ error: 'Invalid category request.' });
      return;
    }
    const validated = validateCategoryPayload(body, id);
    if ('error' in validated) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const store = readStore();
    store.categories[id] = validated;
    writeStore(store);
    res.status(200).json({ category: validated });
  });

  adminRouter.delete('/categories/:id', (req, res) => {
    const id = sanitizeId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid category ID.' });
      return;
    }
    const store = readStore();
    delete store.categories[id];
    writeStore(store);
    res.status(200).json({ ok: true, id });
  });

  // Bulk show/hide prices across all services (Admin-only)
  adminRouter.post('/services/bulk-price', (req, res) => {
    const body = asPlainObject(req.body);
    if (!body || typeof body.showPrice !== 'boolean') {
      res.status(400).json({ error: 'Please specify showPrice as true or false.' });
      return;
    }
    const store = readStore();
    const nowIso = new Date().toISOString();
    let updatedCount = 0;
    for (const key of Object.keys(store.services)) {
      const existing = store.services[key];
      if (!existing || existing.deleted === true) continue;
      store.services[key] = {
        ...existing,
        showPrice: body.showPrice,
        updatedAt: nowIso,
      };
      updatedCount += 1;
    }
    writeStore(store);
    res.status(200).json({
      ok: true,
      showPrice: body.showPrice,
      updatedCount,
      services: Object.values(store.services),
    });
  });

  // Services CRUD
  adminRouter.put('/services/:id', (req, res) => {
    const id = sanitizeId(req.params.id);
    const body = asPlainObject(req.body);
    if (!id || !body) {
      res.status(400).json({ error: 'Invalid service request.' });
      return;
    }
    const validated = validateServicePayload(body, id);
    if ('error' in validated) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const store = readStore();
    const prev = store.services[id];
    validated.createdAt = prev?.createdAt || new Date().toISOString();
    store.services[id] = validated;
    writeStore(store);
    res.status(200).json({ service: validated });
  });

  adminRouter.delete('/services/:id', (req, res) => {
    const id = sanitizeId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid service ID.' });
      return;
    }
    const store = readStore();
    delete store.services[id];
    writeStore(store);
    res.status(200).json({ ok: true, id });
  });

  // Offers CRUD
  adminRouter.put('/offers/:id', (req, res) => {
    const id = sanitizeId(req.params.id);
    const body = asPlainObject(req.body);
    if (!id || !body) {
      res.status(400).json({ error: 'Invalid offer request.' });
      return;
    }
    const validated = validateOfferPayload(body, id);
    if ('error' in validated) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const store = readStore();
    const prev = store.offers[id];
    validated.createdAt = prev?.createdAt || new Date().toISOString();
    store.offers[id] = validated;
    writeStore(store);
    res.status(200).json({ offer: validated });
  });

  adminRouter.delete('/offers/:id', (req, res) => {
    const id = sanitizeId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid offer ID.' });
      return;
    }
    const store = readStore();
    delete store.offers[id];
    writeStore(store);
    res.status(200).json({ ok: true, id });
  });

  // Clients CRUD
  adminRouter.put('/clients/:id', (req, res) => {
    const id = sanitizeId(req.params.id);
    const body = asPlainObject(req.body);
    if (!id || !body) {
      res.status(400).json({ error: 'Invalid client request.' });
      return;
    }
    const validated = validateClientPayload(body, id);
    if ('error' in validated) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const store = readStore();
    const prev = store.clients[id];
    validated.createdAt = prev?.createdAt || new Date().toISOString();
    store.clients[id] = validated;
    writeStore(store);
    res.status(200).json({ client: validated });
  });

  adminRouter.delete('/clients/:id', (req, res) => {
    const id = sanitizeId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid client ID.' });
      return;
    }
    const store = readStore();
    delete store.clients[id];
    writeStore(store);
    res.status(200).json({ ok: true, id });
  });

  // Reviews CRUD
  adminRouter.put('/reviews/:id', (req, res) => {
    const id = sanitizeId(req.params.id);
    const body = asPlainObject(req.body);
    if (!id || !body) {
      res.status(400).json({ error: 'Invalid review request.' });
      return;
    }
    const validated = validateReviewPayload(body, id);
    if ('error' in validated) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const store = readStore();
    const prev = store.reviews[id];
    validated.createdAt = prev?.createdAt || new Date().toISOString();
    store.reviews[id] = validated;
    writeStore(store);
    res.status(200).json({ review: validated });
  });

  adminRouter.delete('/reviews/:id', (req, res) => {
    const id = sanitizeId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid review ID.' });
      return;
    }
    const store = readStore();
    delete store.reviews[id];
    writeStore(store);
    res.status(200).json({ ok: true, id });
  });

  // Enquiries Management (Admin-only PII)
  adminRouter.get('/enquiries', (_req, res) => {
    const store = readStore();
    const enquiries = Object.values(store.enquiries).sort((a, b) =>
      String(b.submittedAtIso || '').localeCompare(String(a.submittedAtIso || '')),
    );
    res.status(200).json({ enquiries });
  });

  adminRouter.post('/enquiries', (req, res) => {
    const body = asPlainObject(req.body);
    if (!body) {
      res.status(400).json({ error: 'Invalid enquiry payload.' });
      return;
    }
    const validated = validateNewEnquiryPayload(body, true);
    if ('error' in validated) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const store = readStore();
    store.enquiries[String(validated.id)] = validated;
    writeStore(store);
    res.status(201).json({ enquiry: validated });
  });

  adminRouter.patch('/enquiries/:id', (req, res) => {
    const id = sanitizeId(req.params.id);
    const body = asPlainObject(req.body);
    if (!id || !body) {
      res.status(400).json({ error: 'Invalid enquiry update request.' });
      return;
    }
    const store = readStore();
    const existing = store.enquiries[id];
    if (!existing) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    const validated = validateEnquiryUpdatePayload(body);
    if ('error' in validated) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const updated: StoredRecord = {
      ...existing,
      status: validated.status,
      adminNotes: validated.adminNotes,
      updatedAt: new Date().toISOString(),
    };
    store.enquiries[id] = updated;
    writeStore(store);
    res.status(200).json({ enquiry: updated });
  });

  adminRouter.delete('/enquiries/:id', (req, res) => {
    const id = sanitizeId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid enquiry ID.' });
      return;
    }
    const store = readStore();
    if (!store.enquiries[id]) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    delete store.enquiries[id];
    writeStore(store);
    res.status(200).json({ ok: true, id });
  });

  app.use('/api/admin', adminRouter);

  // Unknown API route safeguard (in both dev & prod)
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Hashed Vite assets can be cached aggressively; HTML should always revalidate
    app.use(
      '/assets',
      express.static(path.resolve(distDir, 'assets'), {
        maxAge: '1y',
        immutable: true,
      }),
    );
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '1h',
      }),
    );

    // SPA fallback for client-side routes (/services/:slug, /admin, /enquiry, etc.)
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      if (fs.existsSync(distIndexFile)) {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(distIndexFile);
      } else {
        res.status(503).send('Production build not found. Run npm run build first.');
      }
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `CompanyDocx server listening on http://0.0.0.0:${PORT} (${IS_PROD ? 'production' : 'development'})`,
    );
  });

  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGTERM', () => {
    console.log('Received SIGTERM. Closing server gracefully...');
    shutdown();
  });
  process.on('SIGINT', () => {
    console.log('Received SIGINT. Closing server gracefully...');
    shutdown();
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
