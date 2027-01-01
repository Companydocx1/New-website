// Cloudflare KV storage adapter, session manager, rate limiter, and strict
// payload validators mirroring server/store.ts and server/auth.ts.
// Defines minimal inline KVNamespace/CFContext types so @cloudflare/workers-types
// is not required.

import {
  generateEnquiryRef,
  generateRandomHex,
  generateRandomToken,
  hmacSha256Hex,
} from './crypto.ts';
import { buildSeedCatalogRecords, slugify } from './seed.ts';
import type { StoredRecord } from './seed.ts';

export type { StoredRecord };

export interface KVNamespace {
  get(key: string, options?: { type?: 'text' }): Promise<string | null>;
  get<T = unknown>(key: string, options: { type: 'json' }): Promise<T | null>;
  put(
    key: string,
    value: string,
    options?: { expiration?: number; expirationTtl?: number },
  ): Promise<void>;
  delete(key: string): Promise<void>;
}

export interface CFEnv {
  COMPANYDOCX_STORE?: KVNamespace;
  STORAGE_BACKEND?: string;
  ADMIN_USERNAME?: string;
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD?: string;
  SESSION_SECRET?: string;
  FIREBASE_PROJECT_ID?: string;
  FIREBASE_API_KEY?: string;
}

export interface CFContext {
  request: Request;
  env: CFEnv;
  params: Record<string, string | string[] | undefined>;
}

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

interface StoreMeta {
  version: number;
  catalogSeeded: boolean;
}

export const KV_KEYS = {
  meta: 'companydocx:meta',
  admin: 'companydocx:admin',
  settings: 'companydocx:settings',
  categories: 'companydocx:categories',
  services: 'companydocx:services',
  offers: 'companydocx:offers',
  clients: 'companydocx:clients',
  reviews: 'companydocx:reviews',
  enquiries: 'companydocx:enquiries',
  sessionSecret: 'companydocx:session-secret',
  sessionIndex: 'companydocx:session-index',
  sessionPrefix: 'companydocx:session:',
  loginRlPrefix: 'companydocx:rl:login:',
  enquiryRlPrefix: 'companydocx:rl:enquiry:',
} as const;

const VALID_CONTACTS = new Set(['Call', 'WhatsApp', 'Email']);
const VALID_STATUSES = new Set(['new', 'pending', 'completed']);
const VALID_THEMES = new Set(['light', 'ivory', 'slate', 'custom']);
const VALID_CHANNELS = new Set(['google', 'whatsapp']);

const SESSION_IDLE_MS = 30 * 60 * 1000;
const SESSION_ABSOLUTE_MS = 8 * 60 * 60 * 1000;
const SESSION_TOUCH_INTERVAL_MS = 2 * 60 * 1000; // Reduces KV write usage
const SESSION_TTL_SECONDS = 8 * 60 * 60;

const LOGIN_MAX_ATTEMPTS = 6;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_LOCKOUT_MS = 10 * 60 * 1000;
const LOGIN_RL_TTL_SECONDS = 20 * 60;

const ENQUIRY_MAX_PER_WINDOW = 12;
const ENQUIRY_WINDOW_MS = 10 * 60 * 1000;
const ENQUIRY_RL_TTL_SECONDS = 12 * 60;

// --- KV JSON Helpers ---
export async function kvGetJson<T>(kv: KVNamespace, key: string): Promise<T | null> {
  try {
    return await kv.get<T>(key, { type: 'json' });
  } catch (err) {
    console.error('KV read failed for key:', key, err);
    return null;
  }
}

export async function kvPutJson(
  kv: KVNamespace,
  key: string,
  value: unknown,
  expirationTtl?: number,
): Promise<void> {
  const payload = JSON.stringify(value);
  if (expirationTtl && expirationTtl >= 60) {
    await kv.put(key, payload, { expirationTtl });
  } else {
    await kv.put(key, payload);
  }
}

export async function getRecordMap(
  kv: KVNamespace,
  key: string,
): Promise<Record<string, StoredRecord>> {
  const raw = await kvGetJson<Record<string, StoredRecord>>(kv, key);
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
}

// Per-isolate seed guard prevents duplicate KV writes during concurrent cold-start requests
let seedVerifiedInIsolate = false;
let seedInFlight: Promise<{
  seededNow: boolean;
  categories?: Record<string, StoredRecord>;
  services?: Record<string, StoredRecord>;
}> | null = null;

