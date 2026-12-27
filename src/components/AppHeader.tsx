import type { ReactNode } from 'react'
import { BackLink } from './Button'

/** Blue bar at the top of every page. `tabs` sit along its lower edge. */
export const AppHeader = ({
  title,
  back,
  backLabel,
  action,
  tabs,
}: {
  title: string
  back?: string
  backLabel?: string
  action?: ReactNode
  tabs?: ReactNode
}) => (
  <header className="sticky top-0 z-10 pt-[env(safe-area-inset-top)] text-white bg-stadium">
    <div className="wide">
      <div className="flex min-h-16 items-center gap-3 lg:min-h-20">
        {back && <BackLink to={back} label={backLabel} />}
        <h1 className="min-w-0 truncate text-lg font-semibold lg:text-2xl">{title}</h1>
        <div className="ml-auto flex shrink-0 items-center gap-1">{action}</div>
      </div>
      {tabs}
    </div>
  </header>
)
