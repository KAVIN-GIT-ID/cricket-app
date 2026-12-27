import { useId } from 'react'

const BODY =
  'M136 44 C150 66 250 66 264 44 L306 60 C318 92 320 150 316 210 L322 440 C250 452 150 452 78 440 L84 210 C80 150 82 92 94 60 Z'
const LEFT = 'M94 60 C62 70 40 92 30 128 L6 226 C30 242 58 248 80 246 L86 190 C82 140 84 96 94 60 Z'
const RIGHT = 'M306 60 C338 70 360 92 370 128 L394 226 C370 242 342 248 320 246 L314 190 C318 140 316 96 306 60 Z'

/** The back of a team jersey with the player's name and number, used until they have a photo. */
export function JerseyArt({ name, number, className = '' }: { name: string; number?: string; className?: string }) {
  const id = useId()
  const url = (part: string) => `url(#${id}${part})`
  const label = name.toUpperCase()
  return (
    <svg viewBox="0 0 400 450" aria-hidden className={className}>
      <defs>
        <linearGradient id={`${id}body`} x1="0" x2="1" y1="0" y2="0.35">
          <stop offset="0" stopColor="#223a8f" />
          <stop offset="0.45" stopColor="#1c2f78" />
          <stop offset="1" stopColor="#121d50" />
        </linearGradient>
        <linearGradient id={`${id}sleeve`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#4a78e6" />
          <stop offset="1" stopColor="#2549ab" />
        </linearGradient>
        <linearGradient id={`${id}fold`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.35" />
          <stop offset="0.16" stopColor="#fff" stopOpacity="0.07" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.84" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="1" stopColor="#000" stopOpacity="0.4" />
        </linearGradient>
        <pattern id={`${id}weave`} width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)">
          <rect width="22" height="9" fill="#fff" opacity="0.045" />
        </pattern>
      </defs>
      <path d={LEFT} fill={url('sleeve')} />
      <path d={RIGHT} fill={url('sleeve')} />
      <path d="M12 203 L6 226 C30 242 58 248 80 246 L82 224 C58 226 34 218 12 203 Z" fill="#14204c" />
      <path d="M388 203 L394 226 C370 242 342 248 320 246 L318 224 C342 226 366 218 388 203 Z" fill="#14204c" />
      <path d={BODY} fill={url('body')} />
      <path d={BODY} fill={url('weave')} />
      <path d={BODY} fill={url('fold')} />
      <g fill="none" strokeLinecap="round">
        <path d="M94 60 C82 96 80 150 84 210" stroke="#d9b23f" strokeWidth="4" />
        <path d="M306 60 C318 96 320 150 316 210" stroke="#d9b23f" strokeWidth="4" />
        <path
          d="M112 420 C122 350 118 300 104 250 M292 424 C280 360 284 300 298 256"
          stroke="#000"
          strokeOpacity="0.2"
          strokeWidth="7"
        />
      </g>
      <path d="M136 44 C150 22 250 22 264 44 C250 68 150 68 136 44 Z" fill="#2b4aa8" />
      <path d="M136 44 C150 68 250 68 264 44" fill="none" stroke="#fff" strokeWidth="4" />
      <text
        x="200"
        y="136"
        textAnchor="middle"
        fill="#fff"
        fontSize="38"
        className="figure"
        {...(label.length > 7 ? { textLength: 190, lengthAdjust: 'spacingAndGlyphs' } : {})}
      >
        {label}
      </text>
      {number && (
        <text
          x="200"
          y="300"
          textAnchor="middle"
          fill="#fff"
          stroke="#d9b23f"
          strokeWidth="5"
          paintOrder="stroke"
          fontSize={number.length > 2 ? 118 : 168}
          className="figure"
        >
          {number}
        </text>
      )}
    </svg>
  )
}
