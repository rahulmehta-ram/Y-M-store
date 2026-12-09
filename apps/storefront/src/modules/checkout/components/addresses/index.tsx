"use client"
import { setAddresses } from "@lib/data/cart"
import useToggleState from "@lib/hooks/use-toggle-state"
import compareAddresses from "@lib/util/compare-addresses"
import { resolveCheckoutStep } from "@lib/util/checkout-step"
import { CheckCircleSolid } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { Heading, Text } from "@modules/common/components/ui"
import Spinner from "@modules/common/icons/spinner"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useActionState } from "react"
import BillingAddress from "../billing_address"
import ErrorMessage from "../error-message"
import ShippingAddress from "../shipping-address"
import { SubmitButton } from "../submit-button"

const Addresses = ({
  cart,
  customer,
  initialStep,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
  initialStep?: string
}) => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen =
    resolveCheckoutStep(cart, searchParams.get("step") ?? initialStep) ===
    "address"

  const { state: sameAsBilling, toggle: toggleSameAsBilling } = useToggleState(
    cart?.shipping_address && cart?.billing_address
      ? compareAddresses(cart?.shipping_address, cart?.billing_address)
      : true
  )

  const handleEdit = () => {
    router.push(pathname + "?step=address")
  }

  const [message, formAction] = useActionState(setAddresses, null)

  return (
    <div className="border border-ym-border bg-white p-6 xsmall:p-8">
      <div className="flex flex-row items-center justify-between mb-6 pb-4 border-b border-ym-border">
        <div className="space-y-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ym-slate">
            Step 01
          </p>
          <Heading
            level="h2"
            className="flex flex-row text-2xl font-semibold tracking-tight text-ym-fg gap-x-2 items-center"
          >
            Shipping Address
            {!isOpen && <CheckCircleSolid className="text-ym-navy" />}
          </Heading>
        </div>
        {!isOpen && cart?.shipping_address && (
          <Text>
            <button
              onClick={handleEdit}
              className="text-xs font-semibold uppercase tracking-[0.16em] text-ym-navy hover:text-ym-slate underline underline-offset-4"
              data-testid="edit-address-button"
            >
              Edit
            </button>
          </Text>
        )}
      </div>
      {isOpen ? (
        <form action={formAction}>
          <div className="pb-2">
            <ShippingAddress
              customer={customer}
              checked={sameAsBilling}
              onChange={toggleSameAsBilling}
              cart={cart}
            />

            {!sameAsBilling && (
              <div className="pt-6 mt-6 border-t border-ym-border">
                <Heading
                  level="h2"
                  className="text-xl font-semibold tracking-tight text-ym-fg pb-4"
                >
                  Billing Address
                </Heading>

                <BillingAddress cart={cart} />
              </div>
            )}
            <SubmitButton
              className="mt-6 h-11 px-7 rounded-none bg-ym-navy hover:bg-ym-slate text-white text-xs font-semibold uppercase tracking-[0.18em] border-0 shadow-none"
              data-testid="submit-address-button"
            >
              Continue to delivery
            </SubmitButton>
            <ErrorMessage error={message} data-testid="address-error-message" />
          </div>
        </form>
      ) : (
        <div>
          <div className="text-xs leading-relaxed">
            {cart && cart.shipping_address ? (
              <div className="grid grid-cols-1 xsmall:grid-cols-3 gap-6">
                <div
                  className="flex flex-col space-y-0.5"
                  data-testid="shipping-address-summary"
                >
                  <Text className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-slate mb-1.5">
                    Shipping Address
                  </Text>
                  <Text className="text-ym-fg font-medium">
                    {cart.shipping_address.first_name}{" "}
                    {cart.shipping_address.last_name}
                  </Text>
                  <Text className="text-ym-muted">
                    {cart.shipping_address.address_1}{" "}
                    {cart.shipping_address.address_2}
                  </Text>
                  <Text className="text-ym-muted">
                    {cart.shipping_address.postal_code},{" "}
                    {cart.shipping_address.city}
                  </Text>
                  <Text className="text-ym-muted">
                    {cart.shipping_address.country_code?.toUpperCase()}
                  </Text>
                </div>

                <div
                  className="flex flex-col space-y-0.5"
                  data-testid="shipping-contact-summary"
                >
                  <Text className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-slate mb-1.5">
                    Contact
                  </Text>
                  <Text className="text-ym-muted">
                    {cart.shipping_address.phone}
                  </Text>
                  <Text className="text-ym-muted break-all">{cart.email}</Text>
                </div>

                <div
                  className="flex flex-col space-y-0.5"
                  data-testid="billing-address-summary"
                >
                  <Text className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-slate mb-1.5">
                    Billing Address
                  </Text>

                  {sameAsBilling ? (
                    <Text className="text-ym-muted">
                      Billing and delivery address are the same.
                    </Text>
                  ) : (
                    <>
                      <Text className="text-ym-fg font-medium">
                        {cart.billing_address?.first_name}{" "}
                        {cart.billing_address?.last_name}
                      </Text>
                      <Text className="text-ym-muted">
                        {cart.billing_address?.address_1}{" "}
                        {cart.billing_address?.address_2}
                      </Text>
                      <Text className="text-ym-muted">
                        {cart.billing_address?.postal_code},{" "}
                        {cart.billing_address?.city}
                      </Text>
                      <Text className="text-ym-muted">
                        {cart.billing_address?.country_code?.toUpperCase()}
                      </Text>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <Spinner />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Addresses
