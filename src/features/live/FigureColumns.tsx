export type FigureRow = { id: string; name: string; value: string; faded?: boolean }

const Column = ({ rows }: { rows: FigureRow[] }) => (
  <ul className="min-w-0 space-y-1.5 px-4">
    {rows.map((r) => (
      <li key={r.id} className={`flex justify-between gap-2 ${r.faded ? 'text-soft' : ''}`}>
        <span className="truncate">{r.name}</span>
        <span className="shrink-0 font-semibold tabular-nums">{r.value}</span>
      </li>
    ))}
  </ul>
)

/** Batters on the left, bowlers on the right. */
export const FigureColumns = ({ batters, bowlers }: { batters: FigureRow[]; bowlers: FigureRow[] }) => (
  <div className="grid grid-cols-2 divide-x divide-line text-sm">
    <Column rows={batters} />
    <Column rows={bowlers} />
  </div>
)
