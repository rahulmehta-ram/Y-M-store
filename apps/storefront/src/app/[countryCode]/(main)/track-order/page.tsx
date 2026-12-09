import { STORE_NAME } from "@lib/util/site"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import OrderTracker from "@modules/order/components/order-tracker"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Track Order",
  description: `Check order status and shipping progress for your ${STORE_NAME} order.`,
}

export default async function TrackOrderPage(props: {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ order?: string; email?: string }>
}) {
  const [{ countryCode }, searchParams] = await Promise.all([
    props.params,
    props.searchParams,
  ])

  return (
    <div className="w-full bg-white py-12 small:py-20">
      <div className="content-container max-w-4xl mx-auto space-y-10">
        <header className="space-y-3 border-b border-ym-border pb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate">
            Y&amp;M Store • Order &amp; Dispatch Status
          </p>
          <h1 className="text-3xl small:text-4xl font-semibold tracking-tight text-ym-fg">
            Track Your Order
          </h1>
          <p className="text-sm leading-relaxed text-ym-muted max-w-2xl">
            View real-time fulfillment and shipping progress for your order. Need
            direct help? Visit our{" "}
            <LocalizedClientLink
              href="/contact?topic=order-shipping"
              className="text-ym-navy font-medium underline underline-offset-4 hover:text-ym-slate"
            >
              Client Concierge
            </LocalizedClientLink>
            .
          </p>
        </header>

        <OrderTracker
          countryCode={countryCode}
          initialOrderRef={searchParams.order ?? ""}
          initialEmail={searchParams.email ?? ""}
        />
      </div>
    </div>
  )
}
