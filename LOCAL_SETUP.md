# Local Setup Guide — Y&M Store

This guide covers local development setup on macOS (Apple Silicon) with PostgreSQL 16 on port `5433` and no Docker or Redis dependencies.

## 1. Prerequisites

- **macOS** (Apple Silicon M1, 8 GB RAM)
- **Node.js**: `v24.11.1` (`>=22.23.4` required by `package.json`)
- **npm**: `11.6.2`
- **Git**: `2.54.0`
- **PostgreSQL 16**: `16.16` via Homebrew (`postgresql@16`)

> Note: Existing `postgresql@14` (`14.24`) on this machine remains untouched on port `5432`. `postgresql@16` is configured to listen on port `5433`.

## 2. Database Configuration (PostgreSQL 16 on Port 5433)

- **Host**: `localhost`
- **Port**: `5433`
- **Database**: `ym_store`
- **Config file**: `/opt/homebrew/var/postgresql@16/postgresql.conf` (`port = 5433`)
- **Authentication**: Local `trust` in `/opt/homebrew/var/postgresql@16/pg_hba.conf` (no password stored in source control).

Check PostgreSQL 16 status and connectivity:

```bash
brew services list | grep postgres
pg_isready -h localhost -p 5433
/opt/homebrew/opt/postgresql@16/bin/psql -h localhost -p 5433 -d ym_store -c "SELECT current_database(), inet_server_port(), version();"
```

Start or restart PostgreSQL 16 if stopped:

```bash
brew services restart postgresql@16
```

## 3. Environment Variables

All credentials, secrets, and API keys are kept exclusively in gitignored local files (`apps/backend/.env` and `apps/storefront/.env.local`). Never commit `.env` or `.env.local` to Git.

### Backend (`apps/backend/.env`)

Reference template: `apps/backend/.env.template`. Local configuration includes:

```ini
MEDUSA_ADMIN_ONBOARDING_TYPE=nextjs
STORE_CORS=http://localhost:8000,https://docs.medusajs.com
ADMIN_CORS=http://localhost:5173,http://localhost:9000,https://docs.medusajs.com
AUTH_CORS=http://localhost:5173,http://localhost:9000,http://localhost:8000,https://docs.medusajs.com
JWT_SECRET=<generated-random-hex-secret>
COOKIE_SECRET=<generated-random-hex-secret>
AUTH_MFA_ENCRYPTION_KEY=<generated-random-hex-secret>
DATABASE_URL=postgres://<local-db-user>@localhost:5433/ym_store
MEDUSA_ADMIN_ONBOARDING_NEXTJS_DIRECTORY=apps/storefront
```

> Note: Redis is intentionally omitted (`REDIS_URL` is not set). Medusa runs with its built-in in-memory event bus, locking, and fake Redis fallback for low-memory local development.

### Storefront (`apps/storefront/.env.local`)

Configured local variables (values redacted):

```ini
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=<medusa-publishable-api-key>
NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000
NEXT_PUBLIC_DEFAULT_REGION=dk
NEXT_PUBLIC_BASE_URL=http://localhost:8000
NODE_ENV=development
```

## 4. Database Migrations & Administrator Setup

### Migrations

Run Medusa database migrations and initial seed scripts:

```bash
cd apps/backend
npx medusa db:migrate
```

This creates the Medusa schema (152 tables in `ym_store`, 189 MikroORM migrations) and seeds default store settings, Europe region (`dk`, `fr`, `de`, `it`, `es`, `se`, `gb`), publishable API key, and 4 starter products.

### Administrator Account

An initial administrator user (`admin@ym-store.com`) has already been created in PostgreSQL 16.

To create an additional administrator user or set a new password for a new email locally:

```bash
cd apps/backend
npx medusa user -e <admin-email> -p <strong-password>
```

Log in at `http://localhost:9000/app`.

## 5. Starting & Stopping Services

### Start Both Services (Recommended for Local Dev)

