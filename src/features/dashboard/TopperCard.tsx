import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import type { Leader } from './leaders'
import { PlayerArt } from './PlayerArt'

/** A small foil card for a player who leads a ranking or two. `order` lets the shine pass from card to card. */
export const TopperCard = ({ leader: { player, titles }, order }: { leader: Leader; order: number }) => (
  <Link
    to={`/players/${player.id}`}
    style={{ '--shine-delay': `${order * 0.18}s` } as CSSProperties}
    className="group shine relative isolate flex h-full min-h-44 flex-col overflow-hidden rounded-2xl p-4 text-white shadow-md bg-stadium"
  >
    <PlayerArt
      player={player}
      photo="inset-y-0 right-0 h-full w-3/5"
      jersey="top-4 -right-3 h-3/5 xl:top-6 xl:h-[90%]"
    />
    <span className="absolute inset-0 -z-10 bg-linear-to-r from-board-3 from-15% via-board-3/60 via-50% to-transparent to-80%" />
    <span className="truncate text-base title sm:text-lg">{player.name}</span>
    <span className="text-sm text-chalk">{player.totals.matches} matches</span>
    <span className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-4">
      {titles.map((t) => (
        <span key={t.title}>
          <b className="block w-fit text-4xl figure foil">{t.figure}</b>
          <span className="mt-0.5 block text-xs text-chalk">{t.title}</span>
        </span>
      ))}
    </span>
  </Link>
)
