// Cloudflare Workers (with Static Assets) entry point + built-in SQLite
// Durable Object storage (CompanyDocxStore).
//
// Auto-provisions strongly consistent persistent storage on Cloudflare Workers
// Free & Paid plans with zero manual KV namespace ID setup. If an external
// COMPANYDOCX_STORE KV binding is also present, it takes precedence.

import { onRequest } from './functions/api/[[path]].ts';
import type { CFEnv, KVNamespace } from './functions/_lib/store.ts';

interface SqlCursorLite {
  toArray(): Array<Record<string, unknown>>;
}

interface SqlStorageLite {
  exec(query: string, ...bindings: unknown[]): SqlCursorLite;
}

interface DurableObjectStateLite {
  storage: {
    sql: SqlStorageLite;
  };
}

interface DurableObjectStubLite {
  fetch(input: string, init?: RequestInit): Promise<Response>;
}

interface DurableObjectNamespaceLite {
  idFromName(name: string): unknown;
  get(id: unknown): DurableObjectStubLite;
}

export interface WorkerEnv extends CFEnv {
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
  STORE_DO?: DurableObjectNamespaceLite;
}

// SQLite-backed Durable Object acting as a strongly consistent, persistent
// key-value store (immune to KV eventual consistency lag and 1k/day write caps).
export class CompanyDocxStore {
  private readonly sql: SqlStorageLite;
  private initialized = false;

  constructor(ctx: DurableObjectStateLite) {
    this.sql = ctx.storage.sql;
  }

  private ensureSchema(): void {
    if (this.initialized) return;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS kv_store (
        k TEXT PRIMARY KEY,
        v TEXT NOT NULL,
        exp_ms INTEGER
      )
    `);
    this.initialized = true;
  }

  async fetch(request: Request): Promise<Response> {
    this.ensureSchema();
    const url = new URL(request.url);
    if (url.pathname !== '/__store') {
      return new Response('Not found', { status: 404 });
    }

    try {
      const method = request.method.toUpperCase();

      if (method === 'GET') {
        const key = url.searchParams.get('key') || '';
        if (!key) return Response.json({ found: false }, { status: 200 });
        const rows = this.sql
          .exec('SELECT v, exp_ms FROM kv_store WHERE k = ?', key)
          .toArray();
        const row = rows[0];
        if (!row) return Response.json({ found: false }, { status: 200 });
        const expMs = row.exp_ms === null || row.exp_ms === undefined ? null : Number(row.exp_ms);
        if (expMs !== null && Number.isFinite(expMs) && Date.now() >= expMs) {
          this.sql.exec('DELETE FROM kv_store WHERE k = ?', key);
          return Response.json({ found: false }, { status: 200 });
        }
        return Response.json({ found: true, value: String(row.v) }, { status: 200 });
      }

      if (method === 'PUT') {
        const body = (await request.json()) as {
          key?: unknown;
          value?: unknown;
          expirationTtl?: unknown;
        };
        if (typeof body.key !== 'string' || !body.key || typeof body.value !== 'string') {
          return Response.json({ error: 'Invalid store payload' }, { status: 400 });
        }
        const ttl = Number(body.expirationTtl);
        const expMs = Number.isFinite(ttl) && ttl > 0 ? Math.floor(Date.now() + ttl * 1000) : null;
        this.sql.exec(
          'INSERT INTO kv_store (k, v, exp_ms) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, exp_ms = excluded.exp_ms',
          body.key,
          body.value,
          expMs,
        );
        return Response.json({ ok: true }, { status: 200 });
      }

      if (method === 'DELETE') {
        const key = url.searchParams.get('key') || '';
        if (key) {
          this.sql.exec('DELETE FROM kv_store WHERE k = ?', key);
        }
        return Response.json({ ok: true }, { status: 200 });
      }

      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    } catch (err) {
      console.error('CompanyDocxStore error:', err);
      return Response.json({ error: 'Storage operation failed' }, { status: 500 });
    }
  }
}

function createDurableObjectStoreAdapter(stub: DurableObjectStubLite): KVNamespace {
  async function getImpl(key: string, options?: { type?: 'text' | 'json' }): Promise<unknown> {
    const res = await stub.fetch(
      `https://store.internal/__store?key=${encodeURIComponent(key)}`,
      { method: 'GET' },
    );
    if (!res.ok) throw new Error(`Durable Object store read failed (HTTP ${res.status})`);
    const payload = (await res.json()) as { found?: boolean; value?: string };
    if (!payload.found || typeof payload.value !== 'string') return null;
    if (options?.type === 'json') {
      try {
        return JSON.parse(payload.value);
      } catch {
        return null;
      }
    }
    return payload.value;
  }

  return {
    get: getImpl as KVNamespace['get'],
    async put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void> {
      const res = await stub.fetch('https://store.internal/__store', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key,
          value,
          expirationTtl: options?.expirationTtl,
        }),
      });
      if (!res.ok) throw new Error(`Durable Object store write failed (HTTP ${res.status})`);
    },
    async delete(key: string): Promise<void> {
      const res = await stub.fetch(
        `https://store.internal/__store?key=${encodeURIComponent(key)}`,
        { method: 'DELETE' },
      );
      if (!res.ok) throw new Error(`Durable Object store delete failed (HTTP ${res.status})`);
    },
  };
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      let resolvedEnv: CFEnv = env;
      if (!env.COMPANYDOCX_STORE && env.STORE_DO) {
        const stub = env.STORE_DO.get(env.STORE_DO.idFromName('primary'));
        resolvedEnv = {
          ...env,
          COMPANYDOCX_STORE: createDurableObjectStoreAdapter(stub),
          STORAGE_BACKEND: 'durable-object-sqlite',
        };
      } else if (env.COMPANYDOCX_STORE) {
        resolvedEnv = {
          ...env,
          STORAGE_BACKEND: 'kv',
        };
      }
      return onRequest({ request, env: resolvedEnv, params: {} });
    }
    return env.ASSETS.fetch(request);
  },
};
