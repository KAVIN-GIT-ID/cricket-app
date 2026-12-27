import { useId } from 'react'

const paint = (id: string, name: string) => `url(#${id}${name})`

/** Bat, ball and broken stumps in bright paint, for a `bg-festival` banner. Purely decorative. */
export function CricketArt({ className = '' }: { className?: string }) {
  const id = useId()
  return (
    <svg
      aria-hidden
      viewBox="0 0 420 260"
      className={`pointer-events-none absolute -z-10 overflow-visible ${className}`}
      fill="none"
      strokeLinecap="round"
    >
      <Paints id={id} />
      {/* Paint strokes. */}
      <g strokeWidth="13" opacity=".9">
        <path d="M20 236 118 138" stroke="#ff3d77" />
        <path d="M58 250 96 212" stroke="#ff9a2e" />
        <path d="M316 250 404 162" stroke="#27c4f5" />
        <path d="M352 256 400 208" stroke="#8d5bff" />
        <path d="M44 150 66 128" stroke="#27c4f5" strokeWidth="8" />
        <path d="M356 118 384 90" stroke="#ff9a2e" strokeWidth="8" />
      </g>
      {/* The ball with its trail. */}
      <Ball id={id} />
      {/* Stumps knocked apart, with the bails in the air. */}
      <g fill={paint(id, 'wood')}>
        <rect x="170" y="112" width="15" height="170" rx="7" transform="rotate(-13 178 270)" />
        <rect x="203" y="104" width="15" height="180" rx="7" />
        <rect x="238" y="112" width="15" height="170" rx="7" transform="rotate(12 246 270)" />
        <rect x="150" y="72" width="38" height="9" rx="4.5" transform="rotate(-34 169 76)" />
        <rect x="226" y="66" width="38" height="9" rx="4.5" transform="rotate(28 245 70)" />
      </g>
      {/* The bat. */}
      <Bat id={id} transform="translate(300 262) rotate(28)" />
      <g fill="#fff">
        <circle cx="132" cy="70" r="4" />
        <circle cx="284" cy="24" r="3" />
        <circle cx="392" cy="124" r="4" />
        <circle cx="92" cy="106" r="3" />
      </g>
      <g fill="#ffd36b">
        <circle cx="208" cy="42" r="5" />
        <circle cx="386" cy="40" r="4" />
        <circle cx="28" cy="190" r="4" />
      </g>
    </svg>
  )
}

/** A bat on its own, for a batter's card. */
export function BatArt({ className = '' }: { className?: string }) {
  const id = useId()
  return (
    <svg aria-hidden viewBox="-62 -190 210 214" className={className} fill="none" strokeLinecap="round">
      <Paints id={id} />
      <g strokeWidth="11">
        <path d="M-50-8 14-72" stroke="#ff3d77" />
        <path d="M-22 14 4-12" stroke="#ff9a2e" />
        <path d="M76-28 134-86" stroke="#27c4f5" />
        <path d="M88 4 116-24" stroke="#8d5bff" />
      </g>
      <Bat id={id} transform="rotate(28)" />
    </svg>
  )
}

/** A ball in flight, for a bowler's card. */
export function BallArt({ className = '' }: { className?: string }) {
  const id = useId()
  return (
    <svg
      aria-hidden
      viewBox="150 12 224 172"
      className={`[mask-image:linear-gradient(to_right,transparent,black_40%)] ${className}`}
      fill="none"
      strokeLinecap="round"
    >
      <Paints id={id} />
      <g strokeWidth="9">
        <path d="M212 176 256 132" stroke="#27c4f5" />
        <path d="M262 170 284 148" stroke="#ff9a2e" />
        <path d="M178 74 206 46" stroke="#8d5bff" />
      </g>
      <Ball id={id} />
    </svg>
  )
}

const Paints = ({ id }: { id: string }) => (
  <defs>
    <linearGradient id={`${id}wood`} x1="0" y1="0" x2="1" y2="0">
      <stop stopColor="#ffd36b" />
      <stop offset=".5" stopColor="#ff9a2e" />
      <stop offset="1" stopColor="#e8432e" />
    </linearGradient>
    <linearGradient id={`${id}bat`} x1="0" y1="0" x2="1" y2="0">
      <stop stopColor="#fff0cf" />
      <stop offset=".55" stopColor="#ffc978" />
      <stop offset=".56" stopColor="#f3a24a" />
      <stop offset="1" stopColor="#d9762c" />
    </linearGradient>
    <radialGradient id={`${id}ball`} cx=".35" cy=".3" r=".8">
      <stop stopColor="#ff9a6b" />
      <stop offset=".45" stopColor="#f0392f" />
      <stop offset="1" stopColor="#8d0f3a" />
    </radialGradient>
    <linearGradient id={`${id}trail`} x1="1" y1="0" x2="0" y2="1">
      <stop stopColor="#ffb02e" />
      <stop offset=".5" stopColor="#ff3d77" stopOpacity=".8" />
      <stop offset="1" stopColor="#ff3d77" stopOpacity="0" />
    </linearGradient>
  </defs>
)

const Ball = ({ id }: { id: string }) => (
  <>
    <path d="M326 40C250 50 170 88 112 172 186 116 256 92 338 84Z" fill={paint(id, 'trail')} />
    <g transform="translate(330 60) rotate(24)">
      <circle r="35" fill={paint(id, 'ball')} />
      <path d="M-7-34C6-14 6 14-7 34M7-34C20-14 20 14 7 34" stroke="#ffe3c2" strokeWidth="2.5" strokeDasharray="4 5" />
      <path d="M0-35C13-14 13 14 0 35" stroke="#ffe3c2" strokeWidth="1.5" />
    </g>
  </>
)

const Bat = ({ id, transform }: { id: string; transform: string }) => (
  <g transform={transform}>
    <rect x="-19" y="-128" width="38" height="140" rx="9" fill={paint(id, 'bat')} />
    <path d="M-19-119-6-142H6L19-119Z" fill="#ffc978" />
    <rect x="-6.5" y="-196" width="13" height="58" rx="6" fill="#27c4f5" />
    <path d="M-6-184 6-178M-6-172 6-166M-6-160 6-154" stroke="#0f6fa8" strokeWidth="2.5" />
    <path d="M-12-86H12M-12-76H12" stroke="#ff3d77" strokeWidth="5" />
  </g>
)
