import type { ReactNode } from 'react'

const R = 42
const ROUND = 2 * Math.PI * R

/** A share out of 100 as a ring, with the figure in the middle and its meaning below. */
export const Ring = ({ share, label, note }: { share: number | null; label: string; note: ReactNode }) => (
  <div className="text-center">
    <div className="relative mx-auto size-28">
      <svg viewBox="0 0 100 100" aria-hidden className="size-full -rotate-90">
        <circle cx="50" cy="50" r={R} fill="none" strokeWidth="9" className="stroke-line" />
        {!!share && (
          <circle
            cx="50"
            cy="50"
            r={R}
            fill="none"
            strokeWidth="9"
            strokeDasharray={`${(share / 100) * ROUND} ${ROUND}`}
            className="stroke-ours"
          />
        )}
      </svg>
      <b className="absolute inset-0 grid place-items-center text-3xl figure">
        {share === null ? '–' : `${Math.round(share)}%`}
      </b>
    </div>
    <p className="mt-2 font-semibold">{label}</p>
    <p className="text-sm text-soft">{note}</p>
  </div>
)
