import { Outlet } from 'react-router'
import { PageStatus } from '../../components/feedback'
import { errorMessage } from '../../services/baseApi'
import { useSessionQuery } from './authApi'
import { SignInPage } from './SignInPage'

export function RequireAuth() {
  const { data, error, refetch } = useSessionQuery()
  if (!data) return <PageStatus what="your account" error={errorMessage(error)} onRetry={refetch} />
  return data.user ? <Outlet /> : <SignInPage session={data} />
}
