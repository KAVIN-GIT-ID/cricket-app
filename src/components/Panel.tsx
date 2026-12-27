import type { ReactNode } from 'react'

/** A titled box on the dashboard. */
export const Panel = ({
  title,
  note,
  action,
  className = '',
  children,
}: {
  title: string
  note?: string
  action?: ReactNode
  className?: string
  children: ReactNode
}) => (
  <section
    className={`flex min-w-0 flex-col rounded-2xl border border-line bg-sheet p-4 shadow-sm lg:p-5 ${className}`}
  >
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
      <div>
        <h2 className="text-lg title">{title}</h2>
        {note && <p className="mt-0.5 text-sm text-soft">{note}</p>}
      </div>
      {action}
    </div>
    <div className="my-auto pt-4">{children}</div>
  </section>
)
