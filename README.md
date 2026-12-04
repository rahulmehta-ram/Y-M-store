# Y&M Store

Full-stack e-commerce platform foundation for **Y&M Store** (Clothing and Jewellery), built on **Medusa.js v2** and the official **Next.js** storefront starter in a Turborepo monorepo.

## Installed Technologies & Versions

| Layer | Technology | Observed Version |
| :--- | :--- | :--- |
| Runtime | Node.js | `v24.11.1` |
| Package Manager | npm | `11.6.2` |
| Monorepo Orchestrator | Turborepo (`turbo`) | `^2.0.14` (CLI `2.11.13`) |
| Commerce Backend | `@medusajs/medusa` / `@medusajs/framework` / `@medusajs/cli` | `2.23.1` |
| Admin Dashboard | `@medusajs/dashboard` / `@medusajs/admin-sdk` | `2.23.1` |
| Storefront Framework | Next.js (`next`, Turbopack) | `16.3.8` |
| UI Library | React / React DOM | `19.0.5` (storefront) / `^19.3.1` (backend/root) |
| Styling | Tailwind CSS | `^3.0.23` (`@medusajs/ui-preset` `2.23.1`) |
| Language | TypeScript | `^6.0.3` |
| Database | PostgreSQL (Homebrew `postgresql@16`) | `16.16` (listening on port `5433`) |

## Project Structure

```text
YM-store/
├── apps/
│   ├── backend/                   # Medusa v2 commerce backend & Admin dashboard (@dtc/backend)
│   │   ├── medusa-config.ts       # Medusa configuration (PostgreSQL, CORS, secrets)
│   │   ├── integration-tests/     # Jest HTTP integration setup
│   │   └── src/
│   │       ├── admin/             # Admin dashboard extensions & i18n
│   │       ├── api/               # Custom store/admin routes & middlewares
│   │       ├── jobs/              # Scheduled background jobs
│   │       ├── lib/               # Shared helpers (region store policies)
│   │       ├── links/             # Module links
│   │       ├── migration-scripts/ # Initial data seed & policy scripts
│   │       ├── modules/           # Custom commerce modules
│   │       ├── scripts/           # One-off medusa exec scripts (e.g. seed-demo-products.ts)
│   │       ├── search/            # Product search index configuration
│   │       ├── subscribers/       # Event subscribers
│   │       └── workflows/         # Business logic workflows
│   └── storefront/                # Official Next.js 16 Medusa storefront (@dtc/storefront)
│       ├── next.config.js         # Next.js config & env validation
│       ├── tailwind.config.js     # Tailwind CSS + Medusa UI preset
│       └── src/
│           ├── app/               # App Router routes (home, store, products, cart, checkout, account)
│           ├── lib/               # Medusa JS SDK client & server data loaders
│           ├── modules/           # Storefront UI modules
│           └── styles/            # Global CSS styles
├── AGENTS.md                      # Workspace engineering & Medusa v2 conventions
├── CLAUDE.md                      # Points to AGENTS.md
├── eslint.config.ts               # Root ESLint configuration
├── package.json                   # npm workspaces & Turborepo scripts
├── turbo.json                     # Monorepo build/dev/lint task pipeline
├── README.md                      # Project overview (this file)
├── LOCAL_SETUP.md                 # Local environment, PostgreSQL 16 & service instructions
├── PROJECT_STATUS.md              # Current implementation status & roadmap
└── TEST_REPORT.md                 # Executed verification checks and observed results
```

## Local URLs

| Service | URL |
| :--- | :--- |
| Customer Storefront | `http://localhost:8000` (default region `http://localhost:8000/dk`) |
| Medusa Backend API | `http://localhost:9000` |
| Backend Health Check | `http://localhost:9000/health` |
| Medusa Admin Dashboard | `http://localhost:9000/app` |
| PostgreSQL 16 Database | `localhost:5433` (database: `ym_store`) |

## Quick Start

1. Ensure PostgreSQL 16 is running on port `5433` (see [LOCAL_SETUP.md](./LOCAL_SETUP.md)).
2. Start both the Medusa backend and Next.js storefront from the repository root:

```bash
npm run dev
```

3. Or run each service individually:

```bash
# Backend + Admin (port 9000)
npm run backend:dev

# Storefront (port 8000)
npm run storefront:dev
```

## Documentation Index

- [LOCAL_SETUP.md](./LOCAL_SETUP.md) — PostgreSQL 16 configuration, environment variables, starting/stopping services, admin setup, and troubleshooting.
- [PROJECT_STATUS.md](./PROJECT_STATUS.md) — Phase 1 completion status and upcoming Y&M Store customization scope.
- [TEST_REPORT.md](./TEST_REPORT.md) — Commands executed and exact observed verification results.
