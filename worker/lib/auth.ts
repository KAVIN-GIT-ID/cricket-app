import { and, eq, gt, lt } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import type { Context, MiddlewareHandler } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { createRemoteJWKSet, jwtVerify } from 'jose'
import type { Env } from '../env'
import { sessions, users } from '../schema'
import { DEMO_PREFIX } from './demo'

/** Viewers see everything. Scorers can also change teams, matches and scores. */
export type Role = 'viewer' | 'scorer'
export type User = { id: string; name: string; role: Role; google: boolean }
export type App = { Bindings: Env; Variables: { user: User } }

const COOKIE = 'sid'
const DAYS = 60
const googleKeys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))

const hex = (bytes: Uint8Array) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
const hash = async (value: string) =>
  hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))))

export const codeSubject = async (code: string) => `code:${await hash(code.toLowerCase().replace(/[^a-z0-9]/g, ''))}`

const listed = (list = '', email: string) =>
  list
    .toLowerCase()
    .split(/[\s,]+/)
    .includes(email.toLowerCase())

/** Asked on every request, so changing a code or removing an email takes effect at once. */
async function roleOf(c: Context<App>, subject: string, email: string): Promise<Role | null> {
  const { SCORER_CODE, TEAM_CODE, ALLOWED_EMAILS } = c.env
  if (subject === 'dev') return devLoginAllowed(c) ? 'scorer' : null
  if (subject.startsWith('code:')) {
    if (SCORER_CODE && subject === (await codeSubject(SCORER_CODE))) return 'scorer'
    if (TEAM_CODE && subject === (await codeSubject(TEAM_CODE))) return 'viewer'
    return null
  }
  if (!email) return null
  return listed(ALLOWED_EMAILS, email) ? 'scorer' : 'viewer'
}

export async function currentUser(c: Context<App>): Promise<User | null> {
  const token = getCookie(c, COOKIE)
  if (!token) return null
  const row = await drizzle(c.env.DB)
    .select({ id: users.id, name: users.name, subject: users.subject, email: users.email })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, await hash(token)), gt(sessions.expiresAt, Date.now())))
    .get()
  const role = row && (await roleOf(c, row.subject, row.email))
  return role ? { id: row.id, name: row.name, role, google: !!row.email } : null
}

export const requireUser: MiddlewareHandler<App> = async (c, next) => {
  const user = await currentUser(c)
  if (!user) return c.json({ error: 'Please sign in' }, 401)
  c.set('user', user)
  await next()
}

export const requireScorer: MiddlewareHandler<App> = async (c, next) => {
  const user = await currentUser(c)
  if (!user) return c.json({ error: 'Please sign in' }, 401)
  if (user.role !== 'scorer') return c.json({ error: 'Sign in with the scorer code to make changes' }, 403)
  c.set('user', user)
  await next()
}

/** Null when this person is not allowed in. */
export async function signIn(c: Context<App>, subject: string, name: string, email = ''): Promise<User | null> {
  const role = await roleOf(c, subject, email)
  if (!role) return null
  const db = drizzle(c.env.DB)
  const now = Date.now()
  const user = await db
    .insert(users)
    .values({ id: crypto.randomUUID(), subject, name, email, createdAt: now })
    .onConflictDoUpdate({ target: users.subject, set: { name, email } })
    .returning({ id: users.id, name: users.name })
    .get()
  const token = (c.env.demo ? DEMO_PREFIX : '') + hex(crypto.getRandomValues(new Uint8Array(32)))
  await db.batch([
    db.delete(sessions).where(and(eq(sessions.userId, user.id), lt(sessions.expiresAt, now))),
    db.insert(sessions).values({ id: await hash(token), userId: user.id, expiresAt: now + DAYS * 86_400_000 }),
  ])
  setCookie(c, COOKIE, token, { httpOnly: true, secure: true, sameSite: 'Lax', path: '/', maxAge: DAYS * 86_400 })
  return { ...user, role, google: !!email }
}

export async function signOut(c: Context<App>) {
  const token = getCookie(c, COOKIE)
  if (token)
    await drizzle(c.env.DB)
      .delete(sessions)
      .where(eq(sessions.id, await hash(token)))
  deleteCookie(c, COOKIE, { path: '/', secure: true })
}

/** Removes the person but keeps an empty row, because teams and matches they made belong to the whole team. */
export async function forgetUser(c: Context<App>, id: string) {
  const db = drizzle(c.env.DB)
  await db.batch([
    db.delete(sessions).where(eq(sessions.userId, id)),
    db
      .update(users)
      .set({ subject: `removed:${crypto.randomUUID()}`, email: '', name: 'Removed user' })
      .where(eq(users.id, id)),
  ])
  deleteCookie(c, COOKIE, { path: '/', secure: true })
}

export async function verifyGoogle(credential: string, clientId: string) {
  const { payload } = await jwtVerify(credential, googleKeys, {
    audience: clientId,
    issuer: ['https://accounts.google.com', 'accounts.google.com'],
    algorithms: ['RS256'],
  })
  if (!payload.sub || payload.email_verified !== true || typeof payload.email !== 'string')
    throw new Error('No verified email')
  const name = typeof payload.name === 'string' ? payload.name.slice(0, 80) : 'Scorer'
  return { sub: payload.sub, email: payload.email, name }
}

/** Needs both the local-only variable and a localhost address, so it cannot work once deployed. */
export const devLoginAllowed = (c: Context<App>) =>
  c.env.DEV_LOGIN === '1' && ['localhost', '127.0.0.1'].includes(new URL(c.req.url).hostname)
