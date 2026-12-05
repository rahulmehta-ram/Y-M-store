import { ymStoreConfig } from "@lib/ym-config"
import { login } from "@lib/data/customer"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import { useActionState } from "react"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const Login = ({ setCurrentView }: Props) => {
  const [message, formAction] = useActionState(login, null)

  return (
    <div className="w-full flex flex-col items-center" data-testid="login-page">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate mb-2">
        {ymStoreConfig.brand.wordmark}
      </p>
      <h1 className="text-2xl font-semibold tracking-tight text-ym-fg mb-2">
        Welcome back
      </h1>
      <p className="text-center text-xs xsmall:text-sm text-ym-muted mb-7">
        Sign in to manage your saved addresses and order history.
      </p>
      {message?.state === "verification_required" && (
        <div
          className="w-full mb-6 text-center text-xs text-ym-fg bg-ym-surface/35 border border-ym-border p-4"
          data-testid="login-verification-message"
        >
          We sent a verification link to <strong>{message.email}</strong>.
          Please verify your email, then sign in.
        </div>
      )}
      <form className="w-full" action={formAction}>
        <div className="flex flex-col w-full gap-y-2">
          <Input
            label="Email"
            name="email"
            type="email"
            title="Enter a valid email address."
            autoComplete="email"
            required
            data-testid="email-input"
          />
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            data-testid="password-input"
          />
        </div>
        <ErrorMessage
          error={message?.state === "error" ? message.error : null}
          data-testid="login-error-message"
        />
        <SubmitButton
          data-testid="sign-in-button"
          className="w-full mt-6 h-11 rounded-none bg-ym-navy hover:bg-ym-slate text-white text-xs font-semibold uppercase tracking-[0.18em] border-0 shadow-none"
        >
          Sign in
        </SubmitButton>
      </form>
      <span className="text-center text-ym-muted text-xs mt-6">
        Not a member?{" "}
        <button
          onClick={() => setCurrentView(LOGIN_VIEW.REGISTER)}
          className="text-ym-navy font-medium underline underline-offset-4 hover:text-ym-slate"
          data-testid="register-button"
        >
          Join us
        </button>
        .
      </span>
    </div>
  )
}

export default Login
