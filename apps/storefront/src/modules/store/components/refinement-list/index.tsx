"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useEffect, useMemo, useState } from "react"

import {
  OPTION_VALUE_QUERY_KEY,
  parseOptionValueIds,
} from "@lib/util/product-option-filters"
import { Button, clx } from "@modules/common/components/ui"
import X from "@modules/common/icons/x"
import OptionsPicker from "./options-picker"
import SortProducts, { SortOptions } from "./sort-products"

type RefinementListProps = {
  sortBy: SortOptions
  search?: boolean
  hideOptionsPicker?: boolean
  "data-testid"?: string
}

const RefinementList = ({
  sortBy,
  hideOptionsPicker = false,
  "data-testid": dataTestId,
}: RefinementListProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [mobileOpen, setMobileOpen] = useState(false)

  const updateQueryParams = useCallback(
    (updater: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams.toString())
      updater(params)

      params.delete("page")

      const queryString = params.toString()
      const currentQuery = searchParams.toString()
      const nextPath = queryString ? `${pathname}?${queryString}` : pathname
      const currentPath = currentQuery
        ? `${pathname}?${currentQuery}`
        : pathname

      if (nextPath !== currentPath) {
        router.push(nextPath)
      }
    },
    [pathname, router, searchParams]
  )

  const setQueryParams = (name: string, value: string) =>
    updateQueryParams((params) => params.set(name, value))

  const selectedOptionValueIds = useMemo(
    () => parseOptionValueIds(searchParams),
    [searchParams]
  )

  const setOptionValueIds = (valueIds: string[]) =>
    updateQueryParams((params) => {
      params.delete(OPTION_VALUE_QUERY_KEY)
      valueIds.forEach((valueId) =>
        params.append(OPTION_VALUE_QUERY_KEY, valueId)
      )
    })

  const activeFilterCount =
    (hideOptionsPicker ? 0 : selectedOptionValueIds.length) +
    (sortBy !== "created_at" ? 1 : 0)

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
          aria-controls="catalog-mobile-filters-drawer"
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
        id="catalog-mobile-filters-drawer"
        aria-label="Sorting and filters"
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
          <SortProducts
            sortBy={sortBy}
            setQueryParams={setQueryParams}
            data-testid={dataTestId}
          />
          {!hideOptionsPicker && (
            <OptionsPicker
              selectedValueIds={selectedOptionValueIds}
              setOptionValueIds={setOptionValueIds}
            />
          )}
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

export default RefinementList
