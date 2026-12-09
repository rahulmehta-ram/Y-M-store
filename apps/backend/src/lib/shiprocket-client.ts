import { MedusaError } from "@medusajs/framework/utils"

const SHIPROCKET_BASE_URL = "https://apiv2.shiprocket.in/v1/external"
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 8 // 8 days (Shiprocket tokens expire after 10 days)

export type ShiprocketConfig = {
  email?: string
  password?: string
  pickupLocation?: string
}

export type ShiprocketAdhocItem = {
  name: string
  sku: string
  units: number
  selling_price: number
}

export type ShiprocketAdhocOrderInput = {
  order_id: string
  order_date: string
  pickup_location: string
  billing_customer_name: string
  billing_last_name: string
  billing_address: string
  billing_address_2?: string
  billing_city: string
  billing_pincode: string
  billing_state: string
  billing_country: string
  billing_email: string
  billing_phone: string
  shipping_is_billing: boolean
  order_items: ShiprocketAdhocItem[]
  payment_method: "Prepaid" | "COD"
  sub_total: number
  length: number
  breadth: number
  height: number
  weight: number
}

export type ShiprocketCreatedShipment = {
  shiprocket_order_id: number
  shipment_id: number
  awb_code: string | null
  courier_name: string | null
  label_url: string | null
}

type CachedToken = {
  token: string
  expiresAt: number
}

const tokenCache = new Map<string, CachedToken>()

export function isShiprocketConfigured(config: ShiprocketConfig): boolean {
  return Boolean(config.email?.trim() && config.password?.trim())
}

export function getShiprocketConfigFromEnv(): ShiprocketConfig {
  return {
    email: process.env.SHIPROCKET_EMAIL,
    password: process.env.SHIPROCKET_PASSWORD,
    pickupLocation: process.env.SHIPROCKET_PICKUP_LOCATION || "Primary",
  }
}

export class ShiprocketClient {
  protected readonly config_: ShiprocketConfig

  constructor(config: ShiprocketConfig) {
    this.config_ = config
  }

  isConfigured(): boolean {
    return isShiprocketConfigured(this.config_)
  }

  protected getCredentials(): { email: string; password: string; pickupLocation: string } {
    if (!this.isConfigured()) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Shiprocket credentials (SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD) are not configured."
      )
    }

    return {
      email: this.config_.email!.trim(),
      password: this.config_.password!.trim(),
      pickupLocation: this.config_.pickupLocation?.trim() || "Primary",
    }
  }

  async getToken(forceRefresh = false): Promise<string> {
    const { email, password } = this.getCredentials()
    const cached = tokenCache.get(email)
    if (!forceRefresh && cached && cached.expiresAt > Date.now()) {
      return cached.token
    }

    const res = await fetch(`${SHIPROCKET_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    })

    const data = (await res.json().catch(() => ({}))) as {
      token?: string
      message?: string
    }

    if (!res.ok || !data.token) {
      throw new MedusaError(
        MedusaError.Types.UNAUTHORIZED,
        data.message || `Shiprocket login failed (${res.status}).`
      )
    }

    tokenCache.set(email, {
      token: data.token,
      expiresAt: Date.now() + TOKEN_TTL_MS,
    })

    return data.token
  }

  protected async request<T>(path: string, body: unknown): Promise<T> {
    const call = async (token: string) =>
      fetch(`${SHIPROCKET_BASE_URL}${path}`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      })

    let token = await this.getToken()
    let res = await call(token)

    if (res.status === 401) {
      token = await this.getToken(true)
      res = await call(token)
    }

    const data = (await res.json().catch(() => ({}))) as T & {
      message?: string
      errors?: Record<string, unknown>
    }

    if (!res.ok) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        data?.message || `Shiprocket API error on ${path} (${res.status}).`
      )
    }

    return data
  }

  async createAdhocOrder(payload: ShiprocketAdhocOrderInput): Promise<{
    order_id: number
    shipment_id: number
  }> {
    const data = await this.request<{
      order_id?: number
      shipment_id?: number
      message?: string
    }>("/orders/create/adhoc", payload)

    if (!data.order_id || !data.shipment_id) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        data.message || "Shiprocket did not return order_id and shipment_id."
      )
    }

    return {
      order_id: data.order_id,
      shipment_id: data.shipment_id,
    }
  }

  async assignAwb(shipmentId: number): Promise<{
    awb_code: string | null
    courier_name: string | null
  }> {
    const data = await this.request<{
      response?: {
        data?: {
          awb_code?: string
          courier_name?: string
        }
      }
    }>("/courier/assign/awb", { shipment_id: shipmentId })

    return {
      awb_code: data.response?.data?.awb_code ?? null,
      courier_name: data.response?.data?.courier_name ?? null,
    }
  }

  async generateLabels(shipmentIds: number[]): Promise<{
    label_url: string | null
    response?: unknown
  }> {
    const data = await this.request<{
      label_url?: string
      label_created?: number
      response?: unknown
    }>("/courier/generate/label", { shipment_id: shipmentIds })

    return {
      label_url: data.label_url ?? null,
      response: data.response,
    }
  }

  async createShipmentWithLabel(
    payload: Omit<ShiprocketAdhocOrderInput, "pickup_location"> & {
      pickup_location?: string
    }
  ): Promise<ShiprocketCreatedShipment> {
    const { pickupLocation } = this.getCredentials()
    const created = await this.createAdhocOrder({
      ...payload,
      pickup_location: payload.pickup_location || pickupLocation,
    })

    const awb = await this.assignAwb(created.shipment_id)
    const label = await this.generateLabels([created.shipment_id])

    return {
      shiprocket_order_id: created.order_id,
      shipment_id: created.shipment_id,
      awb_code: awb.awb_code,
      courier_name: awb.courier_name,
      label_url: label.label_url,
    }
  }

  async cancelOrders(shiprocketOrderIds: number[]): Promise<void> {
    if (!shiprocketOrderIds.length) {
      return
    }
    await this.request("/orders/cancel", { ids: shiprocketOrderIds })
  }
}
