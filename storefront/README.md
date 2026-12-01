# ROFOF BOOK

An Arabic-language online bookstore storefront built with Next.js, React, and TypeScript, with right-to-left (RTL) layout support.

## Project status

The project is currently focused on storefront development. Book catalog data, homepage content, and storefront settings are supplied by in-repository demo data. The application is not yet connected to a database or a backend service for store management. Cart and wishlist state are persisted locally in the user's browser.

## Prerequisites

- Node.js 20.9 or later.
- npm. Use the committed `package-lock.json` to install dependencies consistently.

## Run locally

From the `storefront` directory:

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Checks and production build

```bash
npm run lint
npx tsc --noEmit
npm run build
```

After a successful production build, run it locally with:

```bash
npm run start
```

There is currently no dedicated `typecheck` script in `package.json`; use `npx tsc --noEmit` to check TypeScript without emitting build files.

## Source structure

- `src/app/` — App Router routes, layouts, and page-specific styles.
- `src/components/` — Shared and interactive storefront UI components.
- `src/lib/` — Book data, storefront logic, and the current demo data source.

## Documentation

- [Architecture guide](docs/architecture.md) — data flow and layer responsibilities.
- [Admin requirements](docs/admin-requirements.md) — planned product badge and availability controls.

## Configuration and secrets

The current local application does not require app-specific environment variables. `.env*` files are excluded from Git; do not put API keys, passwords, or other secrets in source code or documentation.
