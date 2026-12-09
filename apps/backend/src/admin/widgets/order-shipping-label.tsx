import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminOrder, DetailWidgetProps } from "@medusajs/framework/types"
import {
  Badge,
  Button,
  Container,
  Heading,
  Input,
  Label,
  Select,
  Text,
} from "@medusajs/ui"
import { useState } from "react"

const COURIER_PRESETS = [
  "Shree Maruti",
  "Shree Tirupati",
  "Shree Anjani",
  "DTDC",
  "Blue Dart",
  "Local / Self Delivery",
  "Custom",
] as const

type DispatchMode = "shiprocket" | "manual"

type PaymentWithData = {
  id: string
  provider_id?: string
  amount?: number
  captured_at?: string | Date | null
  data?: Record<string, unknown> | null
}

type FulfillmentWithDispatch = {
  id: string
  provider_id?: string | null
  data?: Record<string, unknown> | null
  labels?: Array<{
    tracking_number?: string | null
    label_url?: string | null
  }> | null
}

function formatCurrency(amount: number, currencyCode: string): string {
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

function getAdminHeaders(): Record<string, string> {
  const headers: Record<string, string> = {}
  if (typeof window !== "undefined") {
    const storedToken = window.localStorage.getItem("medusa_auth_token")
    if (storedToken) {
      headers.Authorization = `Bearer ${storedToken}`
    }
  }
  return headers
}

const OrderShippingLabelWidget = ({ data }: DetailWidgetProps<AdminOrder>) => {
  const meta = (data.metadata ?? {}) as Record<string, unknown>
  const metaCourier =
    typeof meta.courier_name === "string" ? meta.courier_name : null
  const metaAwb = typeof meta.awb_code === "string" ? meta.awb_code : null
  const isMetaManual = meta.dispatch_mode === "manual"

  const fulfillments = (data.fulfillments ?? []) as unknown as FulfillmentWithDispatch[]
  const trackedFulfillment = fulfillments.find(
    (f) =>
      f.data?.awb_code ||
      f.data?.shipment_id ||
      f.data?.label_url ||
      f.labels?.some((l) => l.tracking_number || l.label_url)
  )
  const fulfillmentAwb =
    (typeof trackedFulfillment?.data?.awb_code === "string"
      ? trackedFulfillment.data.awb_code
      : null) ||
    trackedFulfillment?.labels?.find((l) => l.tracking_number)
      ?.tracking_number ||
    null
  const fulfillmentCourier =
    typeof trackedFulfillment?.data?.courier_name === "string"
      ? trackedFulfillment.data.courier_name
      : null
  const existingLabelUrl =
    (typeof trackedFulfillment?.data?.label_url === "string"
      ? trackedFulfillment.data.label_url
      : null) ||
    trackedFulfillment?.labels?.find((l) => l.label_url)?.label_url ||
    null

  const initialPreset =
    metaCourier &&
    (COURIER_PRESETS as readonly string[]).includes(metaCourier) &&
    metaCourier !== "Custom"
      ? metaCourier
      : metaCourier
        ? "Custom"
        : "Shree Maruti"

  const [mode, setMode] = useState<DispatchMode>(
    isMetaManual ? "manual" : "shiprocket"
  )
  const [courierPreset, setCourierPreset] = useState<string>(initialPreset)
  const [customCourier, setCustomCourier] = useState<string>(
    initialPreset === "Custom" && metaCourier ? metaCourier : ""
  )
  const [awbInput, setAwbInput] = useState<string>(metaAwb ?? "")
  const [savedCourier, setSavedCourier] = useState<string | null>(
    isMetaManual ? metaCourier : fulfillmentCourier
  )
  const [savedAwb, setSavedAwb] = useState<string | null>(
    isMetaManual ? metaAwb : fulfillmentAwb
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const payment = data.payment_collections?.[0]?.payments?.[0] as
    | PaymentWithData
    | undefined
  const paymentData = payment?.data ?? {}
  const currencyCode = (data.currency_code || "INR").toUpperCase()
  const totalAmount = Number(data.total ?? 0)

  const isPartialCod =
    payment?.provider_id === "pp_razorpay_partial_cod" ||
    paymentData.payment_mode === "partial_cod"

  const depositAmount =
    typeof paymentData.deposit_amount === "number"
      ? paymentData.deposit_amount
      : Math.ceil(totalAmount * 0.1)
  const codBalanceDue =
    typeof paymentData.cod_balance_due === "number"
      ? paymentData.cod_balance_due
      : Math.max(0, totalAmount - depositAmount)

  const isManualPending =
    payment?.provider_id === "pp_system_default" && !payment?.captured_at

  const openLabelWindow = async (provider?: "shiprocket" | "local") => {
    const query = provider
      ? `?mode=json&provider=${provider}`
      : "?mode=json"
    const response = await fetch(
      `/admin/orders/${data.id}/shipping-label${query}`,
      {
        method: "GET",
        credentials: "include",
        headers: getAdminHeaders(),
      }
    )

    const payload = (await response.json().catch(() => ({}))) as {
      type?: "pdf_url" | "html"
      label_url?: string
      html?: string
      message?: string
    }

    if (!response.ok) {
      throw new Error(
        payload.message || `Label request failed (${response.status})`
      )
    }

    if (payload.type === "pdf_url" && payload.label_url) {
      const pdfWin = window.open(payload.label_url, "_blank", "noopener")
      if (!pdfWin) {
        throw new Error(
          "Popup was blocked. Please allow popups for this site to print labels."
        )
      }
      return
    }

    if (!payload.html) {
      throw new Error("Empty label response returned.")
    }

    const printWindow = window.open("", "_blank", "width=460,height=720")
    if (!printWindow) {
      throw new Error(
        "Popup was blocked. Please allow popups for this site to print labels."
      )
    }

    printWindow.document.open()
    printWindow.document.write(payload.html)
    printWindow.document.close()
    printWindow.focus()
  }

  const handleShiprocketOrLocalPrint = async (
    provider?: "shiprocket" | "local"
  ) => {
    setLoading(true)
    setError(null)
    setNotice(null)
    try {
      await openLabelWindow(provider)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not generate shipping label."
      )
    } finally {
      setLoading(false)
    }
  }

  const handleManualSaveAndPrint = async () => {
    const resolvedCourier =
      courierPreset === "Custom" ? customCourier.trim() : courierPreset

    if (!resolvedCourier) {
      setError("Please enter a custom courier name.")
      return
    }

    setLoading(true)
    setError(null)
    setNotice(null)

    try {
      const dispatchRes = await fetch(
        `/admin/orders/${data.id}/manual-dispatch`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "content-type": "application/json",
            ...getAdminHeaders(),
          },
          body: JSON.stringify({
            courier_name: resolvedCourier,
            awb_number: awbInput.trim() || undefined,
          }),
        }
      )

      const dispatchPayload = (await dispatchRes.json().catch(() => ({}))) as {
        dispatch?: { courier_name: string; awb_code: string }
        message?: string
      }

      if (!dispatchRes.ok) {
        throw new Error(
          dispatchPayload.message ||
            `Failed to save manual courier (${dispatchRes.status})`
        )
      }

      const assignedCourier =
        dispatchPayload.dispatch?.courier_name ?? resolvedCourier
      const assignedAwb = dispatchPayload.dispatch?.awb_code ?? awbInput.trim()
      setSavedCourier(assignedCourier)
      setSavedAwb(assignedAwb)
      setAwbInput(assignedAwb)
      setNotice(`Saved ${assignedCourier} (${assignedAwb})`)

      await openLabelWindow("local")
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not assign manual courier."
      )
    } finally {
      setLoading(false)
    }
  }

  const defaultDocketHint = data.display_id
    ? `YM-${data.display_id}`
    : data.id.slice(0, 12)

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">Shipping &amp; Dispatch (4&times;6)</Heading>
        <Badge color={isPartialCod || isManualPending ? "orange" : "green"}>
          {isPartialCod
            ? "Partial COD"
            : isManualPending
            ? "Manual / COD"
            : "Prepaid"}
        </Badge>
      </div>

      <div className="px-6 py-4 space-y-3">
        {isPartialCod ? (
          <div className="space-y-1 text-xs text-ui-fg-subtle">
            <Text size="small" weight="plus" className="text-ui-fg-base">
              Collect {formatCurrency(codBalanceDue, currencyCode)} on Delivery
            </Text>
            <Text size="small">
              10% Advance Paid: {formatCurrency(depositAmount, currencyCode)}
            </Text>
          </div>
        ) : isManualPending ? (
          <Text size="small" className="text-ui-fg-subtle">
            Manual payment order ({formatCurrency(totalAmount, currencyCode)}).
            Verify collection status before dispatch.
          </Text>
        ) : (
          <Text size="small" className="text-ui-fg-subtle">
            Prepaid order ({formatCurrency(totalAmount, currencyCode)}). Label
            marks parcel as paid in full.
          </Text>
        )}

        {(savedAwb || savedCourier) && (
          <div className="rounded-md border border-ui-border-base bg-ui-bg-subtle px-3 py-2 text-xs space-y-0.5">
            {savedCourier && (
              <Text size="small" weight="plus">
                Courier: {savedCourier}
              </Text>
            )}
            {savedAwb && <Text size="small">AWB / Docket: {savedAwb}</Text>}
          </div>
        )}

        <div className="grid grid-cols-2 gap-1.5 pt-1">
          <Button
            type="button"
            size="small"
            variant={mode === "shiprocket" ? "primary" : "secondary"}
            onClick={() => setMode("shiprocket")}
          >
            Shiprocket API
          </Button>
          <Button
            type="button"
            size="small"
            variant={mode === "manual" ? "primary" : "secondary"}
            onClick={() => setMode("manual")}
          >
            Local / Own Courier
          </Button>
        </div>

        {mode === "shiprocket" ? (
          <div className="flex flex-col gap-2 pt-1">
            <Button
              size="small"
              variant="secondary"
              className="w-full"
              isLoading={loading}
              onClick={() => void handleShiprocketOrLocalPrint()}
            >
              {existingLabelUrl
                ? "Open Shiprocket Label (4×6 PDF)"
                : "Print 4×6 Code 128 Label"}
            </Button>
            {!existingLabelUrl && (
              <Button
                size="small"
                variant="transparent"
                className="w-full"
                isLoading={loading}
                onClick={() => void handleShiprocketOrLocalPrint("shiprocket")}
              >
                Generate via Shiprocket API
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-2.5 pt-1">
            <div className="space-y-1">
              <Label size="xsmall" weight="plus">
                Courier Partner
              </Label>
              <Select value={courierPreset} onValueChange={setCourierPreset}>
                <Select.Trigger>
                  <Select.Value placeholder="Select courier" />
                </Select.Trigger>
                <Select.Content>
                  {COURIER_PRESETS.map((preset) => (
                    <Select.Item key={preset} value={preset}>
                      {preset}
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select>
            </div>

            {courierPreset === "Custom" && (
              <div className="space-y-1">
                <Label size="xsmall" weight="plus">
                  Custom Courier Name
                </Label>
                <Input
                  size="small"
                  value={customCourier}
                  onChange={(e) => setCustomCourier(e.target.value)}
                  placeholder="Enter courier partner name"
                />
              </div>
            )}

            <div className="space-y-1">
              <Label size="xsmall" weight="plus">
                AWB / Docket No. (Optional)
              </Label>
              <Input
                size="small"
                value={awbInput}
                onChange={(e) => setAwbInput(e.target.value)}
                placeholder={`Blank defaults to ${defaultDocketHint}`}
              />
            </div>

            <Button
              size="small"
              variant="primary"
              className="w-full"
              isLoading={loading}
              onClick={() => void handleManualSaveAndPrint()}
            >
              Save Courier &amp; Print 4&times;6 Label
            </Button>
          </div>
        )}

        {notice && (
          <Text size="small" className="text-ui-fg-interactive">
            {notice}
          </Text>
        )}

        {error && (
          <Text size="small" className="text-ui-fg-error">
            {error}
          </Text>
        )}
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "order.details.side.before",
})

export default OrderShippingLabelWidget
