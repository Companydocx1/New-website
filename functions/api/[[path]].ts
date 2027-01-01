// Cloudflare Pages Function handling all /api/* routes with KV persistence.
// Mirrors server.ts routes, auth protections, and validation rules so the React
// frontend works identically on Express and Cloudflare Pages.

import firebaseAppletConfig from '../../firebase-applet-config.json';
import {
  constantTimeEqualText,
  hashPasswordPbkdf2,
  validateNewPasswordStrength,
  verifyPasswordPbkdf2,
} from '../_lib/crypto.ts';
import { buildSeedCatalogRecords } from '../_lib/seed.ts';
import {
  allowPublicEnquiry,
  checkLoginRateLimit,
  clearLoginFailures,
  countActiveSessions,
  createAdminSession,
  ensureInitialCatalogSeeded,
  extractBearerToken,
  getAuthorizedAdminEmails,
  getDefaultAdminEmail,
  getDefaultAdminUsername,
  getEnvAdminPassword,
  getRecordMap,
  isEnvPasswordConfigured,
  isValidAdminIdentifier,
  KV_KEYS,
  kvGetJson,
  kvPutJson,
  recordLoginFailure,
  revokeAllSessionsExcept,
  revokeSessionToken,
  sanitizeId,
  validateCategoryPayload,
  validateClientPayload,
  validateEnquiryUpdatePayload,
  validateNewEnquiryPayload,
  validateOfferPayload,
  validateReviewPayload,
  validateServicePayload,
  validateSiteSettingsPayload,
  verifyAdminSessionToken,
} from '../_lib/store.ts';
import type {
  AdminCredentialRecord,
  AdminSessionUser,
  CFContext,
  CFEnv,
  KVNamespace,
  StoredRecord,
} from '../_lib/store.ts';

const MAX_BODY_BYTES = 2 * 1024 * 1024; // 2 MB limit matching Express

function securityHeaders(isSensitive: boolean, extra?: HeadersInit): Headers {
  const headers = new Headers(extra);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (isSensitive) {
    headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    headers.set('Pragma', 'no-cache');
  }
  return headers;
}

function jsonResponse(
  data: unknown,
  status: number,
  isSensitive: boolean,
  extraHeaders?: HeadersInit,
): Response {
  const headers = securityHeaders(isSensitive, extraHeaders);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  return new Response(JSON.stringify(data), { status, headers });
}

function asPlainObject(body: unknown): StoredRecord | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  return body as StoredRecord;
}

async function readJsonBody(
  request: Request,
): Promise<{ ok: true; data: StoredRecord } | { ok: false; status: number; error: string }> {
  const contentLength = Number(request.headers.get('content-length') || '');
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return { ok: false, status: 413, error: 'Request payload is too large (max 2 MB).' };
  }
  try {
    const rawText = await request.text();
    if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
      return { ok: false, status: 413, error: 'Request payload is too large (max 2 MB).' };
    }
    if (!rawText.trim()) {
      return { ok: false, status: 400, error: 'Request body must be valid JSON.' };
    }
    const parsed = JSON.parse(rawText);
    const plain = asPlainObject(parsed);
    if (!plain) {
      return { ok: false, status: 400, error: 'Invalid request payload.' };
    }
    return { ok: true, data: plain };
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON request payload.' };
  }
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

async function verifyGoogleFirebaseIdToken(
  env: CFEnv,
  idToken: string,
): Promise<
  | { ok: true; identity: { email: string; displayName: string } }
  | { ok: false; status: number; error: string }
