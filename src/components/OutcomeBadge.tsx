import type { Outcome } from '../../shared/stats'

const LOOK: Record<Outcome, { text: string; letter: string; className: string }> = {
  won: { text: 'Won', letter: 'W', className: 'bg-ours text-white' },
  lost: { text: 'Lost', letter: 'L', className: 'bg-ball text-white' },
  tied: { text: 'Tied', letter: 'T', className: 'bg-lamp text-board-3' },
  none: { text: 'No result', letter: '–', className: 'border border-line text-soft' },
}

export const OutcomeBadge = ({ outcome, short }: { outcome: Outcome; short?: boolean }) => {
  const { text, letter, className } = LOOK[outcome]
  return (
    <span
      className={`shrink-0 rounded-sm text-center text-sm font-semibold ${short ? 'w-7 py-1' : 'px-2 py-0.5'} ${className}`}
    >
      {short ? (
        <abbr title={text} className="no-underline">
          {letter}
        </abbr>
      ) : (
        text
      )}
    </span>
  )
}
