import { clx } from "@modules/common/components/ui"

type SearchFormProps = {
  countryCode: string
  defaultValue?: string
  className?: string
}

/** Plain GET form so search works without JavaScript and for browser agents. */
const SearchForm = ({ countryCode, defaultValue, className }: SearchFormProps) => (
  <form
    role="search"
    method="get"
    action={`/${countryCode}/search`}
    className={clx("flex gap-2", className)}
    {...{
      toolname: "search_products",
      tooldescription: "Search the store's products by keyword",
    }}
  >
    <label htmlFor="search-q" className="sr-only">
      Search products
    </label>
    <input
      id="search-q"
      type="search"
      name="q"
      defaultValue={defaultValue}
      placeholder="Search clothing, jewellery, essentials..."
      className="flex-1 h-11 px-4 border border-ym-border bg-white text-sm text-ym-fg placeholder:text-ym-muted/70 focus:outline-none focus:border-ym-navy"
    />
    <button
      type="submit"
      className="h-11 px-6 bg-ym-navy text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ym-slate transition-colors cursor-pointer"
    >
      Search
    </button>
  </form>
)

export default SearchForm
