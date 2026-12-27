const BOUNDARIES = new Set(['4', '6', 'nb4', 'nb6'])

export function BallChip({ label }: { label: string }) {
  const look = label.includes('W')
    ? 'bg-ball text-white'
    : BOUNDARIES.has(label)
      ? 'bg-lamp text-ink'
      : 'bg-board-2 text-white'
  return (
    <span
      className={`grid h-8 min-w-8 place-items-center rounded-full px-2 text-sm font-semibold tabular-nums ${look}`}
    >
      {label === '0' ? (
        <span role="img" aria-label="dot ball">
          •
        </span>
      ) : (
        label
      )}
    </span>
  )
}
