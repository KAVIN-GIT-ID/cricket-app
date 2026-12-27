export function Tabs<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div role="group" aria-label={label} className="mb-4 flex border-b border-line">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className="-mb-px min-h-11 min-w-0 flex-1 truncate border-b-3 border-transparent px-2 text-soft aria-pressed:border-ball aria-pressed:font-semibold aria-pressed:text-ink"
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
