import type { ReactNode } from 'react'

const Icon = ({ children }: { children: ReactNode }) => (
  <svg
    aria-hidden
    viewBox="0 0 24 24"
    className="size-6"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
)
export const BackIcon = () => (
  <Icon>
    <path d="M21 12H3m7-7-7 7 7 7" />
  </Icon>
)
export const ShareIcon = () => (
  <Icon>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4" />
  </Icon>
)
export const ChevronIcon = ({ up }: { up: boolean }) => (
  <Icon>{up ? <path d="m6 15 6-6 6 6" /> : <path d="m6 9 6 6 6-6" />}</Icon>
)
export const TeamIcon = () => (
  <Icon>
    <path d="M12 3 4 6v6c0 4.5 3.4 7.7 8 9 4.6-1.3 8-4.5 8-9V6l-8-3Z" />
    <path d="m9 12 2 2 4-4" />
  </Icon>
)
export const PlayersIcon = () => (
  <Icon>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20c.5-3.6 3-5.5 6.5-5.5s6 1.9 6.5 5.5M16 5a3.5 3.5 0 0 1 0 6.5M18 15c2 .8 3.2 2.5 3.5 5" />
  </Icon>
)
export const TrophyIcon = () => (
  <Icon>
    <path d="M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4c0 3 1 4.5 3.3 4.8M17 6h3c0 3-1 4.5-3.3 4.8M12 14v4M8 20h8" />
  </Icon>
)
export const BallIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 4.5c2.5 4.5 2.5 10.5 0 15M16 4.5c-2.5 4.5-2.5 10.5 0 15" />
  </Icon>
)
export const CameraIcon = () => (
  <Icon>
    <path d="M4 8h3l1.5-2.5h7L17 8h3v11H4V8Z" />
    <circle cx="12" cy="13" r="3.5" />
  </Icon>
)
export const UserIcon = () => (
  <Icon>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c.8-4.2 3.8-6.5 8-6.5s7.2 2.3 8 6.5" />
  </Icon>
)
export const CompareIcon = () => (
  <Icon>
    <path d="M7 20V10M12 20V4M17 20v-7M3 20h18" />
  </Icon>
)
export const SignOutIcon = () => (
  <Icon>
    <path d="M14 4H5v16h9M10 12h11m-4-4 4 4-4 4" />
  </Icon>
)
export const CloseIcon = () => (
  <Icon>
    <path d="m6 6 12 12M18 6 6 18" />
  </Icon>
)
export const NextIcon = () => (
  <Icon>
    <path d="m9 5 7 7-7 7" />
  </Icon>
)
