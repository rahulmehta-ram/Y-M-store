import { Metadata } from "next"
import { notFound } from "next/navigation"

import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { ymStoreConfig } from "@lib/ym-config"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductPreview from "@modules/products/components/product-preview"
import SearchForm from "@modules/search/components/search-form"

const RESULT_LIMIT = 24

type Props = {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ q?: string | string[] }>
}

const getQuery = (q?: string | string[]) =>
  (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 200) ?? ""

export async function generateMetadata(props: Props): Promise<Metadata> {
  const query = getQuery((await props.searchParams).q)
  return {
    title: query ? `Search results for "${query}"` : "Search",
    robots: { index: false, follow: true },
  }
}

export default async function SearchPage(props: Props) {
  const { countryCode } = await props.params
  const query = getQuery((await props.searchParams).q)

  const region = await getRegion(countryCode)
  if (!region) {
    notFound()
  }

  const { response } = query
    ? await listProducts({
        countryCode,
        queryParams: { q: query, limit: RESULT_LIMIT },
      })
    : { response: { products: [], count: 0 } }

  return (
    <div
      className="content-container py-10 small:py-14"
      data-testid="search-container"
    >
      <div className="mb-8 pb-6 border-b border-ym-border space-y-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate">
          {ymStoreConfig.brand.wordmark} &bull; Catalogue Search
        </p>
        <h1 className="text-3xl xsmall:text-4xl font-semibold tracking-[-0.02em] leading-[1.08] text-ym-fg">
          {query ? `Search results for “${query}”` : "Search Catalogue"}
        </h1>
        <SearchForm
          countryCode={countryCode}
          defaultValue={query}
          className="pt-2 max-w-xl"
        />
      </div>

      {query && (
        <div className="flex items-center justify-between mb-6 pb-3 border-b border-ym-border">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
            {response.count} {response.count === 1 ? "Product" : "Products"}{" "}
            Found
          </p>
          <LocalizedClientLink
            href="/store"
            className="text-xs font-medium uppercase tracking-[0.14em] text-ym-navy hover:text-ym-slate underline underline-offset-4"
          >
            View Full Store
          </LocalizedClientLink>
        </div>
      )}

      {!query ? (
        <div className="border border-ym-border bg-ym-surface/25 p-10 text-center space-y-3">
          <p className="text-sm text-ym-fg font-medium">
            Enter a product title, category, or keyword above to search the{" "}
            {ymStoreConfig.brand.name} catalogue.
          </p>
          <LocalizedClientLink
            href="/store"
            className="inline-flex items-center justify-center px-6 py-3 bg-ym-navy text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-slate transition-colors"
          >
            Explore All Products
          </LocalizedClientLink>
        </div>
      ) : response.products.length === 0 ? (
        <div className="border border-ym-border bg-ym-surface/25 p-10 text-center space-y-4">
          <p className="text-base font-medium text-ym-fg">
            No products matched &ldquo;{query}&rdquo;.
          </p>
          <p className="text-xs text-ym-muted max-w-md mx-auto">
            Try a broader keyword or explore all pieces with interactive filters
            in our main storefront.
          </p>
          <LocalizedClientLink
            href="/store"
            className="inline-flex items-center justify-center px-6 py-3 bg-ym-navy text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-slate transition-colors"
          >
            Browse All Products
          </LocalizedClientLink>
        </div>
      ) : (
        <ul
          className="grid grid-cols-2 w-full small:grid-cols-3 medium:grid-cols-4 gap-x-6 gap-y-8"
          data-testid="search-results"
        >
          {response.products.map((product) => (
            <li key={product.id}>
              <ProductPreview product={product} region={region} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
