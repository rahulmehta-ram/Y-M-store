export const SUPPORT_TOPICS = [
  {
    id: "order-shipping",
    label: "Order & Shipping",
  },
  {
    id: "payment-assistance",
    label: "Payment Assistance (Failed / Cancelled / Abandoned Checkout)",
  },
  {
    id: "product-sizing",
    label: "Product & Sizing Inquiry",
  },
  {
    id: "general",
    label: "General Support",
  },
] as const

export type SupportTopicId = (typeof SUPPORT_TOPICS)[number]["id"]

export type ContactFormValues = {
  topic: SupportTopicId
  name: string
  email: string
  referenceId: string
  message: string
  countryCode?: string
}

export type ContactField = "topic" | "name" | "email" | "referenceId" | "message"

export type ContactFieldErrors = Partial<Record<ContactField, string>>

const TOPIC_ALIAS_MAP: Record<string, SupportTopicId> = {
  "order-shipping": "order-shipping",
  "order_shipping": "order-shipping",
  order: "order-shipping",
  shipping: "order-shipping",
  "payment-assistance": "payment-assistance",
  "payment_assistance": "payment-assistance",
  payment: "payment-assistance",
  "product-sizing": "product-sizing",
  "product_sizing": "product-sizing",
  product: "product-sizing",
  sizing: "product-sizing",
  general: "general",
  "general-support": "general",
}

const VALID_TOPIC_IDS = new Set<string>(SUPPORT_TOPICS.map((t) => t.id))

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const firstQueryValue = (raw?: string | string[]): string => {
  if (Array.isArray(raw)) {
    return typeof raw[0] === "string" ? raw[0] : ""
  }
  return typeof raw === "string" ? raw : ""
}

export const resolveSupportTopic = (
  raw?: string | string[]
): { topic: SupportTopicId; matchedQuery: boolean } => {
  const normalized = firstQueryValue(raw).trim().toLowerCase()
  if (!normalized) {
    return { topic: "general", matchedQuery: false }
  }

  if (normalized in TOPIC_ALIAS_MAP) {
    return { topic: TOPIC_ALIAS_MAP[normalized], matchedQuery: true }
  }

  const byLabel = SUPPORT_TOPICS.find(
    (item) => item.label.toLowerCase() === normalized
  )
  if (byLabel) {
    return { topic: byLabel.id, matchedQuery: true }
  }

  return { topic: "general", matchedQuery: false }
}

export const normalizeReferenceId = (raw?: string | string[]): string =>
  firstQueryValue(raw)
    .replace(/[\r\n\t]+/g, " ")
    .trim()
    .slice(0, 100)

export const getSupportTopicLabel = (topicId: SupportTopicId): string =>
  SUPPORT_TOPICS.find((t) => t.id === topicId)?.label ?? "General Support"

export const validateContactPayload = (
  raw: unknown
):
  | { valid: true; data: ContactFormValues }
  | { valid: false; errors: ContactFieldErrors } => {
  const input =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {}

  const topicRaw = typeof input.topic === "string" ? input.topic.trim() : ""
  const name = typeof input.name === "string" ? input.name.trim() : ""
  const email =
    typeof input.email === "string" ? input.email.trim().toLowerCase() : ""
  const referenceId =
    typeof input.referenceId === "string"
      ? normalizeReferenceId(input.referenceId)
      : ""
  const message = typeof input.message === "string" ? input.message.trim() : ""
  const countryCode =
    typeof input.countryCode === "string"
      ? input.countryCode.trim().toLowerCase().slice(0, 8)
      : undefined

  const errors: ContactFieldErrors = {}

  if (!VALID_TOPIC_IDS.has(topicRaw)) {
    errors.topic = "Please select a valid support topic."
  }

  if (name.length < 2) {
    errors.name = "Please enter your name (at least 2 characters)."
  } else if (name.length > 120) {
    errors.name = "Name must be 120 characters or fewer."
  }

  if (!email || !EMAIL_REGEX.test(email) || email.length > 254) {
    errors.email = "Please enter a valid email address."
  }

  if (referenceId.length > 100) {
    errors.referenceId = "Reference ID must be 100 characters or fewer."
  }

  if (message.length < 10) {
    errors.message =
      "Please share a brief description (at least 10 characters)."
  } else if (message.length > 2000) {
    errors.message = "Message must be 2000 characters or fewer."
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors }
  }

  return {
    valid: true,
    data: {
      topic: topicRaw as SupportTopicId,
      name,
      email,
      referenceId,
      message,
      countryCode,
    },
  }
}