export async function ensureInitialCatalogSeeded(kv: KVNamespace): Promise<{
  seededNow: boolean;
  categories?: Record<string, StoredRecord>;
  services?: Record<string, StoredRecord>;
}> {
  if (seedVerifiedInIsolate) return { seededNow: false };
  if (seedInFlight) return seedInFlight;

  seedInFlight = (async () => {
    const meta = await kvGetJson<StoreMeta>(kv, KV_KEYS.meta);
    if (meta?.catalogSeeded) {
      seedVerifiedInIsolate = true;
      return { seededNow: false };
    }

    const [existingCats, existingServices] = await Promise.all([
      getRecordMap(kv, KV_KEYS.categories),
      getRecordMap(kv, KV_KEYS.services),
    ]);

    if (Object.keys(existingCats).length > 0 || Object.keys(existingServices).length > 0) {
      try {
        await kvPutJson(kv, KV_KEYS.meta, { version: 1, catalogSeeded: true });
      } catch (err) {
        console.error('Could not mark catalogSeeded meta:', err);
      }
      seedVerifiedInIsolate = true;
      return {
        seededNow: false,
        categories: existingCats,
        services: existingServices,
      };
    }

    const { categories, services } = buildSeedCatalogRecords();
    await Promise.all([
      kvPutJson(kv, KV_KEYS.categories, categories),
      kvPutJson(kv, KV_KEYS.services, services),
      kvPutJson(kv, KV_KEYS.meta, { version: 1, catalogSeeded: true }),
    ]);
    seedVerifiedInIsolate = true;
    return { seededNow: true, categories, services };
  })();

  try {
    return await seedInFlight;
  } finally {
    seedInFlight = null;
  }
}

export function resetIsolateSeedCache(): void {
  seedVerifiedInIsolate = false;
  seedInFlight = null;
}

// --- Admin Config Helpers ---
export function getDefaultAdminUsername(env: CFEnv): string {
  return (env.ADMIN_USERNAME || 'Companydocx').trim() || 'Companydocx';
}

export function getDefaultAdminEmail(env: CFEnv): string {
  return (env.ADMIN_EMAIL || 'admin@companydocx.com').trim().toLowerCase() || 'admin@companydocx.com';
}

export function getEnvAdminPassword(env: CFEnv): string {
  return (env.ADMIN_PASSWORD || '').trim();
}

export function isEnvPasswordConfigured(env: CFEnv): boolean {
  return getEnvAdminPassword(env).length > 0;
}

