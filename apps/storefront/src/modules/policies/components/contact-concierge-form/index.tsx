"use client"

import { FormEvent, useState } from "react"

import {
  ContactFieldErrors,
  getSupportTopicLabel,
  SUPPORT_TOPICS,
  SupportTopicId,
  validateContactPayload,
} from "@lib/util/contact-support"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { YmArrowRightIcon } from "@modules/layout/components/ym-icons"

type ContactConciergeFormProps = {
  initialTopic: SupportTopicId
  initialReferenceId: string
  isPrefilledFromQuery: boolean
  countryCode: string
}

type SubmissionConfirmation = {
  referenceNumber: string
  topic: SupportTopicId
  topicLabel: string
  orderReference: string | null
  receivedAt: string
}

export default function ContactConciergeForm({
  initialTopic,
  initialReferenceId,
  isPrefilledFromQuery,
  countryCode,
}: ContactConciergeFormProps) {
  const [topic, setTopic] = useState<SupportTopicId>(initialTopic)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [referenceId, setReferenceId] = useState(initialReferenceId)
  const [message, setMessage] = useState("")

  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [confirmation, setConfirmation] =
    useState<SubmissionConfirmation | null>(null)

  const handleReset = () => {
    setConfirmation(null)
    setFieldErrors({})
    setFormError(null)
    setTopic(initialTopic)
    setName("")
    setEmail("")
    setReferenceId(initialReferenceId)
    setMessage("")
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError(null)

    const payload = {
      topic,
      name,
      email,
      referenceId,
      message,
      countryCode,
    }

    const clientCheck = validateContactPayload(payload)
    if (!clientCheck.valid) {
      setFieldErrors(clientCheck.errors)
      setFormError("Please review the highlighted fields before submitting.")
      return
    }

    setFieldErrors({})
    setSubmitting(true)

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(clientCheck.data),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok || !data?.ok) {
        if (data?.fieldErrors) {
          setFieldErrors(data.fieldErrors)
        }
        setFormError(
          data?.error ||
            "We could not record your inquiry right now. Please try again."
        )
        return
      }

      setConfirmation({
        referenceNumber: data.referenceNumber,
        topic: data.topic,
        topicLabel: data.topicLabel || getSupportTopicLabel(topic),
        orderReference: data.orderReference ?? null,
        receivedAt: data.receivedAt,
      })
    } catch {
      setFormError(
        "A network error occurred while submitting your request. Please try again."
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (confirmation) {
    return (
      <div
        className="border border-ym-border bg-white p-8 xsmall:p-10 space-y-6"
        data-testid="contact-confirmation"
        role="status"
        aria-live="polite"
      >
        <div className="space-y-2 border-b border-ym-border pb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-navy">
            Request Logged
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-ym-fg">
            Your inquiry has been received.
          </h2>
          <p className="text-sm leading-relaxed text-ym-muted">
            Keep your support reference below when following up on orders or
            checkout assistance.
          </p>
        </div>

        <dl className="grid grid-cols-1 xsmall:grid-cols-2 gap-5 bg-ym-surface/35 border border-ym-border p-5">
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
              Support Reference
            </dt>
            <dd
              className="mt-1 text-base font-semibold tracking-wide text-ym-fg"
              data-testid="contact-reference-number"
            >
              {confirmation.referenceNumber}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
              Topic
            </dt>
            <dd className="mt-1 text-sm font-medium text-ym-fg">
              {confirmation.topicLabel}
            </dd>
          </div>
          {confirmation.orderReference && (
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
                Order / Cart Reference
              </dt>
              <dd className="mt-1 text-sm font-medium text-ym-fg break-all">
                {confirmation.orderReference}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
              Recorded Time (UTC)
            </dt>
            <dd className="mt-1 text-xs text-ym-muted">
              {confirmation.receivedAt.replace("T", " ").slice(0, 19)} UTC
            </dd>
          </div>
        </dl>

        {confirmation.topic === "payment-assistance" && (
          <div className="border-l-2 border-ym-navy bg-ym-surface/25 px-4 py-3 text-xs leading-relaxed text-ym-fg">
            For failed, cancelled, or abandoned checkouts, your cart remains
            saved in your browser until an order is completed. You can also
            return to your shopping bag to review items or retry checkout.
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <LocalizedClientLink
            href="/cart"
            className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-ym-navy text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-slate transition-colors"
          >
            <span>View Shopping Bag</span>
            <YmArrowRightIcon className="w-4 h-4" />
          </LocalizedClientLink>
          <button
            type="button"
            onClick={handleReset}
            data-testid="contact-submit-another"
            className="inline-flex items-center justify-center px-6 py-3.5 border border-ym-navy text-ym-navy text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-navy hover:text-white transition-colors"
          >
            Submit Another Inquiry
          </button>
        </div>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="border border-ym-border bg-white p-6 xsmall:p-10 space-y-6"
      data-testid="contact-concierge-form"
    >
      <div className="space-y-2 border-b border-ym-border pb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate">
          Concierge Request
        </p>
        <h2 className="text-xl xsmall:text-2xl font-semibold tracking-tight text-ym-fg">
          Send an inquiry or request payment assistance
        </h2>
      </div>

      {isPrefilledFromQuery && (
        <div
          className="border border-ym-navy/30 bg-ym-surface/35 px-4 py-3 text-xs leading-relaxed text-ym-fg"
          data-testid="contact-prefill-notice"
        >
          Pre-filled from your checkout or storefront link. Confirm your
          details below and add any helpful context before submitting.
        </div>
      )}

      {formError && (
        <div
          role="alert"
          data-testid="contact-form-error"
          className="border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
        >
          {formError}
        </div>
      )}

      <div className="space-y-5">
        <div>
          <label
            htmlFor="contact-topic"
            className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-fg mb-2"
          >
            Topic <span className="text-rose-600">*</span>
          </label>
          <select
            id="contact-topic"
            name="topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value as SupportTopicId)}
            aria-invalid={Boolean(fieldErrors.topic)}
            data-testid="contact-topic-select"
            className="w-full h-11 px-3.5 bg-white border border-ym-border text-sm text-ym-fg focus:outline-none focus:border-ym-navy"
          >
            {SUPPORT_TOPICS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          {fieldErrors.topic && (
            <p className="mt-1.5 text-xs text-rose-700">{fieldErrors.topic}</p>
          )}
        </div>

        <div className="grid grid-cols-1 xsmall:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="contact-name"
              className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-fg mb-2"
            >
              Full Name <span className="text-rose-600">*</span>
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={Boolean(fieldErrors.name)}
              data-testid="contact-name-input"
              placeholder="Aarav Sharma"
              className="w-full h-11 px-3.5 bg-white border border-ym-border text-sm text-ym-fg placeholder:text-ym-muted/60 focus:outline-none focus:border-ym-navy"
            />
            {fieldErrors.name && (
              <p className="mt-1.5 text-xs text-rose-700">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-fg mb-2"
            >
              Email Address <span className="text-rose-600">*</span>
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              data-testid="contact-email-input"
              placeholder="you@example.com"
              className="w-full h-11 px-3.5 bg-white border border-ym-border text-sm text-ym-fg placeholder:text-ym-muted/60 focus:outline-none focus:border-ym-navy"
            />
            {fieldErrors.email && (
              <p className="mt-1.5 text-xs text-rose-700">
                {fieldErrors.email}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-reference"
            className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-fg mb-2"
          >
            Order / Cart Reference ID{" "}
            <span className="font-normal normal-case tracking-normal text-ym-muted">
              (optional)
            </span>
          </label>
          <input
            id="contact-reference"
            name="referenceId"
            type="text"
            value={referenceId}
            onChange={(e) => setReferenceId(e.target.value)}
            aria-invalid={Boolean(fieldErrors.referenceId)}
            data-testid="contact-reference-input"
            placeholder="e.g. cart_01... or order_01..."
            className="w-full h-11 px-3.5 bg-white border border-ym-border text-sm text-ym-fg placeholder:text-ym-muted/60 focus:outline-none focus:border-ym-navy"
          />
          {fieldErrors.referenceId && (
            <p className="mt-1.5 text-xs text-rose-700">
              {fieldErrors.referenceId}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-fg mb-2"
          >
            Message <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-invalid={Boolean(fieldErrors.message)}
            data-testid="contact-message-input"
            placeholder={
              topic === "payment-assistance"
                ? "Let us know what happened during checkout (failed authorization, cancelled step, or abandoned session) and the approximate time."
                : "Share details about your order, sizing question, or request."
            }
            className="w-full p-3.5 bg-white border border-ym-border text-sm text-ym-fg placeholder:text-ym-muted/60 focus:outline-none focus:border-ym-navy resize-y"
          />
          {fieldErrors.message && (
            <p className="mt-1.5 text-xs text-rose-700">
              {fieldErrors.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col xsmall:flex-row xsmall:items-center xsmall:justify-between gap-4 pt-2 border-t border-ym-border">
        <p className="text-xs text-ym-muted">
          Never enter full card numbers, CVV, or UPI PINs in this form.
        </p>
        <button
          type="submit"
          disabled={submitting}
          data-testid="contact-submit-button"
          className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-ym-navy text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-slate disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <span>
            {submitting ? "Submitting Request..." : "Submit Support Request"}
          </span>
          {!submitting && <YmArrowRightIcon className="w-4 h-4" />}
        </button>
      </div>
    </form>
  )
}
