import { Metadata } from "next"

import OrderOverview from "@modules/account/components/order-overview"
import { notFound } from "next/navigation"
import { listOrders } from "@lib/data/orders"
import TransferRequestForm from "@modules/account/components/transfer-request-form"

export const metadata: Metadata = {
  title: "Orders",
  description: "Overview of your previous orders.",
}

export default async function Orders() {
  const orders = await listOrders()

  if (!orders) {
    notFound()
  }

  return (
    <div
      className="w-full space-y-8"
      data-testid="orders-page-wrapper"
    >
      <div className="border border-ym-border bg-white p-6 xsmall:p-8 space-y-6">
        <div className="pb-5 border-b border-ym-border flex flex-col gap-y-2">
          <h2 className="text-2xl font-semibold tracking-tight text-ym-fg">
            Orders
          </h2>
          <p className="text-xs xsmall:text-sm text-ym-muted">
            View your previous orders and their status, or review order details.
          </p>
        </div>
        <OrderOverview orders={orders} />
      </div>
      <TransferRequestForm />
    </div>
  )
}
