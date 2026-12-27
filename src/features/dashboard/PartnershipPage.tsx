import { Link, useParams } from 'react-router'
import type { Partnership, PlayerStats } from '../../../shared/stats'
import clasp from '../../assets/clasp.webp'
import { Avatar } from '../../components/Avatar'
import { ButtonLink } from '../../components/Button'
import { CricketArt } from '../../components/CricketArt'
import { PageStatus } from '../../components/feedback'
import { dayText, decimal } from '../../components/format'
import { CompareIcon } from '../../components/icons'
import { JerseyArt } from '../../components/JerseyArt'
import { PageLayout } from '../../components/PageLayout'
import { cutUrl, photoUrl } from '../../components/photoUrl'
import { Section } from '../../components/Section'
import { boardById } from '../players/boards'
import { useDashboard } from './dashboardApi'
import { batterOf, RunShare } from './Partnerships'

const rate = (p: Partnership) => (p.balls ? decimal((p.total * 6) / p.balls) : '–')

/** One of the team's best stands. The address holds its place in the ranking, from 1. */
export function PartnershipPage() {
  const place = Number(useParams().place)
  const { data, stats, error, refetch } = useDashboard()
  if (!data || !stats) return <PageStatus what="partnership" error={error} onRetry={refetch} />
  const list = stats.partnerships
  const stand = list[place - 1]
  if (!stand)
    return (
      <PageLayout title="Partnership not found" back="/">
        <ButtonLink to="/">Back to the team</ButtonLink>
      </PageLayout>
    )
  const batters = stand.names.map((name) => batterOf(name, stats.players))
  const known = batters.filter((b): b is PlayerStats => 'totals' in b)
  return (
    <PageLayout title={stand.names.join(' and ')} back="/" backLabel="Team">
      <div className="grid gap-x-8 lg:grid-cols-2">
        <div className="min-w-0">
          <section className="relative isolate mb-9 overflow-hidden card p-4 bg-festival sm:p-5 sm:max-lg:grid sm:max-lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] sm:max-lg:gap-6 2xl:grid 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] 2xl:gap-6">
            <CricketArt className="hidden sm:top-3 sm:-left-2 sm:h-28 sm:max-lg:block 2xl:left-2 2xl:block 2xl:h-36" />
            <div className="relative self-end sm:max-lg:order-last 2xl:order-last">
              <ul className="grid grid-cols-2">
                {batters.map((b, i) => (
                  <li key={i} className="min-w-0">
                    <Portrait batter={b} runs={stand.runs[i]} />
                  </li>
                ))}
              </ul>
              <img
                src={clasp}
                alt=""
                className="pointer-events-none absolute bottom-0 left-1/2 w-[34%] -translate-x-1/2 sm:w-[40%]"
              />
            </div>
            <div className="mt-5 sm:max-lg:mt-auto sm:max-lg:pt-36 2xl:mt-auto 2xl:pt-44">
              <p className="text-sm text-white/80">Number {place} in the team's best partnerships</p>
              <dl className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-3">
                <Figure label="Runs" value={stand.total} large />
                <Figure label="Balls" value={stand.balls} />
                <Figure label="Runs an over" value={rate(stand)} />
              </dl>
            </div>
          </section>
          <Section title="How the runs were shared">
            <div className="card p-4 pt-2 sm:p-5 sm:pt-3">
              <RunShare partnership={stand} percent />
            </div>
            <p className="mt-3 text-sm text-soft">
              STUMPS does not say which match this was, or how many balls each batter faced.
            </p>
          </Section>
          {known.length > 0 && (
            <Section title={known.length > 1 ? 'The two batters' : 'The batter'} note="Figures from all matches">
              <ul className="grid gap-3 sm:grid-cols-2">
                {known.map((b) => (
                  <li key={b.id} className="min-w-0">
                    <Batter player={b} />
                  </li>
                ))}
              </ul>
              {known.length > 1 && (
                <ButtonLink
                  to={`/players/compare?a=${known[0].id}&b=${known[1].id}`}
                  variant="outline"
                  className="mt-3 w-full gap-2 sm:w-auto"
                >
                  <CompareIcon />
                  Compare them
                </ButtonLink>
              )}
            </Section>
          )}
        </div>
        <Section
          title="All best partnerships"
          note={data.snapshot ? `From STUMPS, up to ${dayText(data.snapshot.asOf)}` : undefined}
        >
          <ol className="divide-y divide-line overflow-hidden card">
            {list.map((p, n) => (
              <li key={n}>
                <Row partnership={p} place={n + 1} current={p === stand} players={stats.players} />
              </li>
            ))}
          </ol>
        </Section>
      </div>
    </PageLayout>
  )
}

