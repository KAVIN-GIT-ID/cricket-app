import { useRouteError } from 'react-router'
import { Button, ButtonLink } from '../components/Button'
import { PageLayout } from '../components/PageLayout'

export const NotFound = () => (
  <PageLayout title="Page not found">
    <p className="mb-4">This link may be old or mistyped.</p>
    <ButtonLink to="/">Go to the team page</ButtonLink>
  </PageLayout>
)

export function RouteError() {
  console.error(useRouteError())
  return (
    <PageLayout title="This page stopped working">
      <p className="mb-4">Your scored balls are safe on this device. Reload to carry on.</p>
      <Button onClick={() => location.reload()}>Reload</Button>
    </PageLayout>
  )
}
