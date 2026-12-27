import type { ReactNode } from 'react'

type Column<T> = {
  short: string
  full: string
  value: (row: T) => ReactNode
  strong?: boolean
  /** Makes the heading a button that sorts by this column. */
  onSort?: () => void
}

/** A name column followed by number columns, used for batting and bowling. */
export function StatsTable<T extends { id: string }>({
  title,
  rows,
  name,
  columns,
  marked,
  middle,
}: {
  title: string
  rows: T[]
  name: (row: T, index: number) => ReactNode
  columns: Column<T>[]
  /** Rows to pick out with a coloured edge, such as batters at the crease. */
  marked?: (row: T) => boolean
  /** Centres each row, for names with a picture beside them. */
  middle?: boolean
}) {
  const cell = 'py-3 pl-2.5 text-right tabular-nums last:pr-4'
  return (
    <table className="w-full bg-sheet">
      <thead className="border-b border-line bg-sheet text-sm text-soft">
        <tr>
          <th scope="col" className="py-2.5 pl-4 text-left font-semibold">
            {title}
          </th>
          {columns.map((c) => (
            <th key={c.short} scope="col" className={`${cell} py-2.5 font-semibold`}>
              {c.onSort ? (
                <button
                  type="button"
                  aria-pressed={!!c.strong}
                  onClick={c.onSort}
                  className="-my-2 min-h-11 font-semibold hover:text-name aria-pressed:text-name aria-pressed:underline aria-pressed:decoration-2 aria-pressed:underline-offset-8"
                >
                  {c.short}
                </button>
              ) : (
                <abbr title={c.full} className="no-underline">
                  {c.short}
                </abbr>
              )}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, index) => (
          <tr
            key={r.id}
            className={`border-line not-last:border-b ${middle ? 'align-middle' : 'align-top'} ${marked?.(r) ? 'shadow-[inset_4px_0_var(--color-accent)]' : ''}`}
          >
            <th scope="row" className="py-3 pl-4 text-left font-semibold break-words text-name">
              {name(r, index)}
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
