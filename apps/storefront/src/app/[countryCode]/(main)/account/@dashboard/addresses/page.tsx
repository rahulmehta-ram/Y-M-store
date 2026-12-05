import { Metadata } from "next"
import { notFound } from "next/navigation"

import AddressBook from "@modules/account/components/address-book"

import { getRegion } from "@lib/data/regions"
import { retrieveCustomer } from "@lib/data/customer"

export const metadata: Metadata = {
  title: "Addresses",
  description: "View your addresses",
}

export default async function Addresses(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params
  const { countryCode } = params
  const customer = await retrieveCustomer()
  const region = await getRegion(countryCode)

  if (!customer || !region) {
    notFound()
  }

  return (
    <div
      className="w-full border border-ym-border bg-white p-6 xsmall:p-8"
      data-testid="addresses-page-wrapper"
    >
      <div className="mb-6 pb-5 border-b border-ym-border flex flex-col gap-y-2">
        <h2 className="text-2xl font-semibold tracking-tight text-ym-fg">
          Shipping Addresses
        </h2>
        <p className="text-xs xsmall:text-sm text-ym-muted">
          View and update your shipping addresses; saved addresses are ready for
          selection during checkout.
        </p>
      </div>
      <AddressBook customer={customer} region={region} />
    </div>
  )
}
