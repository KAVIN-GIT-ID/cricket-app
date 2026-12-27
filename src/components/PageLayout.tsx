import type { ComponentProps, ReactNode } from 'react'
import { AppHeader } from './AppHeader'

export const PageLayout = ({ children, ...header }: ComponentProps<typeof AppHeader> & { children: ReactNode }) => (
  <>
    <AppHeader {...header} />
    <main className="wide pt-5 pb-16 lg:pt-8">{children}</main>
  </>
)
