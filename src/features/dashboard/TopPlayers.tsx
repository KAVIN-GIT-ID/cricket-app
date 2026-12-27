import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import type { PlayerStats } from '../../../shared/stats'
import { boardById, rank } from '../players/boards'
import { BallArt, BatArt } from '../../components/CricketArt'
import { PlayerArt } from './PlayerArt'

type Face = { title: string; Art: typeof BatArt; player: PlayerStats; figures: { label: string; text: string }[] }

const SIDES = [
  {
    title: 'Top batter',
    Art: BatArt,
    boards: { runs: 'Runs', batAvg: 'Average', batSr: 'Strike rate', high: 'Highest score', sixes: 'Sixes' },
  },
  {
    title: 'Top bowler',
    Art: BallArt,
    boards: { wickets: 'Wickets', bowlAvg: 'Average', economy: 'Economy', best: 'Best bowling', dots: 'Dot balls' },
  },
]

/** The leading run scorer and the leading wicket taker, if there are any yet. */
export const topFaces = (players: PlayerStats[]): Face[] =>
  SIDES.flatMap(({ title, Art, boards }) => {
    const ids = Object.entries(boards)
    const [player] = rank(players, boardById(ids[0][0]))
    if (!player) return []
    return {
      title,
      Art,
      player,
      figures: ids.map(([id, label]) => ({ label, text: boardById(id).text(player.totals) })),
    }
  })

const SECONDS = 5

/** One poster that blends between the top batter and the top bowler. It waits while someone points at it. */
export function TopPlayers({ faces, className = '' }: { faces: Face[]; className?: string }) {
  const [second, setSecond] = useState(false)
  const [held, setHeld] = useState(false)
  const moves = faces.length > 1 && !held
  useEffect(() => {
    if (!moves) return
    const timer = setInterval(() => setSecond((v) => !v), SECONDS * 1000)
    return () => clearInterval(timer)
  }, [moves])
  return (
    <div
      className={`grid ${className}`}
      onPointerEnter={(e) => setHeld(e.pointerType === 'mouse')}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      {faces.map((face, n) => (
        // The first stays solid underneath, so the page never shows through while the second fades.
        <div
          key={face.title}
          inert={second !== (n === 1)}
          className={`min-w-0 [grid-area:1/1] ${n ? 'transition-opacity duration-1000 ease-in-out motion-reduce:transition-none' : ''} ${n && !second ? 'opacity-0' : ''}`}
        >
          <Poster {...face} />
        </div>
      ))}
    </div>
  )
}

const Poster = ({ title, Art, player, figures }: Face) => (
  <Link
    to={`/players/${player.id}`}
    className="group shine relative isolate flex h-full min-h-96 flex-col overflow-hidden card p-5 bg-studio sm:min-h-80"
  >
    <PlayerArt
      player={player}
      photo="top-0 right-0 h-3/5 w-3/5 sm:h-full sm:w-1/2"
      jersey="top-18 -right-10 h-1/2 sm:top-12 sm:right-2 sm:h-[92%] xl:top-28 xl:h-[72%] 2xl:top-12 2xl:h-[92%]"
    />
    <span className="absolute inset-0 -z-10 bg-linear-to-t from-sheet from-25% to-transparent to-60% sm:bg-linear-to-r sm:from-0% sm:via-sheet/30 sm:via-40% sm:to-55%" />
    <Art className="absolute right-3 bottom-4 -z-10 h-14 min-[24rem]:h-20 sm:top-6 sm:right-auto sm:bottom-auto sm:left-[31%] sm:h-40 xl:left-[27%] xl:h-32 2xl:left-[31%] 2xl:h-44" />
    <span className="w-fit rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-white">{title}</span>
    <span className="mt-3 text-3xl title">{player.name}</span>
    <span className="mt-1 text-sm text-soft">{player.totals.matches} matches</span>
    <span className="mt-auto grid grid-cols-2 gap-x-6 gap-y-3 pt-16 sm:max-w-[54%] sm:pt-6">
      {figures.map((f, n) => (
        <span key={f.label} className={n === 0 ? 'col-span-2' : ''}>
          <b className={`block w-fit figure ${n === 0 ? 'text-5xl' : 'text-2xl'}`}>{f.text}</b>
          <span className="mt-0.5 block text-xs text-soft">{f.label}</span>
        </span>
      ))}
    </span>
  </Link>
)
