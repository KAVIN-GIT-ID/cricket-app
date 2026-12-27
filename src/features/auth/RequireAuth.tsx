import { Outlet } from 'react-router'
import { ButtonLink } from '../../components/Button'
import { PageStatus } from '../../components/feedback'
import { PageLayout } from '../../components/PageLayout'
import { errorMessage } from '../../services/baseApi'
import { useIsScorer, useSessionQuery } from './authApi'
import { SignInPage } from './SignInPage'

export function RequireAuth() {
  const { data, error, refetch } = useSessionQuery()
  if (!data) return <PageStatus what="your team" error={errorMessage(error)} onRetry={refetch} />
  return data.user ? <Outlet /> : <SignInPage session={data} />
}

export function RequireScorer() {
  if (useIsScorer()) return <Outlet />
  return (
    <PageLayout title="Scorers only" back="/matches">
      <p className="mb-4">You signed in with the viewing code. To score, sign out and use the scorer code.</p>
      <ButtonLink to="/matches">Go to matches</ButtonLink>
    </PageLayout>
  )
}
