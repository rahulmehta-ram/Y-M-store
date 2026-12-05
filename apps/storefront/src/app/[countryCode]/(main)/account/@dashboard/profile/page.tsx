import { Metadata } from "next"

import { STORE_NAME } from "@lib/util/site"
import ProfilePhone from "@modules/account//components/profile-phone"
import ProfileBillingAddress from "@modules/account/components/profile-billing-address"
import ProfileEmail from "@modules/account/components/profile-email"
import ProfileName from "@modules/account/components/profile-name"
import { notFound } from "next/navigation"
import { listRegions } from "@lib/data/regions"
import { retrieveCustomer } from "@lib/data/customer"

export const metadata: Metadata = {
  title: "Profile",
  description: `View and edit your ${STORE_NAME} profile.`,
}

export default async function Profile() {
  const customer = await retrieveCustomer()
  const regions = await listRegions()

  if (!customer || !regions) {
    notFound()
  }

  return (
    <div
      className="w-full border border-ym-border bg-white p-6 xsmall:p-8"
      data-testid="profile-page-wrapper"
    >
      <div className="mb-8 pb-5 border-b border-ym-border flex flex-col gap-y-2">
        <h2 className="text-2xl font-semibold tracking-tight text-ym-fg">
          Profile
        </h2>
        <p className="text-xs xsmall:text-sm text-ym-muted">
          View and update your profile information, including your name, email,
          and phone number. You can also update your billing address.
        </p>
      </div>
      <div className="flex flex-col gap-y-6 w-full">
        <ProfileName customer={customer} />
        <Divider />
        <ProfileEmail customer={customer} />
        <Divider />
        <ProfilePhone customer={customer} />
        <Divider />
        {/* <ProfilePassword customer={customer} />
        <Divider /> */}
        <ProfileBillingAddress customer={customer} regions={regions} />
      </div>
    </div>
  )
}

const Divider = () => {
  return <div className="w-full h-px bg-ym-border" />
}
