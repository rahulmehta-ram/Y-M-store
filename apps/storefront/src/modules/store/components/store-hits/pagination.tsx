"use client"

import { usePagination } from "react-instantsearch"

import { clx } from "@modules/common/components/ui"

const SearchPagination = () => {
  const { pages, currentRefinement, nbPages, refine } = usePagination({
    padding: 2,
  })

  if (nbPages <= 1) {
    return null
  }

  const renderPage = (page: number) => (
    <button
      key={page}
      className={clx(
        "inline-flex h-9 min-w-9 px-2.5 items-center justify-center border text-xs font-semibold tracking-wide transition-colors",
        {
          "bg-ym-navy border-ym-navy text-white": page === currentRefinement,
          "border-ym-border bg-white text-ym-muted hover:border-ym-navy hover:text-ym-fg":
            page !== currentRefinement,
        }
      )}
      disabled={page === currentRefinement}
      onClick={() => refine(page)}
    >
      {page + 1}
    </button>
  )

  const renderEllipsis = (key: string) => (
    <span
      key={key}
      className="inline-flex h-9 px-1 items-center text-xs text-ym-muted cursor-default"
    >
      ...
    </span>
  )

  const lastPage = nbPages - 1

  return (
    <div className="flex justify-center w-full mt-12 pt-6 border-t border-ym-border">
      <div className="flex gap-2 items-center" data-testid="product-pagination">
        {!pages.includes(0) && renderPage(0)}
        {!pages.includes(0) && !pages.includes(1) && renderEllipsis("start")}
        {pages.map(renderPage)}
        {!pages.includes(lastPage) &&
          !pages.includes(lastPage - 1) &&
          renderEllipsis("end")}
        {!pages.includes(lastPage) && renderPage(lastPage)}
      </div>
    </div>
  )
}

export default SearchPagination
