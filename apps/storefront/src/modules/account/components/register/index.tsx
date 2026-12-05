"use client"

import { useActionState } from "react"
import Input from "@modules/common/components/input"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { signup } from "@lib/data/customer"
import { ymStoreConfig } from "@lib/ym-config"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const Register = ({ setCurrentView }: Props) => {
  const [message, formAction] = useActionState(signup, null)

  return (
    <div
      className="w-full flex flex-col items-center"
      data-testid="register-page"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate mb-2">
        {ymStoreConfig.brand.wordmark}
      </p>
      <h1 className="text-2xl font-semibold tracking-tight text-ym-fg text-center mb-2">
        Become a {ymStoreConfig.brand.name} Member
      </h1>
      <p className="text-center text-xs xsmall:text-sm text-ym-muted mb-6">
        Create your {ymStoreConfig.brand.name} Member profile for faster
        checkout and order tracking.
      </p>
      {message?.state === "verification_required" && (
        <div
          className="w-full mb-5 text-center text-xs text-ym-fg bg-ym-surface/35 border border-ym-border p-4"
          data-testid="register-verification-message"
        >
          We sent a verification link to <strong>{message.email}</strong>.
          Please check your inbox to verify your email, then sign in.
        </div>
      )}
      <form className="w-full flex flex-col" action={formAction}>
        <div className="flex flex-col w-full gap-y-2">
          <Input
            label="First name"
            name="first_name"
            required
            autoComplete="given-name"
            data-testid="first-name-input"
          />
          <Input
            label="Last name"
            name="last_name"
            required
            autoComplete="family-name"
            data-testid="last-name-input"
          />
          <Input
            label="Email"
            name="email"
            required
            type="email"
            autoComplete="email"
            data-testid="email-input"
          />
          <Input
            label="Phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            data-testid="phone-input"
          />
          <Input
            label="Password"
            name="password"
            required
            type="password"
            autoComplete="new-password"
            data-testid="password-input"
          />
        </div>
        <ErrorMessage
          error={message?.state === "error" ? message.error : null}
          data-testid="register-error"
        />
        <span className="text-center text-ym-muted text-xs mt-5">
          By creating an account, you agree to {ymStoreConfig.brand.name}&apos;s{" "}
          <LocalizedClientLink
            href="/privacy"
            className="text-ym-fg underline underline-offset-4 hover:text-ym-navy"
          >
            Privacy Policy
          </LocalizedClientLink>{" "}
          and{" "}
          <LocalizedClientLink
            href="/terms"
            className="text-ym-fg underline underline-offset-4 hover:text-ym-navy"
          >
            Terms of Service
          </LocalizedClientLink>
          .
        </span>
        <SubmitButton
          className="w-full mt-6 h-11 rounded-none bg-ym-navy hover:bg-ym-slate text-white text-xs font-semibold uppercase tracking-[0.18em] border-0 shadow-none"
          data-testid="register-button"
        >
          Join
        </SubmitButton>
      </form>
      <span className="text-center text-ym-muted text-xs mt-6">
        Already a member?{" "}
        <button
          onClick={() => setCurrentView(LOGIN_VIEW.SIGN_IN)}
          className="text-ym-navy font-medium underline underline-offset-4 hover:text-ym-slate"
        >
          Sign in
        </button>
        .
      </span>
    </div>
  )
}

export default Register
