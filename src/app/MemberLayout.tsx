import { NavLink, Outlet } from 'react-router'

const TABS = [
  { to: '/', label: 'Team' },
  { to: '/players', label: 'Players' },
  { to: '/results', label: 'Results' },
  { to: '/matches', label: 'Matches' },
]

/** Main pages share a bottom menu, within thumb reach on a phone. */
export const MemberLayout = () => (
  <>
    <div className="pb-16">
      <Outlet />
    </div>
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex max-w-2xl">
        {TABS.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.to === '/'}
            className="-mt-px grid min-h-14 flex-1 place-items-center border-t-3 border-transparent text-soft aria-[current=page]:border-board aria-[current=page]:font-semibold aria-[current=page]:text-board"
          >
            {t.label}
          </NavLink>
        ))}
      </div>
    </nav>
  </>
)
