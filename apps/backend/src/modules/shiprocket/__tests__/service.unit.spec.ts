/// <reference types="jest" />
import {
  generateCode128Svg,
  renderShippingLabelsHtml,
} from "../../../lib/shipping-label"
import ShiprocketFulfillmentService from "../service"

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

describe("ShiprocketFulfillmentService & Code128 Shipping Labels", () => {
  const originalFetch = global.fetch

  afterEach(() => {
    global.fetch = originalFetch
  })

  it("creates COD adhoc order with 90% balance for pp_razorpay_partial_cod", async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ token: "sr_jwt_token_test" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ order_id: 901234, shipment_id: 805678 }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          response: {
            data: { awb_code: "AWB123456789", courier_name: "Delhivery" },
          },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          label_url: "https://shiprocket.co/labels/sample-4x6.pdf",
        }),
      })

    global.fetch = fetchMock as unknown as typeof fetch

    const service = new ShiprocketFulfillmentService(
      { logger: createLogger() as never },
      {
        email: "shiprocket-test@ym-store.com",
        password: "secret",
        pickupLocation: "Mumbai Studio",
      }
    )

    const result = await service.createFulfillment(
      {},
      [{ title: "Ivory Linen Relaxed Shirt", sku: "YM-SHIRT-NVY-L", quantity: 1 }],
      {
        id: "order_1",
        display_id: 3,
        email: "customer@example.com",
        total: 3690,
        shipping_address: {
          first_name: "Rohit",
          last_name: "Mehta",
          address_1: "10 Marine Drive",
          city: "Mumbai",
          province: "MH",
          postal_code: "400020",
          country_code: "in",
          phone: "9876543210",
        },
        payment_collections: [
          {
            payments: [
              {
                provider_id: "pp_razorpay_partial_cod",
                amount: 3690,
                data: {
                  payment_mode: "partial_cod",
                  deposit_amount: 369,
                  cod_balance_due: 3321,
                },
              },
            ],
          },
        ],
      } as never,
      { id: "ful_1" }
    )

    const createOrderBody = JSON.parse(fetchMock.mock.calls[1][1].body as string)
    expect(createOrderBody.payment_method).toBe("COD")
    expect(createOrderBody.sub_total).toBe(3321)
    expect(createOrderBody.pickup_location).toBe("Mumbai Studio")

    expect(result.data).toMatchObject({
      shiprocket_order_id: 901234,
      shipment_id: 805678,
      awb_code: "AWB123456789",
      courier_name: "Delhivery",
      label_url: "https://shiprocket.co/labels/sample-4x6.pdf",
      cod_balance_due: 3321,
    })
    expect(result.labels?.[0]?.tracking_number).toBe("AWB123456789")
  })

  it("renders valid scannable Code 128 SVG and multi-page 4x6 bulk HTML", () => {
    const svg = generateCode128Svg("YM-3")
    expect(svg).toContain("<svg")
    expect(svg).toContain("<path")

    const html = renderShippingLabelsHtml([
      {
        id: "order_1",
        display_id: 3,
        total: 3690,
        currency_code: "inr",
        metadata: {
          dispatch_mode: "manual",
          courier_name: "Shree Maruti",
          awb_code: "SM123456789",
        },
        items: [{ id: "item_1", title: "Linen Shirt", variant_sku: "YM-1", quantity: 1 }],
        payment_collections: [
          {
            payments: [
              {
                provider_id: "pp_razorpay_partial_cod",
                data: { payment_mode: "partial_cod", deposit_amount: 369, cod_balance_due: 3321 },
              },
            ],
          },
        ],
      },
      {
        id: "order_2",
        display_id: 4,
        total: 1500,
        currency_code: "inr",
        items: [{ id: "item_2", title: "Signet Ring", variant_sku: "YM-2", quantity: 1 }],
      },
    ])

    expect(html).toContain("@page")
    expect(html).toContain("size: 4in 6in")
    expect(html).toContain("page-break-after: always")
    expect(html).toContain("PARTIAL COD — COLLECT ₹3,321 ON DELIVERY")
    expect(html).toContain("PREPAID — DO NOT COLLECT CASH")
    expect(html).toContain("Shree Maruti")
    expect(html).toContain("CODE 128: SM123456789")
    expect(html).toContain("CODE 128: YM-4")
  })
})
