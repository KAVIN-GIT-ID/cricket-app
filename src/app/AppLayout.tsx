import { Link, NavLink, Outlet } from 'react-router'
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

/** The menu across the top on a laptop or larger. */
function TopNav() {
  const user = useSessionQuery().data?.user
  const [signOut, { isLoading }] = useSignOutMutation()
  if (!user) return null
  return (
    <div className="sticky top-0 z-20 hidden border-b border-line bg-sheet lg:block">
      <div className="wide flex h-14 items-center gap-8">
        <Link to="/" aria-label="New Lions home" className="flex items-center gap-2.5">
          <img src={logo} alt="" width={1100} height={1044} className="h-11 w-auto" />
          <span className="hidden text-lg title xl:block">New Lions</span>
        </Link>
        <nav aria-label="Main" className="flex h-full gap-1">
          {TABS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className="flex items-center border-y-3 border-transparent px-4 text-sm font-medium text-soft hover:text-ink aria-[current=page]:border-b-accent aria-[current=page]:font-semibold aria-[current=page]:text-ink"
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex min-w-0 items-center gap-2">
          {user.role === 'scorer' && (
            <ButtonLink to="/new" variant="accent" className="min-h-10! shrink-0 px-4! text-sm">
              New match
            </ButtonLink>
          )}
          <AccountButton label={user.name} className="max-w-56 min-w-0 gap-2! px-3 text-sm" />
          <button
            type="button"
            aria-label="Sign out"
            title="Sign out"
            disabled={isLoading}
            onClick={() => signOut({})}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-field hover:bg-total"
          >
            <SignOutIcon />
          </button>
        </div>
      </div>
    </div>
  )
}

/** Pages with one job, such as scoring. On a phone they use the whole screen, without the bottom menu. */
export const FocusLayout = () => (
  <>
    <TopNav />
    <Outlet />
  </>
)

/** Main pages. Phones and tablets get a bottom menu, within thumb reach. */
export const MemberLayout = () => (
  <>
    <TopNav />
    <div className="pb-20 lg:pb-0">
      <Outlet />
    </div>
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-sheet pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="mx-auto flex max-w-3xl">
        {TABS.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className="-mt-px flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 border-t-3 border-transparent text-sm text-soft aria-[current=page]:border-accent aria-[current=page]:font-semibold aria-[current=page]:text-ink"
          >
            <Icon />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  </>
)
