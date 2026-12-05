import { HttpTypes } from "@medusajs/types"
import { ymStoreConfig } from "@lib/ym-config"
import { Heading, Text } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
}

const ProductInfo = ({ product }: ProductInfoProps) => {
  const primaryCategory = product.categories?.[0]

  return (
    <div id="product-info" className="border-b border-ym-border pb-6">
      <div className="flex flex-col gap-y-3">
        {product.collection ? (
          <LocalizedClientLink
            href={`/collections/${product.collection.handle}`}
            className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ym-slate hover:text-ym-navy transition-colors w-fit"
          >
            {product.collection.title}
          </LocalizedClientLink>
        ) : primaryCategory?.handle ? (
          <LocalizedClientLink
            href={`/categories/${primaryCategory.handle}`}
            className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ym-slate hover:text-ym-navy transition-colors w-fit"
          >
            {primaryCategory.name}
          </LocalizedClientLink>
        ) : (
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ym-slate">
            {ymStoreConfig.brand.name} &bull; Catalogue Piece
          </p>
        )}

        <Heading
          level="h1"
          className="text-3xl xsmall:text-4xl font-semibold tracking-[-0.02em] leading-[1.1] text-ym-fg"
          data-testid="product-title"
        >
          {product.title}
        </Heading>

        {product.description && (
          <Text
            className="text-sm leading-relaxed text-ym-muted whitespace-pre-line pt-1"
            data-testid="product-description"
          >
            {product.description}
          </Text>
        )}
      </div>
    </div>
  )
}

export default ProductInfo
