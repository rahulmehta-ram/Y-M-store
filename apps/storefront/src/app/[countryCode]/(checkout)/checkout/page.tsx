import { syncCartRegion } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import { ymStoreConfig } from "@lib/ym-config"
import PaymentWrapper from "@modules/checkout/components/payment-wrapper"
import CheckoutForm from "@modules/checkout/templates/checkout-form"
import CheckoutSummary from "@modules/checkout/templates/checkout-summary"
import { Metadata } from "next"
import { notFound } from "next/navigation"

export const metadata: Metadata = {
  title: "Checkout",
}

export default async function Checkout(props: {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ step?: string }>
}) {
  const [{ countryCode }, { step }] = await Promise.all([
    props.params,
    props.searchParams,
  ])
  const cart = await syncCartRegion(countryCode)

  if (!cart) {
    return notFound()
  }

  const customer = await retrieveCustomer()

  return (
    <div className="content-container py-10 small:py-14 space-y-8">
      <div className="pb-6 border-b border-ym-border space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate">
          {ymStoreConfig.brand.wordmark} &bull; Checkout
        </p>
        <h1 className="text-3xl xsmall:text-4xl font-semibold tracking-[-0.02em] leading-[1.08] text-ym-fg">
          Complete Your Order
        </h1>
      </div>

      <div className="grid grid-cols-1 small:grid-cols-[1fr_400px] gap-10 small:gap-12 items-start">
        <PaymentWrapper cart={cart}>
          <CheckoutForm cart={cart} customer={customer} initialStep={step} />
        </PaymentWrapper>
        <CheckoutSummary cart={cart} />
      </div>
    </div>
  )
}