/** Lets the edges of a picture melt into the banner. */
const FADE =
  '[clip-path:inset(0_1%_3%)] [mask-composite:intersect] mask-no-repeat [mask-image:linear-gradient(to_bottom,black_58%,transparent_97%),linear-gradient(to_right,transparent,black_16%_84%,transparent)]'

/** One batter standing in the banner, with their share of the runs. */
function Portrait({ batter: b, runs }: { batter: ReturnType<typeof batterOf>; runs: number }) {
  const cut = cutUrl(b)
  const photo = photoUrl(b, 'full')
  return (
    <div className="relative">
      <div className="aspect-[10/11]">
        {cut ? (
          <img src={cut} alt={b.name} className={`size-full scale-108 object-cover object-top ${FADE}`} />
        ) : photo ? (
          <img
            src={photo}
            alt={b.name}
            className="size-full [mask-image:radial-gradient(closest-side,black_55%,transparent)] object-cover object-[50%_15%]"
          />
        ) : (
          <JerseyArt
            name={b.name}
            number={'profile' in b ? b.profile?.jersey : undefined}
            className="mx-auto h-full pt-[12%] drop-shadow-xl"
          />
        )}
      </div>
      <p className="relative z-10 -mt-[16%] text-center">
        <span className="block text-4xl figure drop-shadow-md">{runs}</span>
        <span className="mt-1 block font-semibold break-words">{b.name}</span>
      </p>
    </div>
  )
}

const Figure = ({ label, value, large }: { label: string; value: string | number; large?: boolean }) => (
  <div className="flex flex-col-reverse">
    <dt className="mt-1 text-sm text-white/80">{label}</dt>
    <dd className={`figure ${large ? 'text-6xl' : 'text-3xl'}`}>{value}</dd>
  </div>
)

const Batter = ({ player }: { player: PlayerStats }) => (
  <Link to={`/players/${player.id}`} className="block card p-4 hover:bg-field">
    <span className="flex items-center gap-3">
      <Avatar player={player} />
      <span className="truncate text-lg title">{player.name}</span>
    </span>
    <span className="mt-4 grid grid-cols-3 gap-2">
      {[
        { id: 'runs', label: 'Runs' },
        { id: 'batAvg', label: 'Average' },
        { id: 'batSr', label: 'Strike rate' },
      ].map(({ id, label }) => (
        <span key={id}>
          <b className="block text-xl figure">{boardById(id).text(player.totals)}</b>
          <span className="mt-1 block text-xs text-soft">{label}</span>
        </span>
      ))}
    </span>
  </Link>
)

const Row = ({
  partnership: p,
  place,
  current,
  players,
}: {
  partnership: Partnership
  place: number
  current: boolean
  players: PlayerStats[]
}) => (
  <Link
    to={`/partnerships/${place}`}
    aria-current={current ? 'page' : undefined}
    className="flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-field aria-[current=page]:bg-total"
  >
    <span className={`w-5 shrink-0 text-center figure ${current ? 'text-us' : 'text-soft'}`}>{place}</span>
    <span className="flex shrink-0 -space-x-2 *:ring-2 *:ring-sheet">
      {p.names.map((name, i) => (
        <Avatar key={i} player={batterOf(name, players)} size="sm" />
      ))}
    </span>
    <span className="min-w-0 flex-1">
      <span className="block font-semibold">{p.names.join(' and ')}</span>
      <span className="block text-sm text-soft">
        {p.balls} balls, {rate(p)} an over
      </span>
    </span>
    <b className="shrink-0 text-2xl figure">{p.total}</b>
  </Link>
)
