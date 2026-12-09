import { HttpTypes } from "@medusajs/types"

export type CheckoutStep = "address" | "delivery" | "payment" | "review"

export function resolveCheckoutStep(
  cart: HttpTypes.StoreCart | null | undefined,
  requestedStep?: string | null
): CheckoutStep {
  if (
    requestedStep === "address" ||
    requestedStep === "delivery" ||
    requestedStep === "payment" ||
    requestedStep === "review"
  ) {
    return requestedStep
  }

  if (!cart?.shipping_address?.address_1 || !cart?.email) {
    return "address"
  }

  if (!cart?.shipping_methods?.length) {
    return "delivery"
  }

  return "payment"
}
