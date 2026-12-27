import type { ReactNode } from 'react'
import { BackLink } from './Button'

export function PageLayout({
  title,
  back,
  action,
  children,
}: {
  title: string
  back?: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <>
      <header className="bg-board text-white">
        <div className="mx-auto flex min-h-16 max-w-2xl items-center gap-3 px-4 py-2">
          {back && <BackLink to={back} />}
          <h1 className="font-board text-2xl">{title}</h1>
          <div className="ml-auto">{action}</div>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 pt-5 pb-16">{children}</main>
    </>
  )
}
