# B-UNIQ Clothing — Production Deployment Guide

This guide provides the complete, step-by-step procedures for deploying the **B-UNIQ Clothing Atelier** luxury fashion platform to production across **MongoDB Atlas**, **Render (Backend API)**, and **Vercel / Netlify (Frontend)**.

---

## Architecture Overview

```
Client Browser / Mobile Devices
    ↓ HTTPS
Frontend Edge CDN (Vercel / Netlify / Cloudflare Pages)
[https://YOUR-FRONTEND-DOMAIN]
    ↓ HTTPS (window.__API_BASE_URL__ / apiRequest)
Express REST API Backend (Render / Railway / Fly.io)
[https://YOUR-BACKEND-DOMAIN/api]
    ↓ TLS 1.3 Mongoose Connection
Persistent Database (MongoDB Atlas M0/M10 Cluster)
[buniq_clothing]
```

---

## A. MongoDB Atlas Setup

1. **Create Database Cluster**:
   - Log into [MongoDB Cloud](https://cloud.mongodb.com/).
   - Create a new project named `B-UNIQ Atelier`.
   - Deploy a shared cluster (`M0 Sandbox` for staging, or `M10 Dedicated` for production).
   - Select cloud provider region nearest to your backend server (e.g., `AWS us-east-1` or `AWS eu-central-1`).

2. **Database Access & Security**:
   - Navigate to **Security $\rightarrow$ Database Access**.
   - Add a new database user (e.g., `buniq_admin`) with password authentication. Assign **Read and write to any database** privileges.
   - Store the generated password securely in your password manager.

3. **Network Access / IP Allowlist**:
   - Navigate to **Security $\rightarrow$ Network Access**.
   - Add the outbound IP address or CIDR range of your backend hosting provider, or add `0.0.0.0/0` (Allow Access from Anywhere) secured by strong username/password credentials.

4. **Retrieve Connection String**:
   - Click **Connect $\rightarrow$ Drivers $\rightarrow$ Node.js**.
   - Copy the SRV connection URI format:
     ```
     mongodb+srv://<username>:<password>@<cluster-url>/buniq_clothing?retryWrites=true&w=majority
     ```

---

## B. Backend Deployment (Render / Railway / Cloud Web Service)

1. **Create Web Service**:
   - Connect your GitHub repository to [Render](https://render.com/) or [Railway](https://railway.app/).
   - Select the repository containing `clothing`.
   - Set **Root Directory** to `server`.
   - Set **Environment** to `Node`.
   - Set **Build Command**: `npm install`
   - Set **Start Command**: `npm start` (executes `node server.js`).

2. **Health Check Path**:
   - Set Health Check Endpoint to: `/api/health`

---

## C. Required Backend Environment Variables

In your cloud hosting dashboard (e.g., Render Environment Settings), configure these production variables:

| Variable | Recommended Production Value | Description |
|---|---|---|
| `PORT` | `5000` | Port assigned by hosting environment |
| `NODE_ENV` | `production` | Enables production error sanitization and strict CORS |
| `CLIENT_URL` | `https://YOUR-FRONTEND-DOMAIN` | Whitelisted frontend origin for CORS |
| `MONGODB_URI` | `mongodb+srv://<username>:<password>@<cluster-url>/buniq_clothing?retryWrites=true&w=majority` | Production MongoDB Atlas connection URI |
| `JWT_SECRET` | `your_long_random_jwt_secret_minimum_64_characters` | Strong HMAC-SHA256 signing secret |
| `JWT_EXPIRES_IN` | `7d` | Token lifespan for client sessions |
| `FREE_SHIPPING_THRESHOLD` | `250` | Order subtotal qualifying for free courier delivery |
| `STANDARD_SHIPPING_FEE` | `25` | Flat rate shipping for orders under threshold |
| `EXPRESS_SHIPPING_FEE` | `45` | Priority White-Glove courier fee |
| `DEFAULT_TAX_RATE` | `0.08` | Applicable sales tax rate (8%) |

---

## D. Frontend Deployment (Vercel / Netlify / Cloudflare Pages)

1. **Deploy Repository**:
   - In [Vercel](https://vercel.com/) or [Netlify](https://netlify.com/), import the `clothing` repository.
   - **Root Directory**: `./` (Root directory containing `index.html`).
   - **Framework Preset**: `Other` / `Static Site`.
   - **Build Command**: *(Leave empty)*
   - **Output Directory**: `./` (or leave blank).

2. **SPA Routing**:
   - The included `vercel.json` automatically routes all paths to `/index.html` to support client-side screen navigation.

---

## E. Frontend API URL Configuration

To link the deployed frontend to your live backend without editing source code:

1. **Option 1: Global Window Injection**:
   In the `<head>` of your production `index.html` or via provider script injection, define:
   ```html
   <script>
     window.__API_BASE_URL__ = "https://YOUR-BACKEND-DOMAIN/api";
   </script>
   ```

2. **Option 2: Reverse Proxy / Rewrites**:
   In `vercel.json` or `netlify.toml`, configure a reverse proxy:
   ```json
   {
     "rewrites": [
       { "source": "/api/:path*", "destination": "https://YOUR-BACKEND-DOMAIN/api/:path*" }
     ]
   }
   ```

---

## F. Domain & DNS Configuration

1. **DNS Records for Apex & Subdomains**:
   - **Frontend Apex Domain** (`YOUR-FRONTEND-DOMAIN`):
     - `A` / `ALIAS` Record $\rightarrow$ Provider Edge IP (e.g. `76.76.21.21` for Vercel).
     - `CNAME` for `www` $\rightarrow$ `cname.vercel-dns.com`.
   - **Backend API Subdomain** (`api.YOUR-FRONTEND-DOMAIN` or `YOUR-BACKEND-DOMAIN`):
     - `CNAME` $\rightarrow$ `YOUR-BACKEND-SERVICE.onrender.com`.

---

## G. HTTPS & SSL / TLS 1.3

- Vercel, Netlify, and Render automatically issue and renew free **Let's Encrypt TLS 1.3 certificates** upon DNS propagation.
- Ensure **Force HTTPS** / **Always Use HTTPS** is toggled on in your DNS / CDN control panel (Cloudflare / Vercel).

---

## H. Production Database Seeding

Once the backend is deployed with `MONGODB_URI` set to Atlas:

1. **Run Seed Script Remotely or via CLI**:
   From your local terminal with production `MONGODB_URI` exported:
   ```bash
   cd server
   MONGODB_URI="mongodb+srv://<username>:<password>@<cluster-url>/buniq_clothing?retryWrites=true&w=majority" node scripts/seed.js
   ```
   *Output confirmation:*
   ```
   [Seed] ✓ Inserted 6 categories
   [Seed] ✓ Inserted 8 products and 75 authoritative variants
   [Seed] ✓ Inserted 3 coupons (including 'BUNIQVIP')
   [Seed] Database seeding completed successfully!
   ```

---

## I. Final Verification Checklist

After deployment, perform smoke testing against production URLs:

1. **Health Check**: Visit `https://YOUR-BACKEND-DOMAIN/api/health` $\rightarrow$ verify `status: "healthy"` and `database: "connected"`.
2. **Frontend Loading**: Visit `https://YOUR-FRONTEND-DOMAIN` $\rightarrow$ verify all 11 screens load with imagery and typography.
3. **Catalog Hydration**: Verify products, variants, and categories render from MongoDB Atlas.
4. **Cart & Calculations**: Add item to bag $\rightarrow$ verify server-calculated subtotal, tax (8%), and shipping.
5. **Coupons**: Apply `BUNIQVIP` $\rightarrow$ verify 15% discount applied.
6. **Checkout Flow**: Complete order $\rightarrow$ verify order number `BQ-XXXXXX` generated, stock decremented, and cart emptied.
7. **Client Portal & Tracking**: Log in $\rightarrow$ verify order appears in history and live courier radar displays milestones.
8. **Admin Protection**: Attempt accessing `/api/admin/overview` without credentials $\rightarrow$ verify HTTP 401.

---

## J. Rollback Considerations

1. **Frontend Instant Rollback**:
   - In Vercel / Netlify, navigate to **Deployments** $\rightarrow$ select the previous deployment $\rightarrow$ click **Instant Rollback**.
2. **Backend Version Rollback**:
   - In Render, click **Rollback to this revision** on previous green build.
3. **Database Point-in-Time Restore**:
   - In MongoDB Atlas, select **Backup $\rightarrow$ Restore snapshot** to revert to any timestamp if accidental data corruption occurs.
