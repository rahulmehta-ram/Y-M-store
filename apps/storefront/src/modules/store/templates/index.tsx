"use client"

import type { SearchClient } from "instantsearch.js"
import { Configure, InstantSearch } from "react-instantsearch"

import { ymStoreConfig } from "@lib/ym-config"
import { PRODUCT_INDEX_NAME, searchClient } from "@lib/search-client"
import StoreHits from "@modules/store/components/store-hits"
import StoreRefinements from "@modules/store/components/store-refinements"
import StoreSearchBox from "@modules/store/components/store-search-box"

const PRODUCT_LIMIT = 12

const StoreTemplate = ({ currencyCode }: { currencyCode: string }) => {
  return (
    <div
      className="py-10 small:py-14 content-container"
      data-testid="category-container"
    >
      <div className="mb-8 pb-6 border-b border-ym-border space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate">
          {ymStoreConfig.brand.wordmark} &bull; Catalogue
        </p>
        <h1
          className="text-3xl xsmall:text-4xl font-semibold tracking-[-0.02em] leading-[1.08] text-ym-fg"
          data-testid="store-page-title"
        >
          All Products
        </h1>
        <p className="text-sm text-ym-muted max-w-2xl">
          Browse the live catalogue with interactive sorting, size or option
          filters, and regional pricing.
        </p>
      </div>

      <div className="flex flex-col small:flex-row small:items-start gap-8 small:gap-10">
        <InstantSearch
          indexName={PRODUCT_INDEX_NAME}
          searchClient={searchClient as unknown as SearchClient}
          routing
          future={{ preserveSharedStateOnUnmount: true }}
        >
          <Configure hitsPerPage={PRODUCT_LIMIT} />
          <StoreRefinements currencyCode={currencyCode} />
          <div className="w-full min-w-0">
            <StoreSearchBox />
            <StoreHits
              hitsPerPage={PRODUCT_LIMIT}
              currencyCode={currencyCode}
            />
          </div>
        </InstantSearch>
      </div>
    </div>
  )
}

export default StoreTemplate
