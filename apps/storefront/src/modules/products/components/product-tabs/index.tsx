"use client"

import Back from "@modules/common/icons/back"
import FastDelivery from "@modules/common/icons/fast-delivery"
import Refresh from "@modules/common/icons/refresh"

import Accordion from "./accordion"
import { HttpTypes } from "@medusajs/types"

type ProductTabsProps = {
  product: HttpTypes.StoreProduct
}

const ProductTabs = ({ product }: ProductTabsProps) => {
  const tabs = [
    {
      label: "Product Information",
      component: <ProductInfoTab product={product} />,
    },
    {
      label: "Shipping & Returns",
      component: <ShippingInfoTab />,
    },
  ]

  return (
    <div className="w-full">
      <Accordion type="multiple">
        {tabs.map((tab, i) => (
          <Accordion.Item
            key={i}
            title={tab.label}
            headingSize="medium"
            value={tab.label}
          >
            {tab.component}
          </Accordion.Item>
        ))}
      </Accordion>
    </div>
  )
}

const ProductInfoTab = ({ product }: ProductTabsProps) => {
  return (
    <div className="text-xs leading-relaxed py-5 text-ym-muted">
      <div className="grid grid-cols-2 gap-x-6 gap-y-4">
        <div className="flex flex-col gap-y-3">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ym-slate">
              Material
            </span>
            <p className="mt-0.5 text-ym-fg">
              {product.material ? product.material : "-"}
            </p>
          </div>
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ym-slate">
              Origin
            </span>
            <p className="mt-0.5 text-ym-fg">
              {product.origin_country ? product.origin_country : "-"}
            </p>
          </div>
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ym-slate">
              Type
            </span>
            <p className="mt-0.5 text-ym-fg">
              {product.type ? product.type.value : "-"}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-y-3">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ym-slate">
              Weight
            </span>
            <p className="mt-0.5 text-ym-fg">
              {product.weight ? `${product.weight} g` : "-"}
            </p>
          </div>
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ym-slate">
              Dimensions
            </span>
            <p className="mt-0.5 text-ym-fg">
              {product.length && product.width && product.height
                ? `${product.length}L x ${product.width}W x ${product.height}H`
                : "-"}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

const ShippingInfoTab = () => {
  return (
    <div className="text-xs leading-relaxed py-5 text-ym-muted">
      <div className="grid grid-cols-1 gap-y-5">
        <div className="flex items-start gap-x-3">
          <FastDelivery />
          <div>
            <span className="font-semibold text-ym-fg">
              India &amp; international dispatch
            </span>
            <p className="max-w-sm mt-0.5">
              Shipping methods and regional delivery rates are displayed for
              your destination before payment at checkout.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-x-3">
          <Refresh />
          <div>
            <span className="font-semibold text-ym-fg">Careful packaging</span>
            <p className="max-w-sm mt-0.5">
              Clothing garments and jewellery pieces ship in protective studio
              packaging suitable for transit and storage.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-x-3">
          <Back />
          <div>
            <span className="font-semibold text-ym-fg">
              Returns &amp; client care
            </span>
            <p className="max-w-sm mt-0.5">
              Review our Returns &amp; Exchanges policy or reach Customer
              Concierge for sizing and checkout assistance.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductTabs
