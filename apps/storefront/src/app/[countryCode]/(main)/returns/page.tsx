import { Metadata } from "next"

import { getStorePolicies } from "@lib/data/store-policies"
import { STORE_NAME } from "@lib/util/site"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { PolicyPage, PolicySection } from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Returns & Exchanges",
  description: `Return windows, exchange conditions, and refund guidance for ${STORE_NAME}.`,
}

export default async function ReturnsPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const { current } = await getStorePolicies(countryCode)
  const regionCode = countryCode.toUpperCase()

  return (
    <PolicyPage
      title="Returns & Exchanges"
      eyebrow="Y&M Store • Returns & Care"
      intro={`Clear return and exchange standards for ${STORE_NAME} clothing and jewellery orders in ${regionCode}.`}
    >
      {current ? (
        <PolicySection
          eyebrow={`01 • Regional Terms (${regionCode})`}
          title="Return Window & Shipping"
        >
          <dl className="grid grid-cols-1 xsmall:grid-cols-2 gap-4 border border-ym-border bg-ym-surface/30 p-6">
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
                Return Window
              </dt>
              <dd className="mt-1 text-base font-semibold text-ym-fg">
                Within {current.returnWindowDays} days of delivery
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
                Return Shipping
              </dt>
              <dd className="mt-1 text-base font-semibold text-ym-fg">
                {current.freeReturns
                  ? "Complimentary return shipping"
                  : "Covered by customer"}
              </dd>
            </div>
          </dl>
        </PolicySection>
      ) : (
        <PolicySection
          eyebrow={`01 • General Guidance (${regionCode})`}
          title="Eligibility & Return Requests"
        >
          <div className="border border-ym-border bg-ym-surface/30 p-5 text-sm text-ym-fg">
            Regional return window metadata for {regionCode} has not yet been
            published in backend region settings. Before dispatching a return,
            submit your Order Reference via Customer Concierge so our team can
            confirm eligibility and provide return instructions.
          </div>
        </PolicySection>
      )}

      <PolicySection
        eyebrow="02 • Condition Standards"
        title="Clothing & Jewellery Care Requirements"
      >
        <p>
          Returned clothing pieces must remain unworn, unwashed, and unaltered
          with original tags intact. Jewellery pieces must be unused and packed
          inside their original protective boxes and pouches to prevent transit
          marks.
        </p>
      </PolicySection>

      <PolicySection
        eyebrow="03 • Refunds & Payment Assistance"
        title="Refund Timing & Checkout Support"
      >
        <p>
          Approved returns are inspected upon receipt and refunded back to the
          original payment method according to bank or payment-provider
          settlement timelines.
        </p>
        <p>
          If you experienced a failed or double-debited checkout attempt instead
          of a completed order, please reach us directly via{" "}
          <LocalizedClientLink
            href="/contact?topic=payment-assistance"
            className="text-ym-navy font-medium underline underline-offset-4 hover:text-ym-slate"
          >
            Payment Assistance
          </LocalizedClientLink>
          .
        </p>
      </PolicySection>
    </PolicyPage>
  )
}
