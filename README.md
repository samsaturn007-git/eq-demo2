# Equator Campaign Dashboard

Manage creator campaigns, content, orders and payouts in a Next.js dashboard backed by Supabase. The [demo guide](DEMO_FEATURES.md) walks through the sample fashion brand.

## Prerequisites

- Node.js 18+
- npm
- Supabase CLI (for local/cloud migrations)

## Run Locally

```bash
npm install
npm run dev
```

App runs at `http://localhost:3000`.

## Demo-First Mode

This project now includes a hybrid data mode for demo videos:

- APIs use live Supabase tables when data exists.
- If tables are empty (or a query fails), routes return rich, deterministic mock SaaS data.
- Dashboard actions such as payout approval and automation toggles still work in demo mode, with non-persistent fallbacks when needed.
- Theme toggle supports `light` / `dark` mode and persists preference in local storage.

## Environment Variables

Copy the example file and fill values:

```bash
cp .env.local.example .env.local
```

Required/optional vars:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`)
- `SUPABASE_SERVICE_ROLE_KEY` (optional; not required for normal app runtime)

## Supabase Migrations

This repo includes a `/supabase` folder for migrations.

Typical flow:

```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase db push
```

If using local Supabase:

```bash
supabase start
supabase db reset
```

If you only want to apply migrations without seeding:

```bash
supabase db push
```

Current schema baseline:

- `/supabase/migrations/0001_init.sql`
- optional seed data: `/supabase/seed.sql`

## Reset Existing Supabase Schema (Destructive)

If your linked Supabase project has old/conflicting schema state, or onboarding fails with
`Could not find the table 'public.businesses' in the schema cache (PGRST205)`, reset and re-apply:

1. Run `/supabase/reset_project_schema.sql` in Supabase SQL Editor (destructive).
2. Re-link and push migrations from this repo:

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

If `0001` was already marked applied remotely, repair migration history first:

```bash
supabase migration repair --status reverted 0001
supabase db push
```

After push, restart Next.js dev server.

## Business Context And Onboarding

Business scoping is driven by `eq_business_id`:

- Middleware and server helpers first read `eq_business_id` cookie.
- If missing/invalid, fallback is `profiles.default_business_id`.
- If neither exists for an authenticated user, the app redirects to `/onboarding`.

Onboarding endpoint:

- `POST /api/onboarding/complete`
- Creates business + owner membership
- Sets `profiles.default_business_id`
- Sets `eq_business_id` cookie

Primary helper locations:

- `/lib/business-context.ts`
- `/middleware.ts`
