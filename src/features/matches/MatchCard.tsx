import { Link } from 'react-router'
import { plural } from '../../../shared/scoring'
import type { MatchListItem } from '../../services/http'

export function MatchCard({ match: m, onDelete }: { match: MatchListItem; onDelete?: () => void }) {
  return (
    <li className="flex flex-col overflow-hidden rounded-lg border border-line bg-white">
      <Link
        to={!onDelete || m.summary.status === 'done' ? `/m/${m.id}` : `/m/${m.id}/score`}
        className="block flex-1 p-4 hover:bg-field active:bg-field"
      >
        {m.names.map((name, i) => (
          <span key={i} className="flex justify-between gap-4 text-lg">
            <span className="truncate font-semibold">{name}</span>
            <span className="shrink-0 text-xl font-semibold tabular-nums">{m.summary.scores[i]}</span>
          </span>
        ))}
        <span className="mt-1 block text-soft">
          {m.summary.status === 'live' && <b className="text-ball">Live: </b>}
          {m.summary.text}
        </span>
      </Link>
      <div className="flex items-center justify-between border-t border-line pl-4 text-sm text-soft">
        {new Date(m.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })},{' '}
        {plural(m.overs, 'over')}
        <span className="shrink-0">
          <Link to={`/m/${m.id}`} className="inline-flex min-h-11 items-center px-3 font-semibold text-ink">
            Scorecard
          </Link>
          {onDelete && (
            <button className="min-h-11 px-3" onClick={onDelete} aria-label={`Delete ${m.names.join(' v ')}`}>
              Delete
            </button>
          )}
        </span>
      </div>
    </li>
  )
}
