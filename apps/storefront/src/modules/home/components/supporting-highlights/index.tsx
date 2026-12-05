import { ymStoreConfig } from "@lib/ym-config"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { YmArrowRightIcon } from "@modules/layout/components/ym-icons"

const SupportingHighlights = () => {
  const cards = ymStoreConfig.homepage.supportingHighlights

  return (
    <section
      aria-label="Collections and client care"
      className="w-full bg-white py-14 small:py-20"
    >
      <div className="content-container">
        <div className="grid grid-cols-1 xsmall:grid-cols-2 gap-6 small:gap-10">
          {cards.map((card) => (
            <div
              key={card.title}
              className="border border-ym-border bg-ym-surface/35 p-7 small:p-10 flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ym-slate">
                  {card.eyebrow}
                </p>
                <h2 className="text-xl xsmall:text-2xl font-semibold tracking-tight text-ym-fg">
                  {card.title}
                </h2>
                <p className="text-sm leading-relaxed text-ym-muted max-w-md">
                  {card.description}
                </p>
              </div>
              <LocalizedClientLink
                href={card.ctaHref}
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-ym-navy hover:text-ym-slate transition-colors w-fit"
              >
                <span>{card.ctaLabel}</span>
                <YmArrowRightIcon className="w-4 h-4" />
              </LocalizedClientLink>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default SupportingHighlights
