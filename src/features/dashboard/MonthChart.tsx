import { useState } from 'react'
import type { Dashboard } from '../../../shared/stats'
import { monthText } from '../../components/format'
import { Legend } from '../../components/Legend'
import { useWidth } from '../../components/screen'

/** One block per match, so the height is simply the number of matches. */
export function MonthChart({ months: all }: { months: Dashboard['months'] }) {
  const months = all.slice(-18)
  const [picked, setPicked] = useState(months.length - 1)
  const [box, width] = useWidth(360)
  const active = months[picked] ?? months.at(-1)
  if (!active) return null
  const tallest = Math.max(...months.map((m) => m.played))
  const unit = width > 500 ? Math.min(32, Math.floor(186 / tallest)) : 15
  return (
    <figure ref={box}>
      <Legend
        items={[
          { label: 'Won', className: 'bg-ours' },
          { label: 'Lost', className: 'bg-theirs' },
        ]}
      />
      <div className="flex rounded-lg border border-line bg-white px-2 pt-3">
        {months.map((m, n) => (
          <button
            key={m.month}
            aria-label={`${monthText(m.month)}: ${m.won} won, ${m.lost} lost`}
            onPointerEnter={() => setPicked(n)}
            onFocus={() => setPicked(n)}
            onClick={() => setPicked(n)}
            className={`min-w-0 flex-1 rounded-sm px-0.5 ${m === active ? 'bg-field' : ''}`}
          >
            <span
              className="flex flex-col justify-end gap-0.5 border-b border-line"
              style={{ height: tallest * unit + 4 }}
            >
              {Array.from({ length: m.lost }, (_, k) => (
                <span key={`l${k}`} className="rounded-xs bg-theirs" style={{ height: unit - 2 }} />
              ))}
              {Array.from({ length: m.tied }, (_, k) => (
                <span key={`t${k}`} className="rounded-xs bg-lamp" style={{ height: unit - 2 }} />
              ))}
              {Array.from({ length: m.won }, (_, k) => (
                <span key={`w${k}`} className="rounded-xs bg-ours" style={{ height: unit - 2 }} />
              ))}
            </span>
            <span className="block py-1 text-xs text-soft">{monthText(m.month).slice(0, width > 700 ? 3 : 1)}</span>
          </button>
        ))}
      </div>
      <figcaption aria-live="polite" className="mt-2 text-sm">
        <b>{monthText(active.month)}</b>:{' '}
        {active.played
          ? `${active.won} won, ${active.lost} lost${active.tied ? `, ${active.tied} tied` : ''}`
          : 'no finished matches'}
      </figcaption>
    </figure>
  )
}
