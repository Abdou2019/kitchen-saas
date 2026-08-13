# Roadmap — validated by prior Etsy products

Before Kitchen existed as a SaaS, the same costing problem was sold as static
Excel/PDF downloads (`/Users/abdou/Etsy`). Those products already validated demand for
features Kitchen doesn't have yet. Listed here so they aren't re-discovered from
scratch — pull an item into a workflow in [`workflows/`](workflows/) when picking it up.

## Costing/pricing gaps (highest leverage first)

1. **Surface waste as its own cost line, not a silent multiplier.** The old calculator
   computed `waste_cost = qty × unit_cost × waste% / (1 − waste%)` as a separate,
   visible line item and flagged it when waste > 10% of total cost. Kitchen's
   `ingredientCostPerBaseUnit()` folds waste into per-unit cost with no visibility.
   Cheap win: add a waste-cost breakdown line to `RecipeCostBreakdown`.
2. **Three-way pricing view + break-even.** Old tool showed margin-based, markup-based,
   and manually-entered price side by side (with gross profit for each), plus
   tax-inclusive price (`price × (1 + taxRate)`) and break-even units/month:
   `fixedCosts / (sellPrice − cost)`. Kitchen only computes one suggested price at a
   time and has no tax or break-even handling.
3. **Tiered/multi-component costing (wedding cakes, layered items).** Old planner
   supported up to 10 tiers, each with its own size/flavor/filling/frosting cost, a
   size→servings lookup, plus decoration/labor/packaging/delivery on top, price
   quoted per serving. Kitchen's `Recipe` is single-component only — no way to model a
   multi-tier item today. This is a real product gap, not a UI nicety.
4. **Allergen tracking + nutrition rollup.** Old tool tracked 14 EU/UK allergen flags
   per ingredient and rolled up calories/protein/fat/carbs/fiber per recipe. Kitchen
   has neither. Nutrition-label generation is a plausible differentiator once basic
   costing is solid — bakeries selling wholesale/retail often need this for labeling
   compliance, not just marketing.
5. **Menu-mix analytics (Star/Plowhorse/Puzzle/Dog).** Old menu-engineering tool
   classified items by contribution margin × popularity once sales data exists.
   Needs an actual sales/popularity data source in Kitchen first — revisit once orders
   or POS integration exists, not before.

(`p07_wholesale_order_manager.py` turned out to be an order/CRM tool, not batch-scaling
math — nothing there beyond what `scaleRecipe()` already does.)

## Positioning signal for this buyer (bakery/pastry owners)

The old static templates priced £3.99–£7.99 one-time. The one *interactive* HTML tool
in the lineup (Menu Engineering Analyzer) was deliberately priced at $24 — above the
static-template range — specifically because it's live software, not a spreadsheet.
That's the strongest signal for Kitchen: this buyer will pay a real premium once a
tool is positioned as live/interactive rather than a download, which supports
subscription pricing over one-time. Recurring language that worked in that copy:
"stop guessing," pain-point-first opening line, privacy/no-signup reassurance (reframe
for Kitchen as data-security/RLS reassurance, since Kitchen does require an account).
See [`menu-engineering-analyzer-listing-copy.md`](menu-engineering-analyzer-listing-copy.md)
for the full copy structure this drew from.
