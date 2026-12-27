import type { ReactNode } from 'react'
import { type PlayerStats, RATING_MATCHES } from '../../../shared/stats'
import { BackLink } from '../../components/Button'
import { JerseyArt } from '../../components/JerseyArt'
import { photoUrl } from '../../components/photoUrl'
import { styleText } from './CareerSection'

/** The player's photo with their headline figures over it. Tall on a phone or laptop, wide on a tablet. */
export function ProfileCard({
  player,
  teamName,
  place,
  rating,
  action,
}: {
  player: PlayerStats
  teamName: string
  /** Position in the team by MVP points, or 0 without any. */
  place: number
  rating: number | null
  action?: ReactNode
}) {
  const { totals: t } = player
  const photo = photoUrl(player, 'full')
  const jersey = player.profile?.jersey
  const style = styleText(player.profile)
  return (
    <section className="relative isolate flex min-h-[min(78svh,38rem)] flex-col overflow-hidden px-5 pt-[calc(1rem+env(safe-area-inset-top))] pb-5 text-white bg-stadium sm:min-h-[30rem] sm:px-6 lg:min-h-[min(44rem,calc(100svh-4rem))] lg:rounded-2xl lg:shadow-xl">
      {photo ? (
        <img
          src={photo}
          alt={player.name}
          className="absolute inset-0 -z-10 size-full object-cover object-[50%_15%] sm:object-[50%_25%] lg:object-[50%_15%]"
        />
      ) : (
        <JerseyArt
          name={player.name}
          number={jersey}
          className="absolute top-32 left-1/2 -z-10 h-[52%] -translate-x-1/2 drop-shadow-2xl sm:top-20 sm:right-10 sm:left-auto sm:h-3/5 sm:translate-x-0 lg:top-36 lg:right-auto lg:left-1/2 lg:h-[52%] lg:-translate-x-1/2"
        />
      )}
      {/* Keeps the words readable over the picture. */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgb(20_32_76/.7),transparent_28%_52%,rgb(20_32_76/.8)_74%,rgb(20_32_76)_92%)]" />
      <div className="flex items-start gap-2">
        <BackLink to="/players" label="All players" />
        <div className="min-w-0 pt-1">
          <h1 className="text-3xl title break-words">{player.name}</h1>
          <p className="text-chalk">
            {teamName}, {t.matches} {t.matches === 1 ? 'match' : 'matches'}
          </p>
          {style && <p className="text-chalk">{style}</p>}
        </div>
      </div>
      {photo && (jersey || place > 0) && (
        <p className="mt-5 flex w-fit flex-col-reverse text-shadow-lg">
          <span className="text-8xl figure text-white/80">{jersey || place}</span>
          <span className="text-sm font-semibold">{jersey ? 'Jersey' : 'MVP rank'}</span>
        </p>
      )}
      <div className="mt-auto pt-6">
        {action && <div className="mb-5">{action}</div>}
        <div className="sm:flex sm:items-end sm:gap-10 lg:block">
          <dl className="flex divide-x divide-white/40">
            <Headline label="Runs" value={t.runs} />
            <Headline label="Wickets" value={t.wickets} />
            <Headline label="Catches" value={t.catches} />
          </dl>
          <Rating value={rating} />
        </div>
      </div>
    </section>
  )
}

const Headline = ({ label, value }: { label: string; value: number }) => (
  <div className="flex flex-1 flex-col-reverse px-4 first:pl-0 sm:flex-none lg:flex-1">
    <dt className="text-sm text-chalk">{label}</dt>
    <dd className="mb-1 text-5xl figure">{value}</dd>
  </div>
)

function Rating({ value }: { value: number | null }) {
  if (value === null)
    return <p className="mt-5 text-sm text-chalk">Power rating starts after {RATING_MATCHES} matches.</p>
  return (
    <div className="mt-5 flex-1">
      <div aria-hidden className="flex gap-1">
        {[0, 25, 50, 75].map((from) => (
          <span key={from} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/30">
            <span
              className="block h-full bg-lamp"
              style={{ width: `${Math.min(100, Math.max(0, (value - from) * 4))}%` }}
            />
          </span>
        ))}
      </div>
      <p className="mt-2 flex justify-between text-sm">
        Power rating <b className="tabular-nums">{value}/100</b>
      </p>
      <p className="text-sm text-chalk">MVP points per match. The team's best is 100.</p>
    </div>
  )
}
