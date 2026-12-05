"use client"

import { Button } from "@modules/common/components/ui"

import OrderCard from "../order-card"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"

const OrderOverview = ({ orders }: { orders: HttpTypes.StoreOrder[] }) => {
  if (orders?.length) {
    return (
      <div className="flex flex-col gap-y-6 w-full">
        {orders.map((o) => (
          <div
            key={o.id}
            className="border border-ym-border bg-white p-6"
          >
            <OrderCard order={o} />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div
      className="w-full border border-ym-border bg-ym-surface/25 p-10 flex flex-col items-center text-center gap-y-3"
      data-testid="no-orders-container"
    >
      <h2 className="text-xl font-semibold tracking-tight text-ym-fg">
        No orders yet
      </h2>
      <p className="text-xs xsmall:text-sm text-ym-muted max-w-md">
        Once you place an order, you can view status updates and order details
        here.
      </p>
      <div className="mt-3">
        <LocalizedClientLink href="/store" passHref>
          <Button
            className="h-11 px-7 rounded-none bg-ym-navy hover:bg-ym-slate text-white text-xs font-semibold uppercase tracking-[0.18em] border-0 shadow-none"
            data-testid="continue-shopping-button"
          >
            Continue shopping
          </Button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default OrderOverview