> {
  if (typeof idToken !== 'string' || idToken.length < 100 || idToken.length > 8192) {
    return { ok: false, status: 400, error: 'Invalid Google sign-in token.' };
  }

  const projectId = (env.FIREBASE_PROJECT_ID || firebaseAppletConfig.projectId || '').trim();
  const apiKey = (env.FIREBASE_API_KEY || firebaseAppletConfig.apiKey || '').trim();
  if (!projectId || !apiKey) {
    return { ok: false, status: 503, error: 'Google Sign-In is not configured on this server.' };
  }

  const claims = decodeJwtPayload(idToken);
  const expectedIssuer = `https://securetoken.google.com/${projectId}`;
  const nowSec = Math.floor(Date.now() / 1000);
  if (
    !claims ||
    claims.aud !== projectId ||
    claims.iss !== expectedIssuer ||
    typeof claims.exp !== 'number' ||
    claims.exp <= nowSec
  ) {
    return { ok: false, status: 401, error: 'Google sign-in token is invalid or expired.' };
  }

  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      },
    );
    if (!lookupRes.ok) {
      return { ok: false, status: 401, error: 'Could not verify Google sign-in token with Google.' };
    }
    const data = (await lookupRes.json()) as {
      users?: Array<{
        email?: string;
        emailVerified?: boolean;
        displayName?: string;
        disabled?: boolean;
        providerUserInfo?: Array<{ providerId?: string }>;
      }>;
    };
    const user = data.users?.[0];
    if (!user || user.disabled === true || !user.email || user.emailVerified !== true) {
      return { ok: false, status: 401, error: 'Your Google account email must be verified.' };
    }
    const hasGoogleProvider = Array.isArray(user.providerUserInfo)
      ? user.providerUserInfo.some((p) => p.providerId === 'google.com')
      : false;
    if (!hasGoogleProvider) {
      return { ok: false, status: 403, error: 'Please sign in with a Google account.' };
    }
    return {
      ok: true,
      identity: {
        email: user.email.trim().toLowerCase(),
        displayName: (user.displayName || '').trim().slice(0, 80),
      },
    };
  } catch {
    return {
      ok: false,
      status: 502,
      error: 'Unable to reach Google authentication servers right now.',
    };
  }
}

async function requireAdmin(
  request: Request,
  env: CFEnv,
  kv: KVNamespace,
): Promise<{ ok: true; token: string; session: AdminSessionUser } | { ok: false; response: Response }> {
  const token = extractBearerToken(request);
  const session = await verifyAdminSessionToken(env, kv, token);
  if (!session || !token) {
    return {
      ok: false,
      response: jsonResponse(
        {
          error: 'Administrator authentication required. Please sign in at /admin.',
          code: 'AUTH_REQUIRED',
        },
        401,
        true,
        { 'WWW-Authenticate': 'Bearer realm="CompanyDocx Admin"' },
      ),
    };
  }
  return { ok: true, token, session };
}

function getCollectionKeyForSegment(segment: string): string | null {
  switch (segment) {
    case 'categories':
      return KV_KEYS.categories;
    case 'services':
      return KV_KEYS.services;
    case 'offers':
      return KV_KEYS.offers;
    case 'clients':
      return KV_KEYS.clients;
    case 'reviews':
      return KV_KEYS.reviews;
    default:
      return null;
  }
}

