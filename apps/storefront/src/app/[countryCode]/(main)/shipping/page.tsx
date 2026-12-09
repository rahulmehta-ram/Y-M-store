import { Metadata } from "next"

import { getStorePolicies } from "@lib/data/store-policies"
import { STORE_NAME } from "@lib/util/site"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import {
  PolicyPage,
  PolicySection,
  ShippingSummary,
} from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Shipping & Delivery",
  description: `Domestic India and international shipping guidance for ${STORE_NAME}.`,
}

export default async function ShippingPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const { current, currencyCode } = await getStorePolicies(countryCode)
  const regionCode = countryCode.toUpperCase()

  return (
    <PolicyPage
      title="Shipping & Delivery"
      eyebrow="Y&M Store • Dispatch & Transit"
      intro={`Delivery guidance for ${STORE_NAME} orders across India and international destinations. Final carrier options and rates are confirmed at checkout for ${regionCode}.`}
    >
      {current ? (
        <PolicySection
          eyebrow={`01 • Regional Schedule (${regionCode})`}
          title="Published Region Rates & Timelines"
        >
          <p>
            Orders destined for {regionCode} currently follow the regional
            dispatch and delivery parameters below:
          </p>
          <ShippingSummary policies={current} currencyCode={currencyCode} />
          <p className="text-xs text-ym-muted">
            Available shipping methods and exact totals are presented before you
            complete payment at checkout.
          </p>
        </PolicySection>
      ) : (
        <PolicySection
          eyebrow={`01 • Regional Notice (${regionCode})`}
          title="Live Checkout Calculation"
        >
          <div className="border border-ym-border bg-ym-surface/30 p-5 text-sm text-ym-fg">
            Regional shipping metadata for {regionCode} is still being
            finalized. Live carrier rates and service levels applicable to your
            bag appear automatically during checkout.
          </div>
        </PolicySection>
      )}

      <PolicySection
        eyebrow="02 • Domestic India"
        title="Orders Within India"
      >
        <p>
          In-stock clothing and jewellery pieces ship from our studio dispatch
          desk following quality inspection and protective packaging. Transit
          times vary by metro and non-metro pin codes and are displayed alongside
          active carrier services at checkout.
        </p>
      </PolicySection>

      <PolicySection
        eyebrow="03 • Worldwide"
        title="International Delivery & Customs"
      >
        <p>
          International parcels are dispatched with trackable courier services
          appropriate for destination clearance. Any local import duties, GST, or
          customs assessments applied by the destination country remain the
          recipient&apos;s responsibility unless stated otherwise at checkout.
        </p>
      </PolicySection>

      <PolicySection
        eyebrow="04 • Tracking"
        title="Track an Existing Order"
      >
        <p>
          You can check fulfillment and dispatch progress anytime on our{" "}
          <LocalizedClientLink
            href="/track-order"
            className="text-ym-navy font-medium underline underline-offset-4 hover:text-ym-slate"
          >
            Track Order page
          </LocalizedClientLink>{" "}
          using your order reference and order email address.
        </p>
      </PolicySection>
    </PolicyPage>
  )
}
