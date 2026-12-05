import React from "react"

import { convertToLocale } from "@lib/util/money"
import { formatDayRange, StorePolicies } from "@lib/util/store-policies"
import { ymStoreConfig } from "@lib/ym-config"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { YmArrowRightIcon } from "@modules/layout/components/ym-icons"

export const formatShippingRate = (rate: number, currencyCode: string) =>
  rate === 0
    ? "Free"
    : convertToLocale({ amount: rate, currency_code: currencyCode })

type PolicyPageProps = {
  title: string
  eyebrow?: string
  intro?: string
  lastUpdated?: string
  children: React.ReactNode
}

export const PolicyPage = ({
  title,
  eyebrow = `${ymStoreConfig.brand.wordmark} • Store Policies`,
  intro,
  lastUpdated = "Last updated: December 2026",
  children,
}: PolicyPageProps) => (
  <div className="w-full bg-ym-bg text-ym-fg" data-testid="policy-page">
    <section className="w-full border-b border-ym-border bg-white py-12 small:py-16">
      <div className="content-container max-w-6xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate">
            {eyebrow}
          </p>
          <span className="text-[11px] uppercase tracking-[0.16em] text-ym-muted">
            {lastUpdated}
          </span>
        </div>
        <h1 className="text-3xl xsmall:text-4xl small:text-5xl font-semibold tracking-[-0.02em] leading-[1.08] text-ym-fg max-w-2xl">
          {title}
        </h1>
        {intro && (
          <p className="text-sm xsmall:text-base leading-relaxed text-ym-muted max-w-2xl">
            {intro}
          </p>
        )}
      </div>
    </section>

    <section className="content-container max-w-6xl py-12 small:py-16">
      <div className="grid grid-cols-1 small:grid-cols-12 gap-10 small:gap-12 items-start">
        <div className="small:col-span-8 space-y-8 text-sm xsmall:text-base leading-relaxed text-ym-muted">
          {children}
        </div>

        <aside className="small:col-span-4 space-y-6">
          <div className="border border-ym-border bg-ym-surface/35 p-6 xsmall:p-8 space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ym-navy">
              Client Concierge
            </p>
            <h2 className="text-lg font-semibold tracking-tight text-ym-fg">
              Need help with an order or payment?
            </h2>
            <p className="text-xs xsmall:text-sm leading-relaxed text-ym-muted">
              Reach our Customer Concierge with your Cart or Order Reference ID
              for order updates, sizing guidance, or checkout payment support.
            </p>
            <LocalizedClientLink
              href="/contact"
              className="inline-flex items-center gap-2.5 px-6 py-3 bg-ym-navy text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-slate transition-colors"
            >
              <span>Contact Concierge</span>
              <YmArrowRightIcon className="w-4 h-4" />
            </LocalizedClientLink>
          </div>

          <nav
            aria-label="Policy directory"
            className="border border-ym-border bg-white p-6 space-y-3"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
              Store Policies
            </p>
            <ul className="space-y-2.5 text-xs font-medium uppercase tracking-[0.14em] text-ym-fg">
              <li>
                <LocalizedClientLink
                  href="/shipping"
                  className="hover:text-ym-navy underline underline-offset-4"
                >
                  Shipping &amp; Delivery
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  href="/returns"
                  className="hover:text-ym-navy underline underline-offset-4"
                >
                  Returns &amp; Exchanges
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  href="/privacy"
                  className="hover:text-ym-navy underline underline-offset-4"
                >
                  Privacy Policy
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  href="/terms"
                  className="hover:text-ym-navy underline underline-offset-4"
                >
                  Terms of Service
                </LocalizedClientLink>
              </li>
            </ul>
          </nav>
        </aside>
      </div>
    </section>
  </div>
)

export const PolicySection = ({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string
  title: string
  children: React.ReactNode
}) => (
  <section className="border-t border-ym-border pt-6 first:border-t-0 first:pt-0 space-y-3">
    {eyebrow && (
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ym-slate">
        {eyebrow}
      </p>
    )}
    <h2 className="text-xl font-semibold tracking-tight text-ym-fg">
      {title}
    </h2>
    <div className="space-y-3">{children}</div>
  </section>
)

export const PoliciesUnavailable = () => (
  <p className="text-ym-muted">
    Regional policy metadata for this market has not been published yet.
  </p>
)

export const ShippingSummary = ({
  policies,
  currencyCode,
}: {
  policies: StorePolicies
  currencyCode: string
}) => (
  <dl className="grid grid-cols-1 xsmall:grid-cols-3 gap-4 border border-ym-border bg-ym-surface/30 p-6">
    <div>
      <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
        Shipping rate
      </dt>
      <dd className="mt-1 text-base font-semibold text-ym-fg">
        {formatShippingRate(policies.shippingRate, currencyCode)}
      </dd>
    </div>
    <div>
      <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
        Processing time
      </dt>
      <dd className="mt-1 text-base font-semibold text-ym-fg">
        {formatDayRange(policies.handlingDays)} business days
      </dd>
    </div>
    <div>
      <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
        Estimated transit
      </dt>
      <dd className="mt-1 text-base font-semibold text-ym-fg">
        {formatDayRange(policies.transitDays)} business days
      </dd>
    </div>
  </dl>
)

export const PlaceholderNotice = () => null
