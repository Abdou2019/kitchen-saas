# Roadmap — validated by prior Etsy products

Before Kitchen existed as a SaaS, the same costing problem was sold as static
Excel/PDF downloads (`/Users/abdou/Projects/4-Kitchen-and-Food/etsy-products`), plus one interactive standalone tool
(`menu-engineering-analyzer.html`, loose in this folder — restaurant menu
profitability, not a bakery product). Those products already validated demand for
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
   time and has no tax or break-even handling. Straightforwardly useful for a
   restaurant/hotel F&B manager deciding a menu price, not just a one-off item.
3. **Multi-component/package costing (banquet & event menus).** Old planner supported
   up to 10 tiers, each with its own component cost, a size→servings lookup, plus
   decoration/labor/packaging/delivery on top, price quoted per serving. The same
   pattern maps directly onto hotel/restaurant banquet and event work: a multi-course
   plated dinner or a buffet package priced per person, each course/station costed
   separately and rolled up. Kitchen's `Recipe` is single-component only — no way to
   model a package item today. This is a real product gap for the F&B/events side of
   the business, not a UI nicety.
4. **Allergen tracking + nutrition rollup.** Old tool tracked 14 EU/UK allergen flags
   per ingredient and rolled up calories/protein/fat/carbs/fiber per recipe. Kitchen
   has neither. This is arguably more relevant for the HORECA buyer than it was for
   the original bakery framing — menu allergen labeling is a standard compliance
   requirement for restaurants and hotel F&B, not just a nice-to-have.
5. **Menu-mix analytics (Star/Plowhorse/Puzzle/Dog).** This is core positioning now,
   not a someday item — it's exactly the framework `menu-engineering-analyzer.html`
   already sells standalone: classify menu items by contribution margin × popularity
   and get a plain recommendation per item. Needs an actual sales/popularity data
   source in Kitchen first (orders or a POS integration) — revisit once that exists,
   but treat it as the natural "menu module" once it's unblocked, not a stretch goal.

(`p07_wholesale_order_manager.py` turned out to be an order/CRM tool, not batch-scaling
math — nothing there beyond what `scaleRecipe()` already does.)

## Positioning signal for this buyer (restaurant/hotel F&B managers, chefs)

The old static templates priced £3.99–£7.99 one-time. The one *interactive* HTML tool
in the lineup — `menu-engineering-analyzer.html`, itself restaurant-facing, not a
bakery product — was deliberately priced at $24, above the static-template range,
specifically because it's live software, not a spreadsheet. That's a strong, directly
applicable signal for Kitchen: this exact buyer already paid a premium once for
live/interactive over a download, which supports subscription pricing over one-time.
Recurring language that worked in that copy: "stop guessing," pain-point-first opening
line, privacy/no-signup reassurance (reframe for Kitchen as data-security/RLS
reassurance, since Kitchen does require an account). See
[`menu-engineering-analyzer-listing-copy.md`](menu-engineering-analyzer-listing-copy.md)
for the full copy structure this drew from.
