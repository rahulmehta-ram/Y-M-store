import repeat from "@lib/util/repeat"
import { HttpTypes } from "@medusajs/types"
import { Heading, Table } from "@modules/common/components/ui"

import Item from "@modules/cart/components/item"
import SkeletonLineItem from "@modules/skeletons/components/skeleton-line-item"

type ItemsTemplateProps = {
  cart?: HttpTypes.StoreCart
}

const ItemsTemplate = ({ cart }: ItemsTemplateProps) => {
  const items = cart?.items
  return (
    <div className="border border-ym-border bg-white px-5 xsmall:px-6 py-4">
      <div className="pb-4 border-b border-ym-border flex items-center justify-between">
        <Heading className="text-lg font-semibold tracking-tight text-ym-fg">
          Bag Items
        </Heading>
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-slate">
          {items?.reduce((acc, item) => acc + item.quantity, 0) ?? 0} total
        </span>
      </div>
      <Table>
        <Table.Header className="border-t-0">
          <Table.Row className="border-b border-ym-border text-[11px] font-semibold uppercase tracking-[0.16em] text-ym-slate hover:bg-transparent">
            <Table.HeaderCell className="!pl-0">Item</Table.HeaderCell>
            <Table.HeaderCell></Table.HeaderCell>
            <Table.HeaderCell>Quantity</Table.HeaderCell>
            <Table.HeaderCell className="hidden small:table-cell">
              Price
            </Table.HeaderCell>
            <Table.HeaderCell className="!pr-0 text-right">
              Total
            </Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {items
            ? items
                .sort((a, b) => {
                  return (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
                })
                .map((item) => {
                  return (
                    <Item
                      key={item.id}
                      item={item}
                      currencyCode={cart?.currency_code}
                    />
                  )
                })
            : repeat(5).map((i) => {
                return <SkeletonLineItem key={i} />
              })}
        </Table.Body>
      </Table>
    </div>
  )
}

export default ItemsTemplate
