import bwipjs from "bwip-js"

export type LabelPayment = {
  provider_id?: string | null
  amount?: number | null
  captured_at?: string | Date | null
  data?: Record<string, unknown> | null
}

export type LabelFulfillment = {
  id: string
  provider_id?: string | null
  data?: Record<string, unknown> | null
  labels?: Array<{
    tracking_number?: string | null
    tracking_url?: string | null
    label_url?: string | null
  }> | null
}

export type LabelItem = {
  id: string
  title?: string | null
  variant_title?: string | null
  variant_sku?: string | null
  quantity?: number | null
}

export type LabelOrder = {
  id: string
  display_id?: number | null
  created_at?: string | Date | null
  currency_code?: string | null
  email?: string | null
  total?: number | null
  shipping_total?: number | null
  metadata?: Record<string, unknown> | null
  shipping_address?: {
    first_name?: string | null
    last_name?: string | null
    company?: string | null
    address_1?: string | null
    address_2?: string | null
    city?: string | null
    province?: string | null
    postal_code?: string | null
    country_code?: string | null
    phone?: string | null
  } | null
  shipping_methods?: Array<{ name?: string | null }> | null
  items?: LabelItem[] | null
  payment_collections?: Array<{
    payments?: LabelPayment[] | null
  }> | null
  fulfillments?: LabelFulfillment[] | null
}

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export function formatLabelMoney(amount: number, currencyCode: string): string {
  const code = (currencyCode || "INR").toUpperCase()
  const locale = code === "INR" ? "en-IN" : "en-US"
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: code,
      maximumFractionDigits: code === "INR" ? 0 : 2,
    }).format(amount)
  } catch {
    return `${code} ${amount.toFixed(2)}`
  }
}

export function generateCode128Svg(text: string): string {
  const payload = text.trim() || "YM-ORDER"
  const rawSvg = bwipjs.toSVG({
    bcid: "code128",
    text: payload,
    scale: 2,
    height: 11,
    includetext: false,
    paddingwidth: 10,
    paddingheight: 2,
  })
  return rawSvg.replace(
    "<svg ",
    '<svg style="width:100%;height:44px;display:block;" '
  )
}

export function extractShiprocketInfo(order: LabelOrder): {
  dispatchMode: "manual" | "shiprocket" | "local"
  shipmentId: number | null
  shiprocketOrderId: number | null
  awbCode: string | null
  courierName: string | null
  trackingUrl: string | null
  labelUrl: string | null
} {
  const meta = order.metadata ?? {}
  const metaDispatchMode =
    meta.dispatch_mode === "manual" ? "manual" : undefined
  const metaCourier =
    typeof meta.courier_name === "string" && meta.courier_name.trim()
      ? meta.courier_name.trim()
      : null
  const metaAwb =
    typeof meta.awb_code === "string" && meta.awb_code.trim()
      ? meta.awb_code.trim()
      : null
  const metaTrackingUrl =
    typeof meta.tracking_url === "string" && meta.tracking_url.trim()
      ? meta.tracking_url.trim()
      : null

  for (const f of order.fulfillments ?? []) {
    const data = f.data ?? {}
    const labelWithUrl = (f.labels ?? []).find((l) => Boolean(l?.label_url))
    const labelWithAwb = (f.labels ?? []).find((l) => Boolean(l?.tracking_number))

    const shipmentIdRaw = data.shipment_id
    const shipmentId =
      typeof shipmentIdRaw === "number"
        ? shipmentIdRaw
        : Number(shipmentIdRaw) || null

    const srOrderIdRaw = data.shiprocket_order_id
    const shiprocketOrderId =
      typeof srOrderIdRaw === "number"
        ? srOrderIdRaw
        : Number(srOrderIdRaw) || null

    const fulfillmentAwb =
      (typeof data.awb_code === "string" ? data.awb_code : null) ||
      labelWithAwb?.tracking_number ||
      null

    const fulfillmentCourier =
      typeof data.courier_name === "string" ? data.courier_name : null

    const fulfillmentTrackingUrl =
      (typeof data.tracking_url === "string" ? data.tracking_url : null) ||
      labelWithAwb?.tracking_url ||
      null

    const labelUrl =
      (typeof data.label_url === "string" ? data.label_url : null) ||
      labelWithUrl?.label_url ||
      null

    const isManualOverride =
      metaDispatchMode === "manual" || data.dispatch_mode === "manual"

    if (
      shipmentId ||
      shiprocketOrderId ||
      fulfillmentAwb ||
      labelUrl ||
      isManualOverride
    ) {
      return {
        dispatchMode: isManualOverride
          ? "manual"
          : shipmentId || shiprocketOrderId || labelUrl
            ? "shiprocket"
            : "local",
        shipmentId,
        shiprocketOrderId,
        awbCode: isManualOverride
          ? metaAwb || fulfillmentAwb
          : fulfillmentAwb || metaAwb,
        courierName: isManualOverride
          ? metaCourier || fulfillmentCourier
          : fulfillmentCourier || metaCourier,
        trackingUrl: metaTrackingUrl || fulfillmentTrackingUrl,
        labelUrl,
      }
    }
  }

  return {
    dispatchMode: metaDispatchMode ?? "local",
    shipmentId: null,
    shiprocketOrderId: null,
    awbCode: metaAwb,
    courierName: metaCourier,
    trackingUrl: metaTrackingUrl,
    labelUrl: null,
  }
}

