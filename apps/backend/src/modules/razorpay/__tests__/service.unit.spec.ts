/// <reference types="jest" />
import crypto from "node:crypto"
import { MedusaError, PaymentActions, PaymentSessionStatus } from "@medusajs/framework/utils"
import RazorpayProviderService from "../service"

const createLogger = () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
  log: jest.fn(),
  panic: jest.fn(),
  fatal: jest.fn(),
  setLogLevel: jest.fn(),
  unsetLogLevel: jest.fn(),
  shouldLog: jest.fn(),
  activity: jest.fn(),
  progress: jest.fn(),
  failure: jest.fn(),
  success: jest.fn(),
})

describe("RazorpayProviderService", () => {
  const keySecret = "test_secret_123456"
  const webhookSecret = "whsec_test_123456"

  const buildService = () =>
    new RazorpayProviderService(
      { logger: createLogger() as never },
      {
        keyId: "rzp_test_dummy",
        keySecret,
        webhookSecret,
        autoCapture: true,
      }
    )

  it("wraps raw Razorpay SDK 400 errors into MedusaError", async () => {
    const service = buildService()
    const client = (service as unknown as { client_: { orders: { create: jest.Mock } } }).client_
    client.orders.create = jest.fn().mockRejectedValue({
      statusCode: 400,
      error: { code: "BAD_REQUEST_ERROR", description: "Access Denied" },
    })

    await expect(
      service.initiatePayment({
        amount: 3690,
        currency_code: "inr",
        data: { session_id: "payses_test_1" },
      } as never)
    ).rejects.toMatchObject({
      type: MedusaError.Types.INVALID_DATA,
      message: "Razorpay order creation failed: Access Denied",
    })
  })

  it("rejects tampered payment signature", async () => {
    const service = buildService()

    await expect(
      service.authorizePayment({
        data: {
          id: "order_test_123",
          client: {
            razorpay_order_id: "order_test_123",
            razorpay_payment_id: "pay_test_123",
            razorpay_signature: "0".repeat(64),
          },
        },
      } as never)
    ).rejects.toMatchObject({
      type: MedusaError.Types.UNAUTHORIZED,
      message: "Invalid Razorpay payment signature.",
    })
  })

  it("rejects mismatched razorpay_order_id", async () => {
    const service = buildService()

    await expect(
      service.authorizePayment({
        data: {
          id: "order_test_123",
          client: {
            razorpay_order_id: "order_other_999",
            razorpay_payment_id: "pay_test_123",
            razorpay_signature: "deadbeef",
          },
        },
      } as never)
    ).rejects.toMatchObject({
      type: MedusaError.Types.UNAUTHORIZED,
      message: "Razorpay order ID mismatch during payment verification.",
    })
  })

  it("authorizes valid HMAC-SHA256 signed payment", async () => {
    const service = buildService()
    const orderId = "order_test_123"
    const paymentId = "pay_test_123"
    const signature = crypto
      .createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex")

    const client = (service as unknown as { client_: { payments: { fetch: jest.Mock } } }).client_
    client.payments.fetch = jest.fn().mockResolvedValue({
      id: paymentId,
      order_id: orderId,
      status: "captured",
      method: "upi",
    })

    const res = await service.authorizePayment({
      data: {
        id: orderId,
        client: {
          razorpay_order_id: orderId,
          razorpay_payment_id: paymentId,
          razorpay_signature: signature,
        },
      },
    } as never)

    expect(res.status).toBe(PaymentSessionStatus.CAPTURED)
    expect(res.data?.payment_id).toBe(paymentId)
  })

  it("validates webhook HMAC signature and maps payment.captured", async () => {
    const service = buildService()
    const body = JSON.stringify({
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: "pay_wh_1",
            amount: 369000,
            currency: "INR",
            notes: { session_id: "payses_wh_1" },
          },
        },
      },
    })
    const sig = crypto
      .createHmac("sha256", webhookSecret)
      .update(body)
      .digest("hex")

    await expect(
      service.getWebhookActionAndData({
        data: JSON.parse(body),
        rawData: body,
        headers: { "x-razorpay-signature": "invalid" },
      })
    ).rejects.toMatchObject({
      type: MedusaError.Types.UNAUTHORIZED,
      message: "Invalid Razorpay webhook signature.",
    })

    const result = await service.getWebhookActionAndData({
      data: JSON.parse(body),
      rawData: body,
      headers: { "x-razorpay-signature": sig },
    })

    expect(result.action).toBe(PaymentActions.SUCCESSFUL)
    expect(result.data?.session_id).toBe("payses_wh_1")
    expect(Number(result.data?.amount)).toBe(3690)
  })

  it("calculates 10% Razorpay deposit and 90% COD balance for Partial COD", async () => {
    const partialCodService = new RazorpayProviderService(
      { logger: createLogger() as never },
      {
        keyId: "rzp_test_dummy",
        keySecret,
        webhookSecret,
        autoCapture: true,
        partialCodPercentage: 10,
      }
    )

    const client = (
      partialCodService as unknown as {
        client_: { orders: { create: jest.Mock }; payments: { fetch: jest.Mock } }
      }
    ).client_
    client.orders.create = jest.fn().mockResolvedValue({
      id: "order_pcod_123",
      amount: 36900,
      currency: "INR",
      status: "created",
    })

    const initiated = await partialCodService.initiatePayment({
      amount: 3690,
      currency_code: "inr",
      data: { session_id: "payses_pcod_1" },
    } as never)

    expect(client.orders.create).toHaveBeenCalledWith(
      expect.objectContaining({
        amount: 36900,
        currency: "INR",
      })
    )
    expect(initiated.data).toMatchObject({
      id: "order_pcod_123",
      amount: 36900,
      currency: "INR",
      payment_mode: "partial_cod",
      deposit_percentage: 10,
      total_order_amount: 3690,
      deposit_amount: 369,
      cod_balance_due: 3321,
    })

    await expect(
      partialCodService.initiatePayment({
        amount: 48,
        currency_code: "usd",
        data: { session_id: "payses_pcod_usd" },
      } as never)
    ).rejects.toMatchObject({
      type: MedusaError.Types.INVALID_DATA,
    })

    const sig = crypto
      .createHmac("sha256", keySecret)
      .update("order_pcod_123|pay_pcod_456")
      .digest("hex")
    client.payments.fetch = jest.fn().mockResolvedValue({
      id: "pay_pcod_456",
      order_id: "order_pcod_123",
      status: "captured",
      method: "upi",
    })

    const auth = await partialCodService.authorizePayment({
      data: {
        ...(initiated.data ?? {}),
        client: {
          razorpay_order_id: "order_pcod_123",
          razorpay_payment_id: "pay_pcod_456",
          razorpay_signature: sig,
        },
      },
    } as never)

    expect(auth.status).toBe(PaymentSessionStatus.CAPTURED)
    expect(auth.data).toMatchObject({
      payment_mode: "partial_cod",
      deposit_amount: 369,
      cod_balance_due: 3321,
    })
  })
})
