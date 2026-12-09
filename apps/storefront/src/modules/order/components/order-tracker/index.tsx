"use client"

import { convertToLocale } from "@lib/util/money"
import { TrackedOrderSummary } from "@lib/util/order-tracking"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button, clx } from "@modules/common/components/ui"
import React, { FormEvent, useState } from "react"

type OrderTrackerProps = {
  countryCode: string
  initialOrderRef?: string
  initialEmail?: string
}

const TIMELINE_STEPS = [
  {
    title: "Order Placed",
    description: "Order received and confirmed by Y&M Store.",
  },
  {
    title: "Processing / Packed",
    description: "Pieces are inspected and prepared at our studio.",
  },
  {
    title: "Shipped",
    description: "Dispatched with our courier partner.",
  },
  {
    title: "Delivered",
    description: "Delivered to your shipping address.",
  },
] as const

const formatStatusLabel = (value: string) =>
  value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())

export default function OrderTracker({
  countryCode,
  initialOrderRef = "",
  initialEmail = "",
}: OrderTrackerProps) {
  const [orderReference, setOrderReference] = useState(initialOrderRef)
  const [email, setEmail] = useState(initialEmail)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [requiresAuth, setRequiresAuth] = useState(false)
  const [trackedOrder, setTrackedOrder] =
    useState<TrackedOrderSummary | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsLoading(true)
    setErrorMessage(null)
    setRequiresAuth(false)

    try {
      const response = await fetch("/api/track-order", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ orderReference, email }),
      })

      const data = (await response.json()) as {
        ok: boolean
        code?: string
        error?: string
        order?: TrackedOrderSummary
      }

      if (!response.ok || !data.ok || !data.order) {
        setTrackedOrder(null)
        setRequiresAuth(data.code === "auth_required")
        setErrorMessage(
          data.error ||
            "Unable to locate that order. Check your order reference and email."
        )
        return
      }

      setTrackedOrder(data.order)
    } catch {
      setTrackedOrder(null)
      setErrorMessage("Network error while looking up your order. Please retry.")
    } finally {
      setIsLoading(false)
    }
  }

  const formattedDestination = trackedOrder?.shippingDestination
    ? [
        trackedOrder.shippingDestination.city,
        trackedOrder.shippingDestination.province,
        trackedOrder.shippingDestination.postalCode,
        trackedOrder.shippingDestination.countryCode?.toUpperCase(),
      ]
        .filter(Boolean)
        .join(", ")
    : null

  const conciergeHref = trackedOrder
    ? `/contact?topic=order-shipping&ref=${encodeURIComponent(
        trackedOrder.displayId ? `#${trackedOrder.displayId}` : trackedOrder.id
      )}`
    : "/contact?topic=order-shipping"

  return (
    <div className="space-y-10">
      <form
        onSubmit={handleSubmit}
        className="border border-ym-border bg-white p-6 xsmall:p-8 space-y-6"
        data-testid="track-order-form"
      >
        <div className="grid grid-cols-1 xsmall:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label
              htmlFor="track-order-ref"
              className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-slate"
            >
              Order Number or Order ID *
            </label>
            <input
              id="track-order-ref"
              type="text"
              required
              value={orderReference}
              onChange={(e) => setOrderReference(e.target.value)}
              placeholder="e.g. #3 or order_01..."
              className="h-11 w-full rounded-none border border-ym-border bg-white px-3.5 text-sm text-ym-fg placeholder:text-ym-muted/70 focus:border-ym-navy focus:outline-none"
              data-testid="track-order-reference-input"
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="track-order-email"
              className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-slate"
            >
              Order Email Address *
            </label>
            <input
              id="track-order-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="h-11 w-full rounded-none border border-ym-border bg-white px-3.5 text-sm text-ym-fg placeholder:text-ym-muted/70 focus:border-ym-navy focus:outline-none"
              data-testid="track-order-email-input"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <p className="text-xs text-ym-muted">
            Enter your short order number (such as{" "}
            <code className="text-ym-fg">#3</code>) or full{" "}
            <code className="text-ym-fg">order_...</code> ID with the order
            email address.
          </p>
          <Button
            type="submit"
            isLoading={isLoading}
            className="h-11 px-8 rounded-none bg-ym-navy hover:bg-ym-slate text-white text-xs font-semibold uppercase tracking-[0.18em] border-0 shadow-none"
            data-testid="track-order-submit"
          >
            Track Order
          </Button>
        </div>

        {errorMessage && (
          <div
            className="border border-rose-200 bg-rose-50/80 p-4 text-xs text-rose-900 space-y-2"
            role="alert"
            data-testid="track-order-error"
          >
            <p>{errorMessage}</p>
            <div className="flex flex-wrap gap-4 pt-1">
              {requiresAuth && (
                <LocalizedClientLink
                  href="/account"
                  className="font-semibold uppercase tracking-[0.14em] text-ym-navy underline underline-offset-4"
                >
                  Sign in to your account
                </LocalizedClientLink>
              )}
              <LocalizedClientLink
                href={conciergeHref}
                className="font-semibold uppercase tracking-[0.14em] text-ym-navy underline underline-offset-4"
              >
                Contact Client Concierge
              </LocalizedClientLink>
            </div>
          </div>
        )}
      </form>

      {trackedOrder && (
        <div
          className="border border-ym-border bg-white p-6 xsmall:p-8 space-y-8"
          data-testid="track-order-result"
        >
          <div className="flex flex-col xsmall:flex-row xsmall:items-end justify-between gap-4 pb-6 border-b border-ym-border">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
                Order Reference
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-ym-fg">
                {trackedOrder.displayId
                  ? `Order #${trackedOrder.displayId}`
                  : trackedOrder.id}
              </h2>
              <p className="text-xs text-ym-muted">
                Placed{" "}
                {trackedOrder.createdAt
                  ? new Date(trackedOrder.createdAt).toLocaleDateString(
                      countryCode === "in" ? "en-IN" : "en-US",
                      { day: "numeric", month: "short", year: "numeric" }
                    )
                  : "recently"}{" "}
                • Order ID: <span className="text-ym-fg">{trackedOrder.id}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-3 text-xs">
              <span className="border border-ym-border px-3 py-1.5 font-semibold uppercase tracking-[0.14em] text-ym-fg">
                Fulfillment: {formatStatusLabel(trackedOrder.fulfillmentStatus)}
              </span>
              <span className="border border-ym-border px-3 py-1.5 font-semibold uppercase tracking-[0.14em] text-ym-navy">
                {convertToLocale({
                  amount: trackedOrder.total,
                  currency_code: trackedOrder.currencyCode,
                })}
              </span>
            </div>
          </div>

          {trackedOrder.isCanceled ? (
            <div className="border border-ym-border bg-ym-surface/30 p-5 text-sm text-ym-fg">
              This order has been canceled. Reach out to Client Concierge if you
              have any questions regarding refund timing or replacement.
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
                Shipping &amp; Fulfillment Progress
              </p>
              <ol className="grid grid-cols-1 small:grid-cols-4 gap-4">
                {TIMELINE_STEPS.map((step, index) => {
                  const isCompleted = index <= trackedOrder.stageIndex
                  const isCurrent = index === trackedOrder.stageIndex
                  return (
                    <li
                      key={step.title}
                      className={clx("border p-4 space-y-1.5", {
                        "border-ym-navy bg-ym-surface/20": isCompleted,
                        "border-ym-border bg-white opacity-70": !isCompleted,
                      })}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
                          Step 0{index + 1}
                        </span>
                        <span
                          className={clx(
                            "text-[10px] font-semibold uppercase tracking-[0.14em]",
                            {
                              "text-ym-navy": isCurrent || isCompleted,
                              "text-ym-muted": !isCompleted,
                            }
                          )}
                        >
                          {isCurrent
                            ? "Current"
                            : isCompleted
                            ? "Done"
                            : "Pending"}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-ym-fg">
                        {step.title}
                      </p>
                      <p className="text-xs leading-relaxed text-ym-muted">
                        {step.description}
                      </p>
                    </li>
                  )
                })}
              </ol>
            </div>
          )}

          <div className="grid grid-cols-1 small:grid-cols-2 gap-6 pt-2 border-t border-ym-border">
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
                Destination &amp; Delivery Method
              </p>
              <p className="text-sm font-medium text-ym-fg">
                {formattedDestination || "Destination verified at checkout"}
              </p>
              {trackedOrder.shippingMethodName && (
                <p className="text-xs text-ym-muted">
                  Method: {trackedOrder.shippingMethodName}
                </p>
              )}
              {trackedOrder.paymentBreakdown.mode === "partial_cod" && (
                <div className="mt-3 border border-ym-border bg-ym-surface/25 p-3 text-xs space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ym-navy">
                    Partial COD ({trackedOrder.paymentBreakdown.depositPercentage}% Advance)
                  </p>
                  <p className="text-ym-fg">
                    Paid Online:{" "}
                    <strong>
                      {convertToLocale({
                        amount: trackedOrder.paymentBreakdown.depositAmount,
                        currency_code: trackedOrder.currencyCode,
                      })}
                    </strong>
                  </p>
                  <p className="text-ym-navy">
                    COD Balance Due on Delivery:{" "}
                    <strong>
                      {convertToLocale({
                        amount: trackedOrder.paymentBreakdown.codBalanceDue,
                        currency_code: trackedOrder.currencyCode,
                      })}
                    </strong>
                  </p>
                </div>
              )}
              {(trackedOrder.dispatch ||
                trackedOrder.fulfillments.some(
                  (f) =>
                    f.trackingNumbers.length > 0 || f.trackingLinks.length > 0
                )) ? (
                <div
                  className="pt-2 space-y-2"
                  data-testid="track-order-courier-details"
                >
                  {trackedOrder.dispatch && (
                    <div className="border border-ym-border bg-ym-surface/20 p-3 text-xs space-y-1">
                      {trackedOrder.dispatch.courierName && (
                        <p className="text-ym-fg">
                          Courier Partner:{" "}
                          <strong data-testid="track-order-courier-name">
                            {trackedOrder.dispatch.courierName}
                          </strong>
                        </p>
                      )}
                      {trackedOrder.dispatch.awbCode && (
                        <p className="text-ym-fg">
                          AWB / Docket No.:{" "}
                          <strong data-testid="track-order-awb-code">
                            {trackedOrder.dispatch.awbCode}
                          </strong>
                        </p>
                      )}
                      {trackedOrder.dispatch.trackingUrl && (
                        <a
                          href={trackedOrder.dispatch.trackingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block text-ym-navy underline underline-offset-4 hover:text-ym-slate pt-0.5"
                          data-testid="track-order-carrier-link"
                        >
                          Track with carrier
                        </a>
                      )}
                    </div>
                  )}
                  {trackedOrder.fulfillments.map((f) => {
                    const extraNumbers = f.trackingNumbers.filter(
                      (num) => num !== trackedOrder.dispatch?.awbCode
                    )
                    const extraLinks = f.trackingLinks.filter(
                      (url) => url !== trackedOrder.dispatch?.trackingUrl
                    )
                    if (!extraNumbers.length && !extraLinks.length) {
                      return null
                    }
                    return (
                      <div key={f.id} className="text-xs space-y-1">
                        {extraNumbers.map((num) => (
                          <p key={num} className="text-ym-fg font-medium">
                            Tracking Number: {num}
                          </p>
                        ))}
                        {extraLinks.map((url) => (
                          <a
                            key={url}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block text-ym-navy underline underline-offset-4 hover:text-ym-slate"
                          >
                            Track with carrier
                          </a>
                        ))}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="text-xs text-ym-muted pt-1">
                  Carrier tracking details will appear once your parcel is
                  dispatched.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
                Pieces in This Order
              </p>
              <ul className="divide-y divide-ym-border border border-ym-border">
                {trackedOrder.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-ym-fg truncate">
                        {item.title}
                      </p>
                      {item.variantTitle && (
                        <p className="text-ym-muted truncate">
                          {item.variantTitle}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 font-semibold text-ym-slate">
                      Qty {item.quantity}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-ym-border text-xs">
            <span className="text-ym-muted">
              Need an address change or dispatch update?
            </span>
            <LocalizedClientLink
              href={conciergeHref}
              className="font-semibold uppercase tracking-[0.16em] text-ym-navy underline underline-offset-4 hover:text-ym-slate"
            >
              Contact Client Concierge
            </LocalizedClientLink>
          </div>
        </div>
      )}
    </div>
  )
}
