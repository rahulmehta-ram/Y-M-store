import { Button } from "@modules/common/components/ui"
import { useMemo } from "react"

import Thumbnail from "@modules/products/components/thumbnail"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type OrderCardProps = {
  order: HttpTypes.StoreOrder
}

const OrderCard = ({ order }: OrderCardProps) => {
  const numberOfLines = useMemo(() => {
    return (
      order.items?.reduce((acc, item) => {
        return acc + item.quantity
      }, 0) ?? 0
    )
  }, [order])

  const numberOfProducts = useMemo(() => {
    return order.items?.length ?? 0
  }, [order])

  return (
    <div className="bg-white flex flex-col" data-testid="order-card">
      <div className="uppercase text-lg font-semibold tracking-tight text-ym-navy mb-1">
        #<span data-testid="order-display-id">{order.display_id}</span>
      </div>
      <div className="flex flex-wrap items-center divide-x divide-ym-border text-xs text-ym-muted">
        <span className="pr-3" data-testid="order-created-at">
          {new Date(order.created_at).toDateString()}
        </span>
        <span
          className="px-3 font-medium text-ym-fg"
          data-testid="order-amount"
        >
          {convertToLocale({
            amount: order.total,
            currency_code: order.currency_code,
          })}
        </span>
        <span className="pl-3">{`${numberOfLines} ${
          numberOfLines > 1 ? "items" : "item"
        }`}</span>
      </div>
      <div className="grid grid-cols-2 small:grid-cols-4 gap-4 my-5">
        {order.items?.slice(0, 3).map((i) => {
          return (
            <div
              key={i.id}
              className="flex flex-col gap-y-2"
              data-testid="order-item"
            >
              <Thumbnail thumbnail={i.thumbnail} images={[]} size="full" />
              <div className="flex items-center text-xs text-ym-fg">
                <span className="font-medium truncate" data-testid="item-title">
                  {i.title}
                </span>
                <span className="ml-2 text-ym-muted">x</span>
                <span data-testid="item-quantity">{i.quantity}</span>
              </div>
            </div>
          )
        })}
        {numberOfProducts > 4 && (
          <div className="w-full h-full flex flex-col items-center justify-center border border-ym-border bg-ym-surface/20">
            <span className="text-xs font-medium text-ym-fg">
              + {numberOfLines - 4}
            </span>
            <span className="text-xs text-ym-muted">more</span>
          </div>
        )}
      </div>
      <div className="flex justify-end pt-2 border-t border-ym-border">
        <LocalizedClientLink href={`/account/orders/details/${order.id}`}>
          <Button
            data-testid="order-details-link"
            variant="secondary"
            className="h-10 px-5 rounded-none border border-ym-navy bg-white text-ym-navy hover:bg-ym-navy hover:text-white text-xs font-semibold uppercase tracking-[0.16em] shadow-none transition-colors"
          >
            See details
          </Button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default OrderCard
