"use server"

import { sdk } from "@lib/config"
import { isRazorpay } from "@lib/constants"
import { HttpTypes } from "@medusajs/types"
import { unstable_rethrow } from "next/navigation"
import { placeOrder } from "./cart"
import { getAuthHeaders, getCartId } from "./cookies"

export type RazorpayVerificationPayload = {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
  cartId?: string
}

export type RazorpayActionResult = {
  error?: string
}

const GENERIC_RAZORPAY_ERROR =
  "We could not verify your Razorpay payment. Please try again, choose another payment method, or contact Client Concierge with your Cart ID."

async function getRazorpaySession(cartId: string) {
  const { cart } = await sdk.client.fetch<HttpTypes.StoreCartResponse>(
    `/store/carts/${cartId}`,
    {
      method: "GET",
      headers: { ...(await getAuthHeaders()) },
      cache: "no-store",
    }
  )

  const session = cart.payment_collection?.payment_sessions?.find((s) =>
    isRazorpay(s.provider_id)
  )

  return session && cart.payment_collection
    ? { collectionId: cart.payment_collection.id, session }
    : undefined
}

/**
 * Persists Razorpay's checkout callback fields into `session.data.client`
 * and completes the cart. Medusa's backend Razorpay provider verifies the
 * HMAC-SHA256 signature against the server-owned Razorpay order ID before
 * authorizing the payment and creating the order.
 */
export async function verifyAndCompleteRazorpayPayment({
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
  cartId,
}: RazorpayVerificationPayload): Promise<RazorpayActionResult> {
  const id = cartId || (await getCartId())
  const current = id ? await getRazorpaySession(id) : undefined

  if (!id || !current) {
    return { error: GENERIC_RAZORPAY_ERROR }
  }

  try {
    await sdk.store.payment.updatePaymentSession(
      current.collectionId,
      current.session.id,
      {
        client_data: {
          razorpay_order_id,
          razorpay_payment_id,
          razorpay_signature,
        },
      },
      {},
      { ...(await getAuthHeaders()) }
    )

    await placeOrder(id)
  } catch (error) {
    unstable_rethrow(error)
    return {
      error:
        error instanceof Error && error.message
          ? error.message
          : GENERIC_RAZORPAY_ERROR,
    }
  }

  return {}
}
