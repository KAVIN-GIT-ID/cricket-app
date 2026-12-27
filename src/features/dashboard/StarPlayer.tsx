import { Link } from 'react-router'
import type { Leader } from './leaders'
import { PlayerArt } from './PlayerArt'

/** The large poster for whoever leads the most rankings. */
export const StarPlayer = ({ leader: { player, titles }, className = '' }: { leader: Leader; className?: string }) => (
  <Link
    to={`/players/${player.id}`}
    className={`group shine relative isolate flex min-h-96 flex-col overflow-hidden rounded-2xl p-5 text-white shadow-lg bg-stadium lg:p-6 ${className}`}
  >
    <span className="absolute top-1/2 -right-20 -z-10 size-96 -translate-y-1/2 rounded-full bg-lamp/25 blur-3xl" />
    <PlayerArt
      player={player}
      photo="inset-y-0 right-0 h-full w-3/5"
      jersey="top-16 -right-12 h-1/2 sm:top-8 sm:right-2 sm:h-[95%]"
    />
    <span className="absolute inset-0 -z-10 bg-linear-to-t from-board-3 via-board-3/40 via-55% to-transparent sm:bg-linear-to-r sm:via-board-3/50 sm:via-45% sm:to-75%" />
    <span className="w-fit rounded-full bg-lamp px-3 py-1 text-sm font-semibold text-board-3">
      Leads {titles.length} {titles.length === 1 ? 'ranking' : 'rankings'}
    </span>
    <span className="mt-3 text-4xl title sm:text-5xl">{player.name}</span>
    <span className="mt-1.5 text-chalk">{player.totals.matches} matches</span>
    <span className="mt-auto grid grid-cols-2 gap-x-6 gap-y-4 pt-24 sm:max-w-[60%] sm:pt-8">
      {titles.map((t, n) => (
        <span key={t.title} className={n === 0 ? 'col-span-2' : ''}>
          <b className={`block w-fit figure foil ${n === 0 ? 'text-7xl sm:text-8xl' : 'text-4xl'}`}>{t.figure}</b>
          <span className="mt-1 block text-sm text-chalk">{t.title}</span>
        </span>
      ))}
    </span>
  </Link>
)
