// Cloudflare Workers (with Static Assets) entry point.
// Routes /api and /api/* requests to the edge API handler while delegating all
// static files and SPA client routes to Cloudflare's global asset CDN.

import { onRequest } from './functions/api/[[path]].ts';
import type { CFEnv } from './functions/_lib/store.ts';

export interface WorkerEnv extends CFEnv {
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      return onRequest({ request, env, params: {} });
    }
    return env.ASSETS.fetch(request);
  },
};
