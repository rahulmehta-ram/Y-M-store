"use client"

import clsx from "clsx"
import { useRefinementList } from "react-instantsearch"

type RefinementGroupProps = {
  attribute: string
  title: string
}

const RefinementGroup = ({ attribute, title }: RefinementGroupProps) => {
  const { items, refine } = useRefinementList({
    attribute,
    limit: 20,
    sortBy: ["count:desc", "name:asc"],
  })

  if (!items.length) {
    return null
  }

  return (
    <div className="flex flex-col gap-y-3 border-t border-ym-border pt-4">
      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
        {title}
      </span>
      <ul className="flex flex-col gap-y-2">
        {items.map((item) => (
          <li key={item.value}>
            <label className="flex cursor-pointer items-start gap-x-2">
              <input
                type="checkbox"
                checked={item.isRefined}
                onChange={() => refine(item.value)}
                className="mt-1 shrink-0 accent-ym-navy"
                data-testid={`refinement-${attribute}`}
              />
              <span
                className={clsx("text-xs min-w-0 break-words", {
                  "font-semibold text-ym-navy": item.isRefined,
                  "text-ym-muted hover:text-ym-fg": !item.isRefined,
                })}
              >
                {item.label}
              </span>
              <span className="text-xs shrink-0 text-ym-muted">
                ({item.count})
              </span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default RefinementGroup