export function isValidAdminIdentifier(
  input: string,
  env: CFEnv,
  stored?: AdminCredentialRecord | null,
): boolean {
  const normalized = (input || '').trim().toLowerCase();
  if (!normalized) return false;
  const accepted = new Set<string>([
    getDefaultAdminUsername(env).toLowerCase(),
    getDefaultAdminEmail(env).toLowerCase(),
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

export function getAuthorizedAdminEmails(
  env: CFEnv,
  stored?: AdminCredentialRecord | null,
): Set<string> {
  const allowed = new Set<string>([
    'logaprasath@companydocx.com',
    'admin@companydocx.com',
    'aadmin@companydocx.com',
  ]);
  const defaultEmail = getDefaultAdminEmail(env);
  if (defaultEmail.includes('@')) allowed.add(defaultEmail);
  if (stored?.email && stored.email.includes('@')) allowed.add(stored.email.toLowerCase());
  return allowed;
}

// --- Session Helpers ---
// Avoids mutable KV secret races:
// - When env.SESSION_SECRET (>= 16 chars) is set: issues HMAC-signed tokens verified
//   instantaneously across all edge POPs with KV-backed revocation checks.
// - Otherwise: stores deterministic SHA-256 hashes of 256-bit CSPRNG tokens in KV
//   plus a bounded isolate write-through cache to eliminate immediate post-login 401s.

const REVOKED_BEFORE_KEY = 'companydocx:sessions-revoked-before';
const REVOKED_SESSION_PREFIX = 'companydocx:revoked:';
const RECENT_SESSION_CACHE_MAX = 64;
const recentSessionsCache = new Map<string, InternalSessionRecord>();

function getEnvSessionSecret(env: CFEnv): string | null {
  const raw = (env.SESSION_SECRET || '').trim();
  return raw.length >= 16 ? raw : null;
}

function encodeBase64UrlJson(obj: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64UrlJson<T>(segment: string): T | null {
  try {
    const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  } catch {
    return null;
  }
}

async function computeTokenHash(env: CFEnv, rawToken: string): Promise<string> {
  const envSecret = getEnvSessionSecret(env);
  if (envSecret) {
    return hmacSha256Hex(envSecret, rawToken);
  }
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rawToken));
  const bytes = new Uint8Array(digest);
  let out = '';
  for (let i = 0; i < bytes.length; i++) out += bytes[i].toString(16).padStart(2, '0');
  return out;
}

function rememberSession(tokenHash: string, record: InternalSessionRecord): void {
  if (recentSessionsCache.size >= RECENT_SESSION_CACHE_MAX) {
    const firstKey = recentSessionsCache.keys().next().value;
    if (firstKey) recentSessionsCache.delete(firstKey);
  }
  recentSessionsCache.set(tokenHash, record);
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

async function getSessionIndex(kv: KVNamespace): Promise<string[]> {
  const raw = await kvGetJson<string[]>(kv, KV_KEYS.sessionIndex);
  return Array.isArray(raw) ? raw.filter((v): v is string => typeof v === 'string') : [];
}

export async function createAdminSession(
  env: CFEnv,
  kv: KVNamespace,
  params: {
    username: string;
    email: string;
    authSource: 'env' | 'store' | 'google';
  },
): Promise<{ token: string; session: AdminSessionUser }> {
  const now = Date.now();
  const expiresMs = now + SESSION_ABSOLUTE_MS;
  const idleExpiresMs = Math.min(expiresMs, now + SESSION_IDLE_MS);
  const sessionId = generateRandomHex(8);
  const envSecret = getEnvSessionSecret(env);

  let rawToken: string;
  if (envSecret) {
    const payload = {
      sid: sessionId,
      u: params.username,
      e: params.email,
      src: params.authSource,
      iat: now,
      exp: expiresMs,
    };
    const encoded = encodeBase64UrlJson(payload);
    const sig = await hmacSha256Hex(envSecret, `cdx1.${encoded}`);
    rawToken = `cdx1.${encoded}.${sig}`;
  } else {
    rawToken = generateRandomToken(32);
  }

  const tokenHash = await computeTokenHash(env, rawToken);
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

  rememberSession(tokenHash, record);

  const index = await getSessionIndex(kv);
  const trimmedIndex = index.slice(-24);
  const nextIndex = trimmedIndex.includes(tokenHash) ? trimmedIndex : [...trimmedIndex, tokenHash];

  await Promise.all([
    kvPutJson(kv, `${KV_KEYS.sessionPrefix}${tokenHash}`, record, SESSION_TTL_SECONDS),
    kvPutJson(kv, KV_KEYS.sessionIndex, nextIndex),
  ]);

  return { token: rawToken, session: toPublicSession(record) };
}

export function extractBearerToken(request: Request): string | null {
  const header = request.headers.get('authorization');
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  if (!token || token.length < 20 || token.length > 1024) return null;
  return token;
}

export async function verifyAdminSessionToken(
  env: CFEnv,
  kv: KVNamespace,
  rawToken: string | null,
): Promise<AdminSessionUser | null> {
  if (!rawToken) return null;
  const now = Date.now();
  const envSecret = getEnvSessionSecret(env);

  // Fast path: stateless HMAC-verified token + KV revocation check (immune to KV replication lag)
  if (envSecret && rawToken.startsWith('cdx1.')) {
    const parts = rawToken.split('.');
    if (parts.length !== 3) return null;
    const expectedSig = await hmacSha256Hex(envSecret, `cdx1.${parts[1]}`);
    if (parts[2].length !== expectedSig.length) return null;
    let diff = 0;
    for (let i = 0; i < parts[2].length; i++) diff |= parts[2].charCodeAt(i) ^ expectedSig.charCodeAt(i);
    if (diff !== 0) return null;

    const payload = decodeBase64UrlJson<{
      sid: string;
      u: string;
      e: string;
      src: 'env' | 'store' | 'google';
      iat: number;
      exp: number;
    }>(parts[1]);
    if (!payload || !payload.sid || typeof payload.exp !== 'number' || now >= payload.exp) {
      return null;
    }

    const [revokedFlag, revokedBeforeRaw] = await Promise.all([
      kv.get(`${REVOKED_SESSION_PREFIX}${payload.sid}`),
      kv.get(REVOKED_BEFORE_KEY),
    ]);
    if (revokedFlag) return null;
    const revokedBefore = Number(revokedBeforeRaw || '0');
    if (Number.isFinite(revokedBefore) && revokedBefore > 0 && payload.iat <= revokedBefore) {
      return null;
    }

    const idleExpiresMs = Math.min(payload.exp, now + SESSION_IDLE_MS);
    return {
      sessionId: payload.sid,
      username: payload.u,
      email: payload.e,
      role: 'admin',
      authSource: payload.src,
      createdAt: new Date(payload.iat).toISOString(),
      expiresAt: new Date(payload.exp).toISOString(),
      idleExpiresAt: new Date(idleExpiresMs).toISOString(),
    };
  }

  // Deterministic SHA-256 KV session lookup (with bounded isolate write-through cache)
  const tokenHash = await computeTokenHash(env, rawToken);
  const key = `${KV_KEYS.sessionPrefix}${tokenHash}`;
  let record = await kvGetJson<InternalSessionRecord>(kv, key);
  if (!record) {
    record = recentSessionsCache.get(tokenHash) || null;
  }
  if (!record) return null;

  if (now >= record.expiresMs || now - record.lastSeenMs >= SESSION_IDLE_MS) {
    recentSessionsCache.delete(tokenHash);
    await kv.delete(key).catch(() => undefined);
    return null;
  }

  if (now - record.lastSeenMs >= SESSION_TOUCH_INTERVAL_MS) {
    record.lastSeenMs = now;
    const nextIdle = Math.min(record.expiresMs, now + SESSION_IDLE_MS);
    record.idleExpiresAt = new Date(nextIdle).toISOString();
    rememberSession(tokenHash, record);
    const remainingSec = Math.max(60, Math.floor((record.expiresMs - now) / 1000));
    await kvPutJson(kv, key, record, remainingSec).catch(() => undefined);
  }

  return toPublicSession(record);
}

export async function revokeSessionToken(
  env: CFEnv,
  kv: KVNamespace,
  rawToken: string | null,
): Promise<void> {
  if (!rawToken) return;
  const tokenHash = await computeTokenHash(env, rawToken);
  recentSessionsCache.delete(tokenHash);

  const tasks: Array<Promise<unknown>> = [kv.delete(`${KV_KEYS.sessionPrefix}${tokenHash}`)];
  if (rawToken.startsWith('cdx1.')) {
    const parts = rawToken.split('.');
    const payload = parts.length === 3 ? decodeBase64UrlJson<{ sid?: string }>(parts[1]) : null;
    if (payload?.sid) {
      tasks.push(kv.put(`${REVOKED_SESSION_PREFIX}${payload.sid}`, '1', { expirationTtl: SESSION_TTL_SECONDS }));
    }
  }
  const index = await getSessionIndex(kv);
  const nextIndex = index.filter((h) => h !== tokenHash);
  if (nextIndex.length !== index.length) {
    tasks.push(kvPutJson(kv, KV_KEYS.sessionIndex, nextIndex));
  }
  await Promise.all(tasks);
}

export async function revokeAllSessionsExcept(
  env: CFEnv,
  kv: KVNamespace,
  keepRawToken?: string | null,
): Promise<number> {
  const keepHash = keepRawToken ? await computeTokenHash(env, keepRawToken) : null;
  const keepRecord = keepHash ? recentSessionsCache.get(keepHash) : undefined;
  recentSessionsCache.clear();
  if (keepHash && keepRecord) recentSessionsCache.set(keepHash, keepRecord);

  const index = await getSessionIndex(kv);
  let removed = 0;
  const tasks: Array<Promise<unknown>> = [];
  for (const hash of index) {
    if (hash !== keepHash) {
      tasks.push(kv.delete(`${KV_KEYS.sessionPrefix}${hash}`));
      removed += 1;
    }
  }
  if (!keepRawToken) {
    tasks.push(kv.put(REVOKED_BEFORE_KEY, String(Date.now()), { expirationTtl: SESSION_TTL_SECONDS }));
  }
  const nextIndex = keepHash && index.includes(keepHash) ? [keepHash] : [];
  tasks.push(kvPutJson(kv, KV_KEYS.sessionIndex, nextIndex));
  await Promise.all(tasks);
  return removed;
}

export async function countActiveSessions(kv: KVNamespace): Promise<number> {
  const index = await getSessionIndex(kv);
  return Math.max(1, index.length);
}

// --- Rate Limiting Helpers ---
function getClientIp(request: Request): string {
  return (
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0] ||
    'unknown'
  )
    .trim()
    .slice(0, 64);
}

function getLoginRateKeys(request: Request, identifier?: string): string[] {
  const ip = getClientIp(request);
  const idPart = (identifier || '').trim().toLowerCase().slice(0, 80);
  const keys = [`${KV_KEYS.loginRlPrefix}${ip}`];
  if (idPart) keys.push(`${KV_KEYS.loginRlPrefix}${ip}::${idPart}`);
  return keys;
}

export async function checkLoginRateLimit(
  kv: KVNamespace,
  request: Request,
  identifier: string,
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const now = Date.now();
  const keys = getLoginRateKeys(request, identifier);
  const buckets = await Promise.all(keys.map((k) => kvGetJson<RateLimitBucket>(kv, k)));
  let maxRetryMs = 0;
  for (const bucket of buckets) {
    if (bucket && bucket.lockedUntil > now) {
      maxRetryMs = Math.max(maxRetryMs, bucket.lockedUntil - now);
    }
  }
  if (maxRetryMs > 0) {
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil(maxRetryMs / 1000)) };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export async function recordLoginFailure(
  kv: KVNamespace,
  request: Request,
  identifier: string,
): Promise<void> {
  const now = Date.now();
  const keys = getLoginRateKeys(request, identifier);
  await Promise.all(
    keys.map(async (key) => {
      try {
        const current = await kvGetJson<RateLimitBucket>(kv, key);
        if (!current || current.resetAt <= now) {
          await kvPutJson(
            kv,
            key,
            { count: 1, resetAt: now + LOGIN_WINDOW_MS, lockedUntil: 0 },
            LOGIN_RL_TTL_SECONDS,
          );
          return;
        }
        const nextCount = current.count + 1;
        const nextBucket: RateLimitBucket =
          nextCount >= LOGIN_MAX_ATTEMPTS
            ? {
                count: nextCount,
                resetAt: now + LOGIN_LOCKOUT_MS,
                lockedUntil: now + LOGIN_LOCKOUT_MS,
              }
            : {
                count: nextCount,
                resetAt: current.resetAt,
                lockedUntil: current.lockedUntil,
              };
        await kvPutJson(kv, key, nextBucket, LOGIN_RL_TTL_SECONDS);
      } catch (err) {
        console.error('Rate-limit write skipped:', err);
      }
    }),
  );
}

export async function clearLoginFailures(
  kv: KVNamespace,
  request: Request,
  identifier: string,
): Promise<void> {
  const keys = getLoginRateKeys(request, identifier);
  await Promise.all(keys.map((k) => kv.delete(k).catch(() => undefined)));
}

export async function allowPublicEnquiry(
  kv: KVNamespace,
  request: Request,
): Promise<boolean> {
  const ip = getClientIp(request);
  const key = `${KV_KEYS.enquiryRlPrefix}${ip}`;
  const now = Date.now();
  const bucket = await kvGetJson<{ count: number; resetAt: number }>(kv, key);
  if (!bucket || bucket.resetAt <= now) {
    try {
      await kvPutJson(kv, key, { count: 1, resetAt: now + ENQUIRY_WINDOW_MS }, ENQUIRY_RL_TTL_SECONDS);
    } catch (err) {
      console.error('Enquiry rate-limit write skipped:', err);
    }
    return true;
  }
  if (bucket.count >= ENQUIRY_MAX_PER_WINDOW) return false;
  try {
    await kvPutJson(
      kv,
      key,
      { count: bucket.count + 1, resetAt: bucket.resetAt },
      ENQUIRY_RL_TTL_SECONDS,
    );
  } catch (err) {
    console.error('Enquiry rate-limit update skipped:', err);
  }
  return true;
}

// --- Input Sanitizers & Validators (strict parity with server/store.ts) ---
function safeString(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

function safeImageUrl(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > 200000) return '';
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    lower.startsWith('/') ||
    lower.startsWith('data:image/jpeg;base64,') ||
    lower.startsWith('data:image/png;base64,') ||
    lower.startsWith('data:image/webp;base64,')
  ) {
    return trimmed;
  }
  return '';
}

function safeWebUrl(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim().slice(0, maxLen);
  if (!trimmed) return '';
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('https://') || lower.startsWith('http://')) {
    return trimmed;
  }
  return '';
}

