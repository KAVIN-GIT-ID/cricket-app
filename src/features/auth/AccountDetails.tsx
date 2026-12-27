import { useState } from 'react'
import { Button } from '../../components/Button'
import { ConfirmDialog, Dialog } from '../../components/Dialog'
import { ErrorText } from '../../components/feedback'
import { UserIcon } from '../../components/icons'
import { PrivacyLink } from '../../components/PrivacyLink'
import { errorMessage } from '../../services/baseApi'
import { useSessionQuery, useSignOutMutation } from './authApi'

/** Who is signed in, with the ways to leave. */
export function AccountDetails() {
  const user = useSessionQuery().data?.user
  const [signOut, { error, isLoading }] = useSignOutMutation()
  const [forgetting, setForgetting] = useState(false)
  if (!user) return null
  return (
    <>
      <div className="mb-5 flex items-center gap-3 rounded-xl p-4 text-white bg-stadium">
        <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-white/15 text-xl figure">
          {user.name[0]?.toUpperCase()}
        </span>
        <p className="min-w-0">
          <span className="sr-only">Signed in as </span>
          <b className="block truncate text-lg">{user.name}</b>
          <span className="block text-sm text-chalk">{user.role === 'scorer' ? 'Can score' : 'View only'}</span>
        </p>
      </div>
      <ErrorText>{errorMessage(error)}</ErrorText>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button variant="outline" disabled={isLoading} onClick={() => signOut({})}>
          Sign out
        </Button>
        {user.google && (
          <button className="min-h-11 px-1 font-semibold underline" onClick={() => setForgetting(true)}>
            Delete my sign-in details
          </button>
        )}
        <PrivacyLink />
      </div>
      {forgetting && (
        <ConfirmDialog
          title="Delete your sign-in details?"
          confirm="Delete details"
          cancel="Keep them"
          onClose={() => setForgetting(false)}
          onConfirm={() => {
            void signOut({ forget: true })
            setForgetting(false)
          }}
        >
          Your Google name and email will be removed and you will be signed out. Team scores and player records stay.
        </ConfirmDialog>
      )}
    </>
  )
}

/** Opens the account details from a page header or the side menu. */
export function AccountButton({ label, className = '' }: { label?: string; className?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        aria-label="Account and sign out"
        onClick={() => setOpen(true)}
        className={`flex min-h-11 min-w-11 items-center justify-center gap-3 rounded-full hover:bg-white/10 ${className}`}
      >
        <UserIcon />
        {label && <span className="min-w-0 truncate">{label}</span>}
      </button>
      {open && (
        <Dialog title="Account" onClose={() => setOpen(false)}>
          <AccountDetails />
          <Button className="mt-6 w-full" onClick={() => setOpen(false)}>
            Close
          </Button>
        </Dialog>
      )}
    </>
  )
}
