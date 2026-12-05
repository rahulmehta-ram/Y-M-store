import { ymStoreConfig } from "@lib/ym-config"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { YmArrowRightIcon } from "@modules/layout/components/ym-icons"

const EditorialStory = () => {
  const { editorialStory } = ymStoreConfig.homepage

  return (
    <section
      id={editorialStory.id}
      aria-labelledby="ym-story-heading"
      className="w-full bg-ym-navy text-white py-16 small:py-24"
    >
      <div className="content-container">
        <div className="grid grid-cols-1 small:grid-cols-12 gap-10 small:gap-14 items-center">
          <div className="small:col-span-6 space-y-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ym-surface">
              {editorialStory.eyebrow}
            </p>
            <h2
              id="ym-story-heading"
              className="text-2xl xsmall:text-3xl small:text-4xl font-semibold tracking-tight leading-[1.15] text-white"
            >
              {editorialStory.headline}
            </h2>
            <p className="text-sm xsmall:text-base leading-relaxed text-white/80 max-w-xl">
              {editorialStory.body}
            </p>

            <dl className="grid grid-cols-1 xsmall:grid-cols-3 gap-4 pt-4 border-t border-ym-slate/70">
              {editorialStory.highlights.map((item) => (
                <div key={item.label} className="space-y-1">
                  <dt className="text-[10px] uppercase tracking-[0.18em] text-white/60">
                    {item.label}
                  </dt>
                  <dd className="text-sm font-medium text-white">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="pt-2">
              <LocalizedClientLink
                href={editorialStory.ctaHref}
                className="inline-flex items-center gap-2.5 px-6 py-3 border border-ym-surface text-ym-surface text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-surface hover:text-ym-navy transition-colors"
              >
                <span>{editorialStory.ctaLabel}</span>
                <YmArrowRightIcon className="w-4 h-4" />
              </LocalizedClientLink>
            </div>
          </div>

          <div className="small:col-span-6">
            <div
              className="aspect-[4/3] w-full bg-ym-surface text-ym-navy p-8 flex flex-col justify-between border border-ym-slate/40"
              role="img"
              aria-label="Y&M Store studio story visual placeholder"
            >
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.2em]">
                <span>Brand Story Frame</span>
                <span>Placeholder 4:3</span>
              </div>
              <div className="my-auto py-8 border-y border-ym-navy/15 text-center space-y-2">
                <p className="text-lg xsmall:text-xl font-semibold tracking-tight text-ym-fg">
                  Atelier &amp; Craft Notes
                </p>
                <p className="text-xs text-ym-muted max-w-sm mx-auto">
                  Reserved media slot for Y&amp;M Store editorial studio photography
                  or craft lookbook reel.
                </p>
              </div>
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em]">
                <span>Y&amp;M Store</span>
                <span>Visual Reference</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default EditorialStory
