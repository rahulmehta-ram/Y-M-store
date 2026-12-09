import { listCartShippingMethods } from "@lib/data/fulfillment"
import { listCartPaymentMethods } from "@lib/data/payment"
import { HttpTypes } from "@medusajs/types"
import Addresses from "@modules/checkout/components/addresses"
import Payment from "@modules/checkout/components/payment"
import Review from "@modules/checkout/components/review"
import Shipping from "@modules/checkout/components/shipping"

export default async function CheckoutForm({
  cart,
  customer,
  initialStep,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
  initialStep?: string
}) {
  if (!cart) {
    return null
  }

  const regionId = cart.region?.id ?? cart.region_id ?? ""

  const [shippingMethods, paymentMethods] = await Promise.all([
    listCartShippingMethods(cart.id),
    listCartPaymentMethods(regionId),
  ])

  return (
    <div className="w-full grid grid-cols-1 gap-y-8">
      <Addresses cart={cart} customer={customer} initialStep={initialStep} />

      <Shipping
        cart={cart}
        availableShippingMethods={shippingMethods ?? []}
        initialStep={initialStep}
      />

      <Payment
        cart={cart}
        availablePaymentMethods={paymentMethods ?? []}
        initialStep={initialStep}
      />

      <Review cart={cart} initialStep={initialStep} />
    </div>
  )
}
