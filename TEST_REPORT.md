# Test & Verification Report — Y&M Store (Phase 1 & Phase 1.1)

**Date**: 2026-12-02  
**Workspace**: `/Users/rahulmehta/Desktop/OM/Code/New Project/YM-store`  
**Database**: PostgreSQL `16.16` on `localhost:5433`, database `ym_store`

## Summary of Executed Checks

| # | Check | Command / Target | Result | Observed Details |
| :--- | :--- | :--- | :--- | :--- |
| 1 | PostgreSQL 16 readiness | `pg_isready -h localhost -p 5433` | **PASS** | `localhost:5433 - accepting connections` |
| 2 | PostgreSQL 14 non-interference | `psql -h localhost -p 5432 -d postgres -c "\l"` | **PASS** | `PostgreSQL 14.24` on `5432`; all 6 existing databases untouched |
| 3 | PostgreSQL 16 DB & schema | `psql -h localhost -p 5433 -d ym_store` | **PASS** | `152` tables in `public`; `189` rows in `mikro_orm_migrations`; `4` active starter products (`WHERE deleted_at IS NULL`) |
| 4 | Admin user creation | `npx medusa user -e admin@ym-store.com -p <redacted>` | **PASS** | Created `user_01M8TZHN2XSBTFEXR7FWA674WV` (`admin@ym-store.com`) |
| 5 | Backend dev startup & health | `cd apps/backend && npm run dev` (`medusa develop`) | **PASS** | `GET /health` HTTP `200` (`OK`), `GET /app` HTTP `200`, server ready in `4051ms` |
| 6 | Product CRUD (Admin & Store APIs) | `POST /admin/products`, `GET /admin/products/:id`, `GET /store/products/:id`, `DELETE /admin/products/:id` | **PASS** | Created temporary test product, verified via Admin (`200`) and Store (`200`) APIs, then deleted (`200`) |
| 7 | Storefront dev & backend integration | `cd apps/storefront && npm run dev` (`next dev -p 8000`) | **PASS** | `/dk` (`200`), `/dk/store` (`200`), `/dk/products/sweatshirt` (`200`, rendered `"Medusa Sweatshirt"`) |
| 8 | Storefront ESLint (after Phase 1.1 fixes) | `cd apps/storefront && npm run lint` (`eslint .`) | **PASS** | Exit code `0`: **0 errors**, `28` warnings across `20` upstream starter files (`19` `react-hooks/set-state-in-effect`, `7` `react-hooks/exhaustive-deps`, `2` `react-hooks/refs`) |
| 9 | Backend ESLint | `cd apps/backend && npm run lint` (`medusa lint`) | **PASS** | Exit code `0`, `No lint issues found.` |
| 10 | Workspace ESLint | `npm run lint` (`turbo lint`) | **PASS** | Exit code `0`, `2 successful, 2 total` (`@dtc/backend`, `@dtc/storefront`) |
| 11 | Backend TypeScript check | `cd apps/backend && npx tsc --noEmit` | **PASS** | Exit code `0` |
| 12 | Storefront TypeScript check (after Phase 1.1 fixes) | `cd apps/storefront && npx tsc --noEmit` | **PASS** | Exit code `0` |
| 13 | Backend production build | `cd apps/backend && npm run build` (`medusa build`) | **PASS** | Exit code `0`; backend built in `5.39s`, admin built into `.medusa/server/public/admin/` in `6.96s` |
| 14 | Backend production startup (`.medusa/server`) | `set -a && source apps/backend/.env && set +a && cd apps/backend/.medusa/server && NODE_ENV=production npx --no-install medusa start` | **PASS** | Ready on port `9000` in `1927ms`; `GET /health` → `200` (`OK`), `GET /app` → `200`, `POST /auth/user/emailpass` → `200` (JWT token returned) |
| 15 | Storefront production build (after Phase 1.1 fixes) | `cd apps/storefront && npm run build` (`next build` with backend running on `:9000`) | **PASS** | Exit code `0`; compiled in `1726ms`, generated `15/15` static pages in `236ms` |
| 16 | Security & `.gitignore` check | `grep` on `.gitignore`, `apps/backend/.gitignore`, and repo files | **PASS** | `.env` and `.env.local` patterns are gitignored; `0` secrets or passwords found in repo source or docs |

## Production Startup Root-Cause Finding

- Running `npm run start` (`medusa start`) directly inside `apps/backend/` fails with `Could not find index.html in the admin build directory` because `node_modules/@medusajs/medusa/dist/loaders/admin.js` resolves `outDir` as `path.join(process.cwd(), "./public/admin")`.
- `medusa build` outputs both the compiled backend and `public/admin/index.html` into `apps/backend/.medusa/server/` (and copies `apps/backend/package.json` there). Starting the production server from `apps/backend/.medusa/server/` with `apps/backend/.env` loaded succeeds cleanly.

## Not Executed

- **Jest Unit / Integration Suites**: Not executed; `find apps/backend -name "*.spec.ts"` returned `0` test files in the starter (`integration-tests/setup.js` only).
