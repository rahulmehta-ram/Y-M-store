"use client"

import { Button, Heading } from "@modules/common/components/ui"

import CartTotals from "@modules/common/components/cart-totals"
import DiscountCode from "@modules/checkout/components/discount-code"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"

type SummaryProps = {
  cart: HttpTypes.StoreCart
}

function getCheckoutStep(cart: HttpTypes.StoreCart) {
  if (!cart?.shipping_address?.address_1 || !cart.email) {
    return "address"
  } else if (cart?.shipping_methods?.length === 0) {
    return "delivery"
  } else {
    return "payment"
  }
}

const Summary = ({ cart }: SummaryProps) => {
  const step = getCheckoutStep(cart)

  return (
    <div className="flex flex-col gap-y-5">
      <div className="pb-3 border-b border-ym-border">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ym-slate">
          Order Overview
        </p>
        <Heading
          level="h2"
          className="text-2xl font-semibold tracking-tight text-ym-fg mt-1"
        >
          Summary
        </Heading>
      </div>
      <DiscountCode cart={cart} />
      <CartTotals totals={cart} />
      <LocalizedClientLink
        href={"/checkout?step=" + step}
        data-testid="checkout-button"
      >
        <Button className="w-full h-12 rounded-none bg-ym-navy hover:bg-ym-slate text-white text-xs font-semibold uppercase tracking-[0.18em] border-0 shadow-none transition-colors">
          Proceed to checkout
        </Button>
      </LocalizedClientLink>
    </div>
  )
}

export default Summary
