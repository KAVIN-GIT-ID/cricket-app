import type { PlayerStats } from '../../../shared/stats'
import { JerseyArt } from '../../components/JerseyArt'
import { photoUrl } from '../../components/photoUrl'

const ZOOM = 'absolute -z-10 transition-transform duration-300 group-hover:scale-103 motion-reduce:transition-none'

/** The player's photo, or their jersey, fading into the left of a card. */
export function PlayerArt({ player, photo, jersey }: { player: PlayerStats; photo: string; jersey: string }) {
  const src = photoUrl(player, 'full')
  return src ? (
    <img src={src} alt="" className={`${ZOOM} mask-l-from-60% object-cover object-[50%_15%] ${photo}`} />
  ) : (
    <JerseyArt name={player.name} number={player.profile?.jersey} className={`${ZOOM} drop-shadow-xl ${jersey}`} />
  )
}
