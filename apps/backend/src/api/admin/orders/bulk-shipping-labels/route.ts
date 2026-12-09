import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import { assignManualCourierToOrder } from "../../../../lib/manual-dispatch"
import {
  getShiprocketConfigFromEnv,
  ShiprocketClient,
} from "../../../../lib/shiprocket-client"
import {
  extractShiprocketInfo,
  LabelOrder,
  renderShippingLabelsHtml,
} from "../../../../lib/shipping-label"
import { LABEL_ORDER_GRAPH_FIELDS } from "../[id]/shipping-label/route"

const BulkShippingLabelsSchema = z.object({
  order_ids: z.array(z.string().min(1)).min(1),
  manual_dispatch: z
    .object({
      courier_name: z.string().trim().min(1),
      tracking_url: z.string().trim().optional(),
    })
    .optional(),
})

export async function POST(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const parsed = BulkShippingLabelsSchema.safeParse(req.body)
  if (!parsed.success) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Request body must contain a non-empty order_ids string array."
    )
  }

  const { order_ids: orderIds, manual_dispatch: manualDispatch } = parsed.data
  const userId = req.auth_context?.actor_id || "admin"

  if (manualDispatch) {
    for (const orderId of orderIds) {
      await assignManualCourierToOrder(req.scope, {
        orderId,
        userId,
        courierName: manualDispatch.courier_name,
        trackingUrl: manualDispatch.tracking_url,
      })
    }
  }

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data: rawOrders } = await query.graph({
    entity: "order",
    fields: LABEL_ORDER_GRAPH_FIELDS,
    filters: { id: orderIds },
  })

  const orderMap = new Map<string, LabelOrder>()
  for (const row of (rawOrders ?? []) as unknown as LabelOrder[]) {
    orderMap.set(row.id, row)
  }

  const orders = orderIds
    .map((id) => orderMap.get(id))
    .filter((o): o is LabelOrder => Boolean(o))

  if (!orders.length) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "No matching orders were found for the supplied order_ids."
    )
  }

  if (!manualDispatch) {
    const dispatchInfos = orders.map((order) => extractShiprocketInfo(order))
    const allShiprocket = dispatchInfos.every(
      (info) => info.dispatchMode !== "manual" && info.shipmentId
    )
    const shipmentIds = dispatchInfos
      .map((info) => info.shipmentId)
      .filter((id): id is number => typeof id === "number" && id > 0)

    const shiprocketClient = new ShiprocketClient(getShiprocketConfigFromEnv())
    if (
      allShiprocket &&
      shiprocketClient.isConfigured() &&
      shipmentIds.length === orders.length
    ) {
      const generated = await shiprocketClient.generateLabels(shipmentIds)
      if (generated.label_url) {
        res.status(200).json({
          type: "pdf_url",
          label_url: generated.label_url,
          count: orders.length,
        })
        return
      }
    }
  }

  const html = renderShippingLabelsHtml(
    orders,
    `Bulk Shipping Labels (${orders.length}) — Y&M Store`
  )

  if (req.headers.accept?.includes("text/html")) {
    res
      .status(200)
      .setHeader("Content-Type", "text/html; charset=utf-8")
      .send(html)
    return
  }

  res.status(200).json({
    type: "html",
    html,
    count: orders.length,
  })
}
