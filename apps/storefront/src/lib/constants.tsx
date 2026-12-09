import { CreditCard } from "@medusajs/icons"
import Bancontact from "@modules/common/icons/bancontact"
import Ideal from "@modules/common/icons/ideal"
import PayPal from "@modules/common/icons/paypal"
import React from "react"

/* Map of payment provider_id to their title and icon. Add in any payment providers you want to use. */
export const paymentInfoMap: Record<
  string,
  { title: string; icon: React.JSX.Element }
> = {
  pp_stripe_stripe: {
    title: "Credit card",
    icon: <CreditCard />,
  },
  "pp_stripe-ideal_stripe": {
    title: "iDeal",
    icon: <Ideal />,
  },
  "pp_stripe-bancontact_stripe": {
    title: "Bancontact",
    icon: <Bancontact />,
  },
  pp_paypal_paypal: {
    title: "PayPal",
    icon: <PayPal />,
  },
  pp_razorpay_razorpay: {
    title: "Razorpay (UPI, Cards, NetBanking)",
    icon: <CreditCard />,
  },
  pp_razorpay_partial_cod: {
    title: "Partial COD (10% Advance via Razorpay)",
    icon: <CreditCard />,
  },
  pp_system_default: {
    title: "Manual Payment",
    icon: <CreditCard />,
  },
  // Add more payment providers here
}

/*
 * Medusa Payments registers one provider per payment account, with the ID
 * `pp_medusa-payments_{account}`, where `{account}` is the Medusa Cloud payment account ID.
 */
const MEDUSA_PAYMENTS_PREFIX = "pp_medusa-payments_"

const medusaPaymentsInfo = {
  title: "Credit card",
  icon: <CreditCard />,
}

/*
 * Adyen registers its provider with the ID `pp_adyen_{id}`, where `{id}` is the ID set in
 * `medusa-config.ts`. Its Drop-in offers cards, Apple Pay, and Google Pay.
 */
const ADYEN_PREFIX = "pp_adyen_"

const adyenInfo = {
  title: "Card, Apple Pay, or Google Pay",
  icon: <CreditCard />,
}

export const getPaymentInfo = (providerId?: string) => {
  if (!providerId) {
    return undefined
  }

  if (isMedusaPayments(providerId)) {
    return medusaPaymentsInfo
  }

  if (isAdyen(providerId)) {
    return adyenInfo
  }

  return paymentInfoMap[providerId]
}

export const isAdyen = (providerId?: string) => {
  return !!providerId?.startsWith(ADYEN_PREFIX)
}

export const isMedusaPayments = (providerId?: string) => {
  return !!providerId?.startsWith(MEDUSA_PAYMENTS_PREFIX)
}

// Medusa Payments returns the Stripe account that holds the payment, which Stripe.js has to be initialized with.
// It isn't derived from the provider ID, as non-production environments take payments with a sandbox account.
export const getMedusaPaymentsAccount = (paymentSession?: {
  provider_id: string
  data?: Record<string, unknown>
}) => {
  const account = paymentSession?.data?.stripe_account
  return isMedusaPayments(paymentSession?.provider_id) &&
    typeof account === "string"
    ? account
    : undefined
}

// This only checks if it is native stripe or medusa payments for card payments, it ignores the other stripe-based providers
export const isStripeLike = (providerId?: string) => {
  return providerId?.startsWith("pp_stripe_") || isMedusaPayments(providerId)
}

export const isPaypal = (providerId?: string) => {
  return providerId?.startsWith("pp_paypal")
}
export const isRazorpay = (providerId?: string) => {
  return providerId?.startsWith("pp_razorpay")
}
export const isPartialCod = (providerId?: string) => {
  return providerId === "pp_razorpay_partial_cod"
}
export const isManual = (providerId?: string) => {
  return providerId?.startsWith("pp_system_default")
}

export const PARTIAL_COD_DEPOSIT_PERCENTAGE = 10

export const computePartialCodBreakdown = (totalAmount: number) => {
  const safeTotal = Math.max(0, Number(totalAmount) || 0)
  const depositAmount = Math.ceil(
    (safeTotal * PARTIAL_COD_DEPOSIT_PERCENTAGE) / 100
  )
  const codBalanceDue = Math.max(0, safeTotal - depositAmount)

  return {
    totalAmount: safeTotal,
    depositAmount,
    codBalanceDue,
    depositPercentage: PARTIAL_COD_DEPOSIT_PERCENTAGE,
  }
}

export const getPartialCodDetailsFromData = (
  providerId?: string,
  data?: Record<string, unknown> | null,
  fallbackTotalAmount?: number
) => {
  const isPartial =
    isPartialCod(providerId) || data?.payment_mode === "partial_cod"

  if (!isPartial) {
    return null
  }

  const totalFromData =
    typeof data?.total_order_amount === "number"
      ? data.total_order_amount
      : fallbackTotalAmount ?? 0
  const fallback = computePartialCodBreakdown(totalFromData)

  const depositAmount =
    typeof data?.deposit_amount === "number"
      ? data.deposit_amount
      : fallback.depositAmount
  const codBalanceDue =
    typeof data?.cod_balance_due === "number"
      ? data.cod_balance_due
      : Math.max(0, totalFromData - depositAmount)
  const depositPercentage =
    typeof data?.deposit_percentage === "number"
      ? data.deposit_percentage
      : PARTIAL_COD_DEPOSIT_PERCENTAGE

  return {
    totalAmount: totalFromData,
    depositAmount,
    codBalanceDue,
    depositPercentage,
  }
}

// Add currencies that don't need to be divided by 100
export const noDivisionCurrencies = [
  "krw",
  "jpy",
  "vnd",
  "clp",
  "pyg",
  "xaf",
  "xof",
  "bif",
  "djf",
  "gnf",
  "kmf",
  "mga",
  "rwf",
  "xpf",
  "htg",
  "vuv",
  "xag",
  "xdr",
  "xau",
]
