import { Container } from "@modules/common/components/ui"

import ChevronDown from "@modules/common/icons/chevron-down"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type OverviewProps = {
  customer: HttpTypes.StoreCustomer | null
  orders: HttpTypes.StoreOrder[] | null
}

const Overview = ({ customer, orders }: OverviewProps) => {
  return (
    <div data-testid="overview-page-wrapper">
      <div className="hidden small:block border border-ym-border bg-white p-8 space-y-8">
        <div className="text-xl font-semibold tracking-tight flex justify-between items-center pb-5 border-b border-ym-border">
          <span data-testid="welcome-message" data-value={customer?.first_name}>
            Hello {customer?.first_name}
          </span>
          <span className="text-xs font-normal text-ym-muted">
            Signed in as:{" "}
            <span
              className="font-semibold text-ym-fg"
              data-testid="customer-email"
              data-value={customer?.email}
            >
              {customer?.email}
            </span>
          </span>
        </div>
        <div className="flex flex-col space-y-8">
          <div className="flex flex-col gap-y-6 flex-1">
            <div className="grid grid-cols-2 gap-6">
              <div className="border border-ym-border bg-ym-surface/25 p-5 flex flex-col gap-y-2">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
                  Profile
                </h3>
                <div className="flex items-end gap-x-2">
                  <span
                    className="text-3xl font-semibold leading-none text-ym-fg"
                    data-testid="customer-profile-completion"
                    data-value={getProfileCompletion(customer)}
                  >
                    {getProfileCompletion(customer)}%
                  </span>
                  <span className="uppercase text-xs tracking-wide text-ym-muted">
                    Completed
                  </span>
                </div>
              </div>

              <div className="border border-ym-border bg-ym-surface/25 p-5 flex flex-col gap-y-2">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
                  Addresses
                </h3>
                <div className="flex items-end gap-x-2">
                  <span
                    className="text-3xl font-semibold leading-none text-ym-fg"
                    data-testid="addresses-count"
                    data-value={customer?.addresses?.length || 0}
                  >
                    {customer?.addresses?.length || 0}
                  </span>
                  <span className="uppercase text-xs tracking-wide text-ym-muted">
                    Saved
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-y-4">
              <div className="flex items-center justify-between border-b border-ym-border pb-3">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
                  Recent Orders
                </h3>
              </div>
              <ul
                className="flex flex-col gap-y-3"
                data-testid="orders-wrapper"
              >
                {orders && orders.length > 0 ? (
                  orders.slice(0, 5).map((order) => {
                    return (
                      <li
                        key={order.id}
                        data-testid="order-wrapper"
                        data-value={order.id}
                      >
                        <LocalizedClientLink
                          href={`/account/orders/details/${order.id}`}
                        >
                          <Container className="border border-ym-border bg-white hover:border-ym-navy rounded-none shadow-none flex justify-between items-center p-4 transition-colors">
                            <div className="grid grid-cols-3 grid-rows-2 text-xs gap-x-4 flex-1">
                              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ym-slate">
                                Date placed
                              </span>
                              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ym-slate">
                                Order number
                              </span>
                              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ym-slate">
                                Total amount
                              </span>
                              <span
                                className="text-ym-fg"
                                data-testid="order-created-date"
                              >
                                {new Date(order.created_at).toDateString()}
                              </span>
                              <span
                                className="font-semibold text-ym-navy"
                                data-testid="order-id"
                                data-value={order.display_id}
                              >
                                #{order.display_id}
                              </span>
                              <span
                                className="font-medium text-ym-fg"
                                data-testid="order-amount"
                              >
                                {convertToLocale({
                                  amount: order.total,
                                  currency_code: order.currency_code,
                                })}
                              </span>
                            </div>
                            <button
                              className="flex items-center justify-between text-ym-muted"
                              data-testid="open-order-button"
                            >
                              <span className="sr-only">
                                Go to order #{order.display_id}
                              </span>
                              <ChevronDown className="-rotate-90" />
                            </button>
                          </Container>
                        </LocalizedClientLink>
                      </li>
                    )
                  })
                ) : (
                  <span
                    className="text-xs text-ym-muted py-4"
                    data-testid="no-orders-message"
                  >
                    No recent orders
                  </span>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const getProfileCompletion = (customer: HttpTypes.StoreCustomer | null) => {
  let count = 0

  if (!customer) {
    return 0
  }

  if (customer.email) {
    count++
  }

  if (customer.first_name && customer.last_name) {
    count++
  }

  if (customer.phone) {
    count++
  }

  const billingAddress = customer.addresses?.find(
    (addr) => addr.is_default_billing
  )

  if (billingAddress) {
    count++
  }

  return (count / 4) * 100
}

export default Overview
