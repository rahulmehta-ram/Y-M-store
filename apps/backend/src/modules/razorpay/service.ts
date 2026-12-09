import crypto from "node:crypto"
import Razorpay from "razorpay"
import type {
  AuthorizePaymentInput,
  AuthorizePaymentOutput,
  BigNumberInput,
  CancelPaymentInput,
  CancelPaymentOutput,
  CapturePaymentInput,
  CapturePaymentOutput,
  DeletePaymentInput,
  DeletePaymentOutput,
  GetPaymentStatusInput,
  GetPaymentStatusOutput,
  InitiatePaymentInput,
  InitiatePaymentOutput,
  Logger,
  ProviderWebhookPayload,
  RefundPaymentInput,
  RefundPaymentOutput,
  RetrievePaymentInput,
  RetrievePaymentOutput,
  UpdatePaymentInput,
  UpdatePaymentOutput,
  WebhookActionResult,
} from "@medusajs/framework/types"
import {
  AbstractPaymentProvider,
  BigNumber,
  MathBN,
  MedusaError,
  PaymentActions,
  PaymentSessionStatus,
} from "@medusajs/framework/utils"

export type RazorpayOptions = {
  keyId?: string
  keySecret?: string
  webhookSecret?: string
  autoCapture?: boolean
  partialCodPercentage?: number
}

type InjectedDependencies = {
  logger: Logger
}

type RazorpayClientData = {
  razorpay_order_id?: string
  razorpay_payment_id?: string
  razorpay_signature?: string
}

type RazorpayWebhookEntity = {
  id?: string
  order_id?: string
  amount?: number
  currency?: string
  status?: string
  notes?: Record<string, unknown>
}

const ZERO_DECIMAL_CURRENCIES = new Set([
  "BIF",
  "CLP",
  "DJF",
  "GNF",
  "JPY",
  "KMF",
  "KRW",
  "MGA",
  "PYG",
  "RWF",
  "UGX",
  "VND",
  "VUV",
  "XAF",
  "XOF",
  "XPF",
])

const THREE_DECIMAL_CURRENCIES = new Set([
  "BHD",
  "IQD",
  "JOD",
  "KWD",
  "OMR",
  "TND",
])

function getCurrencyMultiplier(currency: string): number {
  const code = currency.toUpperCase()
  if (ZERO_DECIMAL_CURRENCIES.has(code)) {
    return 1
  }
  if (THREE_DECIMAL_CURRENCIES.has(code)) {
    return 1000
  }
  return 100
}

function toSmallestUnit(amount: BigNumberInput, currency: string): number {
  const multiplier = getCurrencyMultiplier(currency)
  const scaled = new BigNumber(MathBN.mult(amount, multiplier)).numeric
  return Math.round(scaled)
}

function fromSmallestUnit(amount: number, currency: string): number {
  const multiplier = getCurrencyMultiplier(currency)
  return new BigNumber(MathBN.div(amount, multiplier)).numeric
}

function verifyHmacHex(
  payload: string | Buffer,
  secret: string,
  providedSignature: string
): boolean {
  const expected = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex")
  const expectedBuf = Buffer.from(expected, "utf8")
  const providedBuf = Buffer.from(providedSignature, "utf8")
  if (expectedBuf.length !== providedBuf.length) {
    return false
  }
  return crypto.timingSafeEqual(expectedBuf, providedBuf)
}

function toMedusaRazorpayError(err: unknown, action: string): MedusaError {
  if (err instanceof MedusaError) {
    return err
  }

  const raw = err as {
    statusCode?: number
    message?: string
    error?: { code?: string; description?: string }
  }

  const detail =
    raw?.error?.description ||
    raw?.message ||
    "Unexpected response from Razorpay API."

  const type =
    raw?.statusCode === 401
      ? MedusaError.Types.UNAUTHORIZED
      : raw?.statusCode && raw.statusCode >= 400 && raw.statusCode < 500
        ? MedusaError.Types.INVALID_DATA
        : MedusaError.Types.UNEXPECTED_STATE

  return new MedusaError(type, `Razorpay ${action} failed: ${detail}`)
}

/**
 * Medusa v2 Payment Provider for Razorpay (UPI, Cards, NetBanking, Wallets).
 * Registers as `pp_razorpay_razorpay`.
 */
class RazorpayProviderService extends AbstractPaymentProvider<RazorpayOptions> {
  static identifier = "razorpay"

  protected logger_: Logger
  protected options_: RazorpayOptions
  protected client_: Razorpay | null = null
  private static warnedUnconfigured = false

  static validateOptions(options: Record<string, unknown>): void {
    const keyId = options.keyId as string | undefined
    const keySecret = options.keySecret as string | undefined
    if ((!keyId || !keySecret) && !RazorpayProviderService.warnedUnconfigured) {
      RazorpayProviderService.warnedUnconfigured = true
      console.warn(
        "Razorpay provider registered without RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET. Live Razorpay checkout calls will fail until credentials are configured."
      )
    }
  }

