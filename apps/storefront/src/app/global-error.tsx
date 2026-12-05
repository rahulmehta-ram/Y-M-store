"use client"

import Link from "next/link"
import { ymStoreConfig } from "@lib/ym-config"
import "styles/globals.css"

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en" data-mode="light">
      <body className="min-h-screen bg-white text-[#111111] font-sans antialiased selection:bg-[#112B46] selection:text-white">
        <main className="min-h-screen flex flex-col justify-between">
          <header className="border-b border-[#E6E2DC] bg-white">
            <div className="max-w-[1440px] w-full mx-auto px-6 h-16 flex items-center justify-between">
              <Link
                href="/"
                className="text-sm font-semibold uppercase tracking-[0.26em] text-[#111111]"
              >
                {ymStoreConfig.brand.wordmark}
              </Link>
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#4A4D52]">
                {ymStoreConfig.brand.tagline}
              </span>
            </div>
          </header>

          <section
            aria-labelledby="ym-global-error-heading"
            className="max-w-3xl w-full mx-auto px-6 py-16"
            data-testid="global-error-boundary"
          >
            <div className="border border-[#E6E2DC] bg-white p-8 sm:p-12 space-y-6">
              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#3F4F60]">
                  {ymStoreConfig.brand.wordmark} • Service Notice
                </p>
                <h1
                  id="ym-global-error-heading"
                  className="text-3xl sm:text-4xl font-semibold tracking-[-0.02em] leading-[1.1] text-[#111111]"
                >
                  Something went wrong on our end.
                </h1>
                <p className="text-sm sm:text-base leading-relaxed text-[#4A4D52] max-w-xl">
                  Please try loading the page again or return to the{" "}
                  {ymStoreConfig.brand.name} frontpage. Your bag and account data
                  are unaffected.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#E6E2DC]">
                <button
                  type="button"
                  onClick={() => reset()}
                  data-testid="global-error-try-again"
                  className="inline-flex items-center justify-center px-7 py-3.5 bg-[#112B46] text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#3F4F60] transition-colors cursor-pointer"
                >
                  Try again
                </button>
                <Link
                  href="/"
                  data-testid="global-error-return-home"
                  className="inline-flex items-center justify-center px-6 py-3.5 border border-[#112B46] text-[#112B46] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#112B46] hover:text-white transition-colors"
                >
                  Return home
                </Link>
              </div>
            </div>
          </section>

          <footer className="border-t border-[#E6E2DC] py-6">
            <div className="max-w-[1440px] w-full mx-auto px-6 text-[11px] uppercase tracking-[0.16em] text-[#4A4D52]">
              {ymStoreConfig.brand.name}
            </div>
          </footer>
        </main>
      </body>
    </html>
  )
}
