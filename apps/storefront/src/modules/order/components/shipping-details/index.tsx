import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import { Heading, Text } from "@modules/common/components/ui"

type ShippingDetailsProps = {
  order: HttpTypes.StoreOrder
}

const ShippingDetails = ({ order }: ShippingDetailsProps) => {
  return (
    <div className="border-t border-ym-border pt-6">
      <Heading
        level="h2"
        className="text-xl font-semibold tracking-tight text-ym-fg mb-5"
      >
        Delivery
      </Heading>
      <div className="grid grid-cols-1 xsmall:grid-cols-3 gap-6 text-xs leading-relaxed">
        <div
          className="flex flex-col space-y-0.5"
          data-testid="shipping-address-summary"
        >
          <Text className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-slate mb-1.5">
            Shipping Address
          </Text>
          <Text className="text-ym-fg font-medium">
            {order.shipping_address?.first_name}{" "}
            {order.shipping_address?.last_name}
          </Text>
          <Text className="text-ym-muted">
            {order.shipping_address?.address_1}{" "}
            {order.shipping_address?.address_2}
          </Text>
          <Text className="text-ym-muted">
            {order.shipping_address?.postal_code},{" "}
            {order.shipping_address?.city}
          </Text>
          <Text className="text-ym-muted">
            {order.shipping_address?.country_code?.toUpperCase()}
          </Text>
        </div>

        <div
          className="flex flex-col space-y-0.5"
          data-testid="shipping-contact-summary"
        >
          <Text className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-slate mb-1.5">
            Contact
          </Text>
          <Text className="text-ym-muted">{order.shipping_address?.phone}</Text>
          <Text className="text-ym-muted break-all">{order.email}</Text>
        </div>

        <div
          className="flex flex-col space-y-0.5"
          data-testid="shipping-method-summary"
        >
          <Text className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-slate mb-1.5">
            Method
          </Text>
          <Text className="text-ym-fg font-medium">
            {(order.shipping_methods?.[0] as { name?: string })?.name} (
            {convertToLocale({
              amount: order.shipping_methods?.[0]?.total ?? 0,
              currency_code: order.currency_code,
            })}
            )
          </Text>
        </div>
      </div>
    </div>
  )
}

export default ShippingDetails
