import { Button, Heading, Text } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const SignInPrompt = () => {
  return (
    <div className="border border-ym-border bg-ym-surface/30 p-5 xsmall:p-6 flex flex-col xsmall:flex-row xsmall:items-center justify-between gap-4">
      <div className="space-y-1">
        <Heading
          level="h2"
          className="text-base font-semibold tracking-tight text-ym-fg"
        >
          Already have an account?
        </Heading>
        <Text className="text-xs text-ym-muted">
          Sign in for faster checkout and access to your saved addresses.
        </Text>
      </div>
      <div className="shrink-0">
        <LocalizedClientLink href="/account">
          <Button
            variant="secondary"
            className="h-10 px-5 rounded-none border border-ym-navy bg-white text-ym-navy hover:bg-ym-navy hover:text-white text-xs font-semibold uppercase tracking-[0.16em] shadow-none transition-colors"
            data-testid="sign-in-button"
          >
            Sign in
          </Button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default SignInPrompt
