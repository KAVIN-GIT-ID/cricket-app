/** Small filter buttons where one is always picked. */
export const Chips = <T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { value: T; label: string; count?: number }[]
  value: T
  onChange: (v: T) => void
}) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-2">
    {options.map((o) => (
      <button
        key={o.value}
        type="button"
        aria-pressed={value === o.value}
        onClick={() => onChange(o.value)}
        className="min-h-11 rounded-full border border-line px-3.5 text-sm font-semibold hover:border-soft aria-pressed:border-board aria-pressed:bg-board aria-pressed:text-white"
      >
        {o.label}
        {o.count !== undefined && <span className="ml-1 font-normal tabular-nums">{o.count}</span>}
      </button>
    ))}
  </div>
)