From the repository root:

```bash
npm run dev
```

### Start Services Individually

From the repository root:

```bash
# Medusa backend + Admin (http://localhost:9000 and http://localhost:9000/app)
npm run backend:dev

# Next.js storefront (http://localhost:8000)
npm run storefront:dev
```

### Stop Services

- If running in the foreground terminal: press `Ctrl+C`.
- To check if ports `9000` or `8000` are still occupied:

```bash
lsof -i :9000 -i :8000
```

### Production Build & Startup (Backend + Storefront)

Medusa v2 compiles the backend and Admin dashboard into `apps/backend/.medusa/server/` (configured via `apps/backend/tsconfig.json` `"outDir": "./.medusa/server"` and `@medusajs/framework/build-tools`). Because `medusa start` resolves the admin static assets relative to `process.cwd()` (`./public/admin/index.html`), production startup must run from `apps/backend/.medusa/server/` with backend environment variables loaded—not directly from `apps/backend/`.

```bash
# 1. Build Medusa backend and Admin dashboard
cd apps/backend && npm run build

# 2. Start Medusa in production mode from apps/backend/.medusa/server
# (Uses hoisted root node_modules in this npm workspace; load apps/backend/.env or .env.production)
bash -c 'set -a && source apps/backend/.env && set +a && cd apps/backend/.medusa/server && NODE_ENV=production npx --no-install medusa start'

# 3. Build Next.js storefront (requires backend running on port 9000 for /sitemap.xml prerendering)
cd apps/storefront && npm run build
```

> Security reminder: Rotate the initial development administrator password (`admin@ym-store.com`) and generate fresh secrets (`JWT_SECRET`, `COOKIE_SECRET`, `AUTH_MFA_ENCRYPTION_KEY`) before any production deployment.

## 6. Build & Type Check Commands

```bash
# TypeScript checks
cd apps/backend && npx tsc --noEmit
cd apps/storefront && npx tsc --noEmit

# Production builds
cd apps/backend && npm run build
# Note: Start backend on port 9000 before building storefront so /sitemap.xml can fetch regions
cd apps/storefront && npm run build
```

## 7. Troubleshooting

### PostgreSQL 16 Connection Refused on Port 5433

1. Verify `postgresql@16` is running: `brew services list | grep postgres`.
2. Check `/opt/homebrew/var/postgresql@16/postgresql.conf` has `port = 5433`.
3. Inspect logs: `tail -n 50 /opt/homebrew/var/log/postgresql@16.log`.

### Storefront Fails with Publishable Key Error

Ensure `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` in `apps/storefront/.env.local` matches an active publishable key in Medusa Admin (`Settings -> Publishable API Keys`) and is linked to the Default Sales Channel.

### `next build` Fails on `/sitemap.xml` with `ECONNREFUSED`

The Next.js starter's `/sitemap.xml` route fetches regions/products from `NEXT_PUBLIC_MEDUSA_BACKEND_URL` (`http://localhost:9000`) during build-time prerendering. Start the Medusa backend (`npm run backend:dev`) before running `npm run build` inside `apps/storefront`.

### `medusa start` Reports Missing Admin `index.html`

Running `npm run start` directly inside `apps/backend` sets `process.cwd()` to `apps/backend/`, so `loaders/admin.js` looks for `apps/backend/public/admin/index.html`. However, `medusa build` emits both the compiled backend and `public/admin/index.html` into `apps/backend/.medusa/server/` (and copies `apps/backend/package.json` there with `"start": "medusa start"`). Use `npm run backend:dev` for local development, or start production mode from `apps/backend/.medusa/server/` with backend environment variables loaded.

### Low Memory / Disk Space (8 GB RAM Mac)

- Run only `postgresql@16`, `backend:dev`, and `storefront:dev` needed for active work.
- Avoid running `npm run build` while `npm run dev` is active for the same app to prevent `.next/` or `.medusa/` contention.
