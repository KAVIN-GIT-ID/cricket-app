import type { ReactNode } from 'react'

type Column<T> = { short: string; full: string; value: (row: T) => ReactNode; strong?: boolean }

/** A name column followed by number columns, used for batting and bowling. */
export function StatsTable<T extends { id: string }>({
  title,
  rows,
  name,
  columns,
  marked,
}: {
  title: string
  rows: T[]
  name: (row: T) => ReactNode
  columns: Column<T>[]
  /** Rows to pick out with a blue edge, such as batters at the crease. */
  marked?: (row: T) => boolean
}) {
  const cell = 'py-3 pl-2.5 text-right tabular-nums last:pr-4'
  return (
    <table className="w-full bg-white">
      <thead className="bg-field text-sm text-soft">
        <tr>
          <th scope="col" className="py-2.5 pl-4 text-left font-semibold">
            {title}
          </th>
          {columns.map((c) => (
            <th key={c.short} scope="col" className={`${cell} py-2.5 font-semibold`}>
              <abbr title={c.full} className="no-underline">
                {c.short}
              </abbr>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr
            key={r.id}
            className={`border-b border-line align-top ${marked?.(r) ? 'shadow-[inset_4px_0_var(--color-name)]' : ''}`}
          >
            <th scope="row" className="py-3 pl-4 text-left font-semibold break-words text-name">
              {name(r)}
            </th>
            {columns.map((c) => (
              <td key={c.short} className={`${cell} ${c.strong ? 'font-semibold' : ''}`}>
                {c.value(r)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