export function resolveOrderPaymentBanner(
  order: LabelOrder,
  totalAmount: number,
  currencyCode: string
) {
  const payment = order.payment_collections?.[0]?.payments?.[0]
  const data = payment?.data ?? {}
  const isPartial =
    payment?.provider_id === "pp_razorpay_partial_cod" ||
    data.payment_mode === "partial_cod"

  if (isPartial) {
    const depositAmount =
      typeof data.deposit_amount === "number"
        ? data.deposit_amount
        : Math.ceil(totalAmount * 0.1)
    const codBalance =
      typeof data.cod_balance_due === "number"
        ? data.cod_balance_due
        : Math.max(0, totalAmount - depositAmount)

    return {
      mode: "partial_cod" as const,
      badge: "Partial COD (10%)",
      headline: `PARTIAL COD — COLLECT ${formatLabelMoney(codBalance, currencyCode)} ON DELIVERY`,
      subline: `10% Online Deposit Paid: ${formatLabelMoney(depositAmount, currencyCode)} • Order Total: ${formatLabelMoney(totalAmount, currencyCode)}`,
      isCodCollection: true,
      codBalanceDue: codBalance,
      depositAmount,
    }
  }

  if (payment?.provider_id === "pp_system_default" && !payment?.captured_at) {
    return {
      mode: "cod" as const,
      badge: "COD / Manual",
      headline: `COD / MANUAL — VERIFY COLLECTION (${formatLabelMoney(totalAmount, currencyCode)})`,
      subline: "Payment Provider: Manual / Pay on Delivery",
      isCodCollection: true,
      codBalanceDue: totalAmount,
      depositAmount: 0,
    }
  }

  return {
    mode: "prepaid" as const,
    badge: "Prepaid",
    headline: "PREPAID — DO NOT COLLECT CASH",
    subline: `Paid Online: ${formatLabelMoney(totalAmount, currencyCode)}`,
    isCodCollection: false,
    codBalanceDue: 0,
    depositAmount: totalAmount,
  }
}

