export const Legend = ({ items }: { items: { label: string; className: string }[] }) => (
  <ul className="mb-2 flex flex-wrap gap-x-4 text-sm">
    {items.map((i) => (
      <li key={i.label} className="flex items-center gap-1.5">
        <span aria-hidden className={`size-2.5 rounded-full ${i.className}`} />
        {i.label}
      </li>
    ))}
  </ul>
)
