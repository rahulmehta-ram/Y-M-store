import React, { Suspense } from "react"

import VariantImageGallery from "@modules/products/components/image-gallery/variant-image-gallery"
import ProductActions from "@modules/products/components/product-actions"
import ProductOnboardingCta from "@modules/products/components/product-onboarding-cta"
import ProductTabs from "@modules/products/components/product-tabs"
import RelatedProducts from "@modules/products/components/related-products"
import ProductInfo from "@modules/products/templates/product-info"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { ymStoreConfig } from "@lib/ym-config"
import { notFound } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
}

const ProductTemplate: React.FC<ProductTemplateProps> = ({
  product,
  region,
  countryCode,
}) => {
  if (!product || !product.id) {
    return notFound()
  }

  const primaryCategory = product.categories?.[0]

  return (
    <div className="w-full bg-ym-bg text-ym-fg">
      <div className="border-b border-ym-border bg-white">
        <nav
          aria-label="Breadcrumb"
          className="content-container py-3.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ym-slate"
        >
          <span>{ymStoreConfig.brand.wordmark}</span>
          <span>/</span>
          <LocalizedClientLink
            href="/store"
            className="hover:text-ym-navy transition-colors"
          >
            Shop
          </LocalizedClientLink>
          {primaryCategory?.handle && (
            <>
              <span>/</span>
              <LocalizedClientLink
                href={`/categories/${primaryCategory.handle}`}
                className="hover:text-ym-navy transition-colors"
              >
                {primaryCategory.name}
              </LocalizedClientLink>
            </>
          )}
          {product.collection?.handle && !primaryCategory && (
            <>
              <span>/</span>
              <LocalizedClientLink
                href={`/collections/${product.collection.handle}`}
                className="hover:text-ym-navy transition-colors"
              >
                {product.collection.title}
              </LocalizedClientLink>
            </>
          )}
          <span>/</span>
          <span className="text-ym-fg truncate max-w-[260px]">
            {product.title}
          </span>
        </nav>
      </div>

      <div
        className="content-container py-8 small:py-14 grid grid-cols-1 small:grid-cols-12 gap-8 small:gap-12 items-start relative"
        data-testid="product-container"
      >
        <div className="small:col-span-7 w-full relative">
          <VariantImageGallery product={product} />
        </div>
        <div className="small:col-span-5 flex flex-col small:sticky small:top-24 w-full gap-y-8">
          <ProductInfo product={product} />
          <ProductOnboardingCta />
          <ProductActions product={product} region={region} />
          <ProductTabs product={product} />
        </div>
      </div>

      <div
        className="content-container py-14 small:py-20 border-t border-ym-border"
        data-testid="related-products-container"
      >
        <Suspense fallback={<SkeletonRelatedProducts />}>
          <RelatedProducts product={product} countryCode={countryCode} />
        </Suspense>
      </div>
    </div>
  )
}

export default ProductTemplate
