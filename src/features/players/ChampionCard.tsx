import { Link } from 'react-router'
import type { PlayerStats } from '../../../shared/stats'
import { JerseyArt } from '../../components/JerseyArt'
import { photoUrl } from '../../components/photoUrl'
import { type Board, factsFor } from './boards'

/** Whoever leads the chosen ranking. */
export function ChampionCard({ player, board }: { player: PlayerStats; board: Board }) {
  const photo = photoUrl(player, 'full')
  return (
    <Link
      to={`/players/${player.id}`}
      className="relative isolate flex min-h-56 flex-col overflow-hidden rounded-2xl p-5 text-white shadow-lg bg-stadium 2xl:min-h-[30rem]"
    >
      {photo ? (
        <img
          src={photo}
          alt=""
          className="absolute inset-y-0 right-0 -z-10 h-full w-3/5 [mask-image:linear-gradient(to_right,transparent,black_45%)] object-cover object-[50%_15%] 2xl:w-full 2xl:[mask-image:linear-gradient(to_bottom,black_40%,transparent_85%)]"
        />
      ) : (
        <JerseyArt
          name={player.name}
          number={player.profile?.jersey}
          className="absolute top-3 -right-6 -z-10 h-4/5 2xl:top-4 2xl:right-auto 2xl:left-1/2 2xl:h-3/5 2xl:-translate-x-1/2 2xl:[mask-image:linear-gradient(to_bottom,black_65%,transparent)]"
        />
      )}
      <span className="grid size-12 place-items-center rounded-full border-4 border-white/50 bg-lamp text-2xl figure text-ink">
        1
      </span>
      <div className="mt-auto pt-4">
        <span className="block text-2xl title">{player.name}</span>
        <span className="block">
          <b className="text-7xl figure">{board.text(player.totals)}</b>
          <span className="ml-2 text-chalk">{board.label}</span>
        </span>
        <span className="mt-3 flex gap-6">
          {factsFor(board).map((f) => (
            <span key={f.full}>
              <b className="block font-semibold tabular-nums">{f.text(player.totals)}</b>
              <span className="text-sm text-chalk">{f.full}</span>
            </span>
          ))}
        </span>
      </div>
    </Link>
  )
}
