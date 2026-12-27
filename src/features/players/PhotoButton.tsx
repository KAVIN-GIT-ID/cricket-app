import { type ChangeEvent, useRef, useState } from 'react'
import { Button } from '../../components/Button'
import { Dialog } from '../../components/Dialog'
import { ErrorText } from '../../components/feedback'
import { CameraIcon } from '../../components/icons'
import { errorMessage } from '../../services/baseApi'
import { useRemovePhotoMutation, useSavePhotoMutation } from './photoApi'
import { type PhotoFiles, preparePhoto } from './preparePhoto'

/** Lets a scorer add, change or remove a player's photo. */
export function PhotoButton({ player }: { player: { id: string; name: string; photo: string | null } }) {
  const input = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [unreadable, setUnreadable] = useState(false)
  const [save, saving] = useSavePhotoMutation()
  const [remove, removing] = useRemovePhotoMutation()
  const busy = saving.isLoading || removing.isLoading

  const show = () => {
    setUnreadable(false)
    saving.reset()
    removing.reset()
    setOpen(true)
  }
  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    // Cleared so the same file can be chosen again.
    e.target.value = ''
    if (!file) return
    const files: PhotoFiles | null = await preparePhoto(file).catch(() => null)
    setUnreadable(!files)
    if (files && !(await save({ player: player.id, files })).error) setOpen(false)
  }
  return (
    <>
      <button
        type="button"
        onClick={show}
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sheet px-4 font-semibold shadow-sm ring-1 ring-line hover:bg-field"
      >
        <CameraIcon />
        {player.photo ? 'Change photo' : 'Add photo'}
      </button>
      {open && (
        <Dialog title={`Photo of ${player.name}`} onClose={() => setOpen(false)}>
          <p className="mb-5 text-soft">
            An upright photo with the face near the top looks best. Everyone who signs in can see it.
          </p>
          <input
            ref={input}
            type="file"
            accept="image/*"
            className="sr-only"
            tabIndex={-1}
            aria-label="Photo file"
            onChange={pick}
          />
          <ErrorText>
            {unreadable
              ? 'This picture could not be opened. Try a JPG or PNG photo.'
              : errorMessage(saving.error ?? removing.error)}
          </ErrorText>
          <div className="grid gap-3">
            <Button disabled={busy} onClick={() => input.current?.click()}>
              {saving.isLoading ? 'Uploading…' : 'Choose a photo'}
            </Button>
            {player.photo && (
              <Button
                variant="outline"
                className="text-ball"
                disabled={busy}
                onClick={async () => {
                  if (!(await remove(player.id)).error) setOpen(false)
                }}
              >
                {removing.isLoading ? 'Removing…' : 'Remove photo'}
              </Button>
            )}
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </Dialog>
      )}
    </>
  )
}
