import { useState } from 'react'
import { ConfirmDialog, Sheet } from '../../components/Dialog'
import { ErrorText } from '../../components/feedback'
import { NextIcon, UserIcon } from '../../components/icons'
import { errorMessage } from '../../services/baseApi'
import { useSessionQuery, useSignOutMutation } from './authApi'

const ROW = 'flex min-h-13 w-full items-center px-4 text-left hover:bg-total disabled:opacity-45'
const GROUP = 'divide-y divide-line overflow-hidden rounded-2xl bg-sheet'

/** Who is signed in. Tapping the name leads to the policy and to deleting the sign-in details. */
function AccountSheet({ onClose }: { onClose: () => void }) {
  const user = useSessionQuery().data?.user
  const [signOut, { error, isLoading }] = useSignOutMutation()
  const [details, setDetails] = useState(false)
  const [forgetting, setForgetting] = useState(false)
  if (!user) return null
  if (details)
    return (
      <Sheet key="details" title="Details" onClose={onClose} onBack={() => setDetails(false)}>
        <ErrorText>{errorMessage(error)}</ErrorText>
        <div className={GROUP}>
          <a href="/privacy" className={`${ROW} justify-between`}>
            Privacy policy
            <span className="text-soft">
              <NextIcon />
            </span>
          </a>
          {user.google && (
            <button
              type="button"
              disabled={isLoading}
              className={`${ROW} text-accent`}
              onClick={() => setForgetting(true)}
            >
              Delete my sign-in details
            </button>
          )}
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
      </Sheet>
    )
  return (
    <Sheet key="account" title="Account" onClose={onClose}>
      <div className={GROUP}>
        <button type="button" className={`${ROW} gap-3 py-3`} onClick={() => setDetails(true)}>
          <span
            aria-hidden
            className="grid size-14 shrink-0 place-items-center rounded-full text-2xl figure bg-festival"
          >
            {user.name[0]?.toUpperCase()}
          </span>
          <span className="min-w-0 flex-1">
            <span className="sr-only">Signed in as </span>
            <b className="block truncate text-lg">{user.name}</b>
            <span className="block text-sm text-soft">{user.role === 'scorer' ? 'Can score' : 'View only'}</span>
          </span>
          <span className="text-soft">
            <NextIcon />
          </span>
        </button>
      </div>
      <div className={`mt-4 ${GROUP}`}>
        <button
          type="button"
          disabled={isLoading}
          className={`${ROW} justify-center font-semibold text-accent`}
          onClick={() => signOut({})}
        >
          Sign out
        </button>
      </div>
      <ErrorText>{errorMessage(error)}</ErrorText>
    </Sheet>
  )
}

/** Opens the account sheet from a page header or the side menu. */
export function AccountButton({ label, className = '' }: { label?: string; className?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        aria-label="Account and sign out"
        onClick={() => setOpen(true)}
        className={`flex min-h-11 min-w-11 items-center justify-center gap-3 rounded-full hover:bg-field ${className}`}
      >
        <UserIcon />
        {label && <span className="min-w-0 truncate">{label}</span>}
      </button>
      {open && <AccountSheet onClose={() => setOpen(false)} />}
    </>
  )
}
