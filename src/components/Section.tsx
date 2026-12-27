import type { ReactNode } from 'react'

export const Section = ({ title, note, children }: { title: string; note?: string; children: ReactNode }) => (
  <section className="mb-9 min-w-0">
    <h2 className="text-xl title">{title}</h2>
    {note && <p className="mt-1 text-sm text-soft">{note}</p>}
    <div className="mt-4">{children}</div>
  </section>
)
