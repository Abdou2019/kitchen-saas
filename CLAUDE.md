# Kitchen — Recipe Costing & Margins

A multi-tenant SaaS for restaurant, hotel F&B, and chef-run kitchens: cost out dishes
from ingredient prices, get a suggested price at a target margin, flag underpriced
items. Web (Next.js) + mobile (Expo) share one costing engine and one Supabase backend.

This file is the project's system prompt — it tells Claude Code (running in VS Code)
how this project is structured, what framework to build with, and what the product is.
Read [README.md](README.md) for local setup steps; this file is about *how we build*,
not how to run `npm install`. See [ROADMAP.md](ROADMAP.md) for feature gaps already
validated by the older Etsy-download versions of this product — check it before
treating a costing feature as net-new.

## The WAT Framework

Everything in this repo gets built the same way: **W**orkflows + **A**gent + **T**ools.

- **Workflows** — natural-language `.md` files in [`workflows/`](workflows/) that describe
  a process step by step, like a recipe. Anyone can read one top to bottom and know
  exactly what will happen. Write a new workflow whenever a task will be repeated
  (adding a costing field, cutting a release, running a migration) instead of
  re-explaining it in chat each time.
- **Agent** — Claude Code itself. It reads the relevant workflow, decides which tools to
  call, executes the steps, and fixes problems as they come up mid-build. That
  self-healing only applies while a human is driving the build — anything scheduled to
  run unattended (a cron job, a deployed webhook) must behave deterministically, with no
  agent in the loop to catch surprises.
- **Tools** — the actual capabilities that do the work: the Supabase MCP tools, the
  local dev server (via `.claude/launch.json`), the browser preview, the filesystem.
  A tool without a workflow telling it when to fire is just unused capability; the
  workflow is the recipe, the tools are the ingredients.

**How a task should flow:** describe the goal in plain English → point at (or write) the
workflow that covers it → let the agent pull the right tools in the right order → review
the diff before anything ships.

Use **Plan Mode** for anything that touches the Supabase schema, RLS policies, or spans
more than a couple of files — review the plan before code changes start, not after.

## Project layout

```
packages/shared/    Costing math, domain types, Supabase data access — used by both apps
apps/web/            Next.js (App Router) + Tailwind + Supabase Auth
apps/mobile/          Expo (React Native) + NativeWind
supabase/migrations/  SQL schema + row-level security policies
workflows/            WAT workflow files (see above)
```

## Domain rules the agent must not violate

These encode real business logic from [`packages/shared/src/calculations.ts`](packages/shared/src/calculations.ts)
and [`types.ts`](packages/shared/src/types.ts) — get them wrong and a kitchen's pricing is wrong.

- **Units are categorized, not interchangeable.** Weight (`g`, `kg`), volume (`ml`, `l`,
  `tsp`, `tbsp`, `cup`), and count (`piece`) each normalize to one base unit (gram, ml,
  piece). A recipe line's unit must share a category with the ingredient's purchase
  unit — mixing weight into a volume-purchased ingredient must throw
  `IncompatibleUnitError`, never silently convert.
- **Waste % inflates cost, it doesn't reduce quantity.** `wastePercent` (0–100,
  exclusive of 100) shrinks the *usable* fraction of a purchased package, which raises
  cost-per-base-unit. It is not a discount and not applied anywhere else.
- **Margin ≠ markup.** `targetMarginPercent` is profit as a percent of *price*
  (margin), not as a percent of *cost* (markup). The app must always compute and label
  these correctly and show both when relevant — this is the exact bug that makes
  pricing tools untrustworthy to chefs and F&B managers who've been burned by
  markup/margin confusion before.
- **Cost order is ingredients → + labor → + packaging → × (1 + overhead%) → ÷ yield.**
  Don't reorder this without updating `calculations.test.ts` alongside it.
- **Every table is tenant-scoped by `kitchenId`, enforced by Supabase RLS.** Never write
  a query that relies on the client to filter by kitchen — RLS is the actual boundary.
  Never weaken, disable, or bypass an RLS policy to "make something work" — fix the
  query or the policy deliberately, and call it out before applying the migration.

## Tools available in this environment

- **Supabase MCP** — inspect schema with `list_tables` before writing migrations; check
  `get_advisors` after any schema change for RLS/security gaps; use `execute_sql` for
  read-only checks, `apply_migration` for schema changes (never hand-edit a shipped
  migration file — write a new one).
- **Browser preview** (`.claude/launch.json`, config `"web"`) — runs `npm run dev -w
  apps/web` on port 3000. Use this to visually verify any UI change before calling it
  done, per the golden-path-then-edge-cases rule.
- **VS Code** — the editor this project is driven from; Claude Code runs as the agent
  inside it.

## Testing

The costing engine is the product — treat `packages/shared` tests as non-negotiable:

```bash
npm run test -w packages/shared
```

Run this after any change to `calculations.ts` or `types.ts`, before touching either app.

## Key takeaways

- This file is the system prompt for the project — structure, framework, end goal.
- Plan Mode catches issues before a build starts; use it for schema/RLS/multi-file work.
- Workflows in `workflows/` are the reusable recipes — write one down instead of
  re-explaining a repeated process.
- Self-healing is real during an active, human-driven build. Once something is deployed
  to run unattended, it must be deterministic — no agent improvising in production.
- Fundamentals still matter: understand what a workflow or migration actually does so
  you can tell when the agent's decision is wrong, not just fluent-sounding.
