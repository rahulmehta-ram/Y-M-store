import { Metadata } from "next"

import {
  normalizeReferenceId,
  resolveSupportTopic,
} from "@lib/util/contact-support"
import { STORE_NAME } from "@lib/util/site"
import { ymStoreConfig } from "@lib/ym-config"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ContactConciergeForm from "@modules/policies/components/contact-concierge-form"

type ContactPageProps = {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{
    topic?: string | string[]
    ref?: string | string[]
  }>
}

export const metadata: Metadata = {
  title: "Customer Support",
  description: `Contact ${STORE_NAME} Customer Concierge for order support, product inquiries, and checkout payment assistance.`,
}

export default async function ContactPage(props: ContactPageProps) {
  const [{ countryCode }, searchParams] = await Promise.all([
    props.params,
    props.searchParams,
  ])

  const { topic: initialTopic, matchedQuery: hasTopicQuery } =
    resolveSupportTopic(searchParams.topic)
  const initialReferenceId = normalizeReferenceId(searchParams.ref)
  const isPrefilledFromQuery = hasTopicQuery || Boolean(initialReferenceId)

  return (
    <div
      className="w-full bg-ym-bg text-ym-fg"
      data-testid="contact-concierge-page"
    >
      <section className="w-full border-b border-ym-border bg-white py-12 small:py-16">
        <div className="content-container max-w-6xl space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate">
            {ymStoreConfig.brand.wordmark} &bull; Client Concierge
          </p>
          <h1 className="text-3xl xsmall:text-4xl small:text-5xl font-semibold tracking-[-0.02em] leading-[1.08] text-ym-fg max-w-2xl">
            Customer Concierge &amp; Payment Assistance
          </h1>
          <p className="text-sm xsmall:text-base leading-relaxed text-ym-muted max-w-2xl">
            Reach the {STORE_NAME} support team for assistance with orders,
            sizing, or failed, cancelled, and abandoned checkout sessions.
          </p>
        </div>
      </section>

      <section className="content-container max-w-6xl py-12 small:py-16">
        <div className="grid grid-cols-1 small:grid-cols-12 gap-8 small:gap-12 items-start">
          <aside className="small:col-span-5 space-y-6">
            <div className="border border-ym-border bg-ym-surface/35 p-6 xsmall:p-8 space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ym-navy">
                Checkout &amp; Payment Assistance
              </p>
              <h2 className="text-lg font-semibold tracking-tight text-ym-fg">
                Interrupted during checkout?
              </h2>
              <p className="text-xs xsmall:text-sm leading-relaxed text-ym-muted">
                If your payment was declined, cancelled before completion, or a
                checkout window timed out, submit a request with the{" "}
                <span className="font-medium text-ym-fg">
                  Payment Assistance
                </span>{" "}
                topic selected and your Cart or Order ID if available.
              </p>
              <div className="pt-2 border-t border-ym-border flex flex-wrap gap-4 text-xs font-medium uppercase tracking-[0.14em]">
                <LocalizedClientLink
                  href="/cart"
                  className="text-ym-navy hover:text-ym-slate underline underline-offset-4"
                >
                  Return to Bag
                </LocalizedClientLink>
                <LocalizedClientLink
                  href="/account"
                  className="text-ym-navy hover:text-ym-slate underline underline-offset-4"
                >
                  View Orders
                </LocalizedClientLink>
              </div>
            </div>

            <div className="border border-ym-border bg-white p-6 xsmall:p-8 space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ym-slate">
                Before You Write
              </p>
              <ul className="space-y-3 text-xs xsmall:text-sm leading-relaxed text-ym-muted">
                <li>
                  Include your Order or Cart Reference ID (shown in checkout or
                  your account orders) to speed up verification.
                </li>
                <li>
                  For delivery timelines and return windows, review our region
                  policies below.
                </li>
              </ul>
              <div className="pt-2 border-t border-ym-border flex flex-wrap gap-5 text-xs font-medium uppercase tracking-[0.14em]">
                <LocalizedClientLink
                  href="/shipping"
                  className="text-ym-fg hover:text-ym-navy underline underline-offset-4"
                >
                  Shipping Policy
                </LocalizedClientLink>
                <LocalizedClientLink
                  href="/returns"
                  className="text-ym-fg hover:text-ym-navy underline underline-offset-4"
                >
                  Returns &amp; Exchanges
                </LocalizedClientLink>
              </div>
            </div>
          </aside>

          <div className="small:col-span-7">
            <ContactConciergeForm
              initialTopic={initialTopic}
              initialReferenceId={initialReferenceId}
              isPrefilledFromQuery={isPrefilledFromQuery}
              countryCode={countryCode}
            />
          </div>
        </div>
      </section>
    </div>
  )
}
