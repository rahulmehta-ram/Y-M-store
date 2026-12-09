import type { MedusaContainer } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
} from "@medusajs/framework/utils"
import { updateOrderWorkflow } from "@medusajs/medusa/core-flows"

export type ManualDispatchInput = {
  orderId: string
  userId: string
  courierName: string
  awbNumber?: string
  trackingUrl?: string
}

export type ManualDispatchResult = {
  order_id: string
  display_id: number | null
  dispatch_mode: "manual"
  courier_name: string
  awb_code: string
  tracking_url: string | null
  updated_fulfillment_id: string | null
}

type OrderDispatchRow = {
  id: string
  display_id?: number | null
  metadata?: Record<string, unknown> | null
  fulfillments?: Array<{
    id: string
    provider_id?: string | null
    canceled_at?: string | Date | null
    data?: Record<string, unknown> | null
  }> | null
}

export async function assignManualCourierToOrder(
  container: MedusaContainer,
  input: ManualDispatchInput
): Promise<ManualDispatchResult> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT)

  const { data: orders } = await query.graph({
    entity: "order",
    fields: [
      "id",
      "display_id",
      "metadata",
      "fulfillments.id",
      "fulfillments.provider_id",
      "fulfillments.canceled_at",
      "fulfillments.data",
    ],
    filters: { id: input.orderId },
  })

  const order = orders?.[0] as unknown as OrderDispatchRow | undefined
  if (!order) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Order with id ${input.orderId} was not found.`
    )
  }

  const courierName = input.courierName.trim()
  if (!courierName) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "courier_name is required."
    )
  }

  const defaultAwb = order.display_id
    ? `YM-${order.display_id}`
    : order.id.slice(0, 18)
  const awbCode = input.awbNumber?.trim() || defaultAwb
  const trackingUrl = input.trackingUrl?.trim() || null

  await updateOrderWorkflow(container).run({
    input: {
      id: order.id,
      user_id: input.userId || "admin",
      metadata: {
        ...(order.metadata ?? {}),
        dispatch_mode: "manual",
        courier_name: courierName,
        awb_code: awbCode,
        tracking_url: trackingUrl,
      },
    },
  })

  const activeFulfillments = (order.fulfillments ?? []).filter(
    (f) => !f.canceled_at
  )
  const targetFulfillment =
    activeFulfillments.find((f) => f.provider_id?.startsWith("manual")) ??
    activeFulfillments[0]

  let updatedFulfillmentId: string | null = null
  if (targetFulfillment) {
    await fulfillmentModuleService.updateFulfillment(targetFulfillment.id, {
      data: {
        ...(targetFulfillment.data ?? {}),
        dispatch_mode: "manual",
        courier_name: courierName,
        awb_code: awbCode,
        tracking_number: awbCode,
        tracking_url: trackingUrl,
      },
      labels: [
        {
          tracking_number: awbCode,
          tracking_url: trackingUrl ?? "",
          label_url: "",
        },
      ],
    })
    updatedFulfillmentId = targetFulfillment.id
  }

  return {
    order_id: order.id,
    display_id: order.display_id ?? null,
    dispatch_mode: "manual",
    courier_name: courierName,
    awb_code: awbCode,
    tracking_url: trackingUrl,
    updated_fulfillment_id: updatedFulfillmentId,
  }
}
