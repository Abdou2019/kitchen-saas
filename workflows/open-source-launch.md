# Workflow: Open-source launch (HRM / Kitchen)

Use this when taking Kitchen from private monorepo to public GitHub + hosted monetization, following `docs/open-source-playbook.md`.

## Prerequisites

- Mac has **&gt;5 GB free disk** (`df -h`) — `npm install` and builds will fail when the volume is full.
- Supabase project for dev; separate project recommended for production later.
- Stripe account (test mode OK for first pass).

## Steps

### 1. Legal & repo hygiene

1. Add `LICENSE` (Apache 2.0 unless you deliberately choose AGPL).
2. Scrub secrets: no `.env.local` in git; confirm `.gitignore` covers `apps/web/.env.local`, `apps/mobile/.env`, tokens.
3. Write `CONTRIBUTING.md` (how to run tests: `npm run test -w packages/shared`).
4. Create public GitHub repo; push `main`.

### 2. README for conversion (Elie pattern)

1. Hero: one-line **open-source X alternative**.
2. Screenshot of dashboard with real-looking numbers.
3. Two CTAs: **Deploy yourself** (link to README setup) and **Use hosted** (marketing URL).
4. Star badge + link to Discussions.

### 3. Environment

1. Set production `NEXT_PUBLIC_GITHUB_REPO` to the real repo URL.
2. Deploy `apps/web` to Vercel with Supabase env vars.

### 4. Trial monetization (7-day card)

1. Add Stripe Customer on signup (after email verification).
2. Checkout session: 7-day trial, then recurring price.
3. Gate nothing critical during trial—Kitchen already requires account; trial is billing, not feature flags at v1.

### 5. First community-friendly issue

1. Pick smallest `ROADMAP.md` item (waste cost visibility).
2. File GitHub issue with acceptance criteria + pointer to `calculations.test.ts`.
3. Tweet/post: “open-source food costing—first PR welcome.”

### 6. Verify golden path

1. `npm run test -w packages/shared`
2. `npm run dev -w apps/web`
3. Anonymous `/` → signup → onboarding → add ingredient → recipe → dashboard shows margin
4. Logged-in user visiting `/` redirects to `/dashboard`

## Done when

- Public repo live with LICENSE and README CTAs
- Hosted site `/` mentions open source and trial
- One shipped ROADMAP item and one labeled `good first issue`