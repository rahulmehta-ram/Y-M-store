import { HttpTypes } from "@medusajs/types"
import { Text } from "@modules/common/components/ui"

type OrderDetailsProps = {
  order: HttpTypes.StoreOrder
  showStatus?: boolean
}

const OrderDetails = ({ order, showStatus }: OrderDetailsProps) => {
  const formatStatus = (str: string) => {
    const formatted = str.split("_").join(" ")

    return formatted.slice(0, 1).toUpperCase() + formatted.slice(1)
  }

  return (
    <div className="space-y-3 text-sm text-ym-muted">
      <Text>
        We have sent the order confirmation details to{" "}
        <span className="text-ym-fg font-semibold" data-testid="order-email">
          {order.email}
        </span>
        .
      </Text>
      <div className="grid grid-cols-1 xsmall:grid-cols-2 gap-4 border border-ym-border bg-ym-surface/30 p-4 text-xs">
        <Text>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ym-slate">
            Order Date
          </span>
          <span className="text-ym-fg font-medium" data-testid="order-date">
            {new Date(order.created_at).toDateString()}
          </span>
        </Text>
        <Text>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ym-slate">
            Order Number
          </span>
          <span className="text-ym-navy font-semibold" data-testid="order-id">
            #{order.display_id}
          </span>
        </Text>
      </div>

      {showStatus && (
        <div className="flex flex-wrap items-center text-xs gap-x-6 gap-y-2 pt-1">
          <Text>
            Order status:{" "}
            <span
              className="text-ym-fg font-medium"
              data-testid="order-status"
            >
              {formatStatus(order.fulfillment_status)}
            </span>
          </Text>
          <Text>
            Payment status:{" "}
            <span
              className="text-ym-fg font-medium"
              data-testid="order-payment-status"
            >
              {formatStatus(order.payment_status)}
            </span>
          </Text>
        </div>
      )}
    </div>
  )
}

export default OrderDetails
