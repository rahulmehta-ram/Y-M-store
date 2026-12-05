import { Metadata } from "next"
import { ymStoreConfig } from "@lib/ym-config"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { YmArrowRightIcon } from "@modules/layout/components/ym-icons"

export const metadata: Metadata = {
  title: "404 — Page Not Found",
  description: "The checkout session you tried to access does not exist.",
}

export default async function NotFound() {
  return (
    <section className="w-full bg-ym-bg text-ym-fg py-16 small:py-24">
      <div className="content-container max-w-3xl">
        <div className="border border-ym-border bg-white p-8 xsmall:p-12 space-y-6">
          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate">
              {ymStoreConfig.brand.wordmark} &bull; Checkout 404
            </p>
            <h1 className="text-3xl xsmall:text-4xl font-semibold tracking-[-0.02em] leading-[1.1] text-ym-fg">
              Checkout page not found
            </h1>
            <p className="text-sm xsmall:text-base leading-relaxed text-ym-muted max-w-lg">
              The checkout session or page you tried to access does not exist.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-ym-border">
            <LocalizedClientLink
              href="/"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-ym-navy text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-slate transition-colors"
            >
              <span>Go to frontpage</span>
              <YmArrowRightIcon className="w-4 h-4" />
            </LocalizedClientLink>
            <LocalizedClientLink
              href="/contact?topic=payment-assistance"
              className="inline-flex items-center justify-center px-6 py-3.5 border border-ym-navy text-ym-navy text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-navy hover:text-white transition-colors"
            >
              Payment Assistance
            </LocalizedClientLink>
          </div>
        </div>
      </div>
    </section>
  )
}
