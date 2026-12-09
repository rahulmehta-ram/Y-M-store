import { Container, Heading, Text } from "@modules/common/components/ui"

import {
  getPartialCodDetailsFromData,
  getPaymentInfo,
  isStripeLike,
} from "@lib/constants"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type PaymentDetailsProps = {
  order: HttpTypes.StoreOrder
}

const PaymentDetails = ({ order }: PaymentDetailsProps) => {
  const payment = order.payment_collections?.[0].payments?.[0]
  const partialCod = payment
    ? getPartialCodDetailsFromData(
        payment.provider_id,
        payment.data as Record<string, unknown> | undefined,
        order.total
      )
    : null

  return (
    <div className="border-t border-ym-border pt-6">
      <Heading
        level="h2"
        className="text-xl font-semibold tracking-tight text-ym-fg mb-5"
      >
        Payment
      </Heading>
      <div>
        {payment && (
          <div className="grid grid-cols-1 xsmall:grid-cols-3 gap-6 text-xs leading-relaxed">
            <div className="flex flex-col">
              <Text className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-slate mb-1.5">
                Payment method
              </Text>
              <Text className="text-ym-fg font-medium" data-testid="payment-method">
                {getPaymentInfo(payment.provider_id)?.title ||
                  payment.provider_id}
              </Text>
            </div>
            <div className="flex flex-col xsmall:col-span-2">
              <Text className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-slate mb-1.5">
                Payment details
              </Text>
              <div className="flex gap-2 text-ym-muted items-center">
                <Container className="flex items-center h-7 w-fit p-2 bg-ym-surface/40 rounded-none border border-ym-border shadow-none">
                  {getPaymentInfo(payment.provider_id)?.icon}
                </Container>
                <Text data-testid="payment-amount">
                  {isStripeLike(payment.provider_id) && payment.data?.card_last4
                    ? `**** **** **** ${payment.data.card_last4}`
                    : partialCod
                    ? `${convertToLocale({
                        amount: partialCod.depositAmount,
                        currency_code: order.currency_code,
                      })} paid online (10% advance) • ${convertToLocale({
                        amount: partialCod.codBalanceDue,
                        currency_code: order.currency_code,
                      })} due on delivery (90% COD)`
                    : `${convertToLocale({
                        amount: payment.amount,
                        currency_code: order.currency_code,
                      })} paid at ${new Date(
                        payment.created_at ?? ""
                      ).toLocaleString()}`}
                </Text>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PaymentDetails
