# Architecture — Kitchen (hotel & restaurant F&B costing)

Kitchen is a **three-tier SaaS** aimed at independent restaurants, hotel outlets, and chef-led kitchens. It is built to scale horizontally on the web tier while keeping tenant data isolated in Postgres.

## Layers

| Layer | Technology | Responsibility |
|-------|------------|----------------|
| **Frontend** | Next.js 15 (App Router), Tailwind, React Server Components | Marketing, auth UI, dashboard, recipe/ingredient CRUD, live costing display |
| **Mobile** | Expo / React Native / NativeWind | Same product on iOS/Android; same Supabase session |
| **Domain + data access** | `packages/shared` | Costing math (tested), types, Supabase queries — single source of truth for web and mobile |
| **Backend** | Supabase (managed Postgres, Auth, RLS) | Persistence, authentication, **tenant boundary enforcement** — not a custom Node API server |

There is no separate “Kitchen API” process to operate. Clients call Supabase with the **anon** key; **Row Level Security (RLS)** is the authorization layer. That keeps ops simple and matches how Inbox Zero–style hosted products monetize convenience, not proprietary protocols.

## Multi-tenancy

- One `kitchens` row per business; `owner_id` = `auth.users.id`.
- All `ingredients` and `recipes` carry `kitchen_id`.
- RLS policies ensure `auth.uid()` only touches rows for kitchens they own.
- Migration `0005_recipe_ingredient_tenant_guard.sql` adds a database trigger so a recipe line cannot reference another tenant’s `ingredient_id` (defense in depth).
- `replaceRecipeLines()` in `packages/shared` validates the same rule before insert.

## Request flow (web)

```mermaid
sequenceDiagram
  participant Browser
  participant Proxy as Edge proxy
  participant Next as Next.js RSC
  participant SB as Supabase
  participant PG as Postgres RLS

  Browser->>Proxy: HTTPS page request
  Proxy->>SB: Refresh session cookie
  Proxy->>Next: Forward (redirect if unauthenticated)
  Next->>SB: Data query (user JWT in cookie)
  SB->>PG: SQL with auth.uid()
  PG-->>SB: Rows for this kitchen only
  SB-->>Next: JSON
  Next-->>Browser: HTML
```

## Scaling

| Component | Scale strategy |
|-----------|----------------|
| **Web** | Stateless Next.js containers (`output: "standalone"`, `docker-compose.yml`). Add instances behind a load balancer; health check `GET /api/health`. |
| **Mobile** | Expo clients; no Kitchen server session stickiness. |
| **Database** | Supabase connection pooling (PgBouncer), read replicas on higher tiers when needed. Indexes on `(kitchen_id, name)` for list screens. |
| **Costing CPU** | Pure functions in `packages/shared` — runs on server during RSC render or on device; no shared compute bottleneck. |

## What hosted adds (monetization)

- Managed Supabase project + backups
- Billing and trial enforcement (Stripe — see `workflows/open-source-launch.md`)
- Support / SLA
- Future: POS importers, invoice OCR (enterprise modules)

Self-hosters run the same open-source web + mobile against their own Supabase project after applying `supabase/migrations/`.