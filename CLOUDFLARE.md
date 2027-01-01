# Deploying CompanyDocx on Cloudflare Pages

This project is ready to deploy directly to **Cloudflare Pages** with:

- Static React + Vite frontend served from Cloudflare's global CDN (`dist/`)
- Serverless edge API under `functions/api/[[path]].ts` handling all `/api/*` routes
- Persistent storage via **Cloudflare KV** (`COMPANYDOCX_STORE`)
- Automatic seeding of all 10 service divisions and 70 services on the first API request
- Pure Web Crypto authentication (`PBKDF2-SHA256` password hashing, `HMAC-SHA256` session tokens, lockout protection) with zero extra npm dependencies

---

## 1. Connect & Build Settings (Cloudflare Dashboard)

1. Push this project to your GitHub repository.
2. In **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Select your repository and configure:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Under **Environment variables (Build)**, add:
   - `NODE_VERSION` = `22`
5. Click **Save and Deploy** (the first deploy completes before KV is bound — complete Step 2 right after).

---

## 2. Create & Bind the KV Namespace (`COMPANYDOCX_STORE`)

1. Go to **Storage & Databases → KV → Create a namespace**.
2. Name it: `companydocx-store` (or any label you prefer).
3. Open your Pages project → **Settings → Bindings → Add → KV namespace**:
   - **Variable name**: `COMPANYDOCX_STORE` *(must match exactly)*
   - **KV namespace**: select `companydocx-store`
   - Repeat for both **Production** and **Preview** environments if you use preview deployments.
4. Trigger a **Retry deployment** (or push a commit) so the binding activates.

---

## 3. Configure Admin Secrets (Recommended)

In your Pages project → **Settings → Variables and Secrets**, add (encrypt as **Secret** where shown):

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
   - `<your-project>.pages.dev`
   - `companydocx.com`
   - `www.companydocx.com`

---

## 5. Optional: Direct CLI Deploy via Wrangler

If you prefer deploying from your terminal instead of GitHub:

```bash
npm run build
npx wrangler pages deploy dist --project-name=companydocx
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

- `public/_routes.json` — Routes only `/api/*` to Pages Functions so pages and images stay fast and free on the CDN.
- `public/_redirects` — Serves `index.html` for client-side routes (`/services/...`, `/admin`, `/enquiry`).
- `public/_headers` — Applies baseline security headers, immutable caching for hashed assets, and `no-store` caching on `/api/auth/*` and `/api/admin/*`.
- `wrangler.toml` — Cloudflare Pages configuration template.

### Alternative Deployment (Separate Node Server)
The existing Express server (`server.ts`, `RAILWAY.md`, `railway.json`) remains intact if you ever choose to host the backend separately on Railway/Render.
