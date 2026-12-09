"use client"
import { RadioGroup } from "@headlessui/react"
import {
  computePartialCodBreakdown,
  getPaymentInfo,
  isPartialCod,
  isRazorpay,
  isStripeLike,
} from "@lib/constants"
import { convertToLocale } from "@lib/util/money"
import { resolveCheckoutStep } from "@lib/util/checkout-step"
import { initiatePaymentSession } from "@lib/data/cart"
import { CheckCircleSolid, CreditCard } from "@medusajs/icons"
import ErrorMessage from "@modules/checkout/components/error-message"
import PaymentContainer, {
  StripePaymentContainer,
} from "@modules/checkout/components/payment-container"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import {
  Button,
  Container,
  Heading,
  Text,
  clx,
} from "@modules/common/components/ui"
import { HttpTypes } from "@medusajs/types"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useEffect, useState } from "react"

const Payment = ({
  cart,
  availablePaymentMethods,
  initialStep,
}: {
  cart: HttpTypes.StoreCart
  availablePaymentMethods: { id: string }[]
  initialStep?: string
}) => {
  const activeSession = cart.payment_collection?.payment_sessions?.find(
    (paymentSession) => paymentSession.status === "pending"
  )

  const currencyCode = cart.currency_code || "inr"
  const isIndiaInr = currencyCode.toLowerCase() === "inr"
  const eligiblePaymentMethods = (availablePaymentMethods ?? []).filter(
    (method) => !isPartialCod(method.id) || isIndiaInr
  )
  const partialCodBreakdown = computePartialCodBreakdown(cart.total ?? 0)

  const initialSelectedMethod =
    activeSession?.provider_id &&
    eligiblePaymentMethods.some((m) => m.id === activeSession.provider_id)
      ? activeSession.provider_id
      : ""

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [paymentComplete, setPaymentComplete] = useState(false)
  const [selectedPaymentMethodRaw, setSelectedPaymentMethod] = useState(
    initialSelectedMethod
  )

  const selectedPaymentMethod = eligiblePaymentMethods.some(
    (method) => method.id === selectedPaymentMethodRaw
  )
    ? selectedPaymentMethodRaw
    : activeSession?.provider_id &&
        eligiblePaymentMethods.some(
          (method) => method.id === activeSession.provider_id
        )
      ? activeSession.provider_id
      : ""

  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen =
    resolveCheckoutStep(cart, searchParams.get("step") ?? initialStep) ===
    "payment"

  const setPaymentMethod = async (method: string) => {
    setError(null)
    setSelectedPaymentMethod(method)
    if (isStripeLike(method)) {
      await initiatePaymentSession(cart, {
        provider_id: method,
      })
    }
  }

  const paidByGiftcard = !!(
    (cart as unknown as Record<string, unknown>)?.gift_cards && ((cart as unknown as Record<string, unknown>)?.gift_cards as unknown[])?.length > 0 && cart?.total === 0
  )

  const paymentReady =
    (activeSession && (cart?.shipping_methods?.length ?? 0) !== 0) || paidByGiftcard

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams)
      params.set(name, value)

      return params.toString()
    },
    [searchParams]
  )

  const handleEdit = () => {
    router.push(pathname + "?" + createQueryString("step", "payment"), {
      scroll: false,
    })
  }

  const handleSubmit = async () => {
    setIsLoading(true)
    try {
      const shouldInputPaymentDetails =
        isStripeLike(selectedPaymentMethod) && !activeSession

      const checkActiveSession =
        activeSession?.provider_id === selectedPaymentMethod

      if (!checkActiveSession) {
        await initiatePaymentSession(cart, {
          provider_id: selectedPaymentMethod,
        })
      }

      if (!shouldInputPaymentDetails) {
        return router.push(
          pathname + "?" + createQueryString("step", "review"),
          {
            scroll: false,
          }
        )
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    setError(null)
  }, [isOpen])

  return (
    <div className="border border-ym-border bg-white p-6 xsmall:p-8">
      <div className="flex flex-row items-center justify-between mb-6 pb-4 border-b border-ym-border">
        <div className="space-y-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ym-slate">
            Step 03
          </p>
          <Heading
            level="h2"
            className={clx(
              "flex flex-row text-2xl font-semibold tracking-tight text-ym-fg gap-x-2 items-center",
              {
                "opacity-50 pointer-events-none select-none":
                  !isOpen && !paymentReady,
              }
            )}
          >
            Payment
            {!isOpen && paymentReady && (
              <CheckCircleSolid className="text-ym-navy" />
            )}
          </Heading>
        </div>
        {!isOpen && paymentReady && (
          <Text>
            <button
              onClick={handleEdit}
              className="text-xs font-semibold uppercase tracking-[0.16em] text-ym-navy hover:text-ym-slate underline underline-offset-4"
              data-testid="edit-payment-button"
            >
              Edit
            </button>
          </Text>
        )}
      </div>
      {isOpen ? (
        <div>
          {!paidByGiftcard && eligiblePaymentMethods.length > 0 ? (
            <RadioGroup
              value={selectedPaymentMethod}
              onChange={(value: string) => setPaymentMethod(value)}
            >
              {eligiblePaymentMethods.map((paymentMethod) => (
                <div key={paymentMethod.id}>
                  {isStripeLike(paymentMethod.id) ? (
                    <StripePaymentContainer
                      paymentProviderId={paymentMethod.id}
                      selectedPaymentOptionId={selectedPaymentMethod}
                      setError={setError}
                      setPaymentComplete={setPaymentComplete}
                    />
                  ) : (
                    <PaymentContainer
                      paymentProviderId={paymentMethod.id}
                      selectedPaymentOptionId={selectedPaymentMethod}
                    >
                      {isPartialCod(paymentMethod.id) && (
                        <div className="mt-2 border-t border-ym-border pt-2.5 text-xs text-ym-muted space-y-1">
                          <div className="flex items-center justify-between">
                            <span>Pay Now Today (10% Razorpay Advance)</span>
                            <span className="font-semibold text-ym-navy">
                              {convertToLocale({
                                amount: partialCodBreakdown.depositAmount,
                                currency_code: currencyCode,
                              })}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Pay on Delivery (90% COD Balance)</span>
                            <span className="font-semibold text-ym-fg">
                              {convertToLocale({
                                amount: partialCodBreakdown.codBalanceDue,
                                currency_code: currencyCode,
                              })}
                            </span>
                          </div>
                        </div>
                      )}
                    </PaymentContainer>
                  )}
                </div>
              ))}
            </RadioGroup>
          ) : !paidByGiftcard ? (
            <div
              className="border border-ym-border bg-ym-surface/30 p-4 text-xs leading-relaxed text-ym-fg space-y-2"
              data-testid="no-payment-methods-fallback"
            >
              <p className="font-semibold uppercase tracking-[0.14em] text-ym-navy">
                Payment options unavailable
              </p>
              <p className="text-ym-muted">
                No payment providers are currently enabled for this region (
                {currencyCode.toUpperCase()}). Refresh the page or reach out to
                Client Concierge to complete your order.
              </p>
            </div>
          ) : null}

          {paidByGiftcard && (
            <div className="flex flex-col">
              <Text className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-slate mb-1">
                Payment method
              </Text>
              <Text
                className="text-sm text-ym-fg"
                data-testid="payment-method-summary"
              >
                Gift card
              </Text>
            </div>
          )}

          <ErrorMessage
            error={error}
            data-testid="payment-method-error-message"
          />

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <Button
              size="large"
              className="h-11 px-7 rounded-none bg-ym-navy hover:bg-ym-slate text-white text-xs font-semibold uppercase tracking-[0.18em] border-0 shadow-none"
              onClick={handleSubmit}
              isLoading={isLoading}
              disabled={
                (!paidByGiftcard && eligiblePaymentMethods.length === 0) ||
                (isStripeLike(selectedPaymentMethod) && !paymentComplete) ||
                (!selectedPaymentMethod && !paidByGiftcard)
              }
              data-testid="submit-payment-button"
            >
              {!activeSession && isStripeLike(selectedPaymentMethod)
                ? "Enter payment details"
                : "Continue to review"}
            </Button>

            <LocalizedClientLink
              href={`/contact?topic=payment-assistance&ref=${encodeURIComponent(
                cart.id
              )}`}
              className="text-xs font-medium text-ym-slate hover:text-ym-navy underline underline-offset-4"
            >
              Trouble completing payment?
            </LocalizedClientLink>
          </div>
        </div>
      ) : (
        <div>
          {cart && paymentReady && activeSession ? (
            <div className="grid grid-cols-1 xsmall:grid-cols-2 gap-6 text-xs leading-relaxed">
              <div className="flex flex-col">
                <Text className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-slate mb-1.5">
                  Payment method
                </Text>
                <Text
                  className="text-ym-fg font-medium"
                  data-testid="payment-method-summary"
                >
                  {getPaymentInfo(activeSession?.provider_id)?.title ||
                    activeSession?.provider_id}
                </Text>
              </div>
              <div className="flex flex-col">
                <Text className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-slate mb-1.5">
                  Payment details
                </Text>
                <div
                  className="flex gap-2 text-ym-muted items-center"
                  data-testid="payment-details-summary"
                >
                  <Container className="flex items-center h-7 w-fit p-2 bg-ym-surface/40 rounded-none border border-ym-border shadow-none">
                    {getPaymentInfo(selectedPaymentMethod)?.icon || (
                      <CreditCard />
                    )}
                  </Container>
                  <Text>
                    {isPartialCod(activeSession.provider_id)
                      ? `Pay ${convertToLocale({
                          amount: partialCodBreakdown.depositAmount,
                          currency_code: currencyCode,
                        })} (10% advance) now; ${convertToLocale({
                          amount: partialCodBreakdown.codBalanceDue,
                          currency_code: currencyCode,
                        })} on delivery`
                      : isRazorpay(activeSession.provider_id)
                      ? "Razorpay checkout opens on Place order"
                      : "Another step will appear"}
                  </Text>
                </div>
              </div>
            </div>
          ) : paidByGiftcard ? (
            <div className="flex flex-col">
              <Text className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-slate mb-1">
                Payment method
              </Text>
              <Text
                className="text-sm text-ym-fg"
                data-testid="payment-method-summary"
              >
                Gift card
              </Text>
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}

export default Payment
