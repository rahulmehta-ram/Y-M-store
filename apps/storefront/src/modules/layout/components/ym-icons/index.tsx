import React from "react"

export const YmWordmark = ({
  className = "",
  inverted = false,
}: {
  className?: string
  inverted?: boolean
}) => (
  <span
    className={`inline-flex items-center gap-2.5 tracking-[0.22em] font-semibold uppercase select-none ${
      inverted ? "text-white" : "text-ym-fg"
    } ${className}`}
  >
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M6.5 7L10 12.2V17M13.5 7L10 12.2M14.5 17V7L17.5 12L20.5 7V17"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
    <span className="text-xs xsmall:text-sm whitespace-nowrap">
      Y&amp;M STORE
    </span>
  </span>
)

export const YmMenuIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    aria-hidden="true"
    className={className}
  >
    <path d="M3 6.5h18M3 12h18M3 17.5h18" strokeLinecap="square" />
  </svg>
)

export const YmSearchIcon = ({
  className = "w-[18px] h-[18px]",
}: {
  className?: string
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    aria-hidden="true"
    className={className}
  >
    <circle cx="11" cy="11" r="7" />
    <path d="M16.2 16.2L21 21" strokeLinecap="square" />
  </svg>
)

export const YmAccountIcon = ({
  className = "w-[18px] h-[18px]",
}: {
  className?: string
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    aria-hidden="true"
    className={className}
  >
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20.5c1.6-3.6 4.4-5.2 7.5-5.2s5.9 1.6 7.5 5.2" />
  </svg>
)

export const YmBagIcon = ({
  className = "w-[18px] h-[18px]",
}: {
  className?: string
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    aria-hidden="true"
    className={className}
  >
    <path d="M5 8h14l-1 13H6L5 8Z" />
    <path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8" />
  </svg>
)

export const YmCloseIcon = ({
  className = "w-5 h-5",
}: {
  className?: string
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    aria-hidden="true"
    className={className}
  >
    <path d="M5 5l14 14M19 5L5 19" strokeLinecap="square" />
  </svg>
)

export const YmArrowRightIcon = ({
  className = "w-4 h-4",
}: {
  className?: string
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    aria-hidden="true"
    className={className}
  >
    <path d="M4 12h15M14 6l6 6-6 6" strokeLinecap="square" />
  </svg>
)