export async function onRequest(context: CFContext): Promise<Response> {
  const { request, env } = context;
  const url = new URL(request.url);
  const method = request.method.toUpperCase();
  const rawPath = url.pathname.replace(/\/+$/, '') || '/';
  const subPath = rawPath.startsWith('/api') ? rawPath.slice(4) || '/' : rawPath;
  const isSensitive = subPath.startsWith('/auth') || subPath.startsWith('/admin');

  try {
    // Health endpoint works even before KV is bound so deploy checks diagnose setup cleanly
    if ((method === 'GET' || method === 'HEAD') && subPath === '/health') {
      const storageBound = Boolean(env.COMPANYDOCX_STORE);
      const payload = {
        ok: true,
        status: 'healthy',
        runtime: 'cloudflare-workers',
        mode: 'production',
        kvBound: storageBound,
        storageBound,
        storageBackend: storageBound ? env.STORAGE_BACKEND || 'kv' : 'none',
        envPasswordConfigured: isEnvPasswordConfigured(env),
        sessionSigning:
          (env.SESSION_SECRET || '').trim().length >= 16 ? 'hmac-signed' : 'kv-sha256',
      };
      if (method === 'HEAD') {
        return new Response(null, { status: 200, headers: securityHeaders(false) });
      }
      return jsonResponse(payload, 200, false);
    }

    const kv = env.COMPANYDOCX_STORE;
    if (!kv) {
      // Allow the public site to display the canonical read-only service catalog while
      // KV is being bound, while keeping auth, admin, and enquiry writes strictly fail-closed (503).
      if (method === 'GET' && subPath === '/public/data') {
        const seeded = buildSeedCatalogRecords();
        return jsonResponse(
          {
            kvBound: false,
            readOnly: true,
            settings: null,
            categories: Object.values(seeded.categories).sort(
              (a, b) => (Number(a.sortOrder) || 99) - (Number(b.sortOrder) || 99),
            ),
            services: Object.values(seeded.services).filter((s) => s.deleted !== true),
            offers: [],
            clients: [],
            reviews: [],
          },
          200,
          false,
        );
      }
      return jsonResponse(
        {
          error:
            'Cloudflare KV binding "COMPANYDOCX_STORE" is not configured on Worker "dilfcompanydocx" yet. Create a KV namespace in Storage & Databases → KV, paste its ID under [[kv_namespaces]] in wrangler.toml (binding = "COMPANYDOCX_STORE"), and push/redeploy.',
          code: 'KV_NOT_BOUND',
        },
        503,
        isSensitive,
      );
    }

    // --- Authentication Routes ---
    if (method === 'GET' && subPath === '/auth/status') {
      const cred = await kvGetJson<AdminCredentialRecord>(kv, KV_KEYS.admin);
      const envConfigured = isEnvPasswordConfigured(env);
      const storeConfigured = Boolean(cred?.passwordHash);
      return jsonResponse(
        {
          setupRequired: !envConfigured && !storeConfigured,
          envConfigured,
          adminUsername: cred?.username || getDefaultAdminUsername(env),
          adminEmail: cred?.email || getDefaultAdminEmail(env),
        },
        200,
        true,
      );
    }

    if (method === 'POST' && subPath === '/auth/setup') {
      if (isEnvPasswordConfigured(env)) {
        return jsonResponse(
          {
            error:
              'Administrator password is already managed by server environment configuration.',
          },
          409,
          true,
        );
      }
      const existing = await kvGetJson<AdminCredentialRecord>(kv, KV_KEYS.admin);
      if (existing?.passwordHash) {
        return jsonResponse(
          { error: 'Administrator account has already been set up. Please sign in.' },
          409,
          true,
        );
      }

      const parsed = await readJsonBody(request);
      if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status, true);
      const body = parsed.data;

      const usernameRaw =
        typeof body.username === 'string' ? body.username.trim() : getDefaultAdminUsername(env);
      const emailRaw =
        typeof body.email === 'string'
          ? body.email.trim().toLowerCase()
          : getDefaultAdminEmail(env);
      const password = typeof body.password === 'string' ? body.password : '';

      if (usernameRaw.length < 3 || usernameRaw.length > 60) {
        return jsonResponse(
          { error: 'Username must be between 3 and 60 characters.' },
          400,
          true,
        );
      }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emailRaw) || emailRaw.length > 160) {
        return jsonResponse(
          { error: 'Please enter a valid administrator email address.' },
          400,
          true,
        );
      }
      const strengthErr = validateNewPasswordStrength(password);
      if (strengthErr) return jsonResponse({ error: strengthErr }, 400, true);

      const passwordHash = await hashPasswordPbkdf2(password);
      // Re-check after async hashing to narrow concurrent setup races
      const recheck = await kvGetJson<AdminCredentialRecord>(kv, KV_KEYS.admin);
      if (isEnvPasswordConfigured(env) || recheck?.passwordHash) {
        return jsonResponse(
          { error: 'Administrator account has already been configured. Please sign in.' },
          409,
          true,
        );
      }

      const nowIso = new Date().toISOString();
      const newCred: AdminCredentialRecord = {
        username: usernameRaw,
        email: emailRaw,
        role: 'admin',
        passwordHash,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      await kvPutJson(kv, KV_KEYS.admin, newCred);

      const { token, session } = await createAdminSession(env, kv, {
        username: usernameRaw,
        email: emailRaw,
        authSource: 'store',
      });
      return jsonResponse(
        {
          token,
          session,
          message: 'Administrator password securely hashed and saved.',
        },
        201,
        true,
      );
    }

    if (method === 'POST' && subPath === '/auth/login') {
      const parsed = await readJsonBody(request);
      if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status, true);
      const body = parsed.data;

      const identifier = typeof body.identifier === 'string' ? body.identifier.trim() : '';
      const password = typeof body.password === 'string' ? body.password : '';
      if (!identifier || !password) {
        return jsonResponse({ error: 'Enter your username/email and password.' }, 400, true);
      }

      const limitStatus = await checkLoginRateLimit(kv, request, identifier);
      if (!limitStatus.allowed) {
        return jsonResponse(
          {
            error: `Too many failed sign-in attempts. Please wait ${Math.ceil(limitStatus.retryAfterSeconds / 60)} minute(s) before trying again.`,
          },
          429,
          true,
          { 'Retry-After': String(limitStatus.retryAfterSeconds) },
        );
      }

      const storedCred = await kvGetJson<AdminCredentialRecord>(kv, KV_KEYS.admin);
      const envPass = getEnvAdminPassword(env);
      if (!envPass && !storedCred?.passwordHash) {
        return jsonResponse(
          {
            error:
              'Administrator account has not been initialized yet. Complete first-time setup first.',
            code: 'SETUP_REQUIRED',
          },
          409,
          true,
        );
      }

      const identifierOk = isValidAdminIdentifier(identifier, env, storedCred);
      let passwordOk = false;
      let authSource: 'env' | 'store' = 'store';

      if (envPass) {
        authSource = 'env';
        const match = await constantTimeEqualText(password, envPass);
        passwordOk = identifierOk && match;
      } else if (storedCred?.passwordHash) {
        authSource = 'store';
        const match = await verifyPasswordPbkdf2(password, storedCred.passwordHash);
        passwordOk = identifierOk && match;
      }

      if (!passwordOk) {
        await recordLoginFailure(kv, request, identifier);
        return jsonResponse(
          {
            error: 'Invalid username/email or password.',
            code: 'INVALID_CREDENTIALS',
          },
          401,
          true,
        );
      }

      await clearLoginFailures(kv, request, identifier);
      const { token, session } = await createAdminSession(env, kv, {
        username: storedCred?.username || getDefaultAdminUsername(env),
        email: storedCred?.email || getDefaultAdminEmail(env),
        authSource,
      });
      return jsonResponse({ token, session }, 200, true);
    }

    if (method === 'POST' && subPath === '/auth/google') {
      const parsed = await readJsonBody(request);
      if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status, true);
      const idToken = typeof parsed.data.idToken === 'string' ? parsed.data.idToken.trim() : '';
      if (!idToken) {
        return jsonResponse({ error: 'Missing Google sign-in token.' }, 400, true);
      }

      const limitStatus = await checkLoginRateLimit(kv, request, 'google-oauth');
      if (!limitStatus.allowed) {
        return jsonResponse(
          {
            error: `Too many sign-in attempts. Please wait ${Math.ceil(limitStatus.retryAfterSeconds / 60)} minute(s).`,
          },
          429,
          true,
          { 'Retry-After': String(limitStatus.retryAfterSeconds) },
        );
      }

      const verification = await verifyGoogleFirebaseIdToken(env, idToken);
      if (!verification.ok) {
        await recordLoginFailure(kv, request, 'google-oauth');
        return jsonResponse({ error: verification.error }, verification.status, true);
      }

      const storedCred = await kvGetJson<AdminCredentialRecord>(kv, KV_KEYS.admin);
      const allowedEmails = getAuthorizedAdminEmails(env, storedCred);
      if (!allowedEmails.has(verification.identity.email)) {
        await recordLoginFailure(kv, request, 'google-oauth');
        return jsonResponse(
          {
            error: `The Google account "${verification.identity.email}" is not authorized to access this admin console.`,
          },
          403,
          true,
        );
      }

      await clearLoginFailures(kv, request, 'google-oauth');
      const { token, session } = await createAdminSession(env, kv, {
        username: verification.identity.displayName || verification.identity.email.split('@')[0],
        email: verification.identity.email,
        authSource: 'google',
      });
      return jsonResponse({ token, session }, 200, true);
    }

    if (method === 'GET' && subPath === '/auth/session') {
      const token = extractBearerToken(request);
      const session = await verifyAdminSessionToken(env, kv, token);
      if (!session) {
        return jsonResponse(
          { authenticated: false, error: 'Session invalid or expired.' },
          401,
          true,
        );
      }
      return jsonResponse(
        {
          authenticated: true,
          session,
          activeSessions: await countActiveSessions(kv),
        },
        200,
        true,
      );
    }

    if (method === 'POST' && subPath === '/auth/logout') {
      const token = extractBearerToken(request);
      await revokeSessionToken(env, kv, token);
      return jsonResponse({ ok: true }, 200, true);
    }

    if (method === 'POST' && subPath === '/auth/logout-all') {
      const auth = await requireAdmin(request, env, kv);
      if (!auth.ok) return auth.response;
      const revokedCount = await revokeAllSessionsExcept(env, kv, auth.token);
      return jsonResponse({ ok: true, revokedCount }, 200, true);
    }

    if (method === 'POST' && subPath === '/auth/change-password') {
      const auth = await requireAdmin(request, env, kv);
      if (!auth.ok) return auth.response;

      if (isEnvPasswordConfigured(env)) {
        return jsonResponse(
          {
            error:
              'Your password is set via the ADMIN_PASSWORD environment variable. Update it in Cloudflare Pages → Settings → Variables and Secrets.',
          },
          409,
          true,
        );
      }

      const parsed = await readJsonBody(request);
      if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status, true);
      const currentPassword =
        typeof parsed.data.currentPassword === 'string' ? parsed.data.currentPassword : '';
      const newPassword =
        typeof parsed.data.newPassword === 'string' ? parsed.data.newPassword : '';

      if (!currentPassword) {
        return jsonResponse({ error: 'Enter your current password.' }, 400, true);
      }
      const strengthErr = validateNewPasswordStrength(newPassword);
      if (strengthErr) return jsonResponse({ error: strengthErr }, 400, true);
      if (currentPassword === newPassword) {
        return jsonResponse(
          { error: 'Choose a new password different from your current one.' },
          400,
          true,
        );
      }

      const cred = await kvGetJson<AdminCredentialRecord>(kv, KV_KEYS.admin);
      if (!cred?.passwordHash) {
        return jsonResponse({ error: 'No stored administrator credential found.' }, 409, true);
      }

      const validCurrent = await verifyPasswordPbkdf2(currentPassword, cred.passwordHash);
      if (!validCurrent) {
        return jsonResponse({ error: 'Current password is incorrect.' }, 401, true);
      }

      const newHash = await hashPasswordPbkdf2(newPassword);
      const nextCred: AdminCredentialRecord = {
        ...cred,
        passwordHash: newHash,
        updatedAt: new Date().toISOString(),
      };
      await kvPutJson(kv, KV_KEYS.admin, nextCred);

      await revokeAllSessionsExcept(env, kv, null);
      const { token, session } = await createAdminSession(env, kv, {
        username: nextCred.username,
        email: nextCred.email,
        authSource: 'store',
      });
      return jsonResponse(
        {
          ok: true,
          token,
          session,
          message: 'Password updated and all other active sessions signed out.',
        },
        200,
        true,
      );
    }

    // --- Public Non-PII Data & Enquiry Intake ---
    if (method === 'GET' && subPath === '/public/data') {
      const seedResult = await ensureInitialCatalogSeeded(kv);
      const [settings, categoriesRaw, servicesRaw, offers, clients, reviews] = await Promise.all([
        kvGetJson<StoredRecord>(kv, KV_KEYS.settings),
        seedResult.categories ? Promise.resolve(seedResult.categories) : getRecordMap(kv, KV_KEYS.categories),
        seedResult.services ? Promise.resolve(seedResult.services) : getRecordMap(kv, KV_KEYS.services),
        getRecordMap(kv, KV_KEYS.offers),
        getRecordMap(kv, KV_KEYS.clients),
        getRecordMap(kv, KV_KEYS.reviews),
      ]);

      return jsonResponse(
        {
          settings: settings || null,
          categories: Object.values(categoriesRaw).sort(
            (a, b) => (Number(a.sortOrder) || 99) - (Number(b.sortOrder) || 99),
          ),
          services: Object.values(servicesRaw).filter((s) => s.deleted !== true),
          offers: Object.values(offers).filter((o) => o.deleted !== true),
          clients: Object.values(clients).filter((c) => c.deleted !== true),
          reviews: Object.values(reviews).filter((r) => r.deleted !== true),
        },
        200,
        false,
      );
    }

    if (method === 'POST' && subPath === '/public/enquiries') {
      const allowed = await allowPublicEnquiry(kv, request);
      if (!allowed) {
        return jsonResponse(
          {
            error:
              'Too many enquiries submitted recently. Please wait a few minutes or reach us on WhatsApp.',
          },
          429,
          false,
        );
      }
      const parsed = await readJsonBody(request);
      if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status, false);

      const validated = validateNewEnquiryPayload(parsed.data, false);
      if ('error' in validated) {
        return jsonResponse({ error: validated.error }, 400, false);
      }

      const enquiries = await getRecordMap(kv, KV_KEYS.enquiries);
      enquiries[String(validated.id)] = validated;
      await kvPutJson(kv, KV_KEYS.enquiries, enquiries);
      return jsonResponse({ enquiry: validated }, 201, false);
    }

    // --- Protected Admin API Routes ---
    if (subPath.startsWith('/admin/')) {
      const auth = await requireAdmin(request, env, kv);
      if (!auth.ok) return auth.response;

      const adminPath = subPath.slice('/admin'.length);

      if (method === 'GET' && adminPath === '/data') {
        const seedResult = await ensureInitialCatalogSeeded(kv);
        const [settings, categoriesRaw, servicesRaw, offers, clients, reviews, enquiries, activeSessions] =
          await Promise.all([
            kvGetJson<StoredRecord>(kv, KV_KEYS.settings),
            seedResult.categories ? Promise.resolve(seedResult.categories) : getRecordMap(kv, KV_KEYS.categories),
            seedResult.services ? Promise.resolve(seedResult.services) : getRecordMap(kv, KV_KEYS.services),
            getRecordMap(kv, KV_KEYS.offers),
            getRecordMap(kv, KV_KEYS.clients),
            getRecordMap(kv, KV_KEYS.reviews),
            getRecordMap(kv, KV_KEYS.enquiries),
            countActiveSessions(kv),
          ]);
        const categories = categoriesRaw;
        const services = servicesRaw;

        const sortedEnquiries = Object.values(enquiries).sort((a, b) =>
          String(b.submittedAtIso || '').localeCompare(String(a.submittedAtIso || '')),
        );

        return jsonResponse(
          {
            settings: settings || null,
            categories: Object.values(categories).sort(
              (a, b) => (Number(a.sortOrder) || 99) - (Number(b.sortOrder) || 99),
            ),
            services: Object.values(services),
            offers: Object.values(offers),
            clients: Object.values(clients),
            reviews: Object.values(reviews),
            enquiries: sortedEnquiries,
            activeSessions,
            session: auth.session,
          },
          200,
          true,
        );
      }

      if (method === 'PUT' && adminPath === '/settings') {
        const parsed = await readJsonBody(request);
        if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status, true);
        const validated = validateSiteSettingsPayload(parsed.data);
        if ('error' in validated) {
          return jsonResponse({ error: validated.error }, 400, true);
        }
        await kvPutJson(kv, KV_KEYS.settings, validated);
        return jsonResponse({ settings: validated }, 200, true);
      }

      if (method === 'POST' && adminPath === '/services/bulk-price') {
        const parsed = await readJsonBody(request);
        if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status, true);
        if (typeof parsed.data.showPrice !== 'boolean') {
          return jsonResponse(
            { error: 'Please specify showPrice as true or false.' },
            400,
            true,
          );
        }
        const services = await getRecordMap(kv, KV_KEYS.services);
        const nowIso = new Date().toISOString();
        let updatedCount = 0;
        for (const key of Object.keys(services)) {
          const existing = services[key];
          if (!existing || existing.deleted === true) continue;
          services[key] = {
            ...existing,
            showPrice: parsed.data.showPrice,
            updatedAt: nowIso,
          };
          updatedCount += 1;
        }
        await kvPutJson(kv, KV_KEYS.services, services);
        return jsonResponse(
          {
            ok: true,
            showPrice: parsed.data.showPrice,
            updatedCount,
            services: Object.values(services),
          },
          200,
          true,
        );
      }

      // Enquiries CRUD
      if (method === 'GET' && adminPath === '/enquiries') {
        const enquiries = await getRecordMap(kv, KV_KEYS.enquiries);
        const sorted = Object.values(enquiries).sort((a, b) =>
          String(b.submittedAtIso || '').localeCompare(String(a.submittedAtIso || '')),
        );
        return jsonResponse({ enquiries: sorted }, 200, true);
      }

      if (method === 'POST' && adminPath === '/enquiries') {
        const parsed = await readJsonBody(request);
        if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status, true);
        const validated = validateNewEnquiryPayload(parsed.data, true);
        if ('error' in validated) {
          return jsonResponse({ error: validated.error }, 400, true);
        }
        const enquiries = await getRecordMap(kv, KV_KEYS.enquiries);
        enquiries[String(validated.id)] = validated;
        await kvPutJson(kv, KV_KEYS.enquiries, enquiries);
        return jsonResponse({ enquiry: validated }, 201, true);
      }

      const enquiryMatch = /^\/enquiries\/([^/]+)$/.exec(adminPath);
      if (enquiryMatch) {
        let decodedId = enquiryMatch[1];
        try {
          decodedId = decodeURIComponent(enquiryMatch[1]);
        } catch {
          return jsonResponse({ error: 'Invalid enquiry ID.' }, 400, true);
        }
        const id = sanitizeId(decodedId);
        if (!id) return jsonResponse({ error: 'Invalid enquiry ID.' }, 400, true);

        if (method === 'PATCH') {
          const parsed = await readJsonBody(request);
          if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status, true);
          const enquiries = await getRecordMap(kv, KV_KEYS.enquiries);
          const existing = enquiries[id];
          if (!existing) return jsonResponse({ error: 'Enquiry not found.' }, 404, true);

          const validated = validateEnquiryUpdatePayload(parsed.data);
          if ('error' in validated) {
            return jsonResponse({ error: validated.error }, 400, true);
          }
          const updated: StoredRecord = {
            ...existing,
            status: validated.status,
            adminNotes: validated.adminNotes,
            updatedAt: new Date().toISOString(),
          };
          enquiries[id] = updated;
          await kvPutJson(kv, KV_KEYS.enquiries, enquiries);
          return jsonResponse({ enquiry: updated }, 200, true);
        }

        if (method === 'DELETE') {
          const enquiries = await getRecordMap(kv, KV_KEYS.enquiries);
          if (!enquiries[id]) return jsonResponse({ error: 'Enquiry not found.' }, 404, true);
          delete enquiries[id];
          await kvPutJson(kv, KV_KEYS.enquiries, enquiries);
          return jsonResponse({ ok: true, id }, 200, true);
        }
      }

      // Generic Catalog CRUD (categories, services, offers, clients, reviews)
      const catalogMatch = /^\/(categories|services|offers|clients|reviews)\/([^/]+)$/.exec(
        adminPath,
      );
      if (catalogMatch) {
        const segment = catalogMatch[1];
        const kvKey = getCollectionKeyForSegment(segment);
        let decodedId = catalogMatch[2];
        try {
          decodedId = decodeURIComponent(catalogMatch[2]);
        } catch {
          return jsonResponse({ error: 'Invalid record ID.' }, 400, true);
        }
        const id = sanitizeId(decodedId);
        if (!kvKey || !id) {
          return jsonResponse({ error: 'Invalid resource identifier.' }, 400, true);
        }

        if (method === 'PUT') {
          const parsed = await readJsonBody(request);
          if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status, true);

          let validated: StoredRecord | { error: string };
          switch (segment) {
            case 'categories':
              validated = validateCategoryPayload(parsed.data, id);
              break;
            case 'services':
              validated = validateServicePayload(parsed.data, id);
              break;
            case 'offers':
              validated = validateOfferPayload(parsed.data, id);
              break;
            case 'clients':
              validated = validateClientPayload(parsed.data, id);
              break;
            case 'reviews':
              validated = validateReviewPayload(parsed.data, id);
              break;
            default:
              return jsonResponse({ error: 'Unknown resource.' }, 404, true);
          }

          if ('error' in validated) {
            return jsonResponse({ error: validated.error }, 400, true);
          }

          const map = await getRecordMap(kv, kvKey);
          const prev = map[id];
          if (segment !== 'categories') {
            validated.createdAt = prev?.createdAt || new Date().toISOString();
          }
          map[id] = validated;
          await kvPutJson(kv, kvKey, map);

          const singularMap: Record<string, string> = {
            categories: 'category',
            services: 'service',
            offers: 'offer',
            clients: 'client',
            reviews: 'review',
          };
          return jsonResponse({ [singularMap[segment]]: validated }, 200, true);
        }

        if (method === 'DELETE') {
          const map = await getRecordMap(kv, kvKey);
          delete map[id];
          await kvPutJson(kv, kvKey, map);
          return jsonResponse({ ok: true, id }, 200, true);
        }
      }
    }

    return jsonResponse({ error: 'API route not found.' }, 404, isSensitive);
  } catch (err) {
    console.error('Cloudflare API error:', err);
    const message = err instanceof Error ? err.message : String(err);
    const isKvError = /kv|namespace|limit|quota|put\(/i.test(message);
    return jsonResponse(
      {
        error: isKvError
          ? 'Storage write error in Cloudflare KV. Please verify the COMPANYDOCX_STORE binding and daily KV quota, then try again.'
          : 'An unexpected server error occurred. Please try again.',
        code: isKvError ? 'KV_ERROR' : 'INTERNAL_ERROR',
      },
      isKvError ? 503 : 500,
      isSensitive,
    );
  }
}
