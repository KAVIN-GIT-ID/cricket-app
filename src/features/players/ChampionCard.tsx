import { Link } from 'react-router'
import type { PlayerStats } from '../../../shared/stats'
import lion from '../../assets/lion.webp'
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
      <img
        src={photo || lion}
        alt=""
        className={
          photo
            ? 'absolute inset-y-0 right-0 -z-10 h-full w-3/5 [mask-image:linear-gradient(to_right,transparent,black_45%)] object-cover object-[50%_15%] 2xl:w-full 2xl:[mask-image:linear-gradient(to_bottom,black_40%,transparent_85%)]'
            : 'absolute top-1/2 right-0 -z-10 h-[120%] max-w-none -translate-y-1/2 opacity-15 2xl:h-3/5'
        }
      />
      <span className="grid size-12 place-items-center rounded-full border-4 border-white/50 bg-lamp text-xl font-semibold text-ink">
        1
      </span>
      <div className="mt-auto pt-4">
        <span className="block text-xl font-semibold">{player.name}</span>
        <span className="block">
          <b className="text-5xl leading-tight font-semibold tabular-nums">{board.text(player.totals)}</b>
          <span className="ml-2 text-lg text-chalk">{board.label}</span>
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