function renderLabelSheetMarkup(
  order: LabelOrder,
  isLast: boolean
): string {
  const currencyCode = String(order.currency_code ?? "inr").toUpperCase()
  const totalAmount = Number(order.total ?? 0)
  const displayNumber = order.display_id ? `#${order.display_id}` : order.id
  const dispatch = extractShiprocketInfo(order)
  const barcodeValue =
    dispatch.awbCode ||
    (order.display_id ? `YM-${order.display_id}` : order.id.slice(0, 18))

  const createdDate = order.created_at
    ? new Date(order.created_at).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : ""

  const paymentSummary = resolveOrderPaymentBanner(
    order,
    totalAmount,
    currencyCode
  )
  const addr = order.shipping_address
  const recipientName =
    [addr?.first_name, addr?.last_name].filter(Boolean).join(" ") ||
    "Recipient"
  const courierLabel =
    dispatch.courierName ||
    order.shipping_methods?.[0]?.name ||
    "Standard Delivery"
  const shippingMethod = order.shipping_methods?.[0]?.name || "Standard Delivery"
  const items = order.items ?? []
  const totalQty = items.reduce(
    (sum, item) => sum + Number(item.quantity ?? 1),
    0
  )

  const itemRowsHtml = items
    .map(
      (item) => `
        <tr>
          <td class="sku">${escapeHtml(item.variant_sku || "—")}</td>
          <td class="title">
            <div class="item-name">${escapeHtml(item.title || "Item")}</div>
            ${
              item.variant_title
                ? `<div class="item-var">${escapeHtml(item.variant_title)}</div>`
                : ""
            }
          </td>
          <td class="qty">${escapeHtml(item.quantity ?? 1)}</td>
        </tr>`
    )
    .join("")

  return `
  <main class="label-sheet${isLast ? "" : " page-break"}">
    <header class="header">
      <div>
        <div class="brand">Y&amp;M STORE</div>
        <div class="brand-sub">Clothing &amp; Jewellery</div>
      </div>
      <div class="order-meta">
        <div class="order-num">${escapeHtml(displayNumber)}</div>
        <div>${escapeHtml(createdDate)}</div>
        <div>${escapeHtml(shippingMethod)}</div>
      </div>
    </header>

    <section class="barcode-box">
      <div class="courier-header">
        <span>Courier: <strong>${escapeHtml(courierLabel)}</strong></span>
        <span>AWB / Docket: <strong>${escapeHtml(barcodeValue)}</strong></span>
      </div>
      ${generateCode128Svg(barcodeValue)}
      <div class="barcode-caption">CODE 128: ${escapeHtml(barcodeValue)}${dispatch.awbCode ? "" : ` &bull; ${escapeHtml(order.id)}`}</div>
    </section>

    <section class="payment-banner ${paymentSummary.isCodCollection ? "cod" : "prepaid"}">
      <div class="payment-headline">${escapeHtml(paymentSummary.headline)}</div>
      <div class="payment-subline">${escapeHtml(paymentSummary.subline)}</div>
    </section>

    <section class="addresses">
      <div class="addr-block">
        <div class="section-label">Ship To</div>
        <div class="ship-to-name">${escapeHtml(recipientName)}</div>
        <div class="addr-lines">
          ${addr?.company ? `<div>${escapeHtml(addr.company)}</div>` : ""}
          ${addr?.address_1 ? `<div>${escapeHtml(addr.address_1)}</div>` : ""}
          ${addr?.address_2 ? `<div>${escapeHtml(addr.address_2)}</div>` : ""}
          <div>
            ${escapeHtml([addr?.city, addr?.province].filter(Boolean).join(", "))}
            ${addr?.postal_code ? ` — <span class="pincode">${escapeHtml(addr.postal_code)}</span>` : ""}
          </div>
          <div>${escapeHtml((addr?.country_code || "").toUpperCase())} ${addr?.phone ? `&bull; Ph: ${escapeHtml(addr.phone)}` : ""}</div>
        </div>
      </div>

      <div class="addr-block">
        <div class="section-label">Ship From (Return Address)</div>
        <div class="addr-lines">
          <strong>Y&amp;M Studio — Mumbai</strong>, Kala Ghoda, Fort, Mumbai, MH — 400001, IN
        </div>
      </div>
    </section>

    <section class="items-wrap">
      <table>
        <thead>
          <tr>
            <th>SKU</th>
            <th>Item</th>
            <th class="qty">Qty</th>
          </tr>
        </thead>
        <tbody>
          ${itemRowsHtml || '<tr><td colspan="3">No items recorded</td></tr>'}
        </tbody>
      </table>
    </section>

    <footer class="footer">
      <span>Total Units: <strong>${escapeHtml(totalQty)}</strong></span>
      <span>Order Total: <strong>${escapeHtml(formatLabelMoney(totalAmount, currencyCode))}</strong></span>
    </footer>
  </main>`
}

