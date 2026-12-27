import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/Button'
import { ErrorText } from '../../components/feedback'
import { PrivacyLink } from '../../components/PrivacyLink'
import { errorMessage } from '../../services/baseApi'
import type { Session } from '../../services/http'
import { useSignInMutation } from './authApi'
import { CodeForm } from './CodeForm'

type GoogleIdentity = {
  accounts: {
    id: {
      initialize: (o: { client_id: string; callback: (r: { credential: string }) => void }) => void
      renderButton: (el: HTMLElement, o: object) => void
    }
  }
}

function GoogleButton({ clientId, onCredential }: { clientId: string; onCredential: (credential: string) => void }) {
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
      google.accounts.id.initialize({ client_id: clientId, callback: (r) => onCredential(r.credential) })
      google.accounts.id.renderButton(box.current, { size: 'large', width: 280, text: 'continue_with' })
    }
    script.onerror = () => live && setFailed(true)
    document.head.appendChild(script)
    return () => {
      live = false
      script.remove()
    }
  }, [clientId, onCredential])
  return failed ? (
    <ErrorText>Could not load Google sign-in. Check your internet and reload.</ErrorText>
  ) : (
    <div ref={box} className="mt-4 min-h-11" />
  )
}

export function SignInPage({ session }: { session: Session }) {
  const [signIn, { error, isLoading }] = useSignInMutation()
  const [google] = useState(() => (credential: string) => void signIn({ provider: 'google', credential }))
  return (
    <main className="grid min-h-dvh content-center justify-items-center p-6 text-white bg-stadium">
      <div className="w-full max-w-sm">
        <img src="/icon-192.png" alt="" className="mb-4 size-20 rounded-2xl" />
        <h1 className="text-5xl leading-none font-semibold">New Lions</h1>
        <p className="mt-3 mb-8 text-lg text-chalk">Team stats, results and live scoring for New Lions, Coimbatore.</p>
        {session.codeLogin && <CodeForm busy={isLoading} onSubmit={(code) => signIn({ provider: 'code', code })} />}
        {session.googleClientId && <GoogleButton clientId={session.googleClientId} onCredential={google} />}
        {session.devLogin && (
          <Button variant="lamp" className="mt-3" onClick={() => signIn({ provider: 'dev' })}>
            Test login (this PC only)
          </Button>
        )}
        {!session.googleClientId && !session.codeLogin && !session.devLogin && <p>Sign-in is not set up yet.</p>}
        <ErrorText>{errorMessage(error)}</ErrorText>
        <PrivacyLink className="mt-6 -ml-1 text-sm text-chalk" />
      </div>
    </main>
  )
}
