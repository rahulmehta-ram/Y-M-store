import { ymStoreConfig } from "@lib/ym-config"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { YmArrowRightIcon } from "@modules/layout/components/ym-icons"

const Hero = () => {
  const { hero } = ymStoreConfig.homepage

  return (
    <section
      aria-labelledby="ym-hero-heading"
      className="w-full border-b border-ym-border bg-white overflow-x-clip"
    >
      <div className="content-container py-10 xsmall:py-14 small:py-20">
        <div className="grid grid-cols-1 small:grid-cols-12 gap-8 small:gap-12 items-center">
          <div className="small:col-span-6 space-y-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate">
              {hero.eyebrow}
            </p>
            <h1
              id="ym-hero-heading"
              className="text-3xl xsmall:text-4xl small:text-5xl font-semibold tracking-[-0.02em] leading-[1.08] text-ym-fg"
            >
              {hero.headline}
            </h1>
            <p className="text-sm xsmall:text-base leading-relaxed text-ym-muted max-w-xl">
              {hero.description}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <LocalizedClientLink
                href={hero.primaryCta.href}
                data-testid="hero-shop-cta"
                className="inline-flex items-center gap-3 px-7 py-3.5 bg-ym-navy text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-slate transition-colors"
              >
                <span>{hero.primaryCta.label}</span>
                <YmArrowRightIcon className="w-4 h-4" />
              </LocalizedClientLink>
              <LocalizedClientLink
                href={hero.secondaryCta.href}
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-ym-navy text-ym-navy text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-navy hover:text-white transition-colors"
              >
                <span>{hero.secondaryCta.label}</span>
              </LocalizedClientLink>
            </div>
          </div>

          <div className="small:col-span-6">
            <div
              className="relative aspect-[4/5] xsmall:aspect-[16/11] small:aspect-[4/5] w-full bg-ym-surface border border-ym-border overflow-hidden flex flex-col justify-between p-6 xsmall:p-8"
              role="img"
              aria-label="Y&M Store campaign visual placeholder frame"
            >
              <svg
                viewBox="0 0 400 500"
                fill="none"
                aria-hidden="true"
                className="absolute inset-0 w-full h-full text-ym-navy/15 pointer-events-none"
                preserveAspectRatio="xMidYMid slice"
              >
                <rect
                  x="32"
                  y="32"
                  width="336"
                  height="436"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                <circle
                  cx="200"
                  cy="220"
                  r="96"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                <path
                  d="M200 72V368M104 220H296"
                  stroke="currentColor"
                  strokeWidth="0.75"
                />
              </svg>

              <div className="relative z-10 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-ym-navy font-semibold">
                <span>Editorial Hero Placeholder</span>
                <span>01 / Campaign</span>
              </div>

              <div className="relative z-10 my-auto text-center px-4">
                <p className="text-xs uppercase tracking-[0.26em] text-ym-navy/80 mb-2">
                  Clothing &bull; Jewellery
                </p>
                <p className="text-xl xsmall:text-2xl font-medium tracking-tight text-ym-fg">
                  Studio Lookbook Frame
                </p>
                <p className="text-xs text-ym-muted mt-2 max-w-xs mx-auto">
                  Reserved for approved Y&amp;M Store hero photography
                </p>
              </div>

              <div className="relative z-10 flex items-center justify-between pt-4 border-t border-ym-navy/15 text-[11px] uppercase tracking-[0.16em] text-ym-navy">
                <span>Season Placeholder</span>
                <span>Studio 4:5</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
