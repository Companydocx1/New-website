# CompanyDocx — Railway Production Deployment Guide

Complete guide to deploying **CompanyDocx — Law & Accounting Firm** (React + Vite SPA + Express + Firebase Auth & Firestore) to **Railway** in production.

---

## Architecture Overview

| Layer | Technology | Entry / Config |
| --- | --- | --- |
| Frontend | React 19, Vite, Tailwind CSS | `src/`, built to `dist/` |
| Server | Express (ESM, native Node 22+) | `server.ts` (`npm start`) |
| Health Check | HTTP `200` JSON | `GET /api/health` |
| Database & Auth | Firebase Firestore & Auth | `firebase-applet-config.json`, `firestore.rules` |
| Railway Config | Railpack builder | `railway.json` (fallback: `Procfile`) |

`server.ts` automatically detects the production `dist/` bundle, serves hashed `/assets/*` with long-term immutable caching, serves SPA routes (`/services/:slug`, `/required-documents`, `/enquiry`, `/admin`), returns JSON `404` for unknown `/api/*` paths, applies baseline security headers, binds to `0.0.0.0:$PORT`, and handles `SIGTERM`/`SIGINT` cleanly during redeploys.

---

## Prerequisites

- A **Railway** account (`https://railway.com`)
- This project pushed to a **GitHub** repository
- Access to the **Firebase Console** for project **`gen-lang-client-0085685129`**
- **Node.js `>= 22.0.0`** (already declared in `package.json` under `engines`)

---

## Step 1: Create & Deploy the Railway Service

1. In Railway, click **New Project → Deploy from GitHub Repo** and select your CompanyDocx repository.
2. Railway automatically detects `railway.json` and configures:
   - **Builder**: `RAILPACK`
   - **Build command**: `npm run build` (runs `vite build` → outputs `dist/`)
   - **Start command**: `npm start` (runs `node server.ts`)
   - **Health check path**: `/api/health` (timeout: `60s`)
   - **Restart policy**: `ON_FAILURE` (up to `5` retries)
   - **Watch patterns**: Only rebuilds when app/server/config files change (ignores doc-only edits).

---

## Step 2: Configure Environment Variables

Open **Railway → Your Service → Variables** and add:

| Variable | Value | Notes |
| --- | --- | --- |
| `NODE_ENV` | `production` | Forces production mode (`dist/` serving, no Vite dev server) |
| `APP_URL` | `https://<your-service>.up.railway.app` | Update to `https://companydocx.com` once custom domain is active |

> **Do not set `PORT` manually.** Railway automatically injects `PORT` at runtime, and `server.ts` binds to `0.0.0.0:${PORT}`.  
> **Do not commit `.env` files or secrets to GitHub.**

---

## Step 3: Generate Domain / Attach Custom Domain

1. Open **Railway → Your Service → Settings → Networking**.
2. Click **Generate Domain** to get a `https://<your-service>.up.railway.app` URL (Railway provisions TLS automatically).
3. *(Optional)* To use **`companydocx.com`**:
   - Click **+ Custom Domain** and add `companydocx.com` and `www.companydocx.com`.
   - Add the exact `CNAME` / DNS records shown by Railway at your domain registrar.
   - Update `APP_URL` in Railway Variables to `https://companydocx.com`.

---

## Step 4: Configure Firebase Authentication (Required for `/admin`)

These two settings are managed inside your **Firebase Console** (project **`gen-lang-client-0085685129`**) and cannot be set from code:

### A. Add Authorized Domains (fixes `auth/unauthorized-domain`)
1. Open: `https://console.firebase.google.com/project/gen-lang-client-0085685129/authentication/settings`
2. Under **Authorized domains → Add domain**, add each hostname (without `https://` or paths):
   - `<your-service>.up.railway.app`
   - `companydocx.com`
   - `www.companydocx.com`
   - Any preview domain you use for testing

### B. Enable Email/Password Sign-In (fixes `auth/operation-not-allowed`)
1. Open: `https://console.firebase.google.com/project/gen-lang-client-0085685129/authentication/providers`
2. Select **Email/Password** → toggle **Enable** → click **Save**.
3. Open `https://<your-domain>/admin`:
   - Click **First time? Set password**.
   - Enter username **`Companydocx`** (maps to `admin@companydocx.com`) and choose a strong password (minimum 8 characters).
   - Open the verification email sent to `admin@companydocx.com`, click the link, then return and click **I've Verified — Refresh**.

*(Google Sign-In with `logaprasath@companydocx.com` or `admin@companydocx.com` also works immediately once your domain is listed under Authorized domains.)*

---

## Step 5: Deploy & Verify Firestore Security Rules

Whenever `firestore.rules` changes, deploy rules against project `gen-lang-client-0085685129`:

```bash
npx firebase-tools deploy --only firestore:rules --project gen-lang-client-0085685129
```

Authorized admin accounts enforced by `firestore.rules`:
- `logaprasath@companydocx.com` (verified email)
- `admin@companydocx.com` (verified email)
- Any UID document present under `/admins/{uid}`

---

## Step 6: Post-Deployment Verification Checklist

- [ ] `GET https://<your-domain>/api/health` returns HTTP `200` with `{"ok":true,"status":"healthy","mode":"production"}`
- [ ] Homepage (`/`), Services (`/services`), Required Documents (`/required-documents`), and Enquiry (`/enquiry`) load cleanly
- [ ] Direct refresh on a nested route (e.g. `/services/private-limited-company` or `/admin`) returns HTTP `200` (not `404`)
- [ ] Submitting a test enquiry creates a `CDX-...` reference ID in Firestore
- [ ] `/admin` sign-in succeeds (Email/Password or Google) with zero `auth/unauthorized-domain` errors
- [ ] Editing a service price toggle, client card, or review persists across page reload

---

## Local Production Test

Before pushing to Railway, you can test the exact production runtime locally:

```bash
npm run lint
npm run build
NODE_ENV=production PORT=3000 npm start
```

Then verify:

```bash
curl http://127.0.0.1:3000/api/health
```

---

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `Firebase: Error (auth/unauthorized-domain)` | Hostname missing from Firebase Auth allowlist | Add your Railway/custom domain under **Firebase Console → Authentication → Settings → Authorized domains** |
| `auth/operation-not-allowed` | Email/Password provider disabled | Enable **Email/Password** in **Firebase Console → Authentication → Sign-in method** |
| `Missing or insufficient permissions` in `/admin` | Email not verified or not an authorized admin | Verify the link sent to your inbox, click **I've Verified — Refresh**, or sign in with `logaprasath@companydocx.com` |
| `Production build not found` | `dist/` missing | Confirm Railway build command is `npm run build` and check build logs |
| Node fails to run `server.ts` | Node version `< 22` | Ensure `package.json` keeps `"engines": { "node": ">=22.0.0" }` and Railway uses Railpack |
| Healthcheck timeout | Server not listening on `$PORT` | Ensure you did **not** hardcode `PORT` to a different value in Railway Variables |
