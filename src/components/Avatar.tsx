import { photoUrl } from './photoUrl'

const SIZE = {
  sm: 'size-9 text-sm',
  md: 'size-12 text-base',
  lg: 'size-16 text-2xl',
  xl: 'size-24 text-3xl sm:size-32',
}

/** The player's photo, or their initials until there is one. */
export function Avatar({
  player,
  size = 'md',
}: {
  player: { id: string; name: string; photo: string | null }
  size?: keyof typeof SIZE
}) {
  const look = `${SIZE[size]} shrink-0 rounded-full`
  if (player.photo)
    return <img src={photoUrl(player, 'thumb')!} alt="" loading="lazy" className={`${look} bg-line object-cover`} />
  return (
    <span aria-hidden className={`${look} grid place-items-center bg-total figure text-name`}>
      {initials(player.name)}
    </span>
  )
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('')
