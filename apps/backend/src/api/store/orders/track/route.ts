import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"

const TrackOrderBodySchema = z.object({
  order_reference: z.string().trim().min(1, "Order reference is required."),
  email: z.string().trim().email("Valid email address is required."),
})

const TRACK_ORDER_FIELDS = [
  "id",
  "display_id",
  "status",
  "fulfillment_status",
  "payment_status",
  "created_at",
  "currency_code",
  "email",
  "total",
  "metadata",
  "items.id",
  "items.title",
  "items.variant_title",
  "items.quantity",
  "items.thumbnail",
  "shipping_address.city",
  "shipping_address.province",
  "shipping_address.postal_code",
  "shipping_address.country_code",
  "shipping_methods.name",
  "payment_collections.payments.provider_id",
  "payment_collections.payments.data",
  "fulfillments.id",
  "fulfillments.packed_at",
  "fulfillments.shipped_at",
  "fulfillments.delivered_at",
  "fulfillments.canceled_at",
  "fulfillments.data",
  "fulfillments.labels.tracking_number",
  "fulfillments.labels.tracking_url",
]

type GraphTrackedOrder = {
  id: string
  display_id?: number | null
  status?: string | null
  fulfillment_status?: string | null
  payment_status?: string | null
  created_at?: string | Date | null
  currency_code?: string | null
  email?: string | null
  total?: number | null
  metadata?: Record<string, unknown> | null
  items?: Array<{
    id: string
    title?: string | null
    variant_title?: string | null
    quantity?: number | null
    thumbnail?: string | null
  }> | null
  shipping_address?: {
    city?: string | null
    province?: string | null
    postal_code?: string | null
    country_code?: string | null
  } | null
  shipping_methods?: Array<{ name?: string | null }> | null
  payment_collections?: Array<{
    payments?: Array<{
      provider_id?: string | null
      data?: Record<string, unknown> | null
    }> | null
  }> | null
  fulfillments?: Array<{
    id: string
    packed_at?: string | Date | null
    shipped_at?: string | Date | null
    delivered_at?: string | Date | null
    canceled_at?: string | Date | null
    data?: Record<string, unknown> | null
    labels?: Array<{
      tracking_number?: string | null
      tracking_url?: string | null
    }> | null
  }> | null
}

function sanitizeTrackingMetadata(
  metadata: Record<string, unknown> | null | undefined
) {
  if (!metadata) {
    return null
  }

  const dispatchMode =
    typeof metadata.dispatch_mode === "string" ? metadata.dispatch_mode : null
  const courierName =
    typeof metadata.courier_name === "string" ? metadata.courier_name : null
  const awbCode =
    typeof metadata.awb_code === "string" ? metadata.awb_code : null
  const trackingUrl =
    typeof metadata.tracking_url === "string" ? metadata.tracking_url : null

  if (!dispatchMode && !courierName && !awbCode && !trackingUrl) {
    return null
  }

  return {
    dispatch_mode: dispatchMode,
    courier_name: courierName,
    awb_code: awbCode,
    tracking_url: trackingUrl,
  }
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const parsed = TrackOrderBodySchema.safeParse(req.body)
  if (!parsed.success) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      parsed.error.issues[0]?.message || "Invalid order tracking request."
    )
  }

  const rawRef = parsed.data.order_reference
  const normalizedEmail = parsed.data.email.toLowerCase()

  let filters: Record<string, unknown>
  if (rawRef.startsWith("order_")) {
    filters = { id: rawRef }
  } else {
    const numericRef = rawRef.replace(/^#/, "")
    if (!/^\d+$/.test(numericRef)) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Enter a valid numeric order number (such as #3) or full Order ID starting with order_."
      )
    }
    filters = { display_id: Number(numericRef) }
  }

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data: rows } = await query.graph({
    entity: "order",
    fields: TRACK_ORDER_FIELDS,
    filters,
  })

  const matched = ((rows ?? []) as unknown as GraphTrackedOrder[]).find(
    (candidate) => candidate.email?.toLowerCase() === normalizedEmail
  )

  if (!matched) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "We could not find an order matching that reference and email address."
    )
  }

  res.status(200).json({
    order: {
      id: matched.id,
      display_id: matched.display_id ?? null,
      status: matched.status ?? "pending",
      fulfillment_status: matched.fulfillment_status ?? "not_fulfilled",
      payment_status: matched.payment_status ?? "not_paid",
      created_at: matched.created_at ?? null,
      currency_code: matched.currency_code ?? "inr",
      email: matched.email ?? null,
      total: Number(matched.total ?? 0),
      metadata: sanitizeTrackingMetadata(matched.metadata),
      shipping_address: matched.shipping_address ?? null,
      shipping_methods: matched.shipping_methods ?? [],
      items: matched.items ?? [],
      payment_collections: matched.payment_collections ?? [],
      fulfillments: matched.fulfillments ?? [],
    },
  })
}
