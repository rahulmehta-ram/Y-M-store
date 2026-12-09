import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import {
  getShiprocketConfigFromEnv,
  ShiprocketClient,
} from "../../../../../lib/shiprocket-client"
import {
  extractShiprocketInfo,
  LabelOrder,
  renderShippingLabelsHtml,
  resolveOrderPaymentBanner,
} from "../../../../../lib/shipping-label"

export const LABEL_ORDER_GRAPH_FIELDS = [
  "id",
  "display_id",
  "created_at",
  "currency_code",
  "email",
  "total",
  "shipping_total",
  "metadata",
  "items.id",
  "items.title",
  "items.variant_title",
  "items.variant_sku",
  "items.quantity",
  "shipping_address.*",
  "shipping_methods.name",
  "payment_collections.payments.provider_id",
  "payment_collections.payments.amount",
  "payment_collections.payments.data",
  "payment_collections.payments.captured_at",
  "fulfillments.id",
  "fulfillments.provider_id",
  "fulfillments.data",
  "fulfillments.labels.tracking_number",
  "fulfillments.labels.tracking_url",
  "fulfillments.labels.label_url",
]

async function tryGenerateShiprocketLabel(order: LabelOrder) {
  const client = new ShiprocketClient(getShiprocketConfigFromEnv())
  if (!client.isConfigured()) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Shiprocket credentials are not configured in backend environment."
    )
  }

  const existing = extractShiprocketInfo(order)
  if (existing.labelUrl) {
    return existing
  }

  if (existing.shipmentId) {
    const generated = await client.generateLabels([existing.shipmentId])
    return {
      ...existing,
      labelUrl: generated.label_url,
    }
  }

  const addr = order.shipping_address
  if (!addr) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Order has no shipping address for Shiprocket shipment creation."
    )
  }

  const currencyCode = String(order.currency_code ?? "inr").toUpperCase()
  const totalAmount = Number(order.total ?? 0)
  const paymentSummary = resolveOrderPaymentBanner(
    order,
    totalAmount,
    currencyCode
  )
  const paymentMethod: "Prepaid" | "COD" = paymentSummary.isCodCollection
    ? "COD"
    : "Prepaid"
  const subTotal = Math.max(
    1,
    paymentMethod === "COD" ? paymentSummary.codBalanceDue : totalAmount
  )
  const items = order.items ?? []

  const created = await client.createShipmentWithLabel({
    order_id: order.display_id ? `YM-${order.display_id}` : order.id.slice(0, 50),
    order_date: (order.created_at
      ? new Date(order.created_at)
      : new Date()
    )
      .toISOString()
      .slice(0, 16)
      .replace("T", " "),
    billing_customer_name: addr.first_name || "Customer",
    billing_last_name: addr.last_name || "",
    billing_address: addr.address_1 || "",
    billing_address_2: addr.address_2 || "",
    billing_city: addr.city || "",
    billing_pincode: addr.postal_code || "",
    billing_state: addr.province || addr.city || "",
    billing_country: (addr.country_code || "IN").toUpperCase(),
    billing_email: order.email || "concierge@ym-store.com",
    billing_phone: addr.phone || "9999999999",
    shipping_is_billing: true,
    order_items: items.map((item, idx) => ({
      name: item.title || `Item ${idx + 1}`,
      sku: item.variant_sku || `YM-SKU-${idx + 1}`,
      units: Math.max(1, Number(item.quantity ?? 1)),
      selling_price: Math.max(
        1,
        Math.round(subTotal / Math.max(1, items.length))
      ),
    })),
    payment_method: paymentMethod,
    sub_total: subTotal,
    length: 30,
    breadth: 24,
    height: 5,
    weight: 0.5,
  })

  return {
    dispatchMode: "shiprocket" as const,
    shipmentId: created.shipment_id,
    shiprocketOrderId: created.shiprocket_order_id,
    awbCode: created.awb_code,
    courierName: created.courier_name,
    trackingUrl: created.awb_code
      ? `https://shiprocket.co/tracking/${encodeURIComponent(created.awb_code)}`
      : null,
    labelUrl: created.label_url,
  }
}

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const { id } = req.params
  const providerParam = String(req.query?.provider ?? "")
  const modeParam = String(req.query?.mode ?? "")
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const { data: orders } = await query.graph({
    entity: "order",
    fields: LABEL_ORDER_GRAPH_FIELDS,
    filters: { id },
  })

  const order = orders?.[0] as unknown as LabelOrder | undefined
  if (!order) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Order with id ${id} was not found.`
    )
  }

  let shiprocket = extractShiprocketInfo(order)

  if (providerParam === "shiprocket" && !shiprocket.labelUrl) {
    shiprocket = await tryGenerateShiprocketLabel(order)
  }

  if (
    shiprocket.labelUrl &&
    providerParam !== "local" &&
    (shiprocket.dispatchMode !== "manual" || providerParam === "shiprocket")
  ) {
    if (modeParam === "json") {
      res.status(200).json({
        type: "pdf_url",
        label_url: shiprocket.labelUrl,
        awb_code: shiprocket.awbCode,
        courier_name: shiprocket.courierName,
      })
      return
    }
    res.redirect(302, shiprocket.labelUrl)
    return
  }

  const displayNumber = order.display_id ? `#${order.display_id}` : order.id
  const html = renderShippingLabelsHtml(
    [order],
    `Shipping Label ${displayNumber} — Y&M Store`
  )

  if (modeParam === "json") {
    res.status(200).json({
      type: "html",
      html,
      awb_code: shiprocket.awbCode,
      courier_name: shiprocket.courierName,
    })
    return
  }

  res.status(200).setHeader("Content-Type", "text/html; charset=utf-8").send(html)
}
