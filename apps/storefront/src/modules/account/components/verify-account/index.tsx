"use client"

import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@modules/common/components/ui"
import { confirmEmailVerification } from "@lib/data/customer"
import { ymStoreConfig } from "@lib/ym-config"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type VerificationState = "verifying" | "success" | "error"

const VerifyAccount = () => {
  const searchParams = useSearchParams()
  const token = searchParams.get("token")
  const [state, setState] = useState<VerificationState>("verifying")
  // Guard against the effect running twice in React Strict Mode, which would
  // consume the single-use token before the customer sees the result.
  const confirmed = useRef(false)

  useEffect(() => {
    if (confirmed.current) {
      return
    }
    confirmed.current = true

    if (!token) {
      setState("error")
      return
    }

    confirmEmailVerification(token).then(({ success }) =>
      setState(success ? "success" : "error")
    )
  }, [token])

  return (
    <div
      className="max-w-md w-full border border-ym-border bg-white p-8 xsmall:p-10 flex flex-col items-center text-center gap-y-5"
      data-testid="verify-account-page"
    >
      <div className="space-y-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate">
          {ymStoreConfig.brand.wordmark}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-ym-fg">
          Email verification
        </h1>
      </div>

      {state === "verifying" && (
        <p className="text-sm text-ym-muted">Verifying your email...</p>
      )}

      {state === "success" && (
        <>
          <p className="text-sm text-ym-muted">
            Your email is verified. You can now sign in to your account.
          </p>
          <LocalizedClientLink href="/account">
            <Button
              variant="primary"
              className="h-11 px-7 rounded-none bg-ym-navy hover:bg-ym-slate text-white text-xs font-semibold uppercase tracking-[0.18em] border-0 shadow-none"
            >
              Go to sign in
            </Button>
          </LocalizedClientLink>
        </>
      )}

      {state === "error" && (
        <>
          <p className="text-sm text-ym-muted">
            This verification link is invalid or has expired. Sign in to receive
            a new verification email.
          </p>
          <LocalizedClientLink href="/account">
            <Button
              variant="secondary"
              className="h-11 px-7 rounded-none border border-ym-navy bg-white text-ym-navy hover:bg-ym-navy hover:text-white text-xs font-semibold uppercase tracking-[0.18em] shadow-none"
            >
              Go to sign in
            </Button>
          </LocalizedClientLink>
        </>
      )}
    </div>
  )
}

export default VerifyAccount
