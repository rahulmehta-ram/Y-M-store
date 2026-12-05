import { ymStoreConfig } from "@lib/ym-config"
import { Heading, Text } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { YmArrowRightIcon } from "@modules/layout/components/ym-icons"

const EmptyCartMessage = () => {
  return (
    <div
      className="py-12 xsmall:py-20 flex flex-col justify-center items-start"
      data-testid="empty-cart-message"
    >
      <div className="w-full border border-ym-border bg-white p-8 xsmall:p-14 max-w-2xl space-y-6">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate">
            {ymStoreConfig.brand.wordmark} &bull; Shopping Bag
          </p>
          <Heading
            level="h1"
            className="text-3xl xsmall:text-4xl font-semibold tracking-[-0.02em] leading-[1.1] text-ym-fg"
          >
            Your shopping bag is empty.
          </Heading>
        </div>
        <Text className="text-sm xsmall:text-base leading-relaxed text-ym-muted max-w-lg">
          Explore the {ymStoreConfig.brand.name} catalogue to discover tailored
          clothing and everyday jewellery pieces.
        </Text>
        <div className="pt-2">
          <LocalizedClientLink
            href="/store"
            className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-ym-navy text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-slate transition-colors"
          >
            <span>Explore Products</span>
            <YmArrowRightIcon className="w-4 h-4" />
          </LocalizedClientLink>
        </div>
      </div>
    </div>
  )
}

export default EmptyCartMessage
