import { Link } from 'react-router'
import type { Game, Score } from '../../../shared/stats'
import { dayText } from '../../components/format'
import { CricketArt } from '../../components/CricketArt'
import { OutcomeBadge } from '../../components/OutcomeBadge'
import { gameLink } from './gameLink'

/** One finished match. `feature` is the large version for the newest one, and `bright` puts it on a banner. */
export function ResultCard({
  game: g,
  teamName,
  feature,
  bright,
}: {
  game: Game
  teamName: string
  feature?: boolean
  bright?: boolean
}) {
  return (
    <Link
      to={gameLink(g)}
      className={`relative isolate flex h-full flex-col overflow-hidden card ${bright ? 'bg-festival' : 'text-ink'} ${
        feature ? `shine p-4 sm:p-5 ${bright ? 'pt-32! sm:pt-36!' : ''}` : 'p-4 hover:bg-field'
      }`}
    >
      {bright && <CricketArt className="top-0 right-0 h-26 sm:h-30" />}
      <span
        className={`mb-2 flex items-center justify-between gap-3 text-sm ${bright ? 'text-white/80' : 'text-soft'}`}
      >
        {dayText(g.playedOn)}
        <OutcomeBadge outcome={g.outcome} />
      </span>
      <Line name={teamName} score={g.us} won={g.outcome === 'won'} feature={feature} />
      <Line name={g.opponent} score={g.them} won={g.outcome === 'lost'} feature={feature} />
      <span
        className={`mt-auto block text-sm ${feature ? `border-t pt-3 font-semibold ${bright ? 'border-white/25' : 'border-line'}` : 'pt-1.5 text-soft'}`}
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
  <span className={`flex items-baseline justify-between gap-4 ${feature ? 'mb-2' : ''}`}>
    <span className={`min-w-0 truncate ${feature ? 'text-base title' : won ? 'font-semibold' : ''}`}>{name}</span>
    <span className={`shrink-0 figure ${feature ? 'text-3xl' : 'text-2xl'} ${won || feature ? '' : 'text-soft'}`}>
      {score ? `${score.runs}/${score.wickets}` : 'No score'}
    </span>
  </span>
)
