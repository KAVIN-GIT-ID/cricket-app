import type { ReactNode } from 'react'

export const Section = ({ title, note, children }: { title: string; note?: string; children: ReactNode }) => (
  <section className="mb-9 min-w-0">
    <h2 className="text-2xl font-semibold">{title}</h2>
    {note && <p className="text-sm text-soft">{note}</p>}
    <div className="mt-3">{children}</div>
  </section>
)