function safeStringList(val: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function sanitizeId(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const cleaned = input
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
  return cleaned.length >= 1 ? cleaned : null;
}

export function isValidEmail(email: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) && email.length <= 160;
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^\d]/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function isValidHexColor(color: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(color);
}

export function validateCategoryPayload(
  raw: StoredRecord,
  forcedId?: string,
): StoredRecord | { error: string } {
  const name = safeString(raw.name, 120);
  if (name.length < 2) return { error: 'Category name must be at least 2 characters.' };
  const rawCode = safeString(raw.code, 12).toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const id = sanitizeId(forcedId || raw.id || rawCode || slugify(name));
  if (!id) return { error: 'Invalid category identifier.' };
  const code = rawCode || id.toUpperCase().slice(0, 6);
  const shortName = safeString(raw.shortName, 40, name.slice(0, 40));

  return {
    id,
    code,
    name,
    shortName,
    description: safeString(raw.description, 400),
    iconName: safeString(raw.iconName, 60, 'Briefcase'),
    defaultImage: safeImageUrl(raw.defaultImage),
    sortOrder: Number.isFinite(Number(raw.sortOrder)) ? Number(raw.sortOrder) : 99,
    updatedAt: new Date().toISOString(),
    source: 'server',
  };
}

export function validateServicePayload(
  raw: StoredRecord,
  forcedId?: string,
): StoredRecord | { error: string } {
  const name = safeString(raw.name, 140);
  if (name.length < 2) return { error: 'Service name must be at least 2 characters.' };
  const id = sanitizeId(forcedId || raw.id || slugify(name));
  if (!id) return { error: 'Invalid service identifier.' };
  const categoryId = sanitizeId(safeString(raw.categoryId, 24).toUpperCase());
  if (!categoryId) return { error: 'Please select or enter a valid service category.' };

  const govtFee = Math.max(0, Number(raw.govtFee) || 0);
  const professionalFee = Math.max(0, Number(raw.professionalFee) || 0);
  const rawTotal = Number(raw.totalPrice);
  const totalPrice = Number.isFinite(rawTotal) && rawTotal >= 0 ? rawTotal : govtFee + professionalFee;
  const faqsRaw = Array.isArray(raw.faqs) ? raw.faqs : [];
  const faqs = faqsRaw
    .filter((f): f is { question: unknown; answer: unknown } => typeof f === 'object' && f !== null)
    .map((f) => ({
      question: safeString(f.question, 300),
      answer: safeString(f.answer, 1200),
    }))
    .filter((f) => f.question && f.answer)
    .slice(0, 15);

  const slug = slugify(safeString(raw.slug, 120) || name) || id.toLowerCase();
  const nowIso = new Date().toISOString();

  return {
    id,
    slug,
    name,
    categoryId,
    categoryName: safeString(raw.categoryName, 120, `Category ${categoryId}`),
    shortDescription: safeString(raw.shortDescription, 320, name),
    description: safeString(raw.description, 4000, safeString(raw.shortDescription, 320, name)),
    imageUrl: safeImageUrl(raw.imageUrl),
    iconName: safeString(raw.iconName, 60, 'Scale'),
    benefits: safeStringList(raw.benefits, 20, 260),
    eligibility: safeStringList(raw.eligibility, 20, 260),
    requiredDocuments: safeStringList(raw.requiredDocuments, 40, 260),
    govtFee,
    govtFeeLabel: safeString(raw.govtFeeLabel, 120, 'As applicable'),
    professionalFee,
    totalPrice,
    showPrice: Boolean(raw.showPrice),
    processingTime: safeString(raw.processingTime, 120, '5 – 10 working days'),
    faqs,
    active: Boolean(raw.active),
    deleted: Boolean(raw.deleted),
    featured: Boolean(raw.featured),
    sortOrder: Number.isFinite(Number(raw.sortOrder)) ? Number(raw.sortOrder) : 999,
    updatedAt: nowIso,
    source: 'server',
  };
}

