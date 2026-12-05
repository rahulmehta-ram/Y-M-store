import { Suspense } from "react"

import { getLocale } from "@lib/data/locale-actions"
import { listLocales } from "@lib/data/locales"
import { listRegions } from "@lib/data/regions"
import { ymStoreConfig } from "@lib/ym-config"
import { StoreRegion } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import Search from "@modules/layout/components/search"
import SideMenu from "@modules/layout/components/side-menu"
import {
  YmAccountIcon,
  YmBagIcon,
  YmWordmark,
} from "@modules/layout/components/ym-icons"

export default async function Nav() {
  const [regions, locales, currentLocale] = await Promise.all([
    listRegions().then((list: StoreRegion[]) => list),
    listLocales(),
    getLocale(),
  ])

  return (
    <div className="sticky top-0 inset-x-0 z-50">
      <header className="relative h-16 bg-white/95 backdrop-blur-md border-b border-ym-border text-ym-fg">
        <nav
          aria-label="Primary navigation"
          className="content-container flex items-center justify-between w-full h-full gap-2"
        >
          <div className="flex-1 basis-0 flex items-center gap-5 small:gap-7 h-full min-w-0">
            <SideMenu
              regions={regions}
              locales={locales}
              currentLocale={currentLocale}
            />
            <ul className="hidden small:flex items-center gap-6">
              {ymStoreConfig.header.primaryLinks.map((item) => (
                <li key={item.label}>
                  <LocalizedClientLink
                    href={item.href}
                    className="text-xs font-medium uppercase tracking-[0.16em] text-ym-fg hover:text-ym-navy transition-colors whitespace-nowrap"
                  >
                    {item.label}
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-center shrink-0">
            <LocalizedClientLink
              href="/"
              className="py-1 focus-visible:outline-ym-navy"
              data-testid="nav-store-link"
            >
              <span aria-hidden="true">
                <YmWordmark />
              </span>
              <span className="sr-only">
                {ymStoreConfig.brand.name} — Home
              </span>
            </LocalizedClientLink>
          </div>

          <div className="flex-1 basis-0 flex items-center justify-end gap-3.5 xsmall:gap-5 small:gap-6 h-full min-w-0">
            <Search />

            <LocalizedClientLink
              href="/account"
              aria-label="Account"
              data-testid="nav-account-link"
              className="hidden xsmall:inline-flex items-center gap-1.5 py-2 text-xs uppercase tracking-[0.16em] text-ym-fg hover:text-ym-navy transition-colors"
            >
              <YmAccountIcon className="w-[18px] h-[18px]" />
              <span className="hidden small:inline font-medium">Account</span>
            </LocalizedClientLink>

            <Suspense
              fallback={
                <LocalizedClientLink
                  href="/cart"
                  data-testid="nav-cart-link"
                  className="inline-flex items-center gap-2 py-2 text-xs uppercase tracking-[0.16em] text-ym-fg"
                >
                  <YmBagIcon className="w-[18px] h-[18px]" />
                  <span className="hidden xsmall:inline font-medium">Cart</span>
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-ym-navy text-white text-[10px] font-semibold">
                    0
                  </span>
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
          </div>
        </nav>
      </header>
    </div>
  )
}
