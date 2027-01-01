import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Request, Response, NextFunction } from 'express';

export interface AdminCredentialRecord {
  username: string;
  email: string;
  role: 'admin';
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSessionUser {
  sessionId: string;
  username: string;
  email: string;
  role: 'admin';
  authSource: 'env' | 'store' | 'google';
  createdAt: string;
  expiresAt: string;
  idleExpiresAt: string;
}

interface InternalSessionRecord extends AdminSessionUser {
  tokenHash: string;
  lastSeenMs: number;
  createdMs: number;
  expiresMs: number;
}

interface RateLimitBucket {
  count: number;
  resetAt: number;
  lockedUntil: number;
}

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEYLEN = 64;
const SALT_BYTES = 32;

const SESSION_IDLE_MS = 30 * 60 * 1000; // 30 minutes sliding idle timeout
const SESSION_ABSOLUTE_MS = 8 * 60 * 60 * 1000; // 8 hours maximum session lifetime
const SESSION_TOKEN_BYTES = 32;

const LOGIN_MAX_ATTEMPTS = 6;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_LOCKOUT_MS = 10 * 60 * 1000;

// In-memory session secret fallback so no secret is ever hardcoded or written to disk
const SESSION_PEPPER =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const sessions = new Map<string, InternalSessionRecord>();
const loginBuckets = new Map<string, RateLimitBucket>();

export const DEFAULT_ADMIN_USERNAME =
  (process.env.ADMIN_USERNAME || 'Companydocx').trim() || 'Companydocx';

export const DEFAULT_ADMIN_EMAIL =
  (process.env.ADMIN_EMAIL || 'admin@companydocx.com').trim().toLowerCase() ||
  'admin@companydocx.com';

export function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

export function isEnvPasswordConfigured(): boolean {
  return getEnvAdminPassword().length > 0;
}

export function isValidAdminIdentifier(input: string, stored?: AdminCredentialRecord | null): boolean {
  const normalized = (input || '').trim().toLowerCase();
  if (!normalized) return false;
  const accepted = new Set<string>([
    DEFAULT_ADMIN_USERNAME.toLowerCase(),
    DEFAULT_ADMIN_EMAIL.toLowerCase(),
    'companydocx',
    'admin@companydocx.com',
    'aadmin@companydocx.com',
    'logaprasath@companydocx.com',
  ]);
  if (stored) {
    accepted.add(stored.username.toLowerCase());
    accepted.add(stored.email.toLowerCase());
  }
  return accepted.has(normalized);
}

function scryptAsync(password: string, salt: Buffer, n: number, r: number, p: number, keylen: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, keylen, { N: n, r, p, maxmem: 64 * 1024 * 1024 }, (err, derived) => {
      if (err) reject(err);
      else resolve(derived);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(SALT_BYTES);
  const derived = await scryptAsync(password, salt, SCRYPT_N, SCRYPT_R, SCRYPT_P, SCRYPT_KEYLEN);
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString('hex')}$${derived.toString('hex')}`;
}

export async function verifyPasswordHash(password: string, encodedHash: string): Promise<boolean> {
  if (!password || !encodedHash) return false;
  const parts = encodedHash.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const n = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  const saltHex = parts[4];
  const expectedHex = parts[5];
  if (
    !Number.isInteger(n) ||
    !Number.isInteger(r) ||
    !Number.isInteger(p) ||
    n < 1024 ||
    n > 131072 ||
    !/^[0-9a-f]+$/i.test(saltHex) ||
    !/^[0-9a-f]+$/i.test(expectedHex)
  ) {
    return false;
  }
  try {
    const salt = Buffer.from(saltHex, 'hex');
    const expected = Buffer.from(expectedHex, 'hex');
    const actual = await scryptAsync(password, salt, n, r, p, expected.length);
    if (actual.length !== expected.length) return false;
    return crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export function verifyPlaintextConstantTime(provided: string, expected: string): boolean {
  if (!provided || !expected) return false;
  const providedDigest = crypto.createHash('sha256').update(provided).digest();
  const expectedDigest = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(providedDigest, expectedDigest);
}

export function validateNewPasswordStrength(password: string): string | null {
  if (typeof password !== 'string') return 'Password must be text.';
  if (password.length < 10) {
    return 'Password must be at least 10 characters long.';
  }
  if (password.length > 128) {
    return 'Password must be 128 characters or fewer.';
  }
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const variety = [hasUpper, hasLower, hasDigit, hasSpecial].filter(Boolean).length;
  if (variety < 3) {
    return 'Include at least 3 of the following: uppercase letter, lowercase letter, number, and symbol.';
  }
  return null;
}

function hashSessionToken(rawToken: string): string {
  return crypto
    .createHmac('sha256', SESSION_PEPPER)
    .update(rawToken)
    .digest('hex');
}

export function pruneExpiredSessions(): void {
  const now = Date.now();
  for (const [key, session] of sessions.entries()) {
    if (now >= session.expiresMs || now - session.lastSeenMs >= SESSION_IDLE_MS) {
      sessions.delete(key);
    }
  }
  for (const [key, bucket] of loginBuckets.entries()) {
    if (now >= bucket.resetAt && now >= bucket.lockedUntil) {
      loginBuckets.delete(key);
    }
  }
}

// Periodic cleanup without keeping the Node event loop alive
const pruneTimer = setInterval(pruneExpiredSessions, 5 * 60 * 1000);
pruneTimer.unref();

export function createAdminSession(params: {
  username: string;
  email: string;
  authSource: 'env' | 'store' | 'google';
}): { token: string; session: AdminSessionUser } {
  pruneExpiredSessions();
  const rawToken = crypto.randomBytes(SESSION_TOKEN_BYTES).toString('base64url');
  const tokenHash = hashSessionToken(rawToken);
  const now = Date.now();
  const expiresMs = now + SESSION_ABSOLUTE_MS;
  const idleExpiresMs = Math.min(expiresMs, now + SESSION_IDLE_MS);
  const sessionId = crypto.randomBytes(8).toString('hex');

  const record: InternalSessionRecord = {
    tokenHash,
    sessionId,
    username: params.username,
    email: params.email,
    role: 'admin',
    authSource: params.authSource,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(expiresMs).toISOString(),
    idleExpiresAt: new Date(idleExpiresMs).toISOString(),
    createdMs: now,
    lastSeenMs: now,
    expiresMs,
  };

  sessions.set(tokenHash, record);
  return {
    token: rawToken,
    session: toPublicSession(record),
  };
}

function toPublicSession(record: InternalSessionRecord): AdminSessionUser {
  return {
    sessionId: record.sessionId,
    username: record.username,
    email: record.email,
    role: record.role,
    authSource: record.authSource,
    createdAt: record.createdAt,
    expiresAt: record.expiresAt,
    idleExpiresAt: record.idleExpiresAt,
  };
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  if (!token || token.length < 20 || token.length > 256) return null;
  return token;
}

export function verifyAdminSessionToken(rawToken: string | null): AdminSessionUser | null {
  if (!rawToken) return null;
  const tokenHash = hashSessionToken(rawToken);
  const record = sessions.get(tokenHash);
  if (!record) return null;
  const now = Date.now();
  if (now >= record.expiresMs || now - record.lastSeenMs >= SESSION_IDLE_MS) {
    sessions.delete(tokenHash);
    return null;
  }
  record.lastSeenMs = now;
  const nextIdle = Math.min(record.expiresMs, now + SESSION_IDLE_MS);
  record.idleExpiresAt = new Date(nextIdle).toISOString();
  return toPublicSession(record);
}

export function revokeSessionToken(rawToken: string | null): void {
  if (!rawToken) return;
  const tokenHash = hashSessionToken(rawToken);
  sessions.delete(tokenHash);
}

export function revokeAllSessionsExcept(keepRawToken?: string | null): number {
  const keepHash = keepRawToken ? hashSessionToken(keepRawToken) : null;
  let removed = 0;
  for (const key of sessions.keys()) {
    if (key !== keepHash) {
      sessions.delete(key);
      removed += 1;
    }
  }
  return removed;
}

export function countActiveSessions(): number {
  pruneExpiredSessions();
  return sessions.size;
}

export interface AuthenticatedRequest extends Request {
  adminSession?: AdminSessionUser;
  adminRawToken?: string;
}

export function requireAdminAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const token = extractBearerToken(req);
  const session = verifyAdminSessionToken(token);
  if (!session || !token) {
    res.setHeader('WWW-Authenticate', 'Bearer realm="CompanyDocx Admin"');
    res.status(401).json({
      error: 'Administrator authentication required. Please sign in at /admin.',
      code: 'AUTH_REQUIRED',
    });
    return;
  }
  req.adminSession = session;
  req.adminRawToken = token;
  next();
}

function getClientRateKey(req: Request, identifier?: string): string {
  const ip = (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
  const idPart = (identifier || '').trim().toLowerCase().slice(0, 80);
  return idPart ? `${ip}::${idPart}` : ip;
}

export function checkLoginRateLimit(req: Request, identifier: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const keys = [getClientRateKey(req), getClientRateKey(req, identifier)];
  let maxRetryMs = 0;
  for (const key of keys) {
    const bucket = loginBuckets.get(key);
    if (bucket && bucket.lockedUntil > now) {
      maxRetryMs = Math.max(maxRetryMs, bucket.lockedUntil - now);
    }
  }
  if (maxRetryMs > 0) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil(maxRetryMs / 1000)),
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordLoginFailure(req: Request, identifier: string): void {
  const now = Date.now();
  const keys = [getClientRateKey(req), getClientRateKey(req, identifier)];
  for (const key of keys) {
    const current = loginBuckets.get(key);
    if (!current || current.resetAt <= now) {
      loginBuckets.set(key, {
        count: 1,
        resetAt: now + LOGIN_WINDOW_MS,
        lockedUntil: 0,
      });
      continue;
    }
    current.count += 1;
    if (current.count >= LOGIN_MAX_ATTEMPTS) {
      current.lockedUntil = now + LOGIN_LOCKOUT_MS;
      current.resetAt = now + LOGIN_LOCKOUT_MS;
    }
  }
}

export function clearLoginFailures(req: Request, identifier: string): void {
  loginBuckets.delete(getClientRateKey(req));
  loginBuckets.delete(getClientRateKey(req, identifier));
}

// --- Server-Side Google / Firebase ID Token Verification ---
interface FirebaseClientConfig {
  projectId: string;
  apiKey: string;
}

let cachedFirebaseCfg: FirebaseClientConfig | null | undefined;

function loadFirebaseClientConfig(): FirebaseClientConfig | null {
  if (cachedFirebaseCfg !== undefined) return cachedFirebaseCfg;
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (!fs.existsSync(cfgPath)) {
      cachedFirebaseCfg = null;
      return null;
    }
    const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as Partial<FirebaseClientConfig>;
    if (
      typeof parsed.projectId === 'string' &&
      parsed.projectId.trim() &&
      typeof parsed.apiKey === 'string' &&
      parsed.apiKey.trim()
    ) {
      cachedFirebaseCfg = {
        projectId: parsed.projectId.trim(),
        apiKey: parsed.apiKey.trim(),
      };
      return cachedFirebaseCfg;
    }
  } catch {
    // Fail closed if config cannot be read
  }
  cachedFirebaseCfg = null;
  return null;
}

export function getAuthorizedAdminEmails(stored?: AdminCredentialRecord | null): Set<string> {
  const allowed = new Set<string>([
    'logaprasath@companydocx.com',
    'admin@companydocx.com',
    'aadmin@companydocx.com',
  ]);
  if (DEFAULT_ADMIN_EMAIL.includes('@')) allowed.add(DEFAULT_ADMIN_EMAIL.toLowerCase());
  if (stored?.email && stored.email.includes('@')) allowed.add(stored.email.toLowerCase());
  return allowed;
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const padded = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const decoded = Buffer.from(padded, 'base64').toString('utf8');
    const parsed = JSON.parse(decoded);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export interface VerifiedGoogleIdentity {
  email: string;
  displayName: string;
}

export async function verifyGoogleFirebaseIdToken(
  idToken: string,
): Promise<{ ok: true; identity: VerifiedGoogleIdentity } | { ok: false; status: number; error: string }> {
  if (typeof idToken !== 'string' || idToken.length < 100 || idToken.length > 8192) {
    return { ok: false, status: 400, error: 'Invalid Google sign-in token.' };
  }
  const cfg = loadFirebaseClientConfig();
  if (!cfg) {
    return { ok: false, status: 503, error: 'Google Sign-In is not configured on this server.' };
  }

  // Verify aud/iss claims match our exact Firebase project before lookup
  const claims = decodeJwtPayload(idToken);
  const expectedIssuer = `https://securetoken.google.com/${cfg.projectId}`;
  const nowSec = Math.floor(Date.now() / 1000);
  if (
    !claims ||
    claims.aud !== cfg.projectId ||
    claims.iss !== expectedIssuer ||
    typeof claims.exp !== 'number' ||
    claims.exp <= nowSec
  ) {
    return { ok: false, status: 401, error: 'Google sign-in token is invalid or expired.' };
  }

  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(cfg.apiKey)}`,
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
    return { ok: false, status: 502, error: 'Unable to reach Google authentication servers right now.' };
  }
}