export function validateOfferPayload(
  raw: StoredRecord,
  forcedId?: string,
): StoredRecord | { error: string } {
  const title = safeString(raw.title, 160);
  if (title.length < 2) return { error: 'Offer title must be at least 2 characters.' };
  const id = sanitizeId(forcedId || raw.id || `offer-${slugify(title)}`);
  if (!id) return { error: 'Invalid offer identifier.' };
  const validUntil = safeString(raw.validUntil, 10, '2027-06-30');
  const safeValidUntil = /^\d{4}-\d{2}-\d{2}$/.test(validUntil) ? validUntil : '2027-06-30';

  return {
    id,
    title,
    serviceName: safeString(raw.serviceName, 140, title),
    serviceId: safeString(raw.serviceId, 100),
    originalPrice: Math.max(0, Number(raw.originalPrice) || 0),
    offerPrice: Math.max(0, Number(raw.offerPrice) || 0),
    description: safeString(raw.description, 1000),
    imageUrl: safeImageUrl(raw.imageUrl),
    validUntil: safeValidUntil,
    active: Boolean(raw.active),
    deleted: Boolean(raw.deleted),
    updatedAt: new Date().toISOString(),
    source: 'server',
  };
}

export function validateClientPayload(
  raw: StoredRecord,
  forcedId?: string,
): StoredRecord | { error: string } {
  const name = safeString(raw.name, 140);
  if (name.length < 2) return { error: 'Client name must be at least 2 characters.' };
  const id = sanitizeId(forcedId || raw.id || `client-${slugify(name)}`);
  if (!id) return { error: 'Invalid client identifier.' };

  return {
    id,
    name,
    initials: safeString(raw.initials, 6).toUpperCase(),
    entityType: safeString(raw.entityType, 60, 'Company'),
    city: safeString(raw.city, 60, 'Chennai'),
    servicesProvided: safeString(raw.servicesProvided, 320),
    logoUrl: safeImageUrl(raw.logoUrl),
    active: Boolean(raw.active),
    deleted: Boolean(raw.deleted),
    sortOrder: Number.isFinite(Number(raw.sortOrder)) ? Number(raw.sortOrder) : 99,
    updatedAt: new Date().toISOString(),
    source: 'server',
  };
}

