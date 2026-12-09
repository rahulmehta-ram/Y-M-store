"use client"

import {
  getPartialCodDetailsFromData,
  isRazorpay,
} from "@lib/constants"
import { verifyAndCompleteRazorpayPayment } from "@lib/data/razorpay"
import { convertToLocale } from "@lib/util/money"
import { ymStoreConfig } from "@lib/ym-config"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button } from "@modules/common/components/ui"
import React, { useState } from "react"
import ErrorMessage from "../error-message"

type RazorpaySuccessResponse = {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

type RazorpayFailureEvent = {
  error?: {
    code?: string
    description?: string
    reason?: string
  }
}

type RazorpayInstance = {
  open: () => void
  on: (
    event: "payment.failed",
    handler: (response: RazorpayFailureEvent) => void
  ) => void
}

type RazorpayCheckoutOptions = {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  order_id: string
  prefill?: {
    name?: string
    email?: string
    contact?: string
  }
  notes?: Record<string, string>
  theme?: {
    color?: string
  }
  modal?: {
    ondismiss?: () => void
  }
  handler: (response: RazorpaySuccessResponse) => void
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayInstance
  }
}

let scriptLoadPromise: Promise<boolean> | null = null

function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === "undefined") {
    return Promise.resolve(false)
  }
  if (window.Razorpay) {
    return Promise.resolve(true)
  }
  if (scriptLoadPromise) {
    return scriptLoadPromise
  }

  scriptLoadPromise = new Promise<boolean>((resolve) => {
    const script = document.createElement("script")
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.async = true
    script.onload = () => resolve(Boolean(window.Razorpay))
    script.onerror = () => {
      scriptLoadPromise = null
      resolve(false)
    }
    document.body.appendChild(script)
  })

  return scriptLoadPromise
}

type RazorpayPaymentButtonProps = {
  cart: HttpTypes.StoreCart
  notReady: boolean
  "data-testid"?: string
}

const RazorpayPaymentButton: React.FC<RazorpayPaymentButtonProps> = ({
  cart,
  notReady,
  "data-testid": dataTestId,
}) => {
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const session = cart.payment_collection?.payment_sessions?.find((s) =>
    isRazorpay(s.provider_id)
  )

  const orderId =
    typeof session?.data?.id === "string" ? session.data.id : undefined
  const amountSubunits =
    typeof session?.data?.amount === "number" ? session.data.amount : undefined
  const currency =
    typeof session?.data?.currency === "string"
      ? session.data.currency
      : cart.currency_code?.toUpperCase() || "INR"
  const keyId =
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
    (typeof session?.data?.key_id === "string"
      ? session.data.key_id
      : undefined)

  const partialCodDetails = getPartialCodDetailsFromData(
    session?.provider_id,
    session?.data as Record<string, unknown> | undefined,
    cart.total ?? 0
  )

  const missingConfiguration = !keyId || !orderId || !amountSubunits

  const handlePayment = async () => {
    if (notReady || missingConfiguration) {
      setErrorMessage(
        "Razorpay checkout is not configured yet. Set NEXT_PUBLIC_RAZORPAY_KEY_ID and backend Razorpay keys, or select Manual Payment."
      )
      return
    }

    setSubmitting(true)
    setErrorMessage(null)

    const loaded = await loadRazorpayCheckoutScript()
    if (!loaded || !window.Razorpay) {
      setSubmitting(false)
      setErrorMessage(
        "Unable to load Razorpay Checkout. Check your network connection and retry."
      )
      return
    }

    const fullName = [
      cart.billing_address?.first_name ?? cart.shipping_address?.first_name,
      cart.billing_address?.last_name ?? cart.shipping_address?.last_name,
    ]
      .filter(Boolean)
      .join(" ")

    const rzp = new window.Razorpay({
      key: keyId,
      amount: amountSubunits,
      currency,
      name: ymStoreConfig.brand.name,
      description: partialCodDetails
        ? `10% Partial COD advance for ${cart.items?.length ?? 0} item(s)`
        : `Order for ${cart.items?.length ?? 0} item(s)`,
      order_id: orderId,
      prefill: {
        name: fullName || undefined,
        email: cart.email ?? undefined,
        contact:
          cart.billing_address?.phone ??
          cart.shipping_address?.phone ??
          undefined,
      },
      notes: {
        cart_id: cart.id,
      },
      theme: {
        color: ymStoreConfig.palette.navy,
      },
      modal: {
        ondismiss: () => {
          setSubmitting(false)
          setErrorMessage(
            "Payment window was closed before completion. Your bag is saved—retry below or switch payment methods."
          )
        },
      },
      handler: async (response) => {
        const result = await verifyAndCompleteRazorpayPayment({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
          cartId: cart.id,
        })

        if (result?.error) {
          setErrorMessage(result.error)
          setSubmitting(false)
        }
      },
    })

    rzp.on("payment.failed", (response) => {
      setSubmitting(false)
      setErrorMessage(
        response.error?.description ||
          "Razorpay payment could not be completed. Please retry or use another payment method."
      )
    })

    rzp.open()
  }

  return (
    <div className="space-y-3">
      {partialCodDetails && (
        <div
          className="border border-ym-border bg-ym-surface/25 p-4 text-xs space-y-1.5"
          data-testid="partial-cod-review-breakdown"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ym-navy">
            Partial COD Split (10% Advance + 90% COD)
          </p>
          <div className="flex items-center justify-between text-ym-fg">
            <span>Pay Now Today (10% Razorpay Advance)</span>
            <span className="font-semibold text-ym-navy">
              {convertToLocale({
                amount: partialCodDetails.depositAmount,
                currency_code: cart.currency_code,
              })}
            </span>
          </div>
          <div className="flex items-center justify-between text-ym-muted">
            <span>Pay on Delivery (90% COD Balance)</span>
            <span className="font-semibold text-ym-fg">
              {convertToLocale({
                amount: partialCodDetails.codBalanceDue,
                currency_code: cart.currency_code,
              })}
            </span>
          </div>
        </div>
      )}

      <Button
        disabled={notReady || missingConfiguration}
        isLoading={submitting}
        onClick={handlePayment}
        size="large"
        className="w-full small:w-auto h-12 px-8 rounded-none bg-ym-navy hover:bg-ym-slate text-white text-xs font-semibold uppercase tracking-[0.18em] border-0 shadow-none"
        data-testid={dataTestId}
      >
        {partialCodDetails
          ? errorMessage
            ? "Retry 10% Advance Payment"
            : `Pay ${convertToLocale({
                amount: partialCodDetails.depositAmount,
                currency_code: cart.currency_code,
              })} (10% Advance)`
          : errorMessage
          ? "Retry Razorpay payment"
          : "Pay with Razorpay"}
      </Button>

      <ErrorMessage
        error={
          errorMessage ||
          (!keyId
            ? "Razorpay key is not configured. Set NEXT_PUBLIC_RAZORPAY_KEY_ID and backend Razorpay credentials, or switch to Manual Payment."
            : null)
        }
        data-testid="razorpay-payment-error-message"
      />

      {errorMessage && (
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <LocalizedClientLink
            href={`/contact?topic=payment-assistance&ref=${encodeURIComponent(
              cart.id
            )}`}
            className="font-medium text-ym-navy hover:text-ym-slate underline underline-offset-4"
          >
            Need help? Contact Client Concierge
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/checkout?step=payment"
            className="font-medium text-ym-slate hover:text-ym-navy underline underline-offset-4"
          >
            Choose another payment method
          </LocalizedClientLink>
        </div>
      )}
    </div>
  )
}

export default RazorpayPaymentButton
