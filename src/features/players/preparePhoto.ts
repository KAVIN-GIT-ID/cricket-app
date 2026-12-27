export type PhotoFiles = { full: Blob; thumb: Blob }

const LONGEST = 1280
const THUMB = 192
/** Stays under the server's limit. */
const MAX_BYTES = 850 * 1024

/**
 * Redraws the picture as two small JPEGs. This keeps uploads quick on mobile data
 * and drops everything hidden in the file, such as where it was taken.
 */
export async function preparePhoto(file: File): Promise<PhotoFiles> {
  const image = await createImageBitmap(file)
  try {
    const { width: w, height: h } = image
    const scale = Math.min(1, LONGEST / Math.max(w, h))
    const full = canvas(w * scale, h * scale)
    full.context.drawImage(image, 0, 0, full.width, full.height)

    // Faces are usually near the top, so a tall picture is cropped from there.
    const side = Math.min(w, h)
    const thumb = canvas(THUMB, THUMB)
    thumb.context.drawImage(image, (w - side) / 2, (h - side) * 0.15, side, side, 0, 0, THUMB, THUMB)

    let photo = await full.jpeg(0.85)
    if (photo.size > MAX_BYTES) photo = await full.jpeg(0.6)
    return { full: photo, thumb: await thumb.jpeg(0.85) }
  } finally {
    image.close()
  }
}

function canvas(w: number, h: number) {
  const el = document.createElement('canvas')
  el.width = Math.max(1, Math.round(w))
  el.height = Math.max(1, Math.round(h))
  const context = el.getContext('2d')!
  // Shows behind see-through pictures, which JPEG cannot store.
  context.fillStyle = '#26336b'
  context.fillRect(0, 0, el.width, el.height)
  return {
    context,
    width: el.width,
    height: el.height,
    jpeg: (quality: number) =>
      new Promise<Blob>((done, fail) =>
        el.toBlob((b) => (b ? done(b) : fail(new Error('Could not save the picture'))), 'image/jpeg', quality),
      ),
  }
}
