"use client"

import { Dialog, Transition } from "@headlessui/react"
import { Locale } from "@lib/data/locales"
import useToggleState from "@lib/hooks/use-toggle-state"
import { ymStoreConfig } from "@lib/ym-config"
import { ArrowRightMini } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import { Fragment, useState } from "react"
import CountrySelect from "../country-select"
import LanguageSelect from "../language-select"
import {
  YmCloseIcon,
  YmMenuIcon,
  YmWordmark,
} from "../ym-icons"

type SideMenuProps = {
  regions: HttpTypes.StoreRegion[] | null
  locales: Locale[] | null
  currentLocale: string | null
}

const DRAWER_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop All", href: "/store" },
  { label: "Clothing", href: "/store" },
  { label: "Jewellery", href: "/store" },
  { label: "Our Story", href: "/#editorial-story" },
  { label: "Account", href: "/account" },
  { label: "Shopping Bag", href: "/cart" },
  { label: "Customer Support", href: "/contact" },
]

const SideMenu = ({ regions, locales, currentLocale }: SideMenuProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const countryToggleState = useToggleState()
  const languageToggleState = useToggleState()

  const close = () => setIsOpen(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        data-testid="nav-menu-button"
        aria-label="Open navigation menu"
        aria-expanded={isOpen}
        className="inline-flex items-center gap-2 py-2 text-xs uppercase tracking-[0.16em] text-ym-fg hover:text-ym-navy transition-colors"
      >
        <YmMenuIcon className="w-5 h-5" />
        <span className="hidden small:inline font-medium">Menu</span>
      </button>

      <Transition appear show={isOpen} as={Fragment}>
        <Dialog as="div" className="relative z-[80]" onClose={close}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div
              className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
              data-testid="side-menu-backdrop"
            />
          </Transition.Child>

          <div className="fixed inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 left-0 flex max-w-full pr-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-300"
                enterFrom="-translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-200"
                leaveFrom="translate-x-0"
                leaveTo="-translate-x-full"
              >
                <Dialog.Panel
                  className="pointer-events-auto w-screen max-w-sm bg-ym-navy text-white shadow-2xl flex flex-col h-full"
                  data-testid="nav-menu-popup"
                >
                  <div className="flex items-center justify-between px-6 h-16 border-b border-ym-slate/60">
                    <Dialog.Title className="sr-only">
                      {ymStoreConfig.brand.name} Navigation Menu
                    </Dialog.Title>
                    <YmWordmark inverted />
                    <button
                      type="button"
                      data-testid="close-menu-button"
                      onClick={close}
                      aria-label="Close navigation menu"
                      className="p-2 -mr-2 text-white/80 hover:text-white transition-colors"
                    >
                      <YmCloseIcon className="w-5 h-5" />
                    </button>
                  </div>

                  <nav
                    aria-label="Drawer navigation"
                    className="flex-1 overflow-y-auto px-6 py-8"
                  >
                    <p className="text-[11px] uppercase tracking-[0.2em] text-white/60 mb-5">
                      Navigation
                    </p>
                    <ul className="flex flex-col divide-y divide-ym-slate/40">
                      {DRAWER_LINKS.map((item) => (
                        <li key={item.label}>
                          <LocalizedClientLink
                            href={item.href}
                            onClick={close}
                            data-testid={`${item.label
                              .toLowerCase()
                              .replace(/\s+/g, "-")}-link`}
                            className="flex items-center justify-between py-3.5 text-lg font-medium tracking-wide text-white hover:text-ym-surface transition-colors"
                          >
                            <span>{item.label}</span>
                            <span
                              aria-hidden="true"
                              className="text-xs text-white/50"
                            >
                              &rarr;
                            </span>
                          </LocalizedClientLink>
                        </li>
                      ))}
                    </ul>
                  </nav>

                  <div className="border-t border-ym-slate/60 px-6 py-5 bg-ym-navy space-y-4">
                    {!!locales?.length && (
                      <div
                        className="flex items-center justify-between text-white/90"
                        onMouseEnter={languageToggleState.open}
                        onMouseLeave={languageToggleState.close}
                      >
                        <LanguageSelect
                          toggleState={languageToggleState}
                          locales={locales}
                          currentLocale={currentLocale}
                        />
                        <ArrowRightMini
                          className={clx(
                            "transition-transform duration-150",
                            languageToggleState.state ? "-rotate-90" : ""
                          )}
                        />
                      </div>
                    )}
                    {regions && (
                      <div
                        className="flex items-center justify-between text-white/90"
                        onMouseEnter={countryToggleState.open}
                        onMouseLeave={countryToggleState.close}
                      >
                        <CountrySelect
                          toggleState={countryToggleState}
                          regions={regions}
                        />
                        <ArrowRightMini
                          className={clx(
                            "transition-transform duration-150",
                            countryToggleState.state ? "-rotate-90" : ""
                          )}
                        />
                      </div>
                    )}
                    <p className="text-[11px] text-white/65 tracking-wide pt-1">
                      &copy; {new Date().getFullYear()}{" "}
                      {ymStoreConfig.brand.name}. All rights reserved.
                    </p>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  )
}

export default SideMenu
