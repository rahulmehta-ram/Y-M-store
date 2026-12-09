# Y&M Store

Full-stack headless e-commerce **web application** for **Y&M Store** (Clothing and Jewellery), built as a Turborepo monorepo with a **Medusa v2** commerce backend + Admin dashboard SPA (`apps/backend`) and an editorial **Next.js 16** App Router storefront (`apps/storefront`).

---

## Project Type & Architecture

- **Application Type**: Full-stack Web Application (Headless Commerce Backend + Admin Dashboard + SSR/Client Storefront)
- **Backend (`@dtc/backend`)**: Medusa v2 (`@medusajs/medusa` `2.23.1`), Node.js `>=22.23.4`, PostgreSQL 15+ (configured locally on PostgreSQL 16 port `5433`, database `ym_store`), Admin SPA at `/app`.
- **Storefront (`@dtc/storefront`)**: Next.js `16.3.8` (App Router, Turbopack), React `19.0.5`, Tailwind CSS + `@medusajs/ui-preset`, `@medusajs/js-sdk`, and `@medusajs/instantsearch-adapter`.

```text
YM-store/
├── apps/
│   ├── backend/                   # Medusa v2 backend API, modules & Admin SPA
│   │   ├── medusa-config.ts       # DB, CORS, secrets, Razorpay payment module config
│   │   └── src/
│   │       ├── modules/razorpay/  # Custom Razorpay v2 payment provider + unit tests
│   │       ├── scripts/           # Seed scripts (seed-ym-store.ts, seed-demo-products.ts)
│   │       ├── search/            # Product search index (INR, EUR, USD price attributes)
│   │       ├── api/               # Custom API routes & middlewares
│   │       ├── migration-scripts/ # Initial data seed & region store policies
│   │       └── admin/             # Admin dashboard configuration & i18n
│   └── storefront/                # Next.js 16 customer web storefront
│       └── src/
│           ├── app/               # Localized routes (/[countryCode]/*), UCP endpoints, /api/contact
│           ├── lib/               # Medusa SDK client, cart/region sync, Razorpay & search helpers
│           └── modules/           # Editorial UI components (home, store, cart, checkout, account)
├── .gitignore                     # Ignores .env*, secrets, static uploads, and build outputs
├── eslint.config.ts               # Root ESLint configuration (@medusajs/eslint-plugin)
├── package.json                   # npm workspaces & Turborepo scripts
└── turbo.json                     # Task pipeline (dev, build, start, lint)
```

---

## Key Features

- **Editorial Storefront UI**: Custom Y&M Store branding, navigation/search/bag drawers, product detail pages, category (`/categories/[...category]`) and collection (`/collections/[handle]`) views, cart, multi-step checkout, order confirmation, and customer account pages (`/account/**`, `/verify-account`).
- **Multi-Region & Multi-Currency Commerce**:
  - **India (`in` / `INR`)** — Default region (`NEXT_PUBLIC_DEFAULT_REGION=in`) with `Free Standard Delivery` (`₹0`, configurable in Medusa Admin).
  - **International (`us`, `ca`, `ae`, `sg`, `au` / `USD`)** — `International Standard` (`$25`) and `International Express` (`$45`).
  - **Europe (`dk`, `fr`, `de`, `it`, `es`, `se`, `gb` / `EUR`)** — Standard & Express shipping (`€10`).
- **Automatic Cart Region Syncing**: Visiting `/[countryCode]/cart` or `/[countryCode]/checkout` automatically aligns an existing cart's `region_id`, currency, and out-of-region address country codes to the active URL region (`syncCartRegion` in `apps/storefront/src/lib/data/cart.ts`).
- **Multi-Currency Search Indexing**: `apps/backend/src/search/product.ts` and `apps/storefront/src/lib/search-client.ts` index `min_price`, `max_price`, `original_price`, and `on_sale` across `inr`, `eur`, and `usd` for live InstantSearch filtering on `/[countryCode]/store` and `/[countryCode]/search`.
- **Razorpay Payment Integration (`pp_razorpay_razorpay`)**:
  - Server-side Razorpay order creation (`initiatePayment` / `updatePayment`), strict HMAC-SHA256 payment & webhook signature verification (`authorizePayment` / `getWebhookActionAndData`), capture/refund handlers, and wrapped `MedusaError` diagnostics.
  - Client-side Razorpay Checkout modal integration (`razorpay-payment-button.tsx`) alongside Manual Payment (`pp_system_default`), complete with dismissal/failure recovery and a pre-filled Client Concierge link (`/contact?topic=payment-assistance&ref=<cart_id>`).
- **Client Concierge Workflow**: `/[countryCode]/contact` and `POST /api/contact` support payment-assistance prefill from checkout or order summary.

---

## Prerequisites

- **Node.js**: `>=22.23.4` (verified with `v24.11.1`)
- **npm**: `11.6.2` (`packageManager: npm@11.6.2` — do not use `pnpm` or `yarn`)
- **PostgreSQL**: `15+` (verified locally with Homebrew `postgresql@16` listening on `localhost:5433`, database `ym_store`)

---

