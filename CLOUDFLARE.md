# Deploying CompanyDocx on Cloudflare

This project is configured for **one-push deployment** on **Cloudflare Workers with Static Assets** (`npx wrangler deploy`) with **zero manual database creation**:

- Static React + Vite frontend served from Cloudflare's global CDN (`./dist`)
- Native SPA fallback (`not_found_handling = "single-page-application"`) so direct loads and refreshes on `/services/...`, `/admin`, and `/enquiry` always work
- Edge API (`worker.ts` → `functions/api/[[path]].ts`) handling `/api` and `/api/*` via `run_worker_first`
- **Auto-provisioned persistent storage**: SQLite-backed Durable Object (`CompanyDocxStore`, bound as `STORE_DO`) — free on Cloudflare Workers Free & Paid plans, strongly consistent, automatically created on deploy (no KV namespace ID needed!)
- Automatic seeding of all 10 service divisions and 70 services on the first API request
- Pure Web Crypto authentication (`PBKDF2-SHA256` password hashing, deterministic/HMAC-signed session tokens, lockout protection)

---

## 1. Deploy from GitHub

1. Push these changes to your GitHub repository.
2. In **Cloudflare Dashboard → Workers & Pages → `dilfcompanydocx` → Settings → Build**:
   - **Build command**: `npm run build`
   - **Deploy command**: `npx wrangler deploy` *(default)*
   - *(Optional)* Build variable: `NODE_VERSION` = `22`
3. Cloudflare automatically builds the app, deploys `worker.ts` + `./dist`, and creates the persistent `CompanyDocxStore` SQLite database!

---

## 2. Verify Live Endpoints

1. `https://dilfcompanydocx.logaprasath.workers.dev/api/health`  
   → confirm `"ok": true`, `"storageBound": true`, `"storageBackend": "durable-object-sqlite"`.
2. `https://dilfcompanydocx.logaprasath.workers.dev/api/auth/status`  
   → confirm `200 OK` (no red `503` errors!).
3. `https://dilfcompanydocx.logaprasath.workers.dev/api/public/data`  
   → confirm all `10` categories and `70` services load.
4. Visit `https://dilfcompanydocx.logaprasath.workers.dev/admin`  
   → create your strong administrator password on first visit (or set `ADMIN_PASSWORD` in Cloudflare Secrets).
5. Submit a test enquiry on `/enquiry` and confirm it appears immediately inside `/admin` → Enquiries.

---

## 3. Optional Recommended Secrets

Under **Worker `dilfcompanydocx` → Settings → Variables and Secrets**, you can add:

| Variable | Type | Purpose |
| --- | --- | --- |
| `ADMIN_PASSWORD` | Secret | Pre-sets the admin password for `/admin` (overrides the first-time setup screen). |
| `SESSION_SECRET` | Secret | Random 32+ char string for HMAC-signed sessions. |
| `ADMIN_USERNAME` | Plaintext | Default: `Companydocx` |
| `ADMIN_EMAIL` | Plaintext | Default: `admin@companydocx.com` |

---

## 4. Enable Google Sign-In on Your Cloudflare Domain

1. Open **Firebase Console → Project `gen-lang-client-0085685129` → Authentication → Settings → Authorized domains**.
2. Add:
   - `dilfcompanydocx.logaprasath.workers.dev`
   - `companydocx.com`
   - `www.companydocx.com`

---

## Alternative Deployment Notes

- If you ever prefer an external KV namespace instead of the built-in SQLite Durable Object, uncomment `[[kv_namespaces]]` in `wrangler.toml` with your KV namespace ID.
- The existing Express server (`server.ts`, `RAILWAY.md`, `railway.json`) remains intact if you ever want to host on Railway/Render.
