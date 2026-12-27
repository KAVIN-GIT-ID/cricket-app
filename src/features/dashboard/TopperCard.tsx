import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import type { Leader } from './leaders'
import { PlayerArt } from './PlayerArt'

/** A small card for a player who leads a ranking or two. `order` lets the shine pass from card to card. */
export const TopperCard = ({ leader: { player, titles }, order }: { leader: Leader; order: number }) => (
  <Link
    to={`/players/${player.id}`}
    style={{ '--shine-delay': `${order * 0.18}s` } as CSSProperties}
    className="group shine relative isolate flex h-full min-h-36 flex-col overflow-hidden card p-4 bg-studio"
  >
    <PlayerArt
      player={player}
      photo="inset-y-0 right-0 h-full w-3/5"
      jersey="top-4 -right-3 h-3/5 xl:top-6 xl:h-[90%]"
    />
    <span className="absolute inset-0 -z-10 bg-linear-to-r from-sheet from-15% via-sheet/60 via-50% to-transparent to-80%" />
    <span className="truncate text-base title">{player.name}</span>
    <span className="text-xs text-soft">{player.totals.matches} matches</span>
    <span className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-4">
      {titles.map((t) => (
        <span key={t.title}>
          <b className="block w-fit text-2xl figure sm:text-3xl">{t.figure}</b>
          <span className="mt-0.5 block text-xs text-soft">{t.title}</span>
        </span>
      ))}
    </span>
  </Link>
)
