const look = (label: string) => {
  if (label.includes('W')) return 'bg-ball text-white'
  if (label === '6' || label === 'nb6') return 'bg-six text-white'
  if (label === '4' || label === 'nb4') return 'bg-four text-white'
  return 'border border-soft/60 bg-line text-ink'
}

export const BallChip = ({ label }: { label: string }) => (
  <span
    className={`inline-grid h-8 min-w-8 place-items-center rounded-full px-1.5 text-sm font-semibold tabular-nums ${look(label)}`}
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
