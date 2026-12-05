import { Heading } from "@modules/common/components/ui"

import ItemsPreviewTemplate from "@modules/cart/templates/preview"
import DiscountCode from "@modules/checkout/components/discount-code"
import CartTotals from "@modules/common/components/cart-totals"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"

const CheckoutSummary = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const assistanceHref = `/contact?topic=payment-assistance&ref=${encodeURIComponent(
    cart.id
  )}`

  return (
    <div className="small:sticky small:top-8 flex flex-col gap-y-6">
      <div className="w-full border border-ym-border bg-white p-6 xsmall:p-8 flex flex-col gap-y-5">
        <div className="pb-3 border-b border-ym-border">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ym-slate">
            Order Summary
          </p>
          <Heading
            level="h2"
            className="text-2xl font-semibold tracking-tight text-ym-fg mt-1"
          >
            In Your Bag
          </Heading>
        </div>

        <CartTotals totals={cart} />
        <ItemsPreviewTemplate cart={cart} />
        <div className="pt-2 border-t border-ym-border">
          <DiscountCode cart={cart} />
        </div>

        <div className="border-t border-ym-border pt-4 space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-slate">
            Need Payment Assistance?
          </p>
          <p className="text-xs leading-relaxed text-ym-muted">
            Experiencing a declined or interrupted payment?{" "}
            <LocalizedClientLink
              href={assistanceHref}
              className="text-ym-navy font-medium underline underline-offset-4 hover:text-ym-slate"
              data-testid="checkout-payment-assistance-link"
            >
              Contact Client Concierge
            </LocalizedClientLink>{" "}
            with your reference pre-filled.
          </p>
        </div>
      </div>
    </div>
  )
}

export default CheckoutSummary
