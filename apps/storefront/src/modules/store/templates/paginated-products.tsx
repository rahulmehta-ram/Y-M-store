import { listProductsWithSort } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { OptionValueIds } from "@lib/util/product-option-filters"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductPreview from "@modules/products/components/product-preview"
import { Pagination } from "@modules/store/components/pagination"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"

const PRODUCT_LIMIT = 12

type PaginatedProductsParams = {
  limit: number
  collection_id?: string[]
  category_id?: string[]
  id?: string[]
  order?: string
}

export default async function PaginatedProducts({
  sortBy,
  page,
  collectionId,
  categoryId,
  productsIds,
  countryCode,
  optionValueIds,
}: {
  sortBy?: SortOptions
  page: number
  collectionId?: string
  categoryId?: string
  productsIds?: string[]
  countryCode: string
  optionValueIds?: OptionValueIds
}) {
  const queryParams: PaginatedProductsParams = {
    limit: 12,
  }

  if (collectionId) {
    queryParams["collection_id"] = [collectionId]
  }

  if (categoryId) {
    queryParams["category_id"] = [categoryId]
  }

  if (productsIds) {
    queryParams["id"] = productsIds
  }

  if (sortBy === "created_at") {
    queryParams["order"] = "created_at"
  }

  const region = await getRegion(countryCode)

  if (!region) {
    return null
  }

  const {
    response: { products, count },
  } = await listProductsWithSort({
    page,
    queryParams,
    sortBy,
    countryCode,
    optionValueIds,
  })

  const totalPages = Math.ceil(count / PRODUCT_LIMIT)

  return (
    <>
      <div className="flex items-center justify-between border-b border-ym-border pb-3 mb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
          {count} {count === 1 ? "Piece" : "Pieces"}
        </p>
        {totalPages > 1 && (
          <p className="text-[11px] uppercase tracking-[0.16em] text-ym-muted">
            Page {page} of {totalPages}
          </p>
        )}
      </div>

      {products.length === 0 ? (
        <div className="border border-ym-border bg-ym-surface/25 p-10 text-center space-y-4">
          <p className="text-base font-medium text-ym-fg">
            No products found in this selection.
          </p>
          <p className="text-xs text-ym-muted max-w-md mx-auto">
            Explore the complete catalogue to view all available pieces.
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
          data-testid="products-list"
        >
          {products.map((p) => {
            return (
              <li key={p.id}>
                <ProductPreview product={p} region={region} />
              </li>
            )
          })}
        </ul>
      )}
      {totalPages > 1 && (
        <Pagination
          data-testid="product-pagination"
          page={page}
          totalPages={totalPages}
        />
      )}
    </>
  )
}
