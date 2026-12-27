import type { ReactNode } from 'react'

/** Label and value pairs in a compact grid. */
export const FigureList = ({ items }: { items: { label: string; value: ReactNode; note?: string }[] }) => (
  <dl
    className={`grid gap-px ${items.length === 4 ? 'grid-cols-2' : 'grid-cols-3'} ${items.length % 4 === 0 ? 'sm:grid-cols-4' : ''} overflow-hidden rounded-lg border border-line bg-line`}
  >
    {items.map((i) => (
      <div key={i.label} className="flex flex-col-reverse justify-end bg-white p-3">
        {i.note && <dd className="text-sm text-soft">{i.note}</dd>}
        <dt className="text-sm text-soft">{i.label}</dt>
        <dd className="text-2xl leading-tight font-semibold tabular-nums">{i.value}</dd>
      </div>
    ))}
  </dl>
)
