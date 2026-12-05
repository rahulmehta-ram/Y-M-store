import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { YmArrowRightIcon } from "@modules/layout/components/ym-icons"
import ProductPreview from "@modules/products/components/product-preview"

export default async function ProductRail({
  collection,
  region,
}: {
  collection: HttpTypes.StoreCollection
  region: HttpTypes.StoreRegion
}) {
  const {
    response: { products: pricedProducts },
  } = await listProducts({
    regionId: region.id,
    queryParams: {
      collection_id: collection.id,
      fields: "*variants.calculated_price",
    },
  })

  if (!pricedProducts?.length) {
    return null
  }

  return (
    <div className="content-container py-14 small:py-20">
      <div className="flex items-end justify-between gap-4 mb-10">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate">
            Collection
          </p>
          <h2 className="text-2xl xsmall:text-3xl font-semibold tracking-tight text-ym-fg">
            {collection.title}
          </h2>
        </div>
        <LocalizedClientLink
          href={`/collections/${collection.handle}`}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-ym-navy hover:text-ym-slate transition-colors whitespace-nowrap"
        >
          <span>View all</span>
          <YmArrowRightIcon className="w-4 h-4" />
        </LocalizedClientLink>
      </div>
      <ul className="grid grid-cols-2 small:grid-cols-4 gap-x-5 gap-y-10">
        {pricedProducts.map((product) => (
          <li key={product.id}>
            <ProductPreview product={product} region={region} isFeatured />
          </li>
        ))}
      </ul>
    </div>
  )
}
