# ROFOF BOOK

An Arabic-language online bookstore built with Next.js, React, and TypeScript, with right-to-left (RTL) layout support.

## Project status

The project is currently focused on the storefront. Book catalog data, homepage content, and storefront settings still come from in-repository demo data. Supabase database setup is being prepared separately and is not connected to the application or applied to a database. Cart and wishlist state are persisted locally in the user's browser.

## Prerequisites

- Node.js 20.9 or later.
- npm. Use the committed `package-lock.json` to install dependencies consistently.

## Run locally

From the repository root:

```bash
cd storefront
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

## Repository structure

- `storefront/` — Next.js application, its dependencies, and app-specific source.
- `docs/` — Project architecture, requirements, and development documentation.
- `.github/workflows/` — CI checks.

## Documentation

- [Architecture guide](docs/architecture.md) — application structure, data flow, and database boundary.
- [Admin requirements](docs/admin-requirements.md) — planned product badge and availability behavior.

## Database

Supabase integration is not part of the current application yet. The database schema is still being reviewed; test it against the development database before committing and applying it to production.

## Configuration and secrets

There is currently no `.env` file, and the storefront does not require environment variables to run locally. Do not put API keys, passwords, or other secrets in source code or documentation.
