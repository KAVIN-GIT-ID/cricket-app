import { NavLink, Outlet } from 'react-router'
import logo from '../assets/logo.webp'
import { ButtonLink } from '../components/Button'
import { BallIcon, PlayersIcon, SignOutIcon, TeamIcon, TrophyIcon } from '../components/icons'
import { AccountButton } from '../features/auth/AccountDetails'
import { useSessionQuery, useSignOutMutation } from '../features/auth/authApi'

const TABS = [
  { to: '/', label: 'Team', Icon: TeamIcon },
  { to: '/players', label: 'Players', Icon: PlayersIcon },
  { to: '/results', label: 'Results', Icon: TrophyIcon },
  { to: '/matches', label: 'Matches', Icon: BallIcon },
]

/** The menu on a laptop or larger. */
function SideNav() {
  const user = useSessionQuery().data?.user
  const [signOut, { isLoading }] = useSignOutMutation()
  if (!user) return null
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col overflow-y-auto bg-board-3 p-4 text-white lg:flex">
      <img src={logo} alt="New Lions" width={1100} height={1044} className="mx-auto mb-6 h-auto w-36" />
      <nav aria-label="Main" className="space-y-1.5">
        {TABS.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className="flex min-h-12 items-center gap-3 rounded-lg px-4 font-medium text-chalk hover:bg-white/10 aria-[current=page]:bg-white aria-[current=page]:font-semibold aria-[current=page]:text-board"
          >
            <Icon />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto pt-6">
        {user.role === 'scorer' && (
          <ButtonLink to="/new" variant="lamp" className="w-full">
            New match
          </ButtonLink>
        )}
        <AccountButton label={user.name} className="mt-3 w-full justify-start! px-4 text-chalk" />
        <button
          type="button"
          disabled={isLoading}
          onClick={() => signOut({})}
          className="flex min-h-11 w-full items-center gap-3 rounded-full px-4 text-chalk hover:bg-white/10"
        >
          <SignOutIcon />
          Sign out
        </button>
      </div>
    </aside>
  )
}

/** Pages with one job, such as scoring. On a phone they use the whole screen, without the bottom menu. */
export function FocusLayout() {
  const signedIn = !!useSessionQuery().data?.user
  return (
    <>
      <SideNav />
      <div className={signedIn ? 'lg:pl-60' : ''}>
        <Outlet />
      </div>
    </>
  )
}

/** Main pages. Phones and tablets get a bottom menu, within thumb reach. */
export const MemberLayout = () => (
  <>
    <SideNav />
    <div className="pb-20 lg:pb-0 lg:pl-60">
      <Outlet />
    </div>
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="mx-auto flex max-w-3xl">
        {TABS.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className="-mt-px flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 border-t-3 border-transparent text-sm text-soft aria-[current=page]:border-board aria-[current=page]:font-semibold aria-[current=page]:text-board"
          >
            <Icon />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  </>
)