export function validateReviewPayload(
  raw: StoredRecord,
  forcedId?: string,
): StoredRecord | { error: string } {
  const authorName = safeString(raw.authorName, 120);
  if (authorName.length < 2) return { error: 'Author name must be at least 2 characters.' };
  const message = safeString(raw.message, 1200);
  if (message.length < 2) return { error: 'Review message must be at least 2 characters.' };
  const id = sanitizeId(forcedId || raw.id || `review-${slugify(authorName)}`);
  if (!id) return { error: 'Invalid review identifier.' };
  const rawChannel = safeString(raw.channel, 16, 'google');
  const channel = VALID_CHANNELS.has(rawChannel) ? rawChannel : 'google';
  const rating = Math.min(5, Math.max(1, Math.round(Number(raw.rating) || 5)));

  return {
    id,
    channel,
    authorName,
    subtitle: safeString(raw.subtitle, 160),
    serviceTag: safeString(raw.serviceTag, 140),
    dateLabel: safeString(raw.dateLabel, 40),
    rating,
    message,
    imageUrl: safeImageUrl(raw.imageUrl),
    active: Boolean(raw.active),
    deleted: Boolean(raw.deleted),
    sortOrder: Number.isFinite(Number(raw.sortOrder)) ? Number(raw.sortOrder) : 99,
    updatedAt: new Date().toISOString(),
    source: 'server',
  };
}

