import { Hono } from 'hono'
import { type App, codeSubject, forgetUser, requireUser, signIn, signOut, verifyGoogle } from '../lib/auth'
import { enterDemo } from '../lib/demo'
import { bad, text } from '../lib/input'

export const authRoutes = new Hono<App>()

authRoutes.post('/code', async (c) => {
  const { code } = await c.req.json<{ code?: unknown }>()
  const subject = await codeSubject(text(code, 'Team code'))
  const review = c.env.REVIEW_CODE && subject === (await codeSubject(c.env.REVIEW_CODE))
  if (review) enterDemo(c)
  const user = await signIn(c, subject, review ? 'Reviewer (demo data)' : 'New Lions')
  return user ? c.json(user) : c.json({ error: 'That code is not right. Check it and try again.' }, 401)
})
authRoutes.post('/google', async (c) => {
  const { credential } = await c.req.json<{ credential?: unknown }>()
  if (!c.env.GOOGLE_CLIENT_ID || typeof credential !== 'string') return bad('Google sign-in is not set up')
  const google = await verifyGoogle(credential, c.env.GOOGLE_CLIENT_ID).catch(() => null)
  if (!google) return c.json({ error: 'Google sign-in failed. Please try again.' }, 401)
  const user = await signIn(c, google.sub, google.name, google.email)
  return user ? c.json(user) : c.json({ error: 'This Google account cannot be used here.' }, 403)
})
authRoutes.post('/dev', async (c) => {
  const user = await signIn(c, 'dev', 'Test Scorer')
  return user ? c.json(user) : c.notFound()
})
authRoutes.post('/forget', requireUser, async (c) => {
  const user = c.get('user')
  if (!user.google) return bad('Team codes are shared, so there are no personal details to delete')
  await forgetUser(c, user.id)
  return c.json({ ok: true })
})
authRoutes.post('/logout', async (c) => {
  await signOut(c)
  return c.json({ ok: true })
})
