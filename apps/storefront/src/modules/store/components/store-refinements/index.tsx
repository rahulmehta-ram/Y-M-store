"use client"

import { useEffect, useState } from "react"
import { useCurrentRefinements, useSortBy } from "react-instantsearch"

import FilterRadioGroup from "@modules/common/components/filter-radio-group"
import { Button, clx } from "@modules/common/components/ui"
import X from "@modules/common/icons/x"
import {
  CATEGORY_ATTRIBUTE,
  LABELS_ATTRIBUTE,
  getSortOptions,
} from "./attributes"
import CurrentRefinements from "./current-refinements"
import OnSaleToggle from "./on-sale-toggle"
import OptionRefinements from "./option-refinements"
import PriceRange from "./price-range"
import RefinementGroup from "./refinement-group"

const SortProducts = ({ currencyCode }: { currencyCode: string }) => {
  const items = getSortOptions(currencyCode)
  const { currentRefinement, refine } = useSortBy({ items })

  return (
    <FilterRadioGroup
      title="Sort by"
      items={items}
      value={currentRefinement}
      handleChange={refine}
      data-testid="sort-by-container"
    />
  )
}

const StoreRefinements = ({ currencyCode }: { currencyCode: string }) => {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { items } = useCurrentRefinements()

  const activeFilterCount = items.reduce(
    (sum, item) => sum + item.refinements.length,
    0
  )

  useEffect(() => {
    if (!mobileOpen) {
      return
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [mobileOpen])

  return (
    <>
      <div className="lg:hidden w-full border-b border-ym-border pb-4">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-expanded={mobileOpen}
          aria-controls="store-mobile-filters-drawer"
          className="flex h-11 w-full items-center justify-between border border-ym-navy bg-white px-4 text-xs font-semibold uppercase tracking-[0.18em] text-ym-navy hover:bg-ym-surface/30 transition-colors"
          data-testid="mobile-filters-trigger"
        >
          <span>
            Filters &amp; Sort
            {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </span>
          <span aria-hidden="true" className="text-[11px] tracking-[0.14em]">
            Open
          </span>
        </button>
      </div>

      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        id="store-mobile-filters-drawer"
        aria-label="Catalogue filters"
        className={clx(
          "lg:static lg:inset-auto lg:z-auto lg:flex lg:w-[240px] lg:shrink-0 lg:flex-col lg:gap-8 lg:bg-transparent lg:py-2 lg:px-0 lg:pr-8 lg:border-r lg:border-ym-border lg:overflow-visible lg:shadow-none",
          {
            "hidden lg:flex": !mobileOpen,
            "fixed inset-y-0 left-0 z-50 flex w-full max-w-sm flex-col bg-white border-r border-ym-border shadow-xl":
              mobileOpen,
          }
        )}
      >
        <div className="flex items-center justify-between border-b border-ym-border px-6 py-4 lg:hidden shrink-0">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-ym-fg">
            Filters &amp; Sort
            {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close filters"
            className="flex h-9 w-9 items-center justify-center border border-ym-border text-ym-fg hover:border-ym-navy"
            data-testid="mobile-filters-close"
          >
            <X />
          </button>
        </div>

        <div className="flex flex-col gap-8 overflow-y-auto px-6 py-6 lg:overflow-visible lg:p-0 flex-1">
          <SortProducts currencyCode={currencyCode} />
          <CurrentRefinements currencyCode={currencyCode} />
          <OptionRefinements />
          <PriceRange currencyCode={currencyCode} />
          <OnSaleToggle currencyCode={currencyCode} />
          <RefinementGroup attribute={CATEGORY_ATTRIBUTE} title="Category" />
          <RefinementGroup attribute={LABELS_ATTRIBUTE} title="Labels" />
        </div>

        <div className="border-t border-ym-border bg-white p-4 lg:hidden shrink-0">
          <Button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="h-11 w-full rounded-none bg-ym-navy hover:bg-ym-slate text-white text-xs font-semibold uppercase tracking-[0.18em] border-0 shadow-none"
            data-testid="mobile-filters-view-results"
          >
            View Results
          </Button>
        </div>
      </aside>
    </>
  )
}

export default StoreRefinements
