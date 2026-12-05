"use client"

import { Dialog, Transition } from "@headlessui/react"
import React, { Fragment } from "react"
import { YmCloseIcon } from "../ym-icons"

type SearchDrawerProps = {
  isOpen: boolean
  close: () => void
  children: React.ReactNode
}

const SearchDrawer = ({ isOpen, close, children }: SearchDrawerProps) => {
  return (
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
          <div className="fixed inset-0 bg-black/45 backdrop-blur-[2px]" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-hidden">
          <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-8">
            <Transition.Child
              as={Fragment}
              enter="transform transition ease-in-out duration-300"
              enterFrom="translate-x-full"
              enterTo="translate-x-0"
              leave="transform transition ease-in-out duration-200"
              leaveFrom="translate-x-0"
              leaveTo="translate-x-full"
            >
              <Dialog.Panel
                className="pointer-events-auto w-screen max-w-md"
                data-testid="search-drawer"
              >
                <div className="flex h-full flex-col border-l border-ym-border bg-white text-ym-fg shadow-2xl">
                  <div className="flex items-center justify-between border-b border-ym-border px-6 h-16">
                    <Dialog.Title className="text-xs font-semibold uppercase tracking-[0.2em] text-ym-fg">
                      Search Catalogue
                    </Dialog.Title>
                    <button
                      type="button"
                      onClick={close}
                      aria-label="Close search drawer"
                      className="p-2 -mr-2 text-ym-muted hover:text-ym-fg transition-colors"
                      data-testid="close-search-drawer"
                    >
                      <YmCloseIcon className="w-5 h-5" />
                    </button>
                  </div>
                  {children}
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}

export default SearchDrawer
