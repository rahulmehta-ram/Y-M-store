import { sdk } from "@lib/config"
import { getPartialCodDetailsFromData, isManual } from "@lib/constants"
import { getAuthHeaders } from "@lib/data/cookies"
import {
  deriveTrackingStage,
  TrackedDispatchInfo,
  TrackedFulfillment,
  TrackedOrderSummary,
} from "@lib/util/order-tracking"
import { HttpTypes } from "@medusajs/types"
import { NextRequest, NextResponse } from "next/server"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type RawFulfillment = {
  id?: string
  provider_id?: string | null
  packed_at?: string | null
  shipped_at?: string | null
  delivered_at?: string | null
  canceled_at?: string | null
  labels?: Array<{
    tracking_number?: string | null
    tracking_url?: string | null
  }> | null
  data?: Record<string, unknown> | null
}

type RawOrder = Omit<HttpTypes.StoreOrder, "fulfillments"> & {
  fulfillment_status?: string | null
  payment_status?: string | null
  metadata?: Record<string, unknown> | null
  fulfillments?: RawFulfillment[] | null
}

function asNonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null
}

function asSafeTrackingUrl(value: unknown): string | null {
  const raw = asNonEmptyString(value)
  if (!raw) {
    return null
  }
  try {
    const parsed = new URL(raw)
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString()
    }
    return null
  } catch {
    return null
  }
}

function resolveDispatchInfo(order: RawOrder): TrackedDispatchInfo | null {
  const meta = order.metadata ?? {}
  const metaMode = asNonEmptyString(meta.dispatch_mode)
  const metaCourier = asNonEmptyString(meta.courier_name)
  const metaAwb = asNonEmptyString(meta.awb_code)
  const metaUrl = asSafeTrackingUrl(meta.tracking_url)

  const activeFulfillments = (order.fulfillments ?? []).filter(
    (f) => !f.canceled_at
  )
  let fulfillmentCourier: string | null = null
  let fulfillmentAwb: string | null = null
  let fulfillmentUrl: string | null = null
  let fulfillmentIsShiprocket = false

  for (const f of activeFulfillments) {
    const data = f.data ?? {}
    fulfillmentCourier =
      fulfillmentCourier || asNonEmptyString(data.courier_name)
    fulfillmentAwb =
      fulfillmentAwb ||
      asNonEmptyString(data.awb_code) ||
      asNonEmptyString(data.tracking_number) ||
      f.labels?.map((l) => asNonEmptyString(l?.tracking_number)).find(Boolean) ||
      null
    fulfillmentUrl =
      fulfillmentUrl ||
      asSafeTrackingUrl(data.tracking_url) ||
      f.labels?.map((l) => asSafeTrackingUrl(l?.tracking_url)).find(Boolean) ||
      null
    if (f.provider_id === "shiprocket" || data.shipment_id) {
      fulfillmentIsShiprocket = true
    }
  }

  if (metaMode === "manual") {
    const courierName = metaCourier ?? fulfillmentCourier
    const awbCode = metaAwb ?? fulfillmentAwb
    const trackingUrl = metaUrl ?? fulfillmentUrl
    if (!courierName && !awbCode && !trackingUrl) {
      return null
    }
    return {
      mode: "manual",
      courierName,
      awbCode,
      trackingUrl,
    }
  }

  const courierName = fulfillmentCourier ?? metaCourier
  const awbCode = fulfillmentAwb ?? metaAwb
  const trackingUrl = fulfillmentUrl ?? metaUrl

  if (!courierName && !awbCode && !trackingUrl) {
    return null
  }

  return {
    mode: fulfillmentIsShiprocket ? "shiprocket" : "local",
    courierName,
    awbCode,
    trackingUrl,
  }
}

function normalizeFulfillments(
  rawList: RawFulfillment[] | null | undefined
): TrackedFulfillment[] {
  return (rawList ?? []).map((f, index) => {
    const trackingNumbers = new Set<string>()
    const trackingLinks = new Set<string>()

    for (const label of f.labels ?? []) {
      if (label?.tracking_number) {
        trackingNumbers.add(label.tracking_number)
      }
      if (label?.tracking_url) {
        trackingLinks.add(label.tracking_url)
      }
    }

    if (typeof f.data?.tracking_number === "string" && f.data.tracking_number) {
      trackingNumbers.add(f.data.tracking_number)
    }
    if (typeof f.data?.tracking_url === "string" && f.data.tracking_url) {
      trackingLinks.add(f.data.tracking_url)
    }

    return {
      id: f.id ?? `fulfillment-${index + 1}`,
      packedAt: f.packed_at ?? null,
      shippedAt: f.shipped_at ?? null,
      deliveredAt: f.delivered_at ?? null,
      canceledAt: f.canceled_at ?? null,
      trackingNumbers: Array.from(trackingNumbers),
      trackingLinks: Array.from(trackingLinks),
    }
  })
}

