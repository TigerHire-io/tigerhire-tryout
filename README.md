# TigerHire Tryout (Frontend)

Frontend-only demo for **https://tryout.tigerhire.io**. No API routes in this repo — all data flows through production **tigerhire.io** `/api/tryout/*` endpoints.

Full product brief: see [TigerHire docs/TRYOUT_APP_BRIEF.md](../TigerHire/docs/TRYOUT_APP_BRIEF.md) in the main monorepo (or copy in this repo’s `docs/` when linked).

## Live URL

**https://tryout.tigerhire.io**

## Demo accounts

Click **Use next demo account** on the login page (round-robin across 10 shared accounts), or sign in manually:

| Email | Password |
|-------|----------|
| demo01@tryout.tigerhire.io … demo10@tryout.tigerhire.io | `TryoutDemo2026!` |

See [TigerHire docs/TRYOUT_DEMO_ACCOUNTS.md](../TigerHire/docs/TRYOUT_DEMO_ACCOUNTS.md) for the full list and re-seed instructions.

## Setup

```bash
cp .env.example .env.local
npm install
npm run dev
```

Dev server runs on [http://localhost:3000](http://localhost:3000) by default. Use port 3001 if you want to match backend CORS defaults:

```bash
npm run dev -- -p 3001
```

## Environment

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Same Supabase project as production |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Same anon key as production |
| `NEXT_PUBLIC_API_BASE` | `https://tigerhire.io` (or preview URL) |
| `NEXT_PUBLIC_TRYOUT_ORG_ID` | UUID of tryout org (client-side guard optional) |

## Flow

1. **Login** — Supabase email/password (accounts created by operator)
2. **Paste JD** → generate scoring blueprint
3. **Edit** rubric weights + ideal candidate profile → approve
4. **Upload** up to 5 PDFs — parallel scoring, progressive score cards, background explanations

## Deploy

Production domain: **https://tryout.tigerhire.io** (Vercel project `tigerhire-tryout`). Ensure main app has `TRYOUT_ORG_ID` and CORS allows this origin.

## Backend dependency

Requires main TigerHire app routes:

- `POST /api/tryout/jd-base/generate`
- `PUT /api/tryout/jd-base`
- `POST /api/tryout/jd-base/approve`
- `POST /api/tryout/score`
- `POST /api/tryout/explanation`

See `TigerHire/docs/TRYOUT.md`.
