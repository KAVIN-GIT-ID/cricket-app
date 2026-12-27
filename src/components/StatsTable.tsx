import type { ReactNode } from 'react'

type Column<T> = { short: string; full: string; value: (row: T) => ReactNode; strong?: boolean }

/** A name column followed by number columns, used for batting and bowling. */
export function StatsTable<T extends { id: string }>({
  title,
  rows,
  name,
  columns,
}: {
  title: string
  rows: T[]
  name: (row: T) => ReactNode
  columns: Column<T>[]
}) {
  const cell = 'py-2 pl-3 text-right tabular-nums'
  return (
    <table className="w-full">
      <thead className="text-sm text-soft">
        <tr className="border-b border-line">
          <th scope="col" className="py-2 text-left font-normal">
            {title}
          </th>
          {columns.map((c) => (
            <th key={c.short} scope="col" className={`${cell} font-normal`}>
              <abbr title={c.full} className="no-underline">
                {c.short}
              </abbr>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id} className="border-b border-line align-top">
            <th scope="row" className="py-2 text-left font-semibold break-words">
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
