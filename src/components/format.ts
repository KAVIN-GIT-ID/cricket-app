export const dayText = (iso: string) =>
  new Date(`${iso}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
export const monthText = (month: string) =>
  new Date(`${month}-01T00:00`).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
/** A dash stands for a figure that cannot be worked out yet. */
export const decimal = (n: number | null, digits = 1) => (n === null ? '–' : n.toFixed(digits))
export const percent = (n: number | null) => (n === null ? '–' : `${n.toFixed(1)}%`)
