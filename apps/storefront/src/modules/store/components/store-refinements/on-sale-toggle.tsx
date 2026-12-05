"use client"

import { useToggleRefinement } from "react-instantsearch"

import { priceAttribute } from "@lib/search-client"

/**
 * Narrows to products whose calculated price is below their original in the
 * region's currency. Hides itself when nothing is discounted, which is the
 * case until a price list applies to some product.
 */
const OnSaleToggle = ({ currencyCode }: { currencyCode: string }) => {
  const { value, refine, canRefine } = useToggleRefinement({
    attribute: priceAttribute("on_sale", currencyCode),
    on: true,
  })

  if (!canRefine) {
    return null
  }

  return (
    <label className="flex cursor-pointer items-center gap-x-2.5 border-t border-ym-border pt-4">
      <input
        type="checkbox"
        checked={value.isRefined}
        onChange={() => refine(value)}
        className="shrink-0 accent-ym-navy"
        data-testid="on-sale-toggle"
      />
      <span className="text-xs font-medium text-ym-fg">
        On sale only
      </span>
      {typeof value.count === "number" && (
        <span className="text-xs text-ym-muted">
          ({value.count})
        </span>
      )}
    </label>
  )
}

export default OnSaleToggle
