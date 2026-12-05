import { listProducts } from "@lib/data/products"
import { ymStoreConfig } from "@lib/ym-config"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductRail from "@modules/home/components/featured-products/product-rail"
import { YmArrowRightIcon } from "@modules/layout/components/ym-icons"
import ProductPreview from "@modules/products/components/product-preview"

export default async function FeaturedProducts({
  collections,
  region,
}: {
  collections: HttpTypes.StoreCollection[]
  region: HttpTypes.StoreRegion
}) {
  const { featuredSection } = ymStoreConfig.homepage

  if (collections.length > 0) {
    return (
      <div id="featured-pieces" className="w-full bg-white border-b border-ym-border">
        <ul className="flex flex-col divide-y divide-ym-border">
          {collections.map((collection) => (
            <li key={collection.id}>
              <ProductRail collection={collection} region={region} />
            </li>
          ))}
        </ul>
      </div>
    )
  }

  const {
    response: { products },
  } = await listProducts({
    regionId: region.id,
    queryParams: {
      limit: 8,
      fields: "*variants.calculated_price",
    },
  })

  return (
    <section
      id="featured-pieces"
      aria-labelledby="ym-featured-heading"
      className="w-full bg-white border-b border-ym-border py-14 small:py-20"
    >
      <div className="content-container">
        <div className="flex flex-col xsmall:flex-row xsmall:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate">
              {featuredSection.eyebrow}
            </p>
            <h2
              id="ym-featured-heading"
              className="text-2xl xsmall:text-3xl font-semibold tracking-tight text-ym-fg"
            >
              {featuredSection.title}
            </h2>
            <p className="text-sm text-ym-muted max-w-lg">
              {featuredSection.subtitle}
            </p>
          </div>
          <LocalizedClientLink
            href={featuredSection.viewAllHref}
            data-testid="featured-view-all"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-ym-navy hover:text-ym-slate transition-colors whitespace-nowrap"
          >
            <span>{featuredSection.viewAllLabel}</span>
            <YmArrowRightIcon className="w-4 h-4" />
          </LocalizedClientLink>
        </div>

        {products.length > 0 ? (
          <ul
            className="grid grid-cols-2 small:grid-cols-4 gap-x-5 gap-y-10"
            data-testid="featured-products-grid"
          >
            {products.map((product) => (
              <li key={product.id}>
                <ProductPreview product={product} region={region} isFeatured />
              </li>
            ))}
          </ul>
        ) : (
          <div className="border border-ym-border bg-ym-surface/30 p-10 text-center space-y-3">
            <p className="text-sm font-medium text-ym-fg">
              Catalogue pieces are currently being prepared.
            </p>
            <LocalizedClientLink
              href="/store"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-ym-navy"
            >
              <span>Visit Storefront</span>
              <YmArrowRightIcon className="w-4 h-4" />
            </LocalizedClientLink>
          </div>
        )}
      </div>
    </section>
  )
}
