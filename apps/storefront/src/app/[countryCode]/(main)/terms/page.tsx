import { Metadata } from "next"

import { STORE_NAME } from "@lib/util/site"
import { PolicyPage, PolicySection } from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms governing purchases, pricing, and storefront use with ${STORE_NAME}.`,
}

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms of Service"
      eyebrow="Y&M Store • Terms & Conditions"
      intro={`Terms governing browsing, ordering, pricing, and client care across ${STORE_NAME} clothing and jewellery collections.`}
    >
      <PolicySection
        eyebrow="01 • Orders & Pricing"
        title="Product Presentation & Availability"
      >
        <p>
          By placing an order with {STORE_NAME}, you agree to these Terms of
          Service and our Shipping, Returns, and Privacy policies. Live product
          pricing, regional currency display, variant availability, and
          applicable taxes are presented on product pages and at checkout.
        </p>
        <p>
          Inventory levels and pricing may change prior to order completion. If
          an item becomes unavailable after an authorization attempt, our
          concierge team will assist promptly with alternatives or a reversal.
        </p>
      </PolicySection>

      <PolicySection
        eyebrow="02 • Checkout & Confirmation"
        title="Payment Verification & Order Acceptance"
      >
        <p>
          An order is confirmed once payment authorization completes and an
          order confirmation reference is issued. If a checkout session is
          interrupted, declined, or cancelled before completion, no final order
          is placed and you may contact Customer Concierge with your Cart or
          Order Reference ID.
        </p>
      </PolicySection>

      <PolicySection
        eyebrow="03 • Dispatch & Exchanges"
        title="Fulfilment & Returns"
      >
        <p>
          Shipping schedules, duties, and return eligibility depend on your
          destination region and are outlined on our Shipping &amp; Delivery and
          Returns &amp; Exchanges pages prior to completing purchase.
        </p>
      </PolicySection>
    </PolicyPage>
  )
}
