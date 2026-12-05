import { ymStoreConfig } from "@lib/ym-config"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { YmArrowRightIcon } from "@modules/layout/components/ym-icons"

const CategoryFeatures = () => {
  const features = ymStoreConfig.homepage.dualFeatures

  return (
    <section
      aria-labelledby="ym-categories-heading"
      className="w-full border-b border-ym-border bg-white py-14 small:py-20"
    >
      <div className="content-container">
        <div className="flex flex-col xsmall:flex-row xsmall:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-slate">
              Core Departments
            </p>
            <h2
              id="ym-categories-heading"
              className="text-2xl xsmall:text-3xl font-semibold tracking-tight text-ym-fg"
            >
              Clothing &amp; Jewellery
            </h2>
          </div>
          <LocalizedClientLink
            href="/store"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-ym-navy hover:text-ym-slate transition-colors"
          >
            <span>Browse All Pieces</span>
            <YmArrowRightIcon className="w-4 h-4" />
          </LocalizedClientLink>
        </div>

        <div className="grid grid-cols-1 xsmall:grid-cols-2 gap-6 small:gap-10">
          {features.map((feature, index) => (
            <article
              key={feature.id}
              data-testid={feature.id}
              className="group flex flex-col border border-ym-border bg-white"
            >
              <LocalizedClientLink
                href={feature.ctaHref}
                className="relative aspect-[4/5] w-full bg-ym-surface overflow-hidden flex flex-col justify-between p-6 border-b border-ym-border"
              >
                <svg
                  viewBox="0 0 360 450"
                  fill="none"
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full text-ym-navy/15 transition-transform duration-500 group-hover:scale-[1.03]"
                  preserveAspectRatio="xMidYMid slice"
                >
                  {index === 0 ? (
                    <>
                      <rect
                        x="45"
                        y="45"
                        width="270"
                        height="360"
                        stroke="currentColor"
                        strokeWidth="1"
                      />
                      <path
                        d="M90 120L180 75L270 120V350H90V120Z"
                        stroke="currentColor"
                        strokeWidth="1"
                      />
                    </>
                  ) : (
                    <>
                      <circle
                        cx="180"
                        cy="210"
                        r="110"
                        stroke="currentColor"
                        strokeWidth="1"
                      />
                      <circle
                        cx="180"
                        cy="210"
                        r="56"
                        stroke="currentColor"
                        strokeWidth="1"
                      />
                      <path
                        d="M180 65V355"
                        stroke="currentColor"
                        strokeWidth="0.75"
                      />
                    </>
                  )}
                </svg>

                <span className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.2em] text-ym-navy">
                  {feature.aspectLabel}
                </span>

                <div className="relative z-10 mt-auto pt-4 border-t border-ym-navy/15 flex items-center justify-between text-xs text-ym-navy">
                  <span>{feature.imageSlotNote}</span>
                  <span aria-hidden="true">0{index + 1}</span>
                </div>
              </LocalizedClientLink>

              <div className="p-6 small:p-8 flex flex-col flex-1 justify-between gap-6">
                <div className="space-y-2.5">
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-ym-slate">
                    {feature.eyebrow}
                  </p>
                  <h3 className="text-xl small:text-2xl font-semibold tracking-tight text-ym-fg">
                    {feature.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-ym-muted">
                    {feature.subtitle}
                  </p>
                </div>

                <LocalizedClientLink
                  href={feature.ctaHref}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-ym-navy hover:text-ym-slate transition-colors w-fit border-b border-ym-navy pb-1"
                >
                  <span>{feature.ctaLabel}</span>
                  <YmArrowRightIcon className="w-3.5 h-3.5" />
                </LocalizedClientLink>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default CategoryFeatures
