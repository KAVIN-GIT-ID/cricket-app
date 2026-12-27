type Pictured = { id: string; photo: string | null }

/** The player without a background, if there is such a picture. */
export const cutUrl = ({ id, photo }: Pictured) => (photo?.endsWith('-cut') ? `/api/photos/${id}/${photo}/cut` : null)

export const photoUrl = ({ id, photo }: Pictured, size: 'full' | 'thumb') =>
  photo && `/api/photos/${id}/${photo}/${size}`
