import { defineRouteConfig } from "@medusajs/admin-sdk"
import {
  Badge,
  Button,
  Checkbox,
  Container,
  Heading,
  Input,
  Select,
  Table,
  Text,
} from "@medusajs/ui"
import { useCallback, useEffect, useState } from "react"

const COURIER_PRESETS = [
  "Shree Maruti",
  "Shree Tirupati",
  "Shree Anjani",
  "DTDC",
  "Blue Dart",
  "Local / Self Delivery",
  "Custom",
] as const

type AdminOrderRow = {
  id: string
  display_id?: number | null
  created_at?: string | null
  email?: string | null
  currency_code?: string | null
  total?: number | null
  metadata?: Record<string, unknown> | null
  shipping_address?: {
    first_name?: string | null
    last_name?: string | null
    city?: string | null
  } | null
  payment_collections?: Array<{
    payments?: Array<{
      provider_id?: string | null
      captured_at?: string | null
      data?: Record<string, unknown> | null
    }> | null
  }> | null
  fulfillments?: Array<{
    id: string
    data?: Record<string, unknown> | null
    labels?: Array<{
      tracking_number?: string | null
      label_url?: string | null
    }> | null
  }> | null
}

function getAdminHeaders(): Record<string, string> {
  const headers: Record<string, string> = {}
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("medusa_auth_token")
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  }
  return headers
}