export function renderShippingLabelsHtml(
  orders: LabelOrder[],
  title = "Shipping Label — Y&M Store"
): string {
  const sheets = orders
    .map((order, idx) => renderLabelSheetMarkup(order, idx === orders.length - 1))
    .join("\n")

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page {
      size: 4in 6in;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background: #f4f4f2;
      color: #111111;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .no-print {
      max-width: 4in;
      margin: 12px auto 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      background: #ffffff;
      border: 1px solid #d8d4cd;
      font-size: 11px;
    }
    .no-print button {
      background: #112b46;
      color: #ffffff;
      border: 0;
      padding: 7px 12px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      cursor: pointer;
    }
    .label-sheet {
      width: 4in;
      min-height: 6in;
      margin: 10px auto;
      background: #ffffff;
      border: 1.5px solid #111111;
      padding: 0.16in;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 7px;
    }
    .page-break {
      page-break-after: always;
      break-after: page;
    }
    @media print {
      body {
        background: #ffffff;
      }
      .no-print {
        display: none !important;
      }
      .label-sheet {
        margin: 0;
        border: 0;
        width: 4in;
        min-height: 6in;
      }
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #111111;
      padding-bottom: 6px;
    }
    .brand {
      font-size: 16px;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }
    .brand-sub {
      font-size: 9px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #444444;
      margin-top: 2px;
    }
    .order-meta {
      text-align: right;
      font-size: 10px;
      line-height: 1.35;
    }
    .order-num {
      font-size: 15px;
      font-weight: 800;
    }
    .barcode-box {
      border: 1px solid #111111;
      padding: 5px 8px 4px;
      text-align: center;
      background: #ffffff;
    }
    .courier-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
      font-size: 9px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      border-bottom: 1px solid #d4d4d4;
      padding-bottom: 3px;
      margin-bottom: 4px;
      text-align: left;
    }
    .barcode-caption {
      margin-top: 3px;
      font-size: 9px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      letter-spacing: 0.08em;
    }
    .payment-banner {
      border: 2px solid #111111;
      padding: 7px 9px;
    }
    .payment-banner.cod {
      background: #111111;
      color: #ffffff;
    }
    .payment-banner.prepaid {
      background: #ffffff;
      color: #111111;
    }
    .payment-headline {
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      line-height: 1.25;
    }
    .payment-subline {
      font-size: 9.5px;
      margin-top: 3px;
      opacity: 0.92;
    }
    .addresses {
      display: grid;
      grid-template-columns: 1fr;
      gap: 6px;
    }
    .addr-block {
      border: 1px solid #111111;
      padding: 6px 8px;
    }
    .section-label {
      font-size: 8.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: #333333;
      margin-bottom: 2px;
    }
    .ship-to-name {
      font-size: 13px;
      font-weight: 800;
      margin-bottom: 2px;
    }
    .addr-lines {
      font-size: 10px;
      line-height: 1.35;
    }
    .pincode {
      font-weight: 800;
      font-size: 12px;
    }
    .items-wrap {
      border: 1px solid #111111;
      flex: 1;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9.5px;
    }
    th {
      text-align: left;
      font-size: 8.5px;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      padding: 4px 6px;
      border-bottom: 1px solid #111111;
      background: #f3f3f3;
    }
    td {
      padding: 4px 6px;
      border-bottom: 1px solid #e2e2e2;
      vertical-align: top;
    }
    tr:last-child td {
      border-bottom: 0;
    }
    td.sku {
      width: 28%;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 8.5px;
      word-break: break-word;
    }
    td.qty, th.qty {
      width: 12%;
      text-align: right;
      font-weight: 700;
    }
    .item-name {
      font-weight: 600;
    }
    .item-var {
      font-size: 8.5px;
      color: #444444;
    }
    .footer {
      border-top: 1px solid #111111;
      padding-top: 5px;
      display: flex;
      justify-content: space-between;
      font-size: 9px;
      color: #333333;
    }
  </style>
</head>
<body>
  <div class="no-print">
    <span>4&times;6 Thermal / PDF Shipping Label (${orders.length} ${orders.length === 1 ? "label" : "labels"})</span>
    <button type="button" onclick="window.print()">Print Labels</button>
  </div>
  ${sheets}
</body>
</html>`
}
