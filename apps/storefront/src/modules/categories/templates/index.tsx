import { notFound } from "next/navigation"
import { Suspense } from "react"

import InteractiveLink from "@modules/common/components/interactive-link"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import RefinementList from "@modules/store/components/refinement-list"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import PaginatedProducts from "@modules/store/templates/paginated-products"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"
import { OptionValueIds } from "@lib/util/product-option-filters"
import { ymStoreConfig } from "@lib/ym-config"

export default function CategoryTemplate({
  category,
  sortBy,
  page,
  countryCode,
  optionValueIds,
}: {
  category: HttpTypes.StoreProductCategory
  sortBy?: SortOptions
  page?: string
  countryCode: string
  optionValueIds?: OptionValueIds
}) {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"

  if (!category || !countryCode) notFound()

  const parents = [] as HttpTypes.StoreProductCategory[]

  const getParents = (category: HttpTypes.StoreProductCategory) => {
    if (category.parent_category) {
      parents.push(category.parent_category)
      getParents(category.parent_category)
    }
  }

  getParents(category)

  return (
    <div
      className="py-10 small:py-14 content-container"
      data-testid="category-container"
    >
      <div className="mb-8 pb-6 border-b border-ym-border space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ym-slate">
          <span>{ymStoreConfig.brand.wordmark}</span>
          <span>/</span>
          <LocalizedClientLink
            href="/store"
            className="hover:text-ym-navy transition-colors"
          >
            Shop
          </LocalizedClientLink>
          {parents &&
            parents.map((parent) => (
              <span key={parent.id} className="inline-flex items-center gap-2">
                <span>/</span>
                <LocalizedClientLink
                  className="hover:text-ym-navy transition-colors"
                  href={`/categories/${parent.handle}`}
                  data-testid="sort-by-link"
                >
                  {parent.name}
                </LocalizedClientLink>
              </span>
            ))}
        </div>

        <h1
          className="text-3xl xsmall:text-4xl font-semibold tracking-[-0.02em] leading-[1.08] text-ym-fg"
          data-testid="category-page-title"
        >
          {category.name}
        </h1>

        {category.description && (
          <p className="text-sm text-ym-muted max-w-2xl leading-relaxed">
            {category.description}
          </p>
        )}

        {!!category.category_children?.length && (
          <ul className="flex flex-wrap gap-2 pt-2">
            {category.category_children.map((c) => (
              <li
                key={c.id}
                className="border border-ym-border px-3.5 py-1.5 hover:border-ym-navy transition-colors"
              >
                <InteractiveLink href={`/categories/${c.handle}`}>
                  {c.name}
                </InteractiveLink>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col small:flex-row small:items-start gap-8 small:gap-10">
        <RefinementList
          sortBy={sort}
          data-testid="sort-by-container"
          hideOptionsPicker
        />
        <div className="w-full min-w-0">
          <Suspense
            fallback={
              <SkeletonProductGrid
                numberOfProducts={category.products?.length ?? 8}
              />
            }
          >
            <PaginatedProducts
              sortBy={sort}
              page={pageNumber}
              categoryId={category.id}
              countryCode={countryCode}
              optionValueIds={optionValueIds}
            />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
