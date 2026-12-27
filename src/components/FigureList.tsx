import type { ReactNode } from 'react'

/** Label and value pairs in a compact grid. */
export const FigureList = ({ items }: { items: { label: string; value: ReactNode; note?: string }[] }) => (
  <dl
    className={`grid gap-px ${items.length === 4 ? 'grid-cols-2' : 'grid-cols-3'} ${items.length % 4 === 0 ? 'sm:grid-cols-4' : ''} overflow-hidden rounded-lg border border-line bg-line`}
  >
    {items.map((i) => (
      <div key={i.label} className="flex flex-col-reverse justify-end bg-sheet p-3 lg:p-4">
        {i.note && <dd className="text-sm text-soft">{i.note}</dd>}
        <dt className="text-sm text-soft">{i.label}</dt>
        <dd className="mb-1 text-3xl figure">{i.value}</dd>
      </div>
    ))}
  </dl>
)
