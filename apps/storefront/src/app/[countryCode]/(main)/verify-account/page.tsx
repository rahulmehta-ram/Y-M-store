import { Metadata } from "next"
import { Suspense } from "react"

import VerifyAccount from "@modules/account/components/verify-account"

export const metadata: Metadata = {
  title: "Verify your email",
  description: "Verify your email address to complete your registration.",
}

export default function VerifyAccountPage() {
  return (
    <div className="w-full flex justify-center content-container py-12 xsmall:py-16">
      <Suspense
        fallback={
          <p className="text-sm text-ym-muted">Verifying your email...</p>
        }
      >
        <VerifyAccount />
      </Suspense>
    </div>
  )
}
