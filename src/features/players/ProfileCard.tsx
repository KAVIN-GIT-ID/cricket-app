import type { ReactNode } from 'react'
import { type PlayerStats, RATING_MATCHES } from '../../../shared/stats'
import { BackLink } from '../../components/Button'
import { JerseyArt } from '../../components/JerseyArt'
import { photoUrl } from '../../components/photoUrl'
import { styleText } from './CareerSection'

/** The player's photo and headline figures. Tall on a phone or laptop, photo beside the figures on a tablet. */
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
    <section
      className={`relative isolate flex flex-col overflow-hidden px-5 pt-[calc(1rem+env(safe-area-inset-top))] pb-5 sm:min-h-[30rem] sm:px-6 lg:card ${photo ? 'bg-sheet sm:pr-[calc(50%+1.5rem)] lg:min-h-0 lg:pr-6' : 'min-h-[min(78svh,38rem)] bg-studio lg:min-h-[min(44rem,calc(100svh-8rem))] lg:bg-studio'}`}
    >
      <div className="flex items-start gap-2">
        <BackLink to="/players" label="All players" />
        <div className="min-w-0 flex-1 pt-1">
          <h1 className="text-3xl title break-words">{player.name}</h1>
          <p className="text-soft">
            {teamName}, {t.matches} {t.matches === 1 ? 'match' : 'matches'}
          </p>
          {style && <p className="text-sm text-soft">{style}</p>}
        </div>
        {photo && (jersey || place > 0) && (
          <p className="flex flex-col-reverse text-right">
            <span className="text-sm text-soft">{jersey ? 'Jersey' : 'MVP rank'}</span>
            <span className="text-5xl figure">{jersey || place}</span>
          </p>
        )}
      </div>
      {photo ? (
        <img
          src={photo}
          alt={player.name}
          className="-mx-5 mt-4 h-[clamp(18rem,46svh,26rem)] w-[calc(100%+2.5rem)] max-w-none object-cover object-[50%_15%] sm:absolute sm:inset-y-0 sm:right-0 sm:m-0 sm:h-full sm:w-1/2 lg:static lg:-mx-6 lg:mt-4 lg:h-[clamp(16rem,42svh,24rem)] lg:w-[calc(100%+3rem)]"
        />
      ) : (
        <JerseyArt
          name={player.name}
          number={jersey}
          className="absolute top-32 left-1/2 -z-10 h-[52%] -translate-x-1/2 drop-shadow-2xl sm:top-20 sm:right-10 sm:left-auto sm:h-3/5 sm:translate-x-0 lg:top-36 lg:right-auto lg:left-1/2 lg:h-[52%] lg:-translate-x-1/2"
        />
      )}
      <div className="mt-auto pt-5">
        {action && <div className="mb-5">{action}</div>}
        <div className={photo ? '' : 'sm:flex sm:items-end sm:gap-10 lg:block'}>
          <dl className="flex divide-x divide-line">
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
    <dt className="text-sm text-soft">{label}</dt>
    <dd className="mb-1 text-5xl figure">{value}</dd>
  </div>
)

function Rating({ value }: { value: number | null }) {
  if (value === null)
    return <p className="mt-5 text-sm text-soft">Power rating starts after {RATING_MATCHES} matches.</p>
  return (
    <div className="mt-5 flex-1">
      <div aria-hidden className="flex gap-1">
        {[0, 25, 50, 75].map((from) => (
          <span key={from} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
            <span
              className="block h-full bg-accent"
              style={{ width: `${Math.min(100, Math.max(0, (value - from) * 4))}%` }}
            />
          </span>
        ))}
      </div>
      <p className="mt-2 flex justify-between text-sm">
        Power rating <b className="tabular-nums">{value}/100</b>
      </p>
      <p className="text-sm text-soft">MVP points per match. The team's best is 100.</p>
    </div>
  )
}
