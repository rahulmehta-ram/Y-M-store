"use client"

import type { Hit } from "instantsearch.js"
import { useEffect, useRef } from "react"
import { useHits, useInstantSearch } from "react-instantsearch"

import useSearchSettled from "@lib/hooks/use-search-settled"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Text } from "@modules/common/components/ui"
import Thumbnail from "@modules/products/components/thumbnail"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import SearchPagination from "./pagination"
import HitPrice, { HitPricing } from "./price"

type ProductHit = Hit<
  {
    title: string | null
    handle: string | null
    thumbnail: string | null
  } & HitPricing
>

type StoreHitsProps = {
  hitsPerPage: number
  currencyCode: string
}

const StoreHits = ({ hitsPerPage, currencyCode }: StoreHitsProps) => {
  const { items } = useHits<ProductHit>()
  const { status, error, indexUiState } = useInstantSearch()
  const { isSearching, hasNoResultsYet } = useSearchSettled()

  const { page, ...refinements } = indexUiState
  const currentPage = page ?? 1
  const refinementKey = JSON.stringify(refinements)

  const settled = useRef({ page: currentPage, refinementKey })

  useEffect(() => {
    if (!isSearching) {
      settled.current = { page: currentPage, refinementKey }
    }
  }, [isSearching, currentPage, refinementKey])

  const isPagingOnly =
    refinementKey === settled.current.refinementKey &&
    currentPage !== settled.current.page

  const showSkeleton = hasNoResultsYet || (isSearching && isPagingOnly)

  if (status === "error") {
    return (
      <div
        className="border border-rose-200 bg-rose-50 px-6 py-10 text-center"
        data-testid="products-error"
      >
        <Text className="text-sm font-medium text-rose-800">
          Couldn&apos;t load products
          {error?.message ? `: ${error.message}` : "."}
        </Text>
      </div>
    )
  }

  return (
    <>
      {showSkeleton ? (
        <SkeletonProductGrid numberOfProducts={hitsPerPage} />
      ) : !items.length ? (
        <div
          className="border border-ym-border bg-ym-surface/25 px-6 py-14 text-center space-y-2"
          data-testid="no-products"
        >
          <Text className="text-base font-medium text-ym-fg">
            No products matched these filters.
          </Text>
          <Text className="text-xs text-ym-muted">
            Adjust or clear active filters to view available pieces.
          </Text>
        </div>
      ) : (
        <ul
          className="grid grid-cols-2 w-full small:grid-cols-3 medium:grid-cols-4 gap-x-6 gap-y-8"
          data-testid="products-list"
        >
          {items.map((hit) =>
            hit.handle ? (
              <li key={hit.objectID}>
                <LocalizedClientLink
                  href={`/products/${hit.handle}`}
                  className="group"
                >
                  <div data-testid="product-wrapper">
                    <Thumbnail
                      thumbnail={hit.thumbnail}
                      alt={hit.title ?? ""}
                      size="full"
                    />
                    <div className="flex flex-col xsmall:flex-row xsmall:items-baseline mt-3 justify-between gap-1.5">
                      <Text
                        className="text-sm font-medium text-ym-fg group-hover:text-ym-navy transition-colors"
                        data-testid="product-title"
                      >
                        {hit.title}
                      </Text>
                      <div className="text-xs font-medium text-ym-muted shrink-0">
                        <HitPrice hit={hit} currencyCode={currencyCode} />
                      </div>
                    </div>
                  </div>
                </LocalizedClientLink>
              </li>
            ) : null
          )}
        </ul>
      )}
      <SearchPagination />
    </>
  )
}

export default StoreHits
