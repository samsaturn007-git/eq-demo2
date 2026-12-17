# Equator · Creator campaign dashboard

A workspace for comparing campaign revenue with the cost of working with creators. Start with the revenue trend, trace orders to a campaign and review the payouts behind the margin.

![Revenue dashboard with creator attribution, net margin, campaign counts and daily revenue versus spend](docs/screenshots/campaign-revenue.png)

*Local preview using the [built-in demo records](lib/demo-data.ts) for 16 January through 14 February 2026. The amounts are examples.*

## Follow an order

The [home page](app/%28dashboard%29/app/home/page.tsx) combines order, campaign, creator and payout records. Change the date range to compare a period with the one before it. Check the [business selection logic](lib/business-context.ts) to see how the dashboard chooses a workspace.

[Demo walkthrough](DEMO_FEATURES.md) · [Database migrations](supabase/migrations/) · [Business onboarding](#business-context-and-onboarding)

## Prerequisites

- Node.js 18+
- npm
- Supabase CLI (for local/cloud migrations)

## Run locally

```bash
npm install
cp .env.local.example .env.local
# Fill in the Supabase settings before starting the server
npm run dev
```

App runs at `http://localhost:3000`.

## Demo-First Mode

The dashboard can combine stored records with demo data. Check the data source before interpreting the totals.

- APIs use live Supabase tables when data exists.
- If tables are empty (or a query fails), routes return rich, deterministic mock SaaS data.
- Dashboard actions such as payout approval and automation toggles still work in demo mode, with non-persistent fallbacks when needed.
- Theme toggle supports `light` / `dark` mode and persists preference in local storage.

## Environment Variables

Use `.env.local` for development. Keep the service role key on the server.

Configure these values in the local file.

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

For a disposable local Supabase instance, the following reset replaces the local data.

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

**Use this procedure only for a disposable development database. It removes existing data. Verify the project reference and backups first.**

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

The `eq_business_id` cookie identifies the active workspace.

- Middleware and server helpers first read `eq_business_id` cookie.
- If missing/invalid, fallback is `profiles.default_business_id`.
- If neither exists for an authenticated user, the app redirects to `/onboarding`.

The onboarding route sets the defaults for subsequent sessions.

- `POST /api/onboarding/complete`
- Creates business + owner membership
- Sets `profiles.default_business_id`
- Sets `eq_business_id` cookie

Review the two entry points for this flow.

- [Business context](lib/business-context.ts)
- [Middleware](middleware.ts)
