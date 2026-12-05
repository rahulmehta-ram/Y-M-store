import { STORE_NAME } from "@lib/util/site"
import { ymStoreConfig } from "@lib/ym-config"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"
import MedusaCTA from "@modules/layout/components/medusa-cta"

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="w-full bg-ym-bg text-ym-fg relative min-h-screen flex flex-col">
      <header className="h-16 bg-white border-b border-ym-border">
        <nav className="flex h-full items-center content-container justify-between">
          <LocalizedClientLink
            href="/cart"
            className="text-xs font-semibold text-ym-muted hover:text-ym-navy flex items-center gap-x-2 uppercase tracking-[0.16em] flex-1 basis-0 transition-colors"
            data-testid="back-to-cart-link"
          >
            <ChevronDown className="rotate-90" size={16} />
            <span className="mt-px hidden small:block">
              Back to shopping bag
            </span>
            <span className="mt-px block small:hidden">Back</span>
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/"
            className="text-sm font-semibold tracking-[0.26em] text-ym-fg hover:text-ym-navy uppercase transition-colors"
            data-testid="store-link"
          >
            <span aria-hidden="true">{ymStoreConfig.brand.wordmark}</span>
            <span className="sr-only">{STORE_NAME}</span>
          </LocalizedClientLink>
          <div className="flex-1 basis-0 flex justify-end">
            <LocalizedClientLink
              href="/contact?topic=payment-assistance"
              className="hidden xsmall:inline-block text-[11px] font-semibold uppercase tracking-[0.14em] text-ym-slate hover:text-ym-navy underline underline-offset-4 transition-colors"
            >
              Payment Help
            </LocalizedClientLink>
          </div>
        </nav>
      </header>
      <div className="relative flex-1" data-testid="checkout-container">
        {children}
      </div>
      <footer className="py-6 w-full border-t border-ym-border bg-white flex items-center justify-center text-ym-muted">
        <MedusaCTA />
      </footer>
    </div>
  )
}
