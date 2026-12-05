import { Metadata } from "next"

import { STORE_NAME } from "@lib/util/site"
import { PolicyPage, PolicySection } from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${STORE_NAME} collects, protects, and uses customer information.`,
}

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy Policy"
      eyebrow="Y&M Store • Legal & Privacy"
      intro={`How ${STORE_NAME} collects, handles, and protects the personal details you share while browsing our clothing and jewellery storefront or placing an order.`}
    >
      <PolicySection eyebrow="01 • Order Details" title="Information We Collect">
        <p>
          When you create an account, sign in, or complete checkout with{" "}
          {STORE_NAME}, we collect only the details needed to fulfil and
          support your order — including your name, email address, phone
          number, shipping destination, and billing details.
        </p>
        <p>
          Optional details shared through Customer Concierge inquiries (such as
          an Order or Cart Reference ID) are used solely to review and resolve
          your request.
        </p>
      </PolicySection>

      <PolicySection
        eyebrow="02 • Payment Security"
        title="Payment Data Handling"
      >
        <p>
          Card credentials, bank authorizations, and UPI authentication steps
          are processed directly by the configured payment provider at checkout.{" "}
          {STORE_NAME} does not store raw card numbers, CVV codes, or payment
          PINs on storefront servers.
        </p>
      </PolicySection>

      <PolicySection
        eyebrow="03 • Cookies & Sessions"
        title="Essential Storefront Cookies"
      >
        <p>
          Essential cookies and local state keep your shopping bag intact,
          remember your selected shipping region and currency, and maintain
          authenticated customer sessions across page navigation.
        </p>
      </PolicySection>

      <PolicySection eyebrow="04 • Your Rights" title="Access & Assistance">
        <p>
          Signed-in customers can inspect and update profile, address, and order
          details from their account dashboard. For privacy inquiries or
          assistance with stored order records, please reach out through
          Customer Concierge.
        </p>
      </PolicySection>
    </PolicyPage>
  )
}
