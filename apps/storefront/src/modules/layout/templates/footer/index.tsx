import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { ymStoreConfig } from "@lib/ym-config"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { YmWordmark } from "@modules/layout/components/ym-icons"

export default async function Footer() {
  const [{ collections }, productCategories] = await Promise.all([
    listCollections({ fields: "id,handle,title" }),
    listCategories({
      fields: "id,name,handle,parent_category_id",
    }),
  ])

  const topCategories = (productCategories ?? [])
    .filter((c) => !c.parent_category_id)
    .slice(0, 6)

  return (
    <footer className="bg-ym-navy text-white border-t border-ym-slate/70 w-full">
      <div className="content-container py-14 small:py-20">
        <div className="grid grid-cols-1 small:grid-cols-12 gap-10 small:gap-8">
          <div className="small:col-span-4 space-y-4">
            <LocalizedClientLink
              href="/"
              className="inline-block focus-visible:outline-white"
            >
              <span aria-hidden="true">
                <YmWordmark inverted />
              </span>
              <span className="sr-only">{ymStoreConfig.brand.name}</span>
            </LocalizedClientLink>
            <p className="text-xs leading-relaxed text-white/75 max-w-xs">
              {ymStoreConfig.footer.aboutSummary}
            </p>
            <p className="text-[11px] uppercase tracking-[0.16em] text-ym-surface">
              About &amp; Store Directory Placeholder
            </p>
          </div>

          <div className="small:col-span-8 grid grid-cols-2 xsmall:grid-cols-3 medium:grid-cols-4 gap-8">
            {ymStoreConfig.footer.columns.map((column) => (
              <div key={column.heading} className="space-y-3">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ym-surface">
                  {column.heading}
                </h2>
                <ul className="space-y-2.5 text-xs text-white/80">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <LocalizedClientLink
                        href={link.href}
                        className="hover:text-white transition-colors"
                      >
                        {link.label}
                      </LocalizedClientLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="space-y-3">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ym-surface">
                Connect &amp; Catalogue
              </h2>
              <ul className="space-y-2.5 text-xs text-white/80">
                {ymStoreConfig.footer.socialPlaceholders.map((item) => (
                  <li key={item.label}>
                    <LocalizedClientLink
                      href={item.href}
                      className="hover:text-white transition-colors"
                    >
                      {item.label}
                    </LocalizedClientLink>
                  </li>
                ))}
                {topCategories.map((c) => (
                  <li key={c.id}>
                    <LocalizedClientLink
                      href={`/categories/${c.handle}`}
                      data-testid="category-link"
                      className="hover:text-white transition-colors"
                    >
                      {c.name}
                    </LocalizedClientLink>
                  </li>
                ))}
                {collections?.slice(0, 3).map((c) => (
                  <li key={c.id}>
                    <LocalizedClientLink
                      href={`/collections/${c.handle}`}
                      className="hover:text-white transition-colors"
                    >
                      {c.title}
                    </LocalizedClientLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-ym-slate/70 flex flex-col xsmall:flex-row items-start xsmall:items-center justify-between gap-4 text-[11px] text-white/65">
          <p>
            &copy; {new Date().getFullYear()} {ymStoreConfig.brand.name}. All
            rights reserved.
          </p>
          <p>
            Editorial storefront shell &bull; Medusa v2 commerce backend
          </p>
        </div>
      </div>
    </footer>
  )
}
