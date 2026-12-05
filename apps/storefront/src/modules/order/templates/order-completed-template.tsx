import { ymStoreConfig } from "@lib/ym-config"
import { Heading } from "@modules/common/components/ui"
import { cookies as nextCookies } from "next/headers"

import CartTotals from "@modules/common/components/cart-totals"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OnboardingCta from "@modules/order/components/onboarding-cta"
import OrderDetails from "@modules/order/components/order-details"
import ShippingDetails from "@modules/order/components/shipping-details"
import PaymentDetails from "@modules/order/components/payment-details"
import { HttpTypes } from "@medusajs/types"

type OrderCompletedTemplateProps = {
  order: HttpTypes.StoreOrder
}

export default async function OrderCompletedTemplate({
  order,
}: OrderCompletedTemplateProps) {
  const cookies = await nextCookies()

  const isOnboarding = cookies.get("_medusa_onboarding")?.value === "true"

  return (
    <div className="py-10 small:py-14 min-h-[calc(100vh-64px)] bg-ym-bg text-ym-fg">
      <div className="content-container flex flex-col justify-center items-center gap-y-8 max-w-4xl h-full w-full">
        {isOnboarding && <OnboardingCta orderId={order.id} />}
        <div
          className="flex flex-col gap-6 max-w-4xl h-full border border-ym-border bg-white w-full p-6 xsmall:p-10"
          data-testid="order-complete-container"
        >
          <div className="border-b border-ym-border pb-6 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-navy">
              {ymStoreConfig.brand.wordmark} &bull; Order Confirmed
            </p>
            <Heading
              level="h1"
              className="flex flex-col gap-y-1 text-ym-fg text-3xl xsmall:text-4xl font-semibold tracking-[-0.02em] leading-[1.1]"
            >
              <span>Thank you.</span>
              <span>Your order was placed successfully.</span>
            </Heading>
          </div>
          <OrderDetails order={order} />
          <div className="pt-4 border-t border-ym-border space-y-4">
            <Heading
              level="h2"
              className="text-xl font-semibold tracking-tight text-ym-fg"
            >
              Summary
            </Heading>
            <Items order={order} />
            <CartTotals totals={order} />
          </div>
          <ShippingDetails order={order} />
          <PaymentDetails order={order} />
          <Help />
        </div>
      </div>
    </div>
  )
}
