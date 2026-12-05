import crypto from "crypto"
import { NextRequest, NextResponse } from "next/server"

import {
  getSupportTopicLabel,
  validateContactPayload,
} from "@lib/util/contact-support"

const generateSupportReference = () => {
  const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, "")
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase()
  return `YM-SUP-${dateStamp}-${suffix}`
}

export async function POST(req: NextRequest) {
  let body: unknown

  try {
    body = await req.json()
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Invalid request payload.",
        fieldErrors: {},
      },
      { status: 400 }
    )
  }

  const validation = validateContactPayload(body)

  if (!validation.valid) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please review the highlighted fields and try again.",
        fieldErrors: validation.errors,
      },
      { status: 400 }
    )
  }

  const { topic, referenceId, message, countryCode } = validation.data
  const topicLabel = getSupportTopicLabel(topic)
  const referenceNumber = generateSupportReference()
  const receivedAt = new Date().toISOString()

  // Log only non-sensitive metadata server-side until a configured mail/ticketing integration is connected.
  console.info(
    JSON.stringify({
      event: "ym_support_request",
      referenceNumber,
      topic,
      topicLabel,
      hasOrderReference: Boolean(referenceId),
      countryCode: countryCode || null,
      messageLength: message.length,
      receivedAt,
    })
  )

  return NextResponse.json(
    {
      ok: true,
      referenceNumber,
      topic,
      topicLabel,
      orderReference: referenceId || null,
      receivedAt,
    },
    { status: 201 }
  )
}
