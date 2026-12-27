import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import { type Context, Hono } from 'hono'
import { type App, requireScorer, requireUser } from '../lib/auth'
import { bad } from '../lib/input'
import { SIZES, type Size, photoKey, removePhotos } from '../lib/photos'
import { players } from '../schema'

const MAX_BYTES: Record<Size, number> = { full: 900 * 1024, thumb: 80 * 1024, cut: 300 * 1024 }
const TYPE: Record<Size, string> = { full: 'image/jpeg', thumb: 'image/jpeg', cut: 'image/webp' }

export const photoRoutes = new Hono<App>()

const findPlayer = (c: Context<App>, id: string) =>
  drizzle(c.env.DB).select({ id: players.id, photo: players.photo }).from(players).where(eq(players.id, id)).get()

/** The version is part of the address, so a browser can keep a picture for good. */
photoRoutes.get('/:player/:version/:size', requireUser, async (c) => {
  const { player, version, size } = c.req.param()
  const known = SIZES.find((s) => s === size)
  // Strict, so an address can never point outside the photo folder.
  if (!known || !/^[\w-]+$/.test(player) || !/^[\w-]+$/.test(version)) return c.notFound()
  const file = await c.env.PHOTOS.get(photoKey(c, player, version, known))
  if (!file) return c.notFound()
  return c.body(file.body, 200, {
    'Content-Type': TYPE[known],
    'Cache-Control': 'private, max-age=31536000, immutable',
  })
})

/** Checks the first bytes, because a file name or type can say anything. */
async function readPicture(form: FormData, size: Size) {
  const file = form.get(size)
  if (!file || typeof file === 'string') return bad('Choose a photo')
  if (file.size > MAX_BYTES[size]) return bad('This photo is too large')
  const bytes = new Uint8Array(await file.arrayBuffer())
  const text = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to))
  const good =
    size === 'cut'
      ? text(0, 4) === 'RIFF' && text(8, 12) === 'WEBP'
      : bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  if (!good) return bad('This file is not a photo')
  return bytes
}

photoRoutes.put('/:player', requireScorer, async (c) => {
  const player = await findPlayer(c, c.req.param('player'))
  if (!player) return c.notFound()
  const form = await c.req.formData().catch(() => bad('Choose a photo'))
  const sizes = SIZES.filter((size) => size !== 'cut' || form.has('cut'))
  const files = await Promise.all(sizes.map(async (size) => ({ size, bytes: await readPicture(form, size) })))
  // The ending tells the app that there is a version without a background.
  const photo = crypto.randomUUID() + (form.has('cut') ? '-cut' : '')
  await Promise.all(
    files.map(({ size, bytes }) =>
      c.env.PHOTOS.put(photoKey(c, player.id, photo, size), bytes, { httpMetadata: { contentType: TYPE[size] } }),
    ),
  )
  await drizzle(c.env.DB).update(players).set({ photo }).where(eq(players.id, player.id))
  // The old picture goes last, so a failure above never leaves a player without one.
  await removePhotos(c, [player])
  return c.json({ photo })
})

photoRoutes.delete('/:player', requireScorer, async (c) => {
  const player = await findPlayer(c, c.req.param('player'))
  if (!player) return c.notFound()
  await drizzle(c.env.DB).update(players).set({ photo: null }).where(eq(players.id, player.id))
  await removePhotos(c, [player])
  return c.json({ ok: true })
})
