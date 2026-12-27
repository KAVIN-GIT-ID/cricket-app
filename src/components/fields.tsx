import { type ComponentProps, useId } from 'react'

const FIELD = 'min-h-12 w-full rounded-xl border border-line bg-sheet px-3 text-base'
const LABEL = 'mb-1.5 block font-semibold'

export function TextField({
  label,
  hideLabel,
  className = '',
  ...rest
}: { label: string; hideLabel?: boolean } & ComponentProps<'input'>) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : LABEL}>
        {label}
      </label>
      <input id={id} className={FIELD} {...rest} />
    </div>
  )
}

export function SelectField({
  label,
  hideLabel,
  className = '',
  ...rest
}: { label: string; hideLabel?: boolean } & ComponentProps<'select'>) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : LABEL}>
        {label}
      </label>
      <select id={id} className={FIELD} {...rest} />
    </div>
  )
}

export const CheckField = ({ label, className = '', ...rest }: { label: string } & ComponentProps<'input'>) => (
  <label className={`flex min-h-11 items-center gap-2.5 ${className}`}>
    <input type="checkbox" className="size-5 shrink-0 accent-board" {...rest} />
    <span className="truncate">{label}</span>
  </label>
)

export type Option<T extends string> = { value: T; label: string; note?: string }

/** A row of large buttons where one can be picked. Easier to hit outdoors than a dropdown. */
export function ChoiceField<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: Option<T>[]
  value: T | null
  onChange: (v: T) => void
}) {
  return (
    <fieldset className="mb-5">
      <legend className={LABEL}>{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className="min-h-12 rounded-xl border border-line bg-sheet px-4 text-left aria-pressed:border-board aria-pressed:bg-board aria-pressed:text-white"
          >
            {o.label}
            {o.note && <span className="ml-2 text-sm tabular-nums opacity-75">{o.note}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