## Setup & Required Configuration

All secrets and credentials are loaded from **gitignored** `.env` / `.env.local` files. Never commit real keys or `.env` files.

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Backend (`apps/backend/.env`)

Copy [apps/backend/.env.template](./apps/backend/.env.template) to `apps/backend/.env` and set your values:

| Variable | Purpose | Required |
| :--- | :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string (e.g. `postgres://<user>@localhost:5433/ym_store`) | Yes |
| `STORE_CORS` | Allowed storefront origin(s), e.g. `http://localhost:8000` | Yes |
| `ADMIN_CORS` | Allowed admin origin(s), e.g. `http://localhost:5173,http://localhost:9000` | Yes |
| `AUTH_CORS` | Allowed auth origin(s), e.g. `http://localhost:5173,http://localhost:9000,http://localhost:8000` | Yes |
| `JWT_SECRET` | Strong random secret for JWT signing | Yes |
| `COOKIE_SECRET` | Strong random secret for session cookies | Yes |
| `AUTH_MFA_ENCRYPTION_KEY` | Encryption key for MFA secrets (if used) | Recommended |
| `RAZORPAY_KEY_ID` | Razorpay Test/Live Key ID | For Razorpay |
| `RAZORPAY_KEY_SECRET` | Razorpay Test/Live Key Secret | For Razorpay |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay webhook HMAC secret | For Webhooks |
| `SHIPROCKET_EMAIL` | Shiprocket API account email | For Shiprocket |
| `SHIPROCKET_PASSWORD` | Shiprocket API account password | For Shiprocket |
| `SHIPROCKET_PICKUP_LOCATION` | Shiprocket pickup warehouse name (default `Primary`) | Optional |
| `REDIS_URL` | Optional Redis URL (omit in local dev to use Medusa in-memory fallback) | Optional |

### 3. Configure Storefront (`apps/storefront/.env.local`)

Copy [apps/storefront/.env.template](./apps/storefront/.env.template) to `apps/storefront/.env.local` and set your values:

| Variable | Purpose | Required |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_MEDUSA_BACKEND_URL` | Medusa backend URL (`http://localhost:9000`) | Yes |
| `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | Publishable API key from Medusa Admin / seed | Yes |
| `NEXT_PUBLIC_DEFAULT_REGION` | Default ISO-2 region code (`in`) | Yes |
| `NEXT_PUBLIC_BASE_URL` | Storefront base URL (`http://localhost:8000`) | Yes |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Public Razorpay Key ID matching `RAZORPAY_KEY_ID` | For Razorpay |

### 4. Initialize Database, Seed Catalog & Create Admin User

```bash
cd apps/backend
npx medusa db:migrate
npx medusa exec ./src/scripts/seed-ym-store.ts
npx medusa user -e admin@ym-store.com -p <strong-password>
```

### 5. Razorpay Webhook Configuration

In **Razorpay Dashboard → Webhooks**:
- **Webhook URL**: `https://<your-public-backend-host>/hooks/payment/razorpay_razorpay`
- **Secret**: Must match `RAZORPAY_WEBHOOK_SECRET` in `apps/backend/.env`
- **Active Events**: `payment.authorized`, `payment.captured`, `payment.failed`, `order.paid`

> For local webhook testing, expose port `9000` via a tunnel (such as ngrok or Cloudflare Tunnel). Browser checkout verification (`authorizePayment`) works locally without webhooks.

---

## Usage & Commands

### Run Locally

```bash
# Start both Medusa backend (9000) and Next.js storefront (8000)
npm run dev

# Or run individually:
npm run backend:dev
npm run storefront:dev
```

Local URLs:
- **Customer Storefront**: `http://localhost:8000/in`
- **Medusa Backend API**: `http://localhost:9000`
- **Backend Health Check**: `http://localhost:9000/health`
- **Medusa Admin Dashboard**: `http://localhost:9000/app`

### Build, Lint & Test

```bash
# Lint workspace
npm run lint

# Type-check and build backend + admin
cd apps/backend && npx tsc --noEmit && npm run build

# Backend unit tests
cd apps/backend && npm run test:unit

# Type-check and build storefront (requires backend running for dynamic/sitemap fetches)
cd apps/storefront && npx tsc --noEmit && npm run build
```

### Managing Shipping & Catalog in Medusa Admin

Open `http://localhost:9000/app` and go to **Settings → Locations & Shipping → Mumbai Studio & Warehouse → Service Zones (`India Delivery Zone`)** to toggle **Enable in store** or adjust prices (currently configured with `Free Standard Delivery` at `₹0` and `Express Courier (India)` disabled in store).

---

## Additional Documentation

- [LOCAL_SETUP.md](./LOCAL_SETUP.md) — Local PostgreSQL 16 (`5433`) setup and troubleshooting.
- [PROJECT_STATUS.md](./PROJECT_STATUS.md) — Initial setup milestone log.
- [TEST_REPORT.md](./TEST_REPORT.md) — Initial Phase 1 verification log.
- [AGENTS.md](./AGENTS.md) — Medusa v2 monorepo engineering guidelines.