function sanitizeTrackedOrder(order: RawOrder): TrackedOrderSummary {
  const fulfillments = normalizeFulfillments(order.fulfillments)
  const dispatch = resolveDispatchInfo(order)
  const status = String(order.status ?? "pending")
  const fulfillmentStatus = String(order.fulfillment_status ?? "not_fulfilled")
  const paymentStatus = String(order.payment_status ?? "not_paid")
  const { stageIndex, isCanceled } = deriveTrackingStage(
    status,
    fulfillmentStatus,
    fulfillments,
    dispatch
  )

  const primaryPayment = order.payment_collections?.[0]?.payments?.[0]
  const totalAmount = Number(order.total ?? 0)
  const partialCod = getPartialCodDetailsFromData(
    primaryPayment?.provider_id,
    primaryPayment?.data as Record<string, unknown> | undefined,
    totalAmount
  )

  const paymentBreakdown: TrackedOrderSummary["paymentBreakdown"] = partialCod
    ? {
        mode: "partial_cod",
        depositAmount: partialCod.depositAmount,
        codBalanceDue: partialCod.codBalanceDue,
        depositPercentage: partialCod.depositPercentage,
      }
    : isManual(primaryPayment?.provider_id)
      ? {
          mode: "manual",
          depositAmount: 0,
          codBalanceDue: totalAmount,
          depositPercentage: 0,
        }
      : {
          mode: "prepaid",
          depositAmount: totalAmount,
          codBalanceDue: 0,
          depositPercentage: 100,
        }

  return {
    id: order.id,
    displayId: order.display_id ?? null,
    status,
    fulfillmentStatus,
    paymentStatus,
    createdAt: String(order.created_at ?? ""),
    currencyCode: String(order.currency_code ?? "inr"),
    total: totalAmount,
    stageIndex,
    isCanceled,
    shippingMethodName: order.shipping_methods?.[0]?.name ?? null,
    shippingDestination: order.shipping_address
      ? {
          city: order.shipping_address.city ?? null,
          province: order.shipping_address.province ?? null,
          postalCode: order.shipping_address.postal_code ?? null,
          countryCode: order.shipping_address.country_code ?? null,
        }
      : null,
    items: (order.items ?? []).map((item) => ({
      id: item.id,
      title: item.title ?? "Item",
      variantTitle: item.variant_title ?? null,
      quantity: Number(item.quantity ?? 1),
      thumbnail: item.thumbnail ?? null,
    })),
    fulfillments,
    dispatch,
    paymentBreakdown,
  }
}

export async function POST(req: NextRequest) {
  let body: { orderReference?: unknown; email?: unknown }

  try {
    body = await req.json()
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    )
  }

  const rawRef =
    typeof body?.orderReference === "string" ? body.orderReference.trim() : ""
  const email = typeof body?.email === "string" ? body.email.trim() : ""

  if (!rawRef) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please enter an Order Number (e.g. #3) or Order ID (order_...).",
      },
      { status: 400 }
    )
  }

  if (!email || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please enter the email address associated with this order.",
      },
      { status: 400 }
    )
  }

  const normalizedEmail = email.toLowerCase()
  const authHeaders = await getAuthHeaders()

  if (!rawRef.startsWith("order_")) {
    const numericRef = rawRef.replace(/^#/, "")
    if (!/^\d+$/.test(numericRef)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Enter a valid numeric order number (such as #3) or full Order ID starting with order_.",
        },
        { status: 400 }
      )
    }
  }

  try {
    const { order } = await sdk.client.fetch<{ order: RawOrder }>(
      `/store/orders/track`,
      {
        method: "POST",
        body: {
          order_reference: rawRef,
          email: normalizedEmail,
        },
        headers: authHeaders,
        cache: "no-store",
      }
    )

    if (!order || order.email?.toLowerCase() !== normalizedEmail) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "We could not find an order matching that ID and email address.",
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { ok: true, order: sanitizeTrackedOrder(order) },
      { status: 200 }
    )
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error:
          "We could not find an order matching that ID and email address.",
      },
      { status: 404 }
    )
  }
}
