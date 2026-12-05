"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { ymStoreConfig } from "@lib/ym-config"

export default function StorefrontError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const params = useParams<{ countryCode?: string }>()
  const countryCode =
    typeof params?.countryCode === "string" && params.countryCode
      ? params.countryCode
      : ""
  const prefix = countryCode ? `/${countryCode}` : ""

  return (
    <section
      aria-labelledby="ym-error-heading"
      className="w-full bg-ym-bg text-ym-fg border-b border-ym-border py-16 small:py-24"
      data-testid="storefront-error-boundary"
    >
      <div className="content-container max-w-3xl">
        <div className="border border-ym-border bg-white p-8 xsmall:p-12 space-y-6">
          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate">
              {ymStoreConfig.brand.wordmark} • Temporary Interrupt
            </p>
            <h1
              id="ym-error-heading"
              className="text-3xl xsmall:text-4xl font-semibold tracking-[-0.02em] leading-[1.1] text-ym-fg"
            >
              We couldn&apos;t load this page right now.
            </h1>
            <p className="text-sm xsmall:text-base leading-relaxed text-ym-muted max-w-xl">
              An unexpected issue interrupted loading this storefront view. You
              can retry the request or return to the {ymStoreConfig.brand.name}{" "}
              homepage.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-ym-border">
            <button
              type="button"
              onClick={reset}
              data-testid="error-try-again"
              className="inline-flex items-center justify-center px-7 py-3.5 bg-ym-navy text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-slate transition-colors"
            >
              Try again
            </button>
            <Link
              href={prefix || "/"}
              data-testid="error-return-home"
              className="inline-flex items-center justify-center px-6 py-3.5 border border-ym-navy text-ym-navy text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-navy hover:text-white transition-colors"
            >
              Return home
            </Link>
            <Link
              href={`${prefix}/contact`}
              className="text-xs font-medium uppercase tracking-[0.14em] text-ym-muted hover:text-ym-navy transition-colors underline underline-offset-4"
            >
              Customer Support
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
