import { Link } from 'react-router'
import { plural } from '../../../shared/scoring'
import { CricketArt } from '../../components/CricketArt'
import type { MatchListItem } from '../../services/http'

export function MatchCard({ match: m, onDelete }: { match: MatchListItem; onDelete?: () => void }) {
  return (
    <li className="flex flex-col overflow-hidden card">
      <Link
        to={!onDelete || m.summary.status === 'done' ? `/m/${m.id}` : `/m/${m.id}/score`}
        className="relative isolate block flex-1 overflow-hidden p-4 bg-festival"
      >
        <CricketArt className="top-1 right-1 h-17" />
        <span
          className={`mb-12 block w-fit rounded-md px-2 py-0.5 text-xs font-semibold ${m.summary.status === 'live' ? 'bg-accent' : 'bg-white/20'}`}
        >
          {m.summary.status === 'live' ? 'Live now' : m.summary.status === 'done' ? 'Finished' : 'Not started'}
        </span>
        {m.names.map((name, i) => (
          <span key={i} className="flex items-baseline justify-between gap-4">
            <span className="truncate font-semibold">{name}</span>
            <span className="shrink-0 text-2xl figure">{m.summary.scores[i]}</span>
          </span>
        ))}
        <span className="mt-1 block text-white/80">{m.summary.text}</span>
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
