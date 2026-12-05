import React from "react"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { ymStoreConfig } from "@lib/ym-config"
import { YmArrowRightIcon } from "@modules/layout/components/ym-icons"

import AccountNav from "../components/account-nav"
import { HttpTypes } from "@medusajs/types"

interface AccountLayoutProps {
  customer: HttpTypes.StoreCustomer | null
  children: React.ReactNode
}

const AccountLayout: React.FC<AccountLayoutProps> = ({
  customer,
  children,
}) => {
  return (
    <div
      className="flex-1 bg-ym-bg text-ym-fg py-10 small:py-14"
      data-testid="account-page"
    >
      <div className="flex-1 content-container h-full max-w-6xl mx-auto flex flex-col gap-10">
        {customer && (
          <div className="pb-6 border-b border-ym-border space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate">
              {ymStoreConfig.brand.wordmark} &bull; Client Account
            </p>
            <h1 className="text-3xl xsmall:text-4xl font-semibold tracking-[-0.02em] leading-[1.08] text-ym-fg">
              Welcome, {customer.first_name || "Member"}
            </h1>
          </div>
        )}

        <div
          className={
            customer
              ? "grid grid-cols-1 small:grid-cols-[240px_1fr] gap-8 small:gap-12 items-start"
              : "flex justify-center"
          }
        >
          {customer && (
            <div>
              <AccountNav customer={customer} />
            </div>
          )}
          <div className="flex-1 w-full min-w-0">{children}</div>
        </div>

        <div className="flex flex-col small:flex-row small:items-center justify-between border border-ym-border bg-ym-surface/30 p-6 xsmall:p-8 gap-6">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ym-navy">
              Client Concierge
            </p>
            <h3 className="text-lg font-semibold tracking-tight text-ym-fg">
              Got questions about an order or checkout?
            </h3>
            <p className="text-xs xsmall:text-sm text-ym-muted">
              Reach our concierge team for sizing inquiries, delivery updates,
              or payment assistance.
            </p>
          </div>
          <div className="shrink-0">
            <LocalizedClientLink
              href="/contact"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-ym-navy text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-slate transition-colors"
            >
              <span>Customer Concierge</span>
              <YmArrowRightIcon className="w-4 h-4" />
            </LocalizedClientLink>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AccountLayout
