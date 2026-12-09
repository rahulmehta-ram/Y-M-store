import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import { assignManualCourierToOrder } from "../../../../../lib/manual-dispatch"

const ManualDispatchBodySchema = z.object({
  courier_name: z.string().trim().min(1, "Courier name is required."),
  awb_number: z.string().trim().optional(),
  tracking_url: z.string().trim().optional(),
})

export async function POST(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const parsed = ManualDispatchBodySchema.safeParse(req.body)
  if (!parsed.success) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      parsed.error.issues[0]?.message || "Invalid manual dispatch payload."
    )
  }

  const dispatch = await assignManualCourierToOrder(req.scope, {
    orderId: req.params.id,
    userId: req.auth_context?.actor_id || "admin",
    courierName: parsed.data.courier_name,
    awbNumber: parsed.data.awb_number,
    trackingUrl: parsed.data.tracking_url,
  })

  res.status(200).json({ dispatch })
}
