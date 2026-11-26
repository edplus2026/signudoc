# SignuDoc - Production Deployment Guide

This guide explains how to deploy **SignuDoc** into production as your own branded e-signature service.

---

## Deployment Option 1: 1-Click Cloud Deployment (Vercel + Neon) — Recommended

This is the fastest, zero-maintenance method. It runs on free plans carrying ~250 documents/month at $0.

### Step 1: Push to Your Own GitHub Repository
1. Initialize git and commit:
   ```bash
   git init -b main
   git add .
   git commit -m "Production release"
   ```
2. Create a new repository on your GitHub account (e.g. `my-signudoc`).
3. Push to your repo:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/my-signudoc.git
   git push -u origin main
   ```

### Step 2: Import into Vercel
1. Go to [vercel.com](https://vercel.com) and click **"Add New Project"**.
2. Select your `my-signudoc` repository.
3. In the integrations screen, connect:
   - **Neon** (Postgres database — free tier)
   - **Vercel Blob** (Encrypted PDF storage)
   - **Resend** (Email delivery — free tier)
4. Click **Deploy**. Vercel will build the app and run all database migrations automatically.

### Step 3: Add Your Custom Domain
1. In Vercel Project Settings -> **Domains**, add your domain (e.g., `sign.yourcompany.com`).
2. Add the CNAME record in your domain registrar (GoDaddy, Cloudflare, Namecheap).

---

## Deployment Option 2: Docker & Self-Hosted VPS (DigitalOcean, AWS, Hetzner, etc.)

If you want to keep data 100% on your own server:

### Step 1: Copy Project to Server
Clone your repository onto your VPS:
```bash
git clone https://github.com/YOUR_USERNAME/my-signudoc.git
cd my-signudoc
```

### Step 2: Configure Environment
```bash
cp .env.production.example .env
nano .env
```
Fill in your `APP_URL`, `BETTER_AUTH_SECRET`, and `RESEND_API_KEY`.

### Step 3: Launch with Docker Compose
```bash
docker compose -f docker-compose.prod.yml up -d --build
```
This starts both PostgreSQL and SignuDoc. Data is stored safely in Docker volumes (`signudoc-db-data` and `signudoc-storage`).

---

## Production Security Best Practices

1. **Keep `BETTER_AUTH_SECRET` Private**: Never commit your `.env` file to git.
2. **Setup Token**: Set `SETUP_TOKEN` in `.env` before public launch so nobody else can claim the `/setup` page first.
3. **Email SPF & DKIM**: When using Resend, configure your DNS TXT records so signing emails never land in spam folders.
