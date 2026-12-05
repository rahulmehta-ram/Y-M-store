import ItemsTemplate from "./items"
import Summary from "./summary"
import EmptyCartMessage from "../components/empty-cart-message"
import SignInPrompt from "../components/sign-in-prompt"
import { ymStoreConfig } from "@lib/ym-config"
import { HttpTypes } from "@medusajs/types"

const CartTemplate = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  return (
    <div className="py-10 small:py-14 bg-ym-bg text-ym-fg">
      <div className="content-container" data-testid="cart-container">
        {cart?.items?.length ? (
          <div className="space-y-8">
            <div className="pb-6 border-b border-ym-border space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate">
                {ymStoreConfig.brand.wordmark} &bull; Order Review
              </p>
              <h1 className="text-3xl xsmall:text-4xl font-semibold tracking-[-0.02em] leading-[1.08] text-ym-fg">
                Shopping Bag
              </h1>
            </div>

            <div className="grid grid-cols-1 small:grid-cols-[1fr_380px] gap-10 small:gap-12 items-start">
              <div className="flex flex-col bg-white gap-y-6">
                {!customer && <SignInPrompt />}
                <ItemsTemplate cart={cart} />
              </div>
              <div className="relative">
                <div className="flex flex-col gap-y-6 small:sticky small:top-24">
                  {cart && cart.region && (
                    <div className="border border-ym-border bg-white p-6 xsmall:p-8">
                      <Summary cart={cart} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <EmptyCartMessage />
          </div>
        )}
      </div>
    </div>
  )
}

export default CartTemplate
