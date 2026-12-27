import type { ReactNode } from 'react'
import { BackLink } from './Button'

/** Bar at the top of every page. `tabs` sit along its lower edge. */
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
  <header className="sticky top-0 z-10 border-b border-line bg-sheet pt-[env(safe-area-inset-top)] lg:static lg:border-0 lg:bg-transparent lg:pt-4">
    <div className="wide">
      <div className="flex min-h-16 items-center gap-3 lg:min-h-20">
        {back && <BackLink to={back} label={backLabel} />}
        <h1 className="min-w-0 truncate text-lg title lg:text-3xl">{title}</h1>
        <div className="ml-auto flex shrink-0 items-center gap-1">{action}</div>
      </div>
      {tabs}
    </div>
  </header>
)
