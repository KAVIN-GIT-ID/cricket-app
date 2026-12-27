export const photoUrl = ({ id, photo }: { id: string; photo: string | null }, size: 'full' | 'thumb') =>
  photo && `/api/photos/${id}/${photo}/${size}`
