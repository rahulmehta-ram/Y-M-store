import { EllipseMiniSolid } from "@medusajs/icons"
import { Label, RadioGroup, Text, clx } from "@modules/common/components/ui"
type FilterRadioGroupProps = {
  title: string
  items: {
    value: string
    label: string
  }[]
  value: string
  handleChange: (value: string) => void
  "data-testid"?: string
}

const FilterRadioGroup = ({
  title,
  items,
  value,
  handleChange,
  "data-testid": dataTestId,
}: FilterRadioGroupProps) => {
  return (
    <div className="flex flex-col gap-y-3">
      <Text className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ym-slate">
        {title}
      </Text>
      <RadioGroup data-testid={dataTestId} className="space-y-1.5">
        {items?.map((i) => (
          <div key={i.value} className="flex items-center gap-x-2">
            <span
              aria-hidden="true"
              className={clx(
                "inline-flex w-3 items-center justify-center text-ym-navy",
                {
                  "opacity-100": i.value === value,
                  "opacity-0": i.value !== value,
                }
              )}
            >
              <EllipseMiniSolid />
            </span>
            <RadioGroup.Item
              checked={i.value === value}
              onChange={() => handleChange(i.value)}
              className="hidden peer"
              id={i.value}
              value={i.value}
            />
            <Label
              htmlFor={i.value}
              className={clx(
                "!text-xs !transform-none tracking-wide hover:cursor-pointer transition-colors",
                {
                  "font-semibold text-ym-navy": i.value === value,
                  "text-ym-muted hover:text-ym-fg": i.value !== value,
                }
              )}
              data-testid="radio-label"
              data-active={i.value === value}
            >
              {i.label}
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  )
}

export default FilterRadioGroup
