import { Heading } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import React from "react"

const Help = () => {
  return (
    <div className="border-t border-ym-border pt-6 space-y-3">
      <Heading className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
        Need Help?
      </Heading>
      <ul className="flex flex-wrap gap-6 text-xs font-medium uppercase tracking-[0.14em] text-ym-navy">
        <li>
          <LocalizedClientLink
            href="/contact"
            className="hover:text-ym-slate underline underline-offset-4"
          >
            Customer Concierge
          </LocalizedClientLink>
        </li>
        <li>
          <LocalizedClientLink
            href="/returns"
            className="hover:text-ym-slate underline underline-offset-4"
          >
            Returns &amp; Exchanges
          </LocalizedClientLink>
        </li>
        <li>
          <LocalizedClientLink
            href="/contact?topic=payment-assistance"
            className="hover:text-ym-slate underline underline-offset-4"
          >
            Payment Assistance
          </LocalizedClientLink>
        </li>
      </ul>
    </div>
  )
}

export default Help
