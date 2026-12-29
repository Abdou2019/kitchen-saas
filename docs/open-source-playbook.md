# Open-source SaaS playbook — Hotel & restaurant management (HRM)

**HRM here means hospitality operations** (hotels, restaurants, hotel F&B outlets)—not *human resources* / payroll software like BambooHR.

Mapped from [Elie Steinbock’s interview on The Next New Thing](https://www.youtube.com/watch?v=g019p6TKQEk) (Rakazo / Inbox Zero) onto **Kitchen**: F&B costing for restaurants and hotel outlets.

## What the video actually teaches

| Idea | Rakazo / Inbox Zero | Kitchen (HRM) application |
|------|---------------------|---------------------------|
| **Wedge** | Clone a hot paid product fast (GrokBot → Rakazo) | Clone **food-cost / recipe intelligence** (MarginEdge, xtraCHEF, Apicbase-lite)—not full Toast POS |
| **Speed** | ~24h AI-built MVP, ship to GitHub immediately | You already have web + mobile + tested `packages/shared` |
| **Why anyone pays** | Self-hosting = servers, security, updates | Multi-outlet hotel groups won’t run Supabase migrations; independents want phone + web sync |
| **Growth** | GitHub stars, “X alternative” SEO, community PRs | “MarginEdge alternative”, “restaurant food cost open source”, HACCP/compliance adjacency from Etsy |
| **License** | Apache for max forks (Rakazo) vs AGPL + team clause (Inbox Zero) | **Apache 2.0** on app + shared math early; add AGPL + “5+ locations → commercial” when you add hosted multi-tenant hardening |
| **Funnel** | README → hero on marketing site → hosted trial | `NEXT_PUBLIC_GITHUB_REPO` on `/`, prominent in README |
| **Monetization** | 7-day card trial, convert serious buyers early | Target **$29–79/mo** hosted (your Etsy menu tool validated **$24** one-shot for interactive vs **$4–8** spreadsheets) |
| **Who not to chase** | Hobbyists self-host for free | Ghost kitchens with one dev—they’re contributors, not MRR |
| **Who to chase** | Teams paying for convenience | Hotel F&B managers, multi-brand restaurateurs, consultants who white-label |

## Positioning sentence (use on GitHub + landing)

> **Kitchen** is the open-source food-cost and recipe costing layer for hotel and restaurant kitchens—self-host or use hosted. Not a POS. Not payroll. The margin math operators already pay MarginEdge for.

## What to open-source vs keep hosted-only

**Open (public repo)**

- `packages/shared` — costing engine + tests (the trust layer)
- `apps/web` + `apps/mobile` — full product
- `supabase/migrations` — schema + RLS patterns
- Docker / self-host docs

**Hosted differentiators (can stay private or “enterprise/” later)**

- Managed Supabase + backups
- Stripe billing + trial enforcement
- Email support / SLA
- Future: POS importers, invoice OCR, multi-property rollup dashboards

## 90-day execution plan

### Phase 0 — This week

1. Public GitHub repo with LICENSE, README, screenshot/GIF of dashboard.
2. Marketing `/` live with **Try hosted** + **GitHub** (done in `apps/web/src/app/page.tsx`).
3. Set `NEXT_PUBLIC_GITHUB_REPO` in production env.
4. Stripe Checkout + 7-day trial on signup (see workflow below).

### Phase 1 — Month 1 (community + SEO)

1. Ship **one** roadmap item from `ROADMAP.md` that Etsy already proved (e.g. visible **waste cost line** or **three-way pricing**).
2. Publish 2–3 posts: “open-source MarginEdge alternative”, “hotel banquet costing”, “menu engineering stars and dogs”.
3. Enable GitHub Discussions + `good first issue` labels (import flow, currency, Arabic/French UI).

### Phase 2 — Month 2–3 (HRM expansion)

Prioritize HORECA modules that complement costing (same buyer, same wallet):

1. **Banquet / event packages** (multi-component costing) — hotels + caterers
2. **Allergen rollup** — EU/GSO labeling conversations (pairs with Mutabiq-style compliance story without mixing brands)
3. **Menu-mix analytics** — needs sales counts (manual CSV first, POS later)

Avoid competing head-on with OrderRestro / URY on POS until you own the costing niche.

## Licensing recommendation

- **Now:** Apache 2.0 on the whole monorepo → maximize forks and contributor comfort.
- **When revenue &gt; ~$5k MRR:** consider AGPLv3 on `apps/*` + commercial license for closed forks, following Inbox Zero’s pattern (optional extra clause: organizations with **&gt;5 kitchens** on self-host contact you for a license).

## Pricing sketch

| Tier | Who | Price |
|------|-----|-------|
| Self-host | Technical owner, single site | $0 + infra |
| Hosted Starter | 1 kitchen, web + mobile | $29/mo after 7-day trial |
| Hosted Pro | 3 kitchens, banquet module, exports | $79/mo |
| Group / hotel | 5+ outlets, SSO, support | Custom (Inbox Zero-style **$10k+/yr** deals) |

## Metrics to watch (copy Rakazo chart)

- GitHub stars / forks / unique clones
- README → site click-through
- Signup → trial start → paid conversion (target serious buyers with card-up-front trial)
- Time-to-first-recipe-costed (activation)

## Related domains (same playbook, later repos)

| Hot paid product | Open-source angle | Fits Abdou? |
|------------------|-------------------|-------------|
| Toast / Square | POS + KDS | Crowded; only if agentic hook |
| 7shifts / Deputy | Staff scheduling | Pairs with Etsy labor tracker |
| Hotelogix / Cloudbeds (PMS) | Room + F&B bridge | Bigger build |
| Compliance logs (HACCP) | Digital kitchen logs | Etsy `kitchen-cleaning-logs` → SaaS module |

Pick **one wedge per repo**; Kitchen’s wedge is **costing + margin intelligence**.

## References

- Video: https://www.youtube.com/watch?v=g019p6TKQEk
- Elie’s learn-from-open-source repo: https://github.com/elie222/learn-from-open-source
- Your validated demand: `menu-engineering-analyzer-listing-copy.md`, `ROADMAP.md`