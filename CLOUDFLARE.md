# Deploying CompanyDocx on Cloudflare

This project is configured for **Cloudflare Workers with Static Assets** (`npx wrangler deploy` — Cloudflare's default Git deployment command) and also remains compatible with Cloudflare Pages:

- Static React + Vite frontend served from Cloudflare's global CDN (`./dist`)
- Native SPA fallback (`not_found_handling = "single-page-application"`) so direct loads and refreshes on `/services/...`, `/admin`, and `/enquiry` work without redirect loops
- Serverless edge API entry point (`worker.ts` → `functions/api/[[path]].ts`) handling `/api` and `/api/*` via `run_worker_first`
- Persistent storage via **Cloudflare KV** (`COMPANYDOCX_STORE`)
- Automatic seeding of all 10 service divisions and 70 services on the first API request
- Pure Web Crypto authentication (`PBKDF2-SHA256` password hashing, `HMAC-SHA256` session tokens, lockout protection) with zero extra npm dependencies

---

## 1. Build & Deploy Settings (Cloudflare Dashboard)

1. Push this project to your GitHub repository.
2. In **Cloudflare Dashboard → Workers & Pages → Create → Connect to Git**.
3. Select your repository and verify these settings:
   - **Build command**: `npm run build`
   - **Deploy command**: `npx wrangler deploy` *(default)*
   - *(Optional)* Under **Build variables**, add `NODE_VERSION` = `22`.
4. Ensure `name` in `wrangler.toml` matches your Worker name in Cloudflare (currently `companydocx`).
5. Click **Save and Deploy**.

> If you created a **classic Pages** project instead of a Worker, set the deploy command to `npx wrangler pages deploy dist` (or keep using the default Worker deployment with `npx wrangler deploy`, which works out of the box with `wrangler.toml`).

---

## 2. Create & Bind the KV Namespace (`COMPANYDOCX_STORE`)

1. Go to **Storage & Databases → KV → Create a namespace**.
2. Name it: `companydocx-store` (or any label you prefer).
3. Open your Worker/project → **Settings → Bindings → Add → KV namespace**:
   - **Variable name**: `COMPANYDOCX_STORE` *(must match exactly)*
   - **KV namespace**: select `companydocx-store`
4. Trigger a **Retry deployment** (or push a commit) so the binding activates.

---

## 3. Configure Admin Secrets (Recommended)

In your Worker/project → **Settings → Variables and Secrets**, add (encrypt as **Secret** where shown):

| Variable | Type | Required | Purpose |
| --- | --- | --- | --- |
| `ADMIN_PASSWORD` | Secret | Recommended | Sets the admin password for `/admin` login (overrides first-time setup form). |
| `ADMIN_USERNAME` | Plaintext | Optional | Default: `Companydocx` |
| `ADMIN_EMAIL` | Plaintext | Optional | Default: `admin@companydocx.com` |
| `SESSION_SECRET` | Secret | Optional | Random 32+ char hex string for HMAC session hashing. If omitted, one is auto-generated and saved in KV. |

> If you leave `ADMIN_PASSWORD` unset, visiting `/admin` for the first time will let you create a strong administrator password directly inside the secure setup screen (stored as a salted PBKDF2-SHA256 hash in KV).

---

## 4. Allow Google Sign-In on Your Cloudflare Domain

To enable the **Sign in with Google** button inside `/admin`:

1. Open **Firebase Console → Project `gen-lang-client-0085685129` → Authentication → Settings → Authorized domains**.
2. Add your Cloudflare domains:
   - `<your-worker>.<your-subdomain>.workers.dev` (or `<your-project>.pages.dev`)
   - `companydocx.com`
   - `www.companydocx.com`

---

## 5. Optional: Direct CLI Deploy via Wrangler

If you prefer deploying from your terminal instead of GitHub:

```bash
npm run build
npx wrangler deploy
```

Make sure `COMPANYDOCX_STORE` is bound in the Cloudflare dashboard (or uncomment the `[[kv_namespaces]]` block inside `wrangler.toml` with your real namespace ID).

---

## 6. Post-Deploy Verification Checklist

1. Visit `https://<your-domain>/api/health` → confirm `"ok": true` and `"kvBound": true`.
2. Visit `https://<your-domain>/api/public/data` → confirm `10` categories and `70` services load.
3. Visit `https://<your-domain>/services` and refresh the page (`F5`) → confirm SPA routing works cleanly.
4. Visit `https://<your-domain>/admin` → sign in with your credentials (or Google account) and confirm dashboard, theme switcher, price show/hide, and service editor save properly.
5. Submit a test enquiry on `/enquiry` and confirm it appears in `/admin` → Enquiries.

---

## Notes on Included Config Files

- `wrangler.toml` — Cloudflare Workers with Static Assets configuration (`main = "worker.ts"`, `[assets]`, `not_found_handling = "single-page-application"`, `run_worker_first = ["/api", "/api/*"]`).
- `worker.ts` — Edge Worker entry point forwarding `/api` and `/api/*` to `functions/api/[[path]].ts` and delegating everything else to `env.ASSETS`.
- `public/_headers` — Applies baseline security headers, immutable caching for hashed assets, and `no-store` caching on `/api/auth/*` and `/api/admin/*`.
- `public/.assetsignore` — Prevents Pages-only metadata (`_routes.json`) from being uploaded as a public asset.

### Alternative Deployment (Separate Node Server)
The existing Express server (`server.ts`, `RAILWAY.md`, `railway.json`) remains intact if you ever choose to host the backend separately on Railway/Render.