export function validateSiteSettingsPayload(raw: StoredRecord): StoredRecord | { error: string } {
  const firmName = safeString(raw.firmName, 120);
  if (firmName.length < 2) return { error: 'Firm name must be at least 2 characters.' };
  const email = safeString(raw.email, 160).toLowerCase();
  if (!isValidEmail(email)) return { error: 'Please provide a valid contact email address.' };
  const pickHex = (val: unknown, fallback: string): string => {
    const str = safeString(val, 7, fallback);
    return isValidHexColor(str) ? str : fallback;
  };
  const rawTheme = safeString(raw.surfaceTheme, 12, 'ivory');

  return {
    firmName,
    tagline: safeString(raw.tagline, 120),
    heroHeading: safeString(raw.heroHeading, 220),
    heroSubheading: safeString(raw.heroSubheading, 500),
    heroImageUrl: safeImageUrl(raw.heroImageUrl),
    logoUrl: safeImageUrl(raw.logoUrl),
    primaryColor: pickHex(raw.primaryColor, '#051933'),
    primaryDeepColor: pickHex(raw.primaryDeepColor, '#030F1F'),
    accentColor: pickHex(raw.accentColor, '#D4A53A'),
    accentHoverColor: pickHex(raw.accentHoverColor, '#B8861E'),
    canvasColor: pickHex(raw.canvasColor, '#F9F7F3'),
    subtleSurfaceColor: pickHex(raw.subtleSurfaceColor, '#EFEAE0'),
    cardColor: pickHex(raw.cardColor, '#FFFFFF'),
    borderColor: pickHex(raw.borderColor, '#DDD5C4'),
    textPrimaryColor: pickHex(raw.textPrimaryColor, '#081526'),
    textSecondaryColor: pickHex(raw.textSecondaryColor, '#394659'),
    textMutedColor: pickHex(raw.textMutedColor, '#5C6779'),
    surfaceTheme: VALID_THEMES.has(rawTheme) ? rawTheme : 'ivory',
    phone: safeString(raw.phone, 60),
    whatsapp: safeString(raw.whatsapp, 30),
    email,
    address: safeString(raw.address, 300),
    website: safeWebUrl(raw.website, 160),
    reviewLink: safeWebUrl(raw.reviewLink, 300),
    mapUrl: safeWebUrl(raw.mapUrl, 500),
    googleRatingLabel: safeString(raw.googleRatingLabel, 40, '4.9 / 5.0'),
    officeHours: safeString(raw.officeHours, 120),
    aboutIntro: safeString(raw.aboutIntro, 2000),
    mission: safeString(raw.mission, 1000),
    vision: safeString(raw.vision, 1000),
    announcementText: safeString(raw.announcementText, 240),
    hiddenServiceIds: Array.from(new Set(safeStringList(raw.hiddenServiceIds, 150, 100))),
    hiddenOfferIds: Array.from(new Set(safeStringList(raw.hiddenOfferIds, 100, 100))),
    hiddenClientIds: Array.from(new Set(safeStringList(raw.hiddenClientIds, 150, 100))),
    hiddenReviewIds: Array.from(new Set(safeStringList(raw.hiddenReviewIds, 150, 100))),
    updatedAt: new Date().toISOString(),
  };
}

