"use client"

import { Dialog, Transition } from "@headlessui/react"
import { deleteLineItem, retrieveCart, updateLineItem } from "@lib/data/cart"
import { CART_UPDATED_EVENT, notifyCartUpdated } from "@lib/util/cart-events"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"
import { Fragment, useEffect, useState } from "react"
import { YmBagIcon, YmCloseIcon } from "../ym-icons"

const countItems = (cart?: HttpTypes.StoreCart | null) =>
  cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0

const CartDropdown = ({
  cart: serverCart,
}: {
  cart?: HttpTypes.StoreCart | null
}) => {
  // Statically rendered pages cannot read the cart cookie on the server, so load in the browser and refresh on updates.
  const [clientCart, setClientCart] = useState<HttpTypes.StoreCart | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null)

  const cartState = clientCart ?? serverCart
  const totalItems = countItems(cartState)
  const subtotal = cartState?.subtotal ?? 0

  useEffect(() => {
    const syncCart = () => {
      retrieveCart()
        .then((cart) => setClientCart(cart))
        .catch(() => {})
    }

    if (!serverCart) {
      syncCart()
    }

    window.addEventListener(CART_UPDATED_EVENT, syncCart)
    return () => window.removeEventListener(CART_UPDATED_EVENT, syncCart)
  }, [serverCart])

  const sortedItems = cartState?.items?.length
    ? [...cartState.items].sort((a, b) =>
        (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
      )
    : []

  const open = () => setIsOpen(true)
  const close = () => setIsOpen(false)

  const handleQuantityChange = async (lineId: string, nextQuantity: number) => {
    setUpdatingItemId(lineId)
    try {
      if (nextQuantity <= 0) {
        await deleteLineItem(lineId)
      } else {
        await updateLineItem({ lineId, quantity: nextQuantity })
      }
      notifyCartUpdated()
    } finally {
      setUpdatingItemId(null)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={`Open shopping bag, ${totalItems} item${
          totalItems === 1 ? "" : "s"
        }`}
        aria-expanded={isOpen}
        data-testid="nav-cart-link"
        className="inline-flex items-center gap-2 py-2 text-xs uppercase tracking-[0.16em] text-ym-fg hover:text-ym-navy transition-colors"
      >
        <YmBagIcon className="w-[18px] h-[18px]" />
        <span className="hidden xsmall:inline font-medium">Cart</span>
        <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-ym-navy text-white text-[10px] font-semibold">
          {totalItems}
        </span>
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
                  className="pointer-events-auto w-screen max-w-md bg-white text-ym-fg shadow-2xl border-l border-ym-border flex flex-col h-full"
                  data-testid="nav-cart-dropdown"
                >
                  <div className="flex items-center justify-between px-6 h-16 border-b border-ym-border">
                    <Dialog.Title className="text-xs font-semibold uppercase tracking-[0.2em] text-ym-fg">
                      Shopping Bag ({totalItems})
                    </Dialog.Title>
                    <button
                      type="button"
                      onClick={close}
                      aria-label="Close shopping bag"
                      data-testid="close-cart-drawer"
                      className="p-2 -mr-2 text-ym-muted hover:text-ym-fg transition-colors"
                    >
                      <YmCloseIcon className="w-5 h-5" />
                    </button>
                  </div>

                  {cartState && sortedItems.length > 0 ? (
                    <>
                      <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-ym-border">
                        {sortedItems.map((item) => {
                          const isBusy = updatingItemId === item.id
                          return (
                            <div
                              className="py-5 first:pt-0 grid grid-cols-[88px_1fr] gap-4"
                              key={item.id}
                              data-testid="cart-item"
                            >
                              <LocalizedClientLink
                                href={`/products/${item.product_handle}`}
                                onClick={close}
                                className="block bg-ym-surface"
                              >
                                <Thumbnail
                                  thumbnail={item.thumbnail}
                                  images={item.variant?.product?.images}
                                  size="square"
                                  className="!rounded-none !shadow-none !p-1 bg-ym-surface"
                                />
                              </LocalizedClientLink>

                              <div className="flex flex-col justify-between min-w-0">
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0">
                                    <h3 className="text-sm font-medium text-ym-fg truncate">
                                      <LocalizedClientLink
                                        href={`/products/${item.product_handle}`}
                                        onClick={close}
                                        data-testid="product-link"
                                        className="hover:text-ym-navy transition-colors"
                                      >
                                        {item.title}
                                      </LocalizedClientLink>
                                    </h3>
                                    <LineItemOptions
                                      variant={item.variant}
                                      data-testid="cart-item-variant"
                                      data-value={item.variant}
                                    />
                                  </div>
                                  <div className="shrink-0">
                                    <LineItemPrice
                                      item={item}
                                      style="tight"
                                      currencyCode={cartState.currency_code}
                                    />
                                  </div>
                                </div>

                                <div className="flex items-center justify-between pt-3">
                                  <div className="inline-flex items-center border border-ym-border">
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        handleQuantityChange(
                                          item.id,
                                          item.quantity - 1
                                        )
                                      }
                                      aria-label={`Decrease quantity of ${item.title}`}
                                      className="w-7 h-7 flex items-center justify-center text-sm text-ym-fg hover:bg-ym-surface/50 disabled:opacity-40"
                                    >
                                      &minus;
                                    </button>
                                    <span
                                      className="px-2.5 text-xs font-medium tabular-nums"
                                      data-testid="cart-item-quantity"
                                      data-value={item.quantity}
                                    >
                                      {item.quantity}
                                    </span>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        handleQuantityChange(
                                          item.id,
                                          item.quantity + 1
                                        )
                                      }
                                      aria-label={`Increase quantity of ${item.title}`}
                                      className="w-7 h-7 flex items-center justify-center text-sm text-ym-fg hover:bg-ym-surface/50 disabled:opacity-40"
                                    >
                                      +
                                    </button>
                                  </div>

                                  <DeleteButton
                                    id={item.id}
                                    data-testid="cart-item-remove-button"
                                  >
                                    Remove
                                  </DeleteButton>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>

                      <div className="border-t border-ym-border px-6 py-5 bg-white space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs uppercase tracking-[0.14em] text-ym-muted">
                            Subtotal (excl. taxes)
                          </span>
                          <span
                            className="text-base font-semibold text-ym-fg"
                            data-testid="cart-subtotal"
                            data-value={subtotal}
                          >
                            {convertToLocale({
                              amount: subtotal,
                              currency_code: cartState.currency_code,
                            })}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 gap-2.5">
                          <LocalizedClientLink
                            href="/cart"
                            onClick={close}
                            data-testid="go-to-cart-button"
                            className="w-full py-3 px-5 bg-ym-navy text-white text-center text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-slate transition-colors"
                          >
                            View Shopping Bag
                          </LocalizedClientLink>
                          <LocalizedClientLink
                            href="/checkout"
                            onClick={close}
                            className="w-full py-3 px-5 border border-ym-navy text-ym-navy text-center text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-navy hover:text-white transition-colors"
                          >
                            Proceed to Checkout
                          </LocalizedClientLink>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center px-8 text-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-ym-surface/60 text-ym-navy flex items-center justify-center">
                        <YmBagIcon className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-ym-fg">
                          Your shopping bag is empty
                        </p>
                        <p className="text-xs text-ym-muted">
                          Browse Y&amp;M Store pieces to add items to your bag.
                        </p>
                      </div>
                      <LocalizedClientLink
                        href="/store"
                        onClick={close}
                        className="mt-2 py-3 px-6 bg-ym-navy text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-slate transition-colors"
                      >
                        Explore the Store
                      </LocalizedClientLink>
                    </div>
                  )}
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  )
}

export default CartDropdown
