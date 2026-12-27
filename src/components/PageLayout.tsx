import type { ComponentProps, ReactNode } from 'react'
import { AppHeader } from './AppHeader'

export const PageLayout = ({ children, ...header }: ComponentProps<typeof AppHeader> & { children: ReactNode }) => (
  <>
    <AppHeader {...header} />
    <main className="mx-auto max-w-2xl px-4 pt-5 pb-16">{children}</main>
  </>
)
