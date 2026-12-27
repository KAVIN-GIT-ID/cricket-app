import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { type App, currentUser, devLoginAllowed } from './lib/auth'
import { useDemo } from './lib/demo'
import { BadInput } from './lib/input'
import { authRoutes } from './routes/auth'
import { dashboardRoutes } from './routes/dashboard'
import { historyRoutes } from './routes/history'
import { matchRoutes } from './routes/matches'
import { teamRoutes } from './routes/teams'

export { MatchRoom } from './room'

const app = new Hono<App>().basePath('/api')

app.onError((e, c) => {
  if (e instanceof BadInput || e instanceof SyntaxError)
    return c.json({ error: e instanceof BadInput ? e.message : 'Bad request' }, 400)
  console.error(e)
  return c.json({ error: 'Something went wrong. Please try again.' }, 500)
})
app.notFound((c) => c.json({ error: 'Not found' }, 404))
app.use(bodyLimit({ maxSize: 1024 * 1024 }))
app.use(async (c, next) => {
  // Blocks other websites from acting with a signed-in user's cookie.
  if (c.req.method !== 'GET' && c.req.header('Origin') !== new URL(c.req.url).origin)
    return c.json({ error: 'Bad origin' }, 403)
  await next()
  // A WebSocket reply cannot be changed.
  if (c.res.status !== 101) {
    c.header('Cache-Control', 'no-store')
    c.header('X-Content-Type-Options', 'nosniff')
  }
})

// Signing in always starts from the real app, even from a demo session.
app.use((c, next) => (/\/auth\/(code|google|dev)$/.test(c.req.path) ? next() : useDemo(c, next)))

app.get('/session', async (c) =>
  c.json({
    user: await currentUser(c),
    googleClientId: c.env.GOOGLE_CLIENT_ID || null,
    codeLogin: !!(c.env.TEAM_CODE || c.env.SCORER_CODE),
    devLogin: devLoginAllowed(c),
  }),
)
app.route('/auth', authRoutes)
app.route('/teams', teamRoutes)
app.route('/matches', matchRoutes)
app.route('/history', historyRoutes)
app.route('/dashboard', dashboardRoutes)

export default app
