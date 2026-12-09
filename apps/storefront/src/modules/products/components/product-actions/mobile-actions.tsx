import { Transition } from "@headlessui/react"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import { Button, clx } from "@modules/common/components/ui"
import React, { Fragment, useMemo } from "react"

type MobileActionsProps = {
  product: HttpTypes.StoreProduct
  variant?: HttpTypes.StoreProductVariant
  inStock?: boolean
  handleAddToCart: () => void
  isAdding?: boolean
  justAdded?: boolean
  show: boolean
}

const MobileActions: React.FC<MobileActionsProps> = ({
  product,
  variant,
  inStock,
  handleAddToCart,
  isAdding,
  justAdded,
  show,
}) => {
  const price = getProductPrice({
    product,
    variantId: variant?.id,
  })

  const selectedPrice = useMemo(() => {
    if (!price) {
      return null
    }
    const { variantPrice, cheapestPrice } = price

    return variantPrice || cheapestPrice || null
  }, [price])

  return (
    <div
      className={clx("lg:hidden inset-x-0 bottom-0 fixed z-50", {
        "pointer-events-none": !show,
      })}
    >
      <Transition
        as={Fragment}
        show={show}
        enter="ease-in-out duration-300"
        enterFrom="opacity-0"
        enterTo="opacity-100"
        leave="ease-in duration-300"
        leaveFrom="opacity-100"
        leaveTo="opacity-0"
      >
        <div
          className="bg-white flex flex-col gap-y-2.5 justify-center items-center p-4 h-full w-full border-t border-ym-border shadow-lg"
          data-testid="mobile-actions"
        >
          <div className="flex items-center justify-between w-full text-sm gap-3">
            <div className="min-w-0">
              <span
                className="block font-medium text-ym-fg truncate"
                data-testid="mobile-title"
              >
                {product.title}
              </span>
              {variant?.title && (product.variants?.length ?? 0) > 1 && (
                <span className="block text-[11px] text-ym-muted truncate">
                  {variant.title}
                </span>
              )}
            </div>
            {selectedPrice ? (
              <div className="flex items-baseline gap-x-2 text-ym-fg shrink-0">
                {selectedPrice.price_type === "sale" && (
                  <span className="line-through text-xs text-ym-muted">
                    {selectedPrice.original_price}
                  </span>
                )}
                <span
                  className={clx("font-semibold", {
                    "text-ym-navy": selectedPrice.price_type === "sale",
                  })}
                >
                  {selectedPrice.calculated_price}
                </span>
              </div>
            ) : (
              <div />
            )}
          </div>
          <Button
            type="button"
            onClick={handleAddToCart}
            disabled={!inStock || !variant || isAdding}
            className="w-full h-11 rounded-none bg-ym-navy hover:bg-ym-slate text-white text-xs font-semibold uppercase tracking-[0.16em] border-0 shadow-none"
            isLoading={isAdding}
            data-testid="mobile-cart-button"
          >
            {isAdding
              ? "Adding..."
              : !variant
              ? "Select a Size"
              : !inStock
              ? "Out of Stock"
              : justAdded
              ? "Added to Bag ✓"
              : "Add to Bag"}
          </Button>
        </div>
      </Transition>
    </div>
  )
}

export default MobileActions
