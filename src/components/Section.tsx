import type { ReactNode } from 'react'

export const Section = ({ title, note, children }: { title: string; note?: string; children: ReactNode }) => (
  <section className="mb-9">
    <h2 className="font-board text-2xl">{title}</h2>
    {note && <p className="text-sm text-soft">{note}</p>}
    <div className="mt-3">{children}</div>
  </section>
)
