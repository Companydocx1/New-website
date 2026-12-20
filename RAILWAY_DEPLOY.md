# CompanyDocx — Railway Deployment & Firebase Auth Checklist

## 1. Railway Deployment Setup

1. Connect this GitHub repository to a new **Railway** service.
2. Railway automatically reads `railway.json` and runs:
   - **Node version**: `>= 22.0.0` (configured in `package.json` `engines`)
   - **Build command**: `npm run build`
   - **Start command**: `npm start` (`node server.ts`, binds `0.0.0.0:$PORT`)
   - **Health check**: `/api/health`
3. Under **Railway → Service → Variables**, set:
   - `NODE_ENV=production`
   - `APP_URL=https://<your-railway-domain>.up.railway.app` (or your custom domain `https://companydocx.com`)
   *(Railway automatically injects `PORT`.)*
4. Generate a public domain under **Settings → Networking → Generate Domain** (or attach `companydocx.com`).

## 2. Fix Firebase Auth Errors (`auth/unauthorized-domain` & Email/Password)

These two settings live in your **Firebase Console** for project **`gen-lang-client-0085685129`**:

### A. Authorize your domain(s) (fixes `auth/unauthorized-domain`)
1. Open: `https://console.firebase.google.com/project/gen-lang-client-0085685129/authentication/settings`
2. Under **Authorized domains → Add domain**, add:
   - Your Railway domain (e.g. `<your-app>.up.railway.app`)
   - Your custom domain (`companydocx.com` and `www.companydocx.com`), if connected
   - Your AI Studio preview domain if you test login from preview (`ais-dev-vyuc2ivor3ofhmf5dnwzpb-231031331598.asia-east1.run.app`)

### B. Enable Email/Password Sign-In (fixes `auth/operation-not-allowed`)
1. Open: `https://console.firebase.google.com/project/gen-lang-client-0085685129/authentication/providers`
2. Click **Email/Password** → toggle **Enable** → click **Save**.
3. Open your live `/admin` page → click **First time? Set password**:
   - Username: `Companydocx` (maps to `admin@companydocx.com`)
   - Choose a strong password (minimum 8 characters)
   - Click the verification link sent to `admin@companydocx.com`, then press **I've Verified — Refresh**.

*(You can also continue using **Sign In with Google** with `logaprasath@companydocx.com` or `admin@companydocx.com` as soon as the domain is authorized.)*
