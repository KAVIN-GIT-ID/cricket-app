import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import type { PlayerStats } from '../../../shared/stats'
import { JerseyArt } from '../../components/JerseyArt'
import { photoUrl } from '../../components/photoUrl'

/** A small foil card for the player who leads one ranking: the figure on the left, the player on the right. */
export function TopperCard({
  player,
  title,
  figure,
  detail,
  order,
  small,
}: {
  player: PlayerStats
  title: string
  figure: string
  detail: string
  /** Place in the row, so the shine passes from card to card. */
  order: number
  small?: boolean
}) {
  const photo = photoUrl(player, 'full')
  const zoom = 'transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none'
  return (
    <Link
      to={`/players/${player.id}`}
      style={{ '--shine-delay': `${order * 0.18}s` } as CSSProperties}
      className={`group shine relative isolate flex flex-col overflow-hidden rounded-xl text-white shadow-md bg-stadium hover:shadow-lg ${
        small ? 'h-30 p-3' : 'h-36 p-3 xl:h-42 xl:p-4'
      }`}
    >
      {photo ? (
        <img
          src={photo}
          alt=""
          loading="lazy"
          className={`absolute inset-y-0 right-0 -z-10 h-full w-3/5 mask-l-from-60% object-cover object-[50%_24%] ${zoom}`}
        />
      ) : (
        <JerseyArt
          name={player.name}
          number={player.profile?.jersey}
          className={`absolute -right-[4%] -z-10 ${small ? 'top-2 h-[66%] xl:top-[16%] xl:h-[98%]' : 'top-3 h-[62%] xl:top-[16%] xl:h-[98%]'} drop-shadow-lg ${zoom}`}
        />
      )}
      <span className="absolute inset-0 -z-10 bg-linear-to-r from-board-3 from-15% via-board-3/60 via-50% to-transparent to-80%" />
      <span className={`font-semibold ${small ? 'text-xs' : 'text-xs xl:text-sm'}`}>{title}</span>
      <span className={`mt-auto w-fit figure foil ${small ? 'text-3xl' : 'text-4xl xl:text-5xl'}`}>{figure}</span>
      <span className={`mt-1 truncate title ${small ? 'text-sm' : 'text-sm xl:text-base'}`}>{player.name}</span>
      <span className="mt-0.5 truncate text-xs text-chalk">{detail}</span>
    </Link>
  )
}
