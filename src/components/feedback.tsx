import type { ReactNode } from 'react'
import { Button } from './Button'

export const ErrorText = ({ children }: { children: ReactNode }) =>
  children ? (
    <p role="alert" className="my-3 rounded-md border border-ball bg-white p-3 text-ball">
      {children}
    </p>
  ) : null

export const Loading = ({ what }: { what: string }) => (
  <p role="status" className="text-soft">
    Loading {what}…
  </p>
)

/** Whole-page loading or error state, for when there is nothing else to show yet. */
export function PageStatus({
  what,
  error,
  onRetry,
  children,
}: {
  what: string
  error?: string | null
  onRetry?: () => void
  children?: ReactNode
}) {
  return (
    <main className="mx-auto max-w-2xl p-6">
      {error ? (
        <>
          <ErrorText>{error}</ErrorText>
          <div className="mt-3 flex gap-3">
            {onRetry && <Button onClick={onRetry}>Try again</Button>}
            {children}
          </div>
        </>
      ) : (
        <Loading what={what} />
      )}
    </main>
  )
}
