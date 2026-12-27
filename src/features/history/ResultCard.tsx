import { Link } from 'react-router'
import type { Game, Score } from '../../../shared/stats'
import { dayText } from '../../components/format'
import { OutcomeBadge } from '../../components/OutcomeBadge'
import { gameLink } from './gameLink'

/** One finished match. `feature` is the large version for the newest one. */
export function ResultCard({
  game: g,
  teamName,
  feature,
  glass,
}: {
  game: Game
  teamName: string
  feature?: boolean
  /** For the large version on top of a header. */
  glass?: boolean
}) {
  return (
    <Link
      to={gameLink(g)}
      className={`relative flex h-full flex-col overflow-hidden rounded-xl ${
        feature
          ? `shine p-5 text-white shadow-md sm:p-6 ${glass ? 'bg-board-3/60 backdrop-blur-sm' : 'bg-stadium'}`
          : 'border border-line bg-sheet p-4 shadow-xs hover:border-board'
      }`}
    >
      <span className={`mb-2 flex items-center justify-between gap-3 text-sm ${feature ? 'text-chalk' : 'text-soft'}`}>
        {dayText(g.playedOn)}
        <OutcomeBadge outcome={g.outcome} />
      </span>
      <Line name={teamName} score={g.us} won={g.outcome === 'won'} feature={feature} />
      <Line name={g.opponent} score={g.them} won={g.outcome === 'lost'} feature={feature} />
      <span
        className={`mt-auto block text-sm ${feature ? 'border-t border-white/20 pt-3 font-semibold sm:text-base' : 'pt-1.5 text-soft'}`}
      >
        {g.result || 'Match was not finished'}
      </span>
    </Link>
  )
}

const Line = ({
  name,
  score,
  won,
  feature,
}: {
  name: string
  score: Score | null
  won: boolean
  feature?: boolean
}) => (
  <span className={`flex items-baseline justify-between gap-4 ${feature ? 'mb-3' : ''}`}>
    <span className={`min-w-0 truncate ${feature ? 'text-lg title sm:text-xl' : won ? 'font-semibold' : ''}`}>
      {name}
    </span>
    <span
      className={`shrink-0 figure ${feature ? 'text-4xl sm:text-5xl' : 'text-2xl'} ${won || feature ? '' : 'text-soft'}`}
    >
      {score ? `${score.runs}/${score.wickets}` : 'No score'}
    </span>
  </span>
)