function formatMoney(amount: number, currencyCode: string): string {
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

function getPaymentBadge(order: AdminOrderRow): {
  label: string
  color: "green" | "orange" | "grey"
} {
  const payment = order.payment_collections?.[0]?.payments?.[0]
  if (
    payment?.provider_id === "pp_razorpay_partial_cod" ||
    payment?.data?.payment_mode === "partial_cod"
  ) {
    return { label: "Partial COD 10%", color: "orange" }
  }
  if (payment?.provider_id === "pp_system_default" && !payment?.captured_at) {
    return { label: "COD", color: "orange" }
  }
  return { label: "Prepaid", color: "green" }
}

function getShipmentMeta(order: AdminOrderRow) {
  const meta = order.metadata ?? {}
  const metaCourier =
    typeof meta.courier_name === "string" ? meta.courier_name : null
  const metaAwb = typeof meta.awb_code === "string" ? meta.awb_code : null

  if (meta.dispatch_mode === "manual" && (metaCourier || metaAwb)) {
    return { awb: metaAwb, courier: metaCourier }
  }

  for (const f of order.fulfillments ?? []) {
    const awb =
      (typeof f.data?.awb_code === "string" ? f.data.awb_code : null) ||
      f.labels?.find((l) => l.tracking_number)?.tracking_number ||
      null
    const courier =
      typeof f.data?.courier_name === "string" ? f.data.courier_name : null
    if (awb || courier) {
      return { awb, courier }
    }
  }

  return { awb: metaAwb, courier: metaCourier }
}

const BulkShippingLabelsPage = () => {
  const [orders, setOrders] = useState<AdminOrderRow[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [courierPreset, setCourierPreset] = useState<string>("Shree Maruti")
  const [customCourier, setCustomCourier] = useState<string>("")
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const loadOrders = useCallback(async () => {
    setLoadingOrders(true)
    setError(null)
    try {
      const response = await fetch(
        "/admin/orders?limit=30&order=-created_at&fields=id,display_id,created_at,email,total,currency_code,metadata,*shipping_address,*payment_collections.payments,*fulfillments,*fulfillments.labels",
        {
          credentials: "include",
          headers: getAdminHeaders(),
        }
      )

      if (!response.ok) {
        throw new Error(`Failed to fetch orders (${response.status})`)
      }

      const data = (await response.json()) as { orders?: AdminOrderRow[] }
      setOrders(data.orders ?? [])
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load orders."
      )
    } finally {
      setLoadingOrders(false)
    }
  }, [])

  useEffect(() => {
    void loadOrders()
  }, [loadOrders])

  const allSelected =
    orders.length > 0 && selectedIds.length === orders.length

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds([])
    } else {
      setSelectedIds(orders.map((o) => o.id))
    }
  }

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const runBulkLabels = async (assignLocalCourier: boolean) => {
    if (!selectedIds.length) {
      return
    }

    const resolvedCourier =
      courierPreset === "Custom" ? customCourier.trim() : courierPreset

    if (assignLocalCourier && !resolvedCourier) {
      setError("Enter a custom courier partner name before bulk assigning.")
      return
    }

    setGenerating(true)
    setError(null)
    setNotice(null)

    try {
      const response = await fetch("/admin/orders/bulk-shipping-labels", {
        method: "POST",
        credentials: "include",
        headers: {
          "content-type": "application/json",
          ...getAdminHeaders(),
        },
        body: JSON.stringify({
          order_ids: selectedIds,
          ...(assignLocalCourier
            ? { manual_dispatch: { courier_name: resolvedCourier } }
            : {}),
        }),
      })

      const payload = (await response.json().catch(() => ({}))) as {
        type?: "pdf_url" | "html"
        label_url?: string
        html?: string
        count?: number
        message?: string
      }

      if (!response.ok) {
        throw new Error(
          payload.message || `Bulk label generation failed (${response.status})`
        )
      }

      if (assignLocalCourier) {
        setNotice(
          `Assigned ${resolvedCourier} to ${payload.count ?? selectedIds.length} order(s).`
        )
        await loadOrders()
      }

      if (payload.type === "pdf_url" && payload.label_url) {
        const win = window.open(payload.label_url, "_blank", "noopener")
        if (!win) {
          throw new Error(
            "Popup blocked. Allow popups for this site to print bulk labels."
          )
        }
        return
      }

      if (!payload.html) {
        throw new Error("No printable label content returned.")
      }

      const printWindow = window.open("", "_blank", "width=480,height=740")
      if (!printWindow) {
        throw new Error(
          "Popup blocked. Allow popups for this site to print bulk labels."
        )
      }

      printWindow.document.open()
      printWindow.document.write(payload.html)
      printWindow.document.close()
      printWindow.focus()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not generate bulk labels."
      )
    } finally {
      setGenerating(false)
    }
  }

  return (
    <Container className="divide-y p-0">
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
        <div>
          <Heading level="h1">Bulk Shipping Labels (4&times;6)</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Print Shiprocket 4&times;6 PDF labels or bulk assign a local
            courier partner with scannable Code 128 barcodes.
          </Text>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="small"
            variant="secondary"
            isLoading={loadingOrders}
            onClick={() => void loadOrders()}
          >
            Refresh
          </Button>
          <Button
            size="small"
            variant="secondary"
            disabled={!selectedIds.length || generating}
            isLoading={generating}
            onClick={() => void runBulkLabels(false)}
          >
            Generate &amp; Print Bulk 4&times;6 Labels ({selectedIds.length})
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 bg-ui-bg-subtle">
        <div className="flex flex-wrap items-center gap-2">
          <Text size="small" weight="plus">
            Local Courier Batch Dispatch:
          </Text>
          <div className="w-48">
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
            <div className="w-48">
              <Input
                size="small"
                value={customCourier}
                onChange={(e) => setCustomCourier(e.target.value)}
                placeholder="Custom courier name"
              />
            </div>
          )}
        </div>

        <Button
          size="small"
          variant="primary"
          disabled={!selectedIds.length || generating}
          isLoading={generating}
          onClick={() => void runBulkLabels(true)}
        >
          Bulk Assign Local Courier &amp; Print ({selectedIds.length})
        </Button>
      </div>

      {notice && (
        <div className="px-6 py-3 bg-ui-bg-subtle">
          <Text size="small" className="text-ui-fg-interactive">
            {notice}
          </Text>
        </div>
      )}

      {error && (
        <div className="px-6 py-3 bg-ui-bg-subtle">
          <Text size="small" className="text-ui-fg-error">
            {error}
          </Text>
        </div>
      )}

      <div className="px-6 py-4">
        {loadingOrders ? (
          <Text size="small" className="text-ui-fg-subtle">
            Loading recent orders...
          </Text>
        ) : !orders.length ? (
          <Text size="small" className="text-ui-fg-subtle">
            No orders found yet.
          </Text>
        ) : (
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell className="w-10">
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={toggleAll}
                    aria-label="Select all orders"
                  />
                </Table.HeaderCell>
                <Table.HeaderCell>Order</Table.HeaderCell>
                <Table.HeaderCell>Customer</Table.HeaderCell>
                <Table.HeaderCell>Payment Type</Table.HeaderCell>
                <Table.HeaderCell>AWB / Courier</Table.HeaderCell>
                <Table.HeaderCell className="text-right">Total</Table.HeaderCell>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {orders.map((order) => {
                const paymentBadge = getPaymentBadge(order)
                const shipment = getShipmentMeta(order)
                const customerName =
                  [
                    order.shipping_address?.first_name,
                    order.shipping_address?.last_name,
                  ]
                    .filter(Boolean)
                    .join(" ") ||
                  order.email ||
                  "—"

                return (
                  <Table.Row key={order.id}>
                    <Table.Cell>
                      <Checkbox
                        checked={selectedIds.includes(order.id)}
                        onCheckedChange={() => toggleOne(order.id)}
                        aria-label={`Select order ${order.display_id ?? order.id}`}
                      />
                    </Table.Cell>
                    <Table.Cell className="font-medium">
                      #{order.display_id ?? order.id.slice(0, 8)}
                    </Table.Cell>
                    <Table.Cell>
                      <div>
                        <div>{customerName}</div>
                        {order.shipping_address?.city && (
                          <Text size="xsmall" className="text-ui-fg-subtle">
                            {order.shipping_address.city}
                          </Text>
                        )}
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <Badge color={paymentBadge.color}>
                        {paymentBadge.label}
                      </Badge>
                    </Table.Cell>
                    <Table.Cell>
                      {shipment.awb || shipment.courier ? (
                        <div className="text-xs">
                          <div className="font-medium">
                            {shipment.awb ?? "Assigned"}
                          </div>
                          {shipment.courier && (
                            <div className="text-ui-fg-subtle">
                              {shipment.courier}
                            </div>
                          )}
                        </div>
                      ) : (
                        <Text size="small" className="text-ui-fg-subtle">
                          Local Code 128
                        </Text>
                      )}
                    </Table.Cell>
                    <Table.Cell className="text-right font-medium">
                      {formatMoney(
                        Number(order.total ?? 0),
                        order.currency_code || "inr"
                      )}
                    </Table.Cell>
                  </Table.Row>
                )
              })}
            </Table.Body>
          </Table>
        )}
      </div>
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Bulk Labels",
  nested: "/orders",
})

export default BulkShippingLabelsPage
