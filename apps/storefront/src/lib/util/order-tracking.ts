export type TrackedDispatchInfo = {
  mode: "manual" | "shiprocket" | "local"
  courierName: string | null
  awbCode: string | null
  trackingUrl: string | null
}

export type TrackedFulfillment = {
  id: string
  packedAt: string | null
  shippedAt: string | null
  deliveredAt: string | null
  canceledAt: string | null
  trackingNumbers: string[]
  trackingLinks: string[]
}

export type TrackedOrderSummary = {
  id: string
  displayId: number | null
  status: string
  fulfillmentStatus: string
  paymentStatus: string
  createdAt: string
  currencyCode: string
  total: number
  stageIndex: 0 | 1 | 2 | 3
  isCanceled: boolean
  shippingMethodName: string | null
  shippingDestination: {
    city: string | null
    province: string | null
    postalCode: string | null
    countryCode: string | null
  } | null
  items: {
    id: string
    title: string
    variantTitle: string | null
    quantity: number
    thumbnail: string | null
  }[]
  fulfillments: TrackedFulfillment[]
  dispatch: TrackedDispatchInfo | null
  paymentBreakdown: {
    mode: "partial_cod" | "prepaid" | "manual"
    depositAmount: number
    codBalanceDue: number
    depositPercentage: number
  }
}

export function deriveTrackingStage(
  status: string,
  fulfillmentStatus: string,
  fulfillments: TrackedFulfillment[],
  dispatch?: TrackedDispatchInfo | null
): { stageIndex: 0 | 1 | 2 | 3; isCanceled: boolean } {
  const normalizedStatus = status.toLowerCase()
  const normalizedFulfillment = fulfillmentStatus.toLowerCase()

  if (
    normalizedStatus === "canceled" ||
    normalizedFulfillment === "canceled"
  ) {
    return { stageIndex: 0, isCanceled: true }
  }

  const hasDelivered =
    normalizedFulfillment === "delivered" ||
    normalizedFulfillment === "partially_delivered" ||
    fulfillments.some((f) => Boolean(f.deliveredAt))

  if (hasDelivered) {
    return { stageIndex: 3, isCanceled: false }
  }

  const hasShipped =
    normalizedFulfillment === "shipped" ||
    normalizedFulfillment === "partially_shipped" ||
    fulfillments.some((f) => Boolean(f.shippedAt))

  if (hasShipped) {
    return { stageIndex: 2, isCanceled: false }
  }

  const hasPacked =
    normalizedFulfillment === "fulfilled" ||
    normalizedFulfillment === "partially_fulfilled" ||
    fulfillments.some((f) => Boolean(f.packedAt)) ||
    Boolean(dispatch?.courierName || dispatch?.awbCode)

  if (hasPacked) {
    return { stageIndex: 1, isCanceled: false }
  }

  return { stageIndex: 0, isCanceled: false }
}
