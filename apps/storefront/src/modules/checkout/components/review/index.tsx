"use client"

import { resolveCheckoutStep } from "@lib/util/checkout-step"
import { ymStoreConfig } from "@lib/ym-config"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Heading, Text, clx } from "@modules/common/components/ui"

import PaymentButton from "../payment-button"
import { useSearchParams } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

const Review = ({
  cart,
  initialStep,
}: {
  cart: HttpTypes.StoreCart
  initialStep?: string
}) => {
  const searchParams = useSearchParams()

  const isOpen =
    resolveCheckoutStep(cart, searchParams.get("step") ?? initialStep) ===
    "review"

  const paidByGiftcard = !!(
    (cart as unknown as Record<string, unknown>)?.gift_cards && ((cart as unknown as Record<string, unknown>)?.gift_cards as unknown[])?.length > 0 && cart?.total === 0
  )

  const previousStepsCompleted =
    cart.shipping_address &&
    (cart.shipping_methods?.length ?? 0) > 0 &&
    (cart.payment_collection || paidByGiftcard)

  return (
    <div className="border border-ym-border bg-white p-6 xsmall:p-8">
      <div className="flex flex-row items-center justify-between mb-6 pb-4 border-b border-ym-border">
        <div className="space-y-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ym-slate">
            Step 04
          </p>
          <Heading
            level="h2"
            className={clx(
              "flex flex-row text-2xl font-semibold tracking-tight text-ym-fg gap-x-2 items-baseline",
              {
                "opacity-50 pointer-events-none select-none": !isOpen,
              }
            )}
          >
            Review &amp; Place Order
          </Heading>
        </div>
      </div>
      {isOpen && previousStepsCompleted && (
        <>
          <div className="flex items-start gap-x-1 w-full mb-6">
            <div className="w-full space-y-2">
              <Text className="text-xs leading-relaxed text-ym-muted">
                By clicking the Place Order button, you confirm that you have
                read, understand and accept our{" "}
                <LocalizedClientLink
                  href="/terms"
                  className="text-ym-fg underline underline-offset-4 hover:text-ym-navy"
                >
                  Terms of Service
                </LocalizedClientLink>{" "}
                and{" "}
                <LocalizedClientLink
                  href="/returns"
                  className="text-ym-fg underline underline-offset-4 hover:text-ym-navy"
                >
                  Returns Policy
                </LocalizedClientLink>
                , and acknowledge that you have read {ymStoreConfig.brand.name}
                &apos;s{" "}
                <LocalizedClientLink
                  href="/privacy"
                  className="text-ym-fg underline underline-offset-4 hover:text-ym-navy"
                >
                  Privacy Policy
                </LocalizedClientLink>
                .
              </Text>
              <Text className="text-xs text-ym-muted">
                Having trouble placing your order?{" "}
                <LocalizedClientLink
                  href={`/contact?topic=payment-assistance&ref=${encodeURIComponent(
                    cart.id
                  )}`}
                  className="text-ym-navy font-medium underline underline-offset-4 hover:text-ym-slate"
                >
                  Request payment assistance
                </LocalizedClientLink>
                .
              </Text>
            </div>
          </div>
          <PaymentButton cart={cart} data-testid="submit-order-button" />
        </>
      )}
    </div>
  )
}

export default Review
