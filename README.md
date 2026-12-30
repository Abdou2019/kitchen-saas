# Kitchen — Recipe Costing & Margins

A multi-tenant SaaS for restaurant, hotel F&B, and chef-run kitchens: track ingredient
costs, cost out dishes automatically, and get a suggested price at your target profit
margin. Web app + mobile app, sharing one costing engine and one Supabase backend.

## Project layout

```
packages/shared/    Costing math, domain types, Supabase data-access — used by both apps
apps/web/            Next.js (App Router) + Tailwind + Supabase Auth
apps/mobile/          Expo (React Native) + NativeWind
supabase/migrations/  SQL schema + row-level security policies
```

## 1. Create a free Supabase project

1. Go to [supabase.com](https://supabase.com) and create a free account (no credit card).
2. Create a new project (pick any name/region/database password — save that password
   somewhere safe, but you won't need it for this app).
3. Once the project is ready, go to **Project Settings → API**. You'll need two values:
   - **Project URL**
   - **anon public** key (NOT the `service_role` secret key — never use that one in
     these apps)

4. **So sign-up works locally:** in the dashboard go to **Authentication → URL
   configuration** — set **Site URL** to `http://localhost:3000` and add redirect URL
   `http://localhost:3000/auth/callback`. Then **Authentication → Providers → Email** —
   **disable “Confirm email”** for development (otherwise Supabase sends a confirmation
   mail that often never arrives without custom SMTP). Full steps:
   [`workflows/local-supabase-auth.md`](workflows/local-supabase-auth.md).

## 2. Run the database migrations

1. In your Supabase project, open the **SQL Editor**.
2. Paste and run the contents of each file in [`supabase/migrations/`](supabase/migrations)
   **in order** (`0001` through `0005`) **only on a fresh project**. If this database
   already has `kitchens` / your ingredient data, **do not re-run** — see
   [`docs/supabase-migration-history.md`](docs/supabase-migration-history.md). Together they create the
   `kitchens`, `ingredients`, `recipes`, and `recipe_ingredients` tables with row-level
   security, so each signed-up kitchen only ever sees its own data. (`0001` alone
   creates a table still named `bakeries` — the later migrations rename it — so don't
   skip straight to the app after just `0001`.)

## 3. Configure environment variables

Copy your Project URL and anon key into both apps:

**`apps/web/.env.local`**
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

**`apps/mobile/.env`**
```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

(`.env.example` at the repo root has the same template.)

## 4. Install dependencies

From the repo root (this installs all workspaces — web, mobile, and shared — at once):

```bash
npm install
```

## 5. Run the costing engine's tests

```bash
npm run test -w packages/shared
```

## 6. Run the web app

```bash
npm run dev -w apps/web
```

Open http://localhost:3000, sign up, create your kitchen, add a few ingredients, then
build a recipe to see live cost and margin numbers.

## 7. Run the mobile app

```bash
npm run start -w apps/mobile
```

Scan the QR code with the **Expo Go** app (iOS App Store / Google Play) on your phone.
It talks to the same Supabase backend, so anything you add on web shows up on mobile
and vice versa.

## How costing works

- Every ingredient has a purchase package (e.g. "1 kg flour for $2") and an optional
  waste % (trim, spoilage). That's normalized into a cost per gram/ml/piece.
- A recipe is a list of ingredient lines (quantity + unit) plus labor time × hourly
  rate, packaging cost, and an overhead %.
- Total cost = (ingredients + labor + packaging) × (1 + overhead%), divided by the
  recipe's yield to get cost per portion.
- Suggested price is calculated from cost per portion and your target margin % — this
  is a true margin (profit as a % of price), not a markup (profit as a % of cost); the
  app shows both so pricing decisions are unambiguous.
- If you enter what you actually charge, the app compares your real margin to your
  target and flags recipes that are underpriced.
- The "Scale batch" control recomputes ingredient quantities, labor time, and
  packaging cost for a new batch size — useful for scaling a recipe up for a bulk
  order.

## Architecture and security

- **Frontend**: `apps/web` (Next.js) + `apps/mobile` (Expo)
- **Backend**: Supabase Postgres + Auth + RLS (`supabase/migrations/`) — no separate API server to run
- **Domain logic**: `packages/shared` (costing engine + data access)

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/SECURITY.md](docs/SECURITY.md).

## Deploying (hosted or self-host)

**Backend**

1. Create a **production** Supabase project (separate from dev).
2. Run all migrations in `supabase/migrations/` in order.
3. Enable Supabase Auth email settings and redirect URLs for your web domain.

**Web**

- **Vercel / managed**: deploy `apps/web` with `NEXT_PUBLIC_SUPABASE_*` and `NEXT_PUBLIC_GITHUB_REPO`.
- **Docker (scale-out)**: `docker compose up --build` after setting env vars (see `docker-compose.yml`). Health: `GET /api/health`.

**Mobile**

- [EAS Build](https://docs.expo.dev/build/introduction/) with `EXPO_PUBLIC_SUPABASE_*` and `EXPO_PUBLIC_WEB_APP_URL` pointing at your deployed web app.
