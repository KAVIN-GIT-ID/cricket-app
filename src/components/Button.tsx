import type { ComponentProps } from 'react'
import { Link } from 'react-router'
import { BackIcon } from './icons'

const VARIANTS = {
  primary: 'bg-board text-white hover:bg-board-2 active:bg-board-2',
  outline: 'border border-line bg-sheet hover:bg-field active:bg-field',
  danger: 'bg-ball text-white',
  ghost: '',
  accent: 'bg-accent text-white hover:brightness-90',
}
type Look = { variant?: keyof typeof VARIANTS; block?: boolean; tight?: boolean }

const look = ({ variant = 'primary', block, tight }: Look, className = '') =>
  `inline-flex min-h-12 items-center justify-center rounded-xl ${tight ? 'px-2' : 'px-4'} font-semibold disabled:opacity-45 ${VARIANTS[variant]} ${block ? 'w-full text-lg' : ''} ${className}`

export const Button = ({
  variant,
  block,
  tight,
  className,
  type = 'button',
  ...rest
}: Look & ComponentProps<'button'>) => (
  <button type={type} className={look({ variant, block, tight }, className)} {...rest} />
)
export const ButtonLink = ({ variant, block, tight, className, ...rest }: Look & ComponentProps<typeof Link>) => (
  <Link className={look({ variant, block, tight }, className)} {...rest} />
)
export const BackLink = ({ to, label = 'Back' }: { to: string; label?: string }) => (
  <Link
    to={to}
    aria-label={label}
    className="grid size-11 shrink-0 place-items-center rounded-full bg-field hover:bg-total lg:bg-total lg:hover:bg-line"
  >
    <BackIcon />
  </Link>
)
