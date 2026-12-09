import type {
  CreateFulfillmentResult,
  FulfillmentDTO,
  FulfillmentItemDTO,
  FulfillmentOption,
  FulfillmentOrderDTO,
  Logger,
} from "@medusajs/framework/types"
import {
  AbstractFulfillmentProviderService,
  MedusaError,
} from "@medusajs/framework/utils"
import { ShiprocketClient, ShiprocketConfig } from "../../lib/shiprocket-client"

type InjectedDependencies = {
  logger: Logger
}

type OrderWithPayments = Partial<FulfillmentOrderDTO> & {
  email?: string | null
  total?: number | null
  payment_collections?: Array<{
    payments?: Array<{
      provider_id?: string | null
      amount?: number | null
      data?: Record<string, unknown> | null
    }> | null
  }> | null
}

function formatShiprocketDate(dateInput?: string | Date | null): string {
  const date = dateInput ? new Date(dateInput) : new Date()
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().slice(0, 16).replace("T", " ")
  }
  return date.toISOString().slice(0, 16).replace("T", " ")
}

class ShiprocketFulfillmentService extends AbstractFulfillmentProviderService {
  static identifier = "shiprocket"

  protected logger_: Logger
  protected options_: ShiprocketConfig
  protected client_: ShiprocketClient

  constructor({ logger }: InjectedDependencies, options: ShiprocketConfig) {
    super()
    this.logger_ = logger
    this.options_ = options ?? {}
    this.client_ = new ShiprocketClient(this.options_)
  }

  async getFulfillmentOptions(): Promise<FulfillmentOption[]> {
    return [
      { id: "shiprocket-standard", name: "Shiprocket Standard" },
      { id: "shiprocket-express", name: "Shiprocket Express" },
    ]
  }

  async validateOption(_data: Record<string, unknown>): Promise<boolean> {
    return true
  }

  async validateFulfillmentData(
    optionData: Record<string, unknown>,
    data: Record<string, unknown>
  ): Promise<Record<string, unknown>> {
    return {
      ...optionData,
      ...data,
    }
  }

  async canCalculate(): Promise<boolean> {
    return false
  }

  async createFulfillment(
    data: Record<string, unknown>,
    items: Partial<Omit<FulfillmentItemDTO, "fulfillment">>[],
    order: Partial<FulfillmentOrderDTO> | undefined,
    fulfillment: Partial<Omit<FulfillmentDTO, "provider_id" | "data" | "items">>,
    additionalData?: Record<string, unknown>
  ): Promise<CreateFulfillmentResult> {
    const richOrder = order as OrderWithPayments | undefined
    const addr = richOrder?.shipping_address
    if (!addr) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Shipping address is required to create a Shiprocket fulfillment."
      )
    }

    const payment = richOrder?.payment_collections?.[0]?.payments?.[0]
    const paymentData = payment?.data ?? {}
    const paymentModeRaw =
      (typeof additionalData?.payment_mode === "string"
        ? additionalData.payment_mode
        : undefined) ??
      (typeof paymentData.payment_mode === "string"
        ? paymentData.payment_mode
        : undefined)

    const orderTotal = Number(richOrder?.total ?? 0)
    const isPartialCod =
      payment?.provider_id === "pp_razorpay_partial_cod" ||
      paymentModeRaw === "partial_cod"
    const isFullCod = payment?.provider_id === "pp_system_default"

    const paymentMethod: "Prepaid" | "COD" =
      isPartialCod || isFullCod ? "COD" : "Prepaid"

    const codBalanceDue = isPartialCod
      ? typeof paymentData.cod_balance_due === "number"
        ? paymentData.cod_balance_due
        : Math.max(0, orderTotal - Math.ceil(orderTotal * 0.1))
      : orderTotal

    const subTotal = Math.max(
      1,
      paymentMethod === "COD" ? codBalanceDue : orderTotal
    )

    const orderItems = items.map((item, idx) => ({
      name: item.title || `Item ${idx + 1}`,
      sku: item.sku || `YM-SKU-${idx + 1}`,
      units: Math.max(1, Number(item.quantity ?? 1)),
      selling_price: Math.max(
        1,
        Math.round(subTotal / Math.max(1, items.length))
      ),
    }))

    const orderRef = richOrder?.display_id
      ? `YM-${richOrder.display_id}`
      : richOrder?.id || fulfillment.id || `YM-${Date.now()}`

    const created = await this.client_.createShipmentWithLabel({
      order_id: String(orderRef).slice(0, 50),
      order_date: formatShiprocketDate(
        (richOrder as { created_at?: string | Date } | undefined)?.created_at
      ),
      billing_customer_name: addr.first_name || "Customer",
      billing_last_name: addr.last_name || "",
      billing_address: addr.address_1 || "",
      billing_address_2: addr.address_2 || "",
      billing_city: addr.city || "",
      billing_pincode: addr.postal_code || "",
      billing_state: addr.province || addr.city || "",
      billing_country: (addr.country_code || "IN").toUpperCase(),
      billing_email: richOrder?.email || "concierge@ym-store.com",
      billing_phone: addr.phone || "9999999999",
      shipping_is_billing: true,
      order_items: orderItems,
      payment_method: paymentMethod,
      sub_total: subTotal,
      length: 30,
      breadth: 24,
      height: 5,
      weight: 0.5,
    })

    const trackingNumber = created.awb_code || String(created.shipment_id)
    const trackingUrl = created.awb_code
      ? `https://shiprocket.co/tracking/${encodeURIComponent(created.awb_code)}`
      : ""

    return {
      data: {
        ...data,
        shiprocket_order_id: created.shiprocket_order_id,
        shipment_id: created.shipment_id,
        awb_code: created.awb_code,
        courier_name: created.courier_name,
        label_url: created.label_url,
        payment_mode: isPartialCod ? "partial_cod" : paymentMethod.toLowerCase(),
        cod_balance_due: isPartialCod ? codBalanceDue : isFullCod ? orderTotal : 0,
      },
      labels: [
        {
          tracking_number: trackingNumber,
          tracking_url: trackingUrl,
          label_url: created.label_url || "",
        },
      ],
    }
  }

  async cancelFulfillment(data: Record<string, unknown>): Promise<void> {
    const rawOrderId = data?.shiprocket_order_id
    const numericId =
      typeof rawOrderId === "number" ? rawOrderId : Number(rawOrderId)

    if (!numericId || Number.isNaN(numericId)) {
      return
    }

    await this.client_.cancelOrders([numericId])
  }

  async createReturnFulfillment(): Promise<CreateFulfillmentResult> {
    return { data: {}, labels: [] }
  }
}

export default ShiprocketFulfillmentService
