/** A plain link, because the policy is a separate page that also works without the app. */
export const PrivacyLink = ({ className = '' }: { className?: string }) => (
  <a href="/privacy" className={`inline-flex min-h-11 items-center px-1 font-semibold underline ${className}`}>
    Privacy policy
  </a>
)