export function validateNewEnquiryPayload(
  raw: StoredRecord,
  allowAdminFields = false,
): StoredRecord | { error: string } {
  const customerName = safeString(raw.customerName, 120);
  if (customerName.length < 2) return { error: 'Please enter your full name.' };
  const mobileNumber = safeString(raw.mobileNumber, 24);
  if (!isValidPhone(mobileNumber)) {
    return { error: 'Please enter a valid mobile number (7–15 digits).' };
  }
  const whatsappRaw = safeString(raw.whatsappNumber, 24) || mobileNumber;
  if (!isValidPhone(whatsappRaw)) {
    return { error: 'Please enter a valid WhatsApp number.' };
  }
  const email = safeString(raw.email, 160).toLowerCase();
  if (!isValidEmail(email)) return { error: 'Please enter a valid email address.' };
  const serviceName = safeString(raw.serviceName, 160);
  if (serviceName.length < 2) return { error: 'Please select a service.' };

  const rawContact = safeString(raw.preferredContact, 20, 'WhatsApp');
  const preferredContact = VALID_CONTACTS.has(rawContact) ? rawContact : 'WhatsApp';

  const rawStatus = allowAdminFields ? safeString(raw.status, 20, 'new') : 'new';
  const status = VALID_STATUSES.has(rawStatus) ? rawStatus : 'new';

  const enquiryRef = generateEnquiryRef();
  const id = sanitizeId(`enq-${enquiryRef.toLowerCase()}-${Date.now().toString(36)}`)!;
  const nowIso = new Date().toISOString();

  return {
    id,
    enquiryRef,
    customerName,
    mobileNumber,
    whatsappNumber: whatsappRaw,
    email,
    serviceCategory: safeString(raw.serviceCategory, 120, 'General Consultation'),
    serviceName,
    serviceId: safeString(raw.serviceId, 100),
    message: safeString(raw.message, 2000),
    preferredContact,
    status,
    adminNotes: allowAdminFields ? safeString(raw.adminNotes, 1500) : '',
    submittedAtIso: nowIso,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function validateEnquiryUpdatePayload(
  raw: StoredRecord,
): { status: string; adminNotes: string } | { error: string } {
  const status = safeString(raw.status, 20);
  if (!VALID_STATUSES.has(status)) return { error: 'Invalid enquiry status.' };
  const adminNotes = safeString(raw.adminNotes, 1500);
  return { status, adminNotes };
}
