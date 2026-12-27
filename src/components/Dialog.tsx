import { type ReactNode, useEffect, useRef } from 'react'
import { Button } from './Button'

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
      className="m-auto mb-0 max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-xl bg-white p-5 pb-8 text-ink sm:mb-auto sm:rounded-xl"
    >
      <h2 className="mb-4 text-2xl font-semibold">{title}</h2>
      {children}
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
