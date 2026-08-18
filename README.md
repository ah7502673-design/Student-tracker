# Pocket — Student Income & Expense Tracker

A full-stack student finance tracker: dashboard, a "Pro Calendar" day-by-day
view, transactions, categories, analytics, budgets, recurring transactions,
and settings — built so the backend can be reused by a future mobile app.

## Stack

- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS v4** + hand-rolled shadcn/ui-style components (Radix UI primitives)
- **Framer Motion** for animation
- **Recharts** for charts
- **Prisma ORM + PostgreSQL** (Supabase-hosted)
- **Supabase Auth** (email/password + Google OAuth)
- **TanStack Query** for client-side data fetching/caching

## Architecture

- `src/app/api/**` — REST route handlers. Thin: they parse/validate input
  (zod) and call into `src/lib/server/*.service.ts`.
- `src/lib/server/*.service.ts` — all business logic and Prisma queries live
  here, keyed by `userId`. A future React Native/Flutter app can hit the
  exact same `/api/*` endpoints (with a bearer token instead of cookies) —
  no server logic would need to move.
- `src/lib/api-client.ts` — typed fetch wrappers the web UI calls; mirrors
  what a mobile client would implement.
- `src/hooks/*` — TanStack Query hooks (queries + optimistic mutations) built
  on top of `api-client.ts`.
- `src/components/**` — UI, organized by feature (`dashboard`, `calendar`,
  `transactions`, `categories`, `budgets`, `analytics`, `charts`, `ui` for
  primitives).
- Calendar and dashboard aggregates are computed with **one grouped query per
  month/range** (Prisma `groupBy`), not one query per day.

## 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. **Enable Google OAuth** (optional but requested): Authentication →
   Providers → Google → add your OAuth client ID/secret. Set the redirect
   URL to `https://<your-project-ref>.supabase.co/auth/v1/callback` in your
   Google Cloud OAuth client, and add `http://localhost:3000/auth/callback`
   as an additional redirect URL in Supabase's Auth → URL Configuration.
3. **Get your API keys**: Project Settings → API → copy the Project URL,
   `anon` public key, and `service_role` key.
4. **Get your DB connection strings**: Project Settings → Database →
   Connection string. Copy both the **Transaction pooler** (port 6543) and
   **Direct connection** (port 5432) strings.

## 2. Configure environment variables

Copy `.env.example` to `.env.local` (already done for you) and fill in the
real values:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

DATABASE_URL="postgresql://postgres.YOUR-PROJECT-REF:PASSWORD@aws-0-region.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres.YOUR-PROJECT-REF:PASSWORD@aws-0-region.pooler.supabase.com:5432/postgres"

CRON_SECRET=any-random-string
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## 3. Install, migrate, and seed the database schema

```bash
npm install
npx prisma migrate dev --name init
```

This creates the `users`, `categories`, `transactions`, and `budgets` tables.

Then, in the **Supabase SQL Editor**, run the contents of
[`supabase/sql/001_user_sync_trigger.sql`](supabase/sql/001_user_sync_trigger.sql).
This adds a trigger so every new Supabase Auth signup automatically gets a
matching row in `public.users`, plus Row Level Security policies as
defense-in-depth for any future direct-from-client access.

## 4. Run it

```bash
npm run dev
```

Visit `http://localhost:3000` → you'll land on `/login`. Sign up with email
or Google, and you're in. New accounts get a starter set of categories
automatically.

## Recurring transactions

Marking a transaction "recurring" (weekly/monthly) turns it into a template.
Missing occurrences are generated automatically:

- Opportunistically, whenever you load the dashboard or calendar (cheap
  catch-up for a single user).
- Or on a schedule, by calling `POST /api/recurring/generate` with
  `Authorization: Bearer <CRON_SECRET>` from an external scheduler (Vercel
  Cron, Supabase Cron, GitHub Actions, etc.) to catch up every user at once.

## Useful scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (also runs `prisma generate`) |
| `npm run prisma:studio` | Browse your DB in Prisma Studio |
| `npm run prisma:migrate` | Create/apply a new migration in dev |

## Notes / known simplifications

- Transaction **create** uses invalidate-and-refetch rather than an
  optimistic cache patch (pagination + sorting make a correct optimistic
  insert nontrivial); **edit** and **delete** are optimistic.
- The category color picker is a free-form personalization tool (with a
  curated swatch set) rather than an auto-assigned chart palette — the
  income/expense colors used throughout charts *are* the validated
  colorblind-safe pair.