  constructor(container: InjectedDependencies, options: RazorpayOptions) {
    super(container, options)
    this.logger_ = container.logger
    this.options_ = options

    if (options.keyId && options.keySecret) {
      this.client_ = new Razorpay({
        key_id: options.keyId,
        key_secret: options.keySecret,
      })
    }
  }

  protected getClient(): Razorpay {
    if (!this.client_ || !this.options_.keyId || !this.options_.keySecret) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Razorpay credentials (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are not configured."
      )
    }
    return this.client_
  }

  protected computeChargeSplit(amount: BigNumberInput) {
    const totalOrderAmount = new BigNumber(amount).numeric
    const pct = this.options_.partialCodPercentage

    if (typeof pct === "number" && pct > 0 && pct < 100) {
      const depositAmount = Math.ceil((totalOrderAmount * pct) / 100)
      const codBalanceDue = Math.max(0, totalOrderAmount - depositAmount)
      return {
        isPartialCod: true as const,
        depositPercentage: pct,
        totalOrderAmount,
        depositAmount,
        codBalanceDue,
      }
    }

    return {
      isPartialCod: false as const,
      depositPercentage: 100,
      totalOrderAmount,
      depositAmount: totalOrderAmount,
      codBalanceDue: 0,
    }
  }

  protected async callRazorpay<T>(
    action: string,
    fn: () => Promise<T>
  ): Promise<T> {
    try {
      return await fn()
    } catch (err) {
      const medusaErr = toMedusaRazorpayError(err, action)
      this.logger_.error(medusaErr.message)
      throw medusaErr
    }
  }

  async initiatePayment({
    amount,
    currency_code,
    data,
  }: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    const client = this.getClient()
    const currency = currency_code.toUpperCase()
    const split = this.computeChargeSplit(amount)

    if (split.isPartialCod && currency !== "INR") {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Partial COD is currently available only for India (INR) orders."
      )
    }

    const amountSubunits = toSmallestUnit(split.depositAmount, currency)
    const sessionId =
      typeof data?.session_id === "string" ? data.session_id : undefined

    const order = await this.callRazorpay("order creation", () =>
      client.orders.create({
        amount: amountSubunits,
        currency,
        receipt: (sessionId ?? `ym_${Date.now()}`).slice(0, 40),
        payment_capture: this.options_.autoCapture ?? true,
        notes: {
          ...(sessionId ? { session_id: sessionId } : {}),
          payment_mode: split.isPartialCod ? "partial_cod" : "prepaid",
        },
      })
    )

    return {
      id: order.id,
      status: PaymentSessionStatus.PENDING,
      data: {
        id: order.id,
        amount: Number(order.amount),
        currency: order.currency,
        status: order.status,
        session_id: sessionId,
        key_id: this.options_.keyId,
        ...(split.isPartialCod
          ? {
              payment_mode: "partial_cod",
              deposit_percentage: split.depositPercentage,
              total_order_amount: split.totalOrderAmount,
              deposit_amount: split.depositAmount,
              cod_balance_due: split.codBalanceDue,
            }
          : {
              payment_mode: "prepaid",
            }),
      },
    }
  }

  async updatePayment({
    data,
    currency_code,
    amount,
  }: UpdatePaymentInput): Promise<UpdatePaymentOutput> {
    const currency = currency_code.toUpperCase()
    const split = this.computeChargeSplit(amount)

    if (split.isPartialCod && currency !== "INR") {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Partial COD is currently available only for India (INR) orders."
      )
    }

    const amountSubunits = toSmallestUnit(split.depositAmount, currency)

    if (
      data?.id &&
      Number(data.amount) === amountSubunits &&
      String(data.currency ?? "").toUpperCase() === currency
    ) {
      return {
        status: PaymentSessionStatus.PENDING,
        data,
      }
    }

    const client = this.getClient()
    const sessionId =
      typeof data?.session_id === "string" ? data.session_id : undefined

    const order = await this.callRazorpay("order update", () =>
      client.orders.create({
        amount: amountSubunits,
        currency,
        receipt: (sessionId ?? `ym_${Date.now()}`).slice(0, 40),
        payment_capture: this.options_.autoCapture ?? true,
        notes: {
          ...(sessionId ? { session_id: sessionId } : {}),
          payment_mode: split.isPartialCod ? "partial_cod" : "prepaid",
        },
      })
    )

    return {
      status: PaymentSessionStatus.PENDING,
      data: {
        ...(data ?? {}),
        id: order.id,
        amount: Number(order.amount),
        currency: order.currency,
        status: order.status,
        session_id: sessionId,
        key_id: this.options_.keyId,
        ...(split.isPartialCod
          ? {
              payment_mode: "partial_cod",
              deposit_percentage: split.depositPercentage,
              total_order_amount: split.totalOrderAmount,
              deposit_amount: split.depositAmount,
              cod_balance_due: split.codBalanceDue,
            }
          : {
              payment_mode: "prepaid",
            }),
      },
    }
  }

  async authorizePayment({
    data,
  }: AuthorizePaymentInput): Promise<AuthorizePaymentOutput> {
    const client = this.getClient()
    const orderId = typeof data?.id === "string" ? data.id : undefined

    if (!orderId) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Razorpay order ID is missing from payment session."
      )
    }

    const clientData = (data?.client ?? {}) as RazorpayClientData
    const paymentId = clientData.razorpay_payment_id
    const signature = clientData.razorpay_signature
    const clientOrderId = clientData.razorpay_order_id

    if (paymentId && signature) {
      if (clientOrderId && clientOrderId !== orderId) {
        throw new MedusaError(
          MedusaError.Types.UNAUTHORIZED,
          "Razorpay order ID mismatch during payment verification."
        )
      }

      const valid = verifyHmacHex(
        `${orderId}|${paymentId}`,
        this.options_.keySecret!,
        signature
      )

      if (!valid) {
        throw new MedusaError(
          MedusaError.Types.UNAUTHORIZED,
          "Invalid Razorpay payment signature."
        )
      }

      const payment = await this.callRazorpay("payment verification", () =>
        client.payments.fetch(paymentId)
      )
      if (payment.order_id !== orderId) {
        throw new MedusaError(
          MedusaError.Types.UNAUTHORIZED,
          "Razorpay payment does not belong to the initiated order."
        )
      }

      const status =
        payment.status === "captured"
          ? PaymentSessionStatus.CAPTURED
          : payment.status === "authorized"
            ? PaymentSessionStatus.AUTHORIZED
            : payment.status === "failed"
              ? PaymentSessionStatus.ERROR
              : PaymentSessionStatus.PENDING

      return {
        status,
        data: {
          ...data,
          payment_id: payment.id,
          payment_status: payment.status,
          method: payment.method,
        },
      }
    }

    // Fallback check against Razorpay Orders API (e.g. webhook-driven completion)
    const orderPayments = await this.callRazorpay("order payment lookup", () =>
      client.orders.fetchPayments(orderId)
    )
    const settled = orderPayments.items?.find(
      (item) => item.status === "captured" || item.status === "authorized"
    )

    if (settled) {
      return {
        status:
          settled.status === "captured"
            ? PaymentSessionStatus.CAPTURED
            : PaymentSessionStatus.AUTHORIZED,
        data: {
          ...data,
          payment_id: settled.id,
          payment_status: settled.status,
          method: settled.method,
        },
      }
    }

    return {
      status: PaymentSessionStatus.ERROR,
      data: {
        ...data,
        error: "Razorpay payment has not been completed or verified.",
      },
    }
  }

  async capturePayment({
    data,
  }: CapturePaymentInput): Promise<CapturePaymentOutput> {
    const client = this.getClient()
    const paymentId =
      typeof data?.payment_id === "string" ? data.payment_id : undefined

    if (!paymentId) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Razorpay payment_id is missing for capture."
      )
    }

    const existing = await this.callRazorpay("payment fetch", () =>
      client.payments.fetch(paymentId)
    )
    if (existing.status === "captured") {
      return {
        data: {
          ...data,
          payment_status: existing.status,
        },
      }
    }

    const captured = await this.callRazorpay("payment capture", () =>
      client.payments.capture(
        paymentId,
        Number(existing.amount),
        existing.currency
      )
    )

    return {
      data: {
        ...data,
        payment_status: captured.status,
      },
    }
  }

  async refundPayment({
    amount,
    data,
  }: RefundPaymentInput): Promise<RefundPaymentOutput> {
    const client = this.getClient()
    const paymentId =
      typeof data?.payment_id === "string" ? data.payment_id : undefined

    if (!paymentId) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Razorpay payment_id is missing for refund."
      )
    }

    const currency = String(data?.currency ?? "INR").toUpperCase()
    const requestedSubunits = toSmallestUnit(amount, currency)
    const maxRefundableSubunits =
      data?.payment_mode === "partial_cod" && typeof data?.amount === "number"
        ? Math.min(requestedSubunits, Number(data.amount))
        : requestedSubunits

    const refund = await this.callRazorpay("payment refund", () =>
      client.payments.refund(paymentId, {
        amount: maxRefundableSubunits,
      })
    )

    return {
      data: {
        ...data,
        last_refund_id: refund.id,
      },
    }
  }

  async cancelPayment({
    data,
  }: CancelPaymentInput): Promise<CancelPaymentOutput> {
    return {
      data: {
        ...(data ?? {}),
        canceled: true,
      },
    }
  }

  async deletePayment({
    data,
  }: DeletePaymentInput): Promise<DeletePaymentOutput> {
    return {
      data: data ?? {},
    }
  }

  async retrievePayment({
    data,
  }: RetrievePaymentInput): Promise<RetrievePaymentOutput> {
    const client = this.getClient()
    const paymentId =
      typeof data?.payment_id === "string" ? data.payment_id : undefined
    const orderId = typeof data?.id === "string" ? data.id : undefined

    if (paymentId) {
      const payment = await this.callRazorpay("payment retrieval", () =>
        client.payments.fetch(paymentId)
      )
      return { data: payment as unknown as Record<string, unknown> }
    }

    if (orderId) {
      const order = await this.callRazorpay("order retrieval", () =>
        client.orders.fetch(orderId)
      )
      return { data: order as unknown as Record<string, unknown> }
    }

    return { data: data ?? {} }
  }

  async getPaymentStatus({
    data,
  }: GetPaymentStatusInput): Promise<GetPaymentStatusOutput> {
    const client = this.getClient()
    const paymentId =
      typeof data?.payment_id === "string" ? data.payment_id : undefined
    const orderId = typeof data?.id === "string" ? data.id : undefined

    if (paymentId) {
      const payment = await this.callRazorpay("payment status fetch", () =>
        client.payments.fetch(paymentId)
      )
      if (payment.status === "captured") {
        return { status: PaymentSessionStatus.CAPTURED, data }
      }
      if (payment.status === "authorized") {
        return { status: PaymentSessionStatus.AUTHORIZED, data }
      }
      if (payment.status === "failed") {
        return { status: PaymentSessionStatus.ERROR, data }
      }
      return { status: PaymentSessionStatus.PENDING, data }
    }

    if (orderId) {
      const order = await this.callRazorpay("order status fetch", () =>
        client.orders.fetch(orderId)
      )
      if (order.status === "paid") {
        return { status: PaymentSessionStatus.CAPTURED, data }
      }
      return { status: PaymentSessionStatus.PENDING, data }
    }

    return { status: PaymentSessionStatus.PENDING, data }
  }

  async getWebhookActionAndData(
    payload: ProviderWebhookPayload["payload"]
  ): Promise<WebhookActionResult> {
    const { data, rawData, headers } = payload
    const webhookSecret = this.options_.webhookSecret
    const signatureHeader = headers["x-razorpay-signature"]
    const signature = Array.isArray(signatureHeader)
      ? signatureHeader[0]
      : signatureHeader

    if (!webhookSecret || !signature) {
      this.logger_.warn(
        "Razorpay webhook ignored: missing RAZORPAY_WEBHOOK_SECRET or x-razorpay-signature."
      )
      return { action: PaymentActions.NOT_SUPPORTED }
    }

    const rawBody =
      typeof rawData === "string" || Buffer.isBuffer(rawData)
        ? rawData
        : JSON.stringify(data)

    if (!verifyHmacHex(rawBody, webhookSecret, signature)) {
      throw new MedusaError(
        MedusaError.Types.UNAUTHORIZED,
        "Invalid Razorpay webhook signature."
      )
    }

    const eventName = typeof data?.event === "string" ? data.event : ""
    const payloadObj = data?.payload as
      | {
          payment?: { entity?: RazorpayWebhookEntity }
          order?: { entity?: RazorpayWebhookEntity }
        }
      | undefined
    const paymentEntity = payloadObj?.payment?.entity
    const orderEntity = payloadObj?.order?.entity
    const entity = paymentEntity ?? orderEntity

    const sessionId =
      typeof entity?.notes?.session_id === "string"
        ? entity.notes.session_id
        : typeof orderEntity?.notes?.session_id === "string"
          ? orderEntity.notes.session_id
          : undefined

    if (!sessionId || typeof entity?.amount !== "number") {
      return { action: PaymentActions.NOT_SUPPORTED }
    }

    const currency = String(entity.currency ?? "INR").toUpperCase()
    const majorAmount = new BigNumber(
      fromSmallestUnit(entity.amount, currency)
    )

    switch (eventName) {
      case "payment.authorized":
        return {
          action: PaymentActions.AUTHORIZED,
          data: {
            session_id: sessionId,
            amount: majorAmount,
          },
        }
      case "payment.captured":
      case "order.paid":
        return {
          action: PaymentActions.SUCCESSFUL,
          data: {
            session_id: sessionId,
            amount: majorAmount,
          },
        }
      case "payment.failed":
        return {
          action: PaymentActions.FAILED,
          data: {
            session_id: sessionId,
            amount: majorAmount,
          },
        }
      default:
        return { action: PaymentActions.NOT_SUPPORTED }
    }
  }
}

export default RazorpayProviderService
