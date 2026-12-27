import { useCallback, useEffect, useRef, useState } from 'react'
import lion from '../../assets/lion.webp'
import logo from '../../assets/logo.webp'
import { Avatar } from '../../components/Avatar'
import { ErrorText } from '../../components/feedback'
import { PrivacyLink } from '../../components/PrivacyLink'
import { errorMessage } from '../../services/baseApi'
import type { Session } from '../../services/http'
import { useSignInMutation } from './authApi'
import { CodeForm } from './CodeForm'
import { forgetRecentAccount, loadRecentAccount, rememberAccount } from './recentAccount'

type GoogleIdentity = {
  accounts: {
    id: {
      initialize: (o: { client_id: string; callback: (r: { credential: string }) => void; login_hint?: string }) => void
      renderButton: (el: HTMLElement, o: object) => void
    }
  }
}

function GoogleButton({
  clientId,
  email,
  onCredential,
}: {
  clientId: string
  /** Skips Google's account list when we know who is signing in. */
  email?: string
  onCredential: (credential: string) => void
}) {
  const box = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let live = true
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.onload = () => {
      const { google } = window as unknown as { google: GoogleIdentity }
      if (!live || !box.current) return
      google.accounts.id.initialize({
        client_id: clientId,
        callback: (r) => onCredential(r.credential),
        login_hint: email,
      })
      google.accounts.id.renderButton(box.current, { size: 'large', width: 280, text: 'continue_with' })
    }
    script.onerror = () => live && setFailed(true)
    document.head.appendChild(script)
    return () => {
      live = false
      script.remove()
    }
  }, [clientId, email, onCredential])
  return failed ? (
    <ErrorText>Could not load Google sign-in. Check your internet and reload.</ErrorText>
  ) : (
    <div ref={box} className="flex min-h-11 justify-center" />
  )
}

export function SignInPage({ session }: { session: Session }) {
  const [signIn, { error, isLoading }] = useSignInMutation()
  const [recent, setRecent] = useState(loadRecentAccount)
  const google = useCallback(
    async (credential: string) => {
      if (!(await signIn({ provider: 'google', credential })).error) rememberAccount(credential)
    },
    [signIn],
  )
  const known = session.googleClientId ? recent : null
  return (
    <main className="relative isolate grid min-h-dvh grid-cols-1 items-center overflow-hidden p-5 bg-stadium">
      <img
        src={lion}
        alt=""
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[115dvh] max-w-none -translate-1/2 opacity-[0.09] lg:h-[135dvh]"
      />
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center justify-items-center gap-6 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <div className="text-center text-white">
          <img
            src={logo}
            alt="New Lions"
            width={1100}
            height={1044}
            className="mx-auto h-auto w-56 drop-shadow-2xl sm:w-72 lg:w-[34rem]"
          />
          <p className="mt-6 hidden text-2xl text-chalk lg:block">Every ball. Every run. Every New Lions match.</p>
        </div>
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
          <h1 className="text-3xl leading-tight font-semibold">{known ? 'Welcome back' : 'Welcome to New Lions'}</h1>
          <p className="mt-2 mb-6 text-soft">Sign in to see team stats, results and live scores.</p>
          {known && (
            <div className="mb-4 flex items-center gap-3 rounded-xl border border-line bg-field p-3">
              <Avatar player={{ id: known.email, name: known.name, photo: null }} />
              <p className="min-w-0">
                <b className="block truncate font-semibold">{known.name}</b>
                <span className="block truncate text-sm text-soft">{known.email}</span>
              </p>
            </div>
          )}
          {session.googleClientId && (
            <GoogleButton
              key={known?.email}
              clientId={session.googleClientId}
              email={known?.email}
              onCredential={google}
            />
          )}
          {known && (
            <button
              type="button"
              className="mx-auto mt-2 block min-h-11 px-2 font-semibold text-name underline"
              onClick={() => {
                forgetRecentAccount()
                setRecent(null)
              }}
            >
              Use another account
            </button>
          )}
          {session.googleClientId && session.codeLogin && (
            <p className="my-5 flex items-center gap-3 text-sm text-soft before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
              or use your team code
            </p>
          )}
          {session.codeLogin && <CodeForm busy={isLoading} onSubmit={(code) => signIn({ provider: 'code', code })} />}
          {!session.googleClientId && !session.codeLogin && <p>Sign-in is not set up yet.</p>}
          <ErrorText>{errorMessage(error)}</ErrorText>
          <PrivacyLink className="mt-4 -mb-3 -ml-1 text-sm text-soft" />
        </div>
      </div>
    </main>
  )
}
