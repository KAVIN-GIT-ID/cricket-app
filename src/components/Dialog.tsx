import { type ReactNode, useEffect, useRef } from 'react'
import { Button } from './Button'
import { BackIcon, CloseIcon } from './icons'

/** Native dialog, so focus trapping and Escape come from the browser. */
export function Dialog({ title, onClose, children }: { title: string; onClose?: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        onClose?.()
      }}
      className="m-auto mb-0 max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-xl bg-sheet p-5 pb-8 text-ink sm:mb-auto sm:rounded-xl"
    >
      <h2 className="mb-4 text-xl title">{title}</h2>
      {children}
    </dialog>
  )
}

const ROUND = 'grid size-11 place-items-center rounded-full bg-total hover:bg-line [&_svg]:size-5'

/** A sheet of grouped rows, like the settings on a phone. Tapping outside closes it. */
export function Sheet({
  title,
  onClose,
  onBack,
  children,
}: {
  title: string
  onClose: () => void
  onBack?: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  useEffect(() => {
    const dialog = ref.current!
    const outside = (e: MouseEvent) => {
      if (e.target === dialog) onClose()
    }
    dialog.addEventListener('click', outside)
    return () => dialog.removeEventListener('click', outside)
  }, [onClose])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        ;(onBack ?? onClose)()
      }}
      className="m-auto mb-0 max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-field text-ink transition duration-300 ease-out sm:mb-auto sm:max-w-sm sm:rounded-3xl starting:translate-y-10 starting:opacity-0"
    >
      <div className="p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-4">
        <div className="mb-4 grid grid-cols-[2.75rem_1fr_2.75rem] items-center">
          {onBack && (
            <button type="button" aria-label="Back" onClick={onBack} className={ROUND}>
              <BackIcon />
            </button>
          )}
          <h2 className="col-start-2 text-center text-lg title">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className={ROUND}>
            <CloseIcon />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function ConfirmDialog({
  title,
  confirm,
  cancel,
  onConfirm,
  onClose,
  children,
}: {
  title: string
  confirm: string
  cancel: string
  onConfirm: () => void
  onClose: () => void
  children: ReactNode
}) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p className="mb-5">{children}</p>
      <div className="flex gap-3">
        <Button variant="danger" onClick={onConfirm}>
          {confirm}
        </Button>
        <Button variant="outline" onClick={onClose}>
          {cancel}
        </Button>
      </div>
    </Dialog>
  )
}
