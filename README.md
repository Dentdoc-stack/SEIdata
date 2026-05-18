# KP Special Education Management & Mapping System

Production-ready Next.js (App Router) dashboard for KP special education analytics, with React-Leaflet mapping and parser-generated mock relational data.

## Tech Stack
- Next.js 16 (App Router)
- React 19
- TailwindCSS
- React-Leaflet + Leaflet
- TypeScript

## Local Development
```bash
npm ci
npm run dev
```

## Production Checks
```bash
npm run typecheck
npm run lint
npm run build
```

## Deploy to Vercel
1. Push this repository to GitHub.
2. In Vercel, create a New Project and import this repo.
3. Keep defaults (framework is auto-detected as Next.js).
4. Deploy.

This repo already includes:
- `vercel.json` with install/build commands
- `.vercelignore` to exclude non-runtime source files from deployment upload
- `engines.node` set in `package.json` for stable runtime selection

## Data Pipeline Notes
- Runtime app data is served from `src/data/mock-db.ts`.
- The parser script `scripts/parse_kp_csv.py` is for pre-generation only and is not required in production runtime.