import { Hono } from 'hono'
import { type App, devLoginAllowed, signIn, signOut, verifyGoogle } from '../lib/auth'
import { bad } from '../lib/input'

export const authRoutes = new Hono<App>()

authRoutes.post('/google', async (c) => {
  const { credential } = await c.req.json<{ credential?: string }>()
  if (!c.env.GOOGLE_CLIENT_ID || typeof credential !== 'string') return bad('Google sign-in is not set up')
  const google = await verifyGoogle(credential, c.env.GOOGLE_CLIENT_ID).catch(() => null)
  if (!google) return c.json({ error: 'Google sign-in failed. Please try again.' }, 401)
  return c.json(await signIn(c, google.sub, google.name))
})
authRoutes.post('/dev', async (c) =>
  devLoginAllowed(c) ? c.json(await signIn(c, 'dev', 'Test Scorer')) : c.notFound(),
)
authRoutes.post('/logout', async (c) => {
  await signOut(c)
  return c.json({ ok: true })
})
