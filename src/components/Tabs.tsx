/** Tabs for the page header. They scroll sideways when they do not fit. */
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
    <div
      role="group"
      aria-label={label}
      className="-mx-2 flex [scrollbar-width:none] overflow-x-auto lg:mx-0 lg:border-b lg:border-line"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={(e) => {
            onChange(o.value)
            e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest' })
          }}
          className="min-h-11 flex-1 border-b-3 border-transparent px-3 whitespace-nowrap text-soft hover:text-ink aria-pressed:border-accent aria-pressed:font-semibold aria-pressed:text-ink lg:flex-none lg:px-5"
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
