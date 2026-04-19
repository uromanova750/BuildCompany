import { useId, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import { USER_ROLES } from '../../firebase/schema.js'

const navLinkClass = ({ isActive }) =>
  [
    'block rounded-md px-3 py-2.5 text-sm font-medium transition-colors sm:py-2',
    isActive
      ? 'bg-amber-600 text-white'
      : 'text-stone-700 hover:bg-stone-200/80',
  ].join(' ')

const mainLinks = [
  { to: '/', label: 'Головна', end: true },
  { to: '/services', label: 'Послуги' },
  { to: '/portfolio', label: 'Портфоліо' },
  { to: '/contact', label: 'Контакти' },
]

export default function Header() {
  const { user, profile, loading, signOutUser } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuId = useId()

  async function handleLogout() {
    await signOutUser()
    setMenuOpen(false)
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-white/90">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-14 items-center justify-between gap-3 sm:h-auto sm:py-4">
          <NavLink
            to="/"
            className="shrink-0 text-lg font-semibold tracking-tight text-stone-900"
            end
            onClick={closeMenu}
          >
            БудРемонт
          </NavLink>

          <button
            type="button"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-stone-300 bg-white text-stone-800 md:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? 'Закрити меню' : 'Відкрити меню'}
          >
            {menuOpen ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>

          {/* Десктоп */}
          <nav
            className="hidden flex-wrap items-center justify-end gap-1 md:flex md:gap-2"
            aria-label="Головна навігація"
          >
            <DesktopNav
              loading={loading}
              user={user}
              profile={profile}
              onLogout={handleLogout}
            />
          </nav>
        </div>

        {/* Мобільне меню */}
        <div
          id={menuId}
          className={
            menuOpen
              ? 'border-t border-stone-200 pb-4 md:hidden'
              : 'hidden'
          }
        >
          <nav
            className="flex flex-col gap-0.5 pt-3"
            aria-label="Мобільна навігація"
          >
            <MobileNav
              loading={loading}
              user={user}
              profile={profile}
              onNavigate={closeMenu}
              onLogout={handleLogout}
            />
          </nav>
        </div>
      </div>
    </header>
  )
}

function DesktopNav({ loading, user, profile, onLogout }) {
  if (loading) {
    return <span className="px-3 py-2 text-sm text-stone-400">…</span>
  }
  return (
    <>
      {mainLinks.map(({ to, label, end }) => (
        <NavLink key={to} to={to} className={navLinkClass} end={end}>
          {label}
        </NavLink>
      ))}
      {user ? (
        <>
          <NavLink to="/profile" className={navLinkClass}>
            Профіль
          </NavLink>
          {profile?.role === USER_ROLES.admin ? (
            <NavLink to="/admin" className={navLinkClass}>
              Адмін
            </NavLink>
          ) : null}
          <span className="hidden max-w-[10rem] truncate text-sm text-stone-500 lg:inline">
            {profile?.displayName || user.email}
          </span>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-md px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-200/80"
          >
            Вийти
          </button>
        </>
      ) : (
        <NavLink to="/auth" className={navLinkClass}>
          Авторизація
        </NavLink>
      )}
    </>
  )
}

function MobileNav({ loading, user, profile, onNavigate, onLogout }) {
  if (loading) {
    return <span className="px-3 py-3 text-sm text-stone-400">Завантаження…</span>
  }

  return (
    <>
      {mainLinks.map(({ to, label, end }) => (
        <NavLink key={to} to={to} className={navLinkClass} end={end} onClick={onNavigate}>
          {label}
        </NavLink>
      ))}
      {user ? (
        <>
          <NavLink to="/profile" className={navLinkClass} onClick={onNavigate}>
            Профіль
          </NavLink>
          {profile?.role === USER_ROLES.admin ? (
            <NavLink to="/admin" className={navLinkClass} onClick={onNavigate}>
              Адмін
            </NavLink>
          ) : null}
          <p className="px-3 py-2 text-xs text-stone-500">
            {profile?.displayName || user.email}
          </p>
          <button
            type="button"
            onClick={onLogout}
            className="w-full rounded-md px-3 py-2.5 text-left text-sm font-medium text-stone-700 hover:bg-stone-200/80"
          >
            Вийти
          </button>
        </>
      ) : (
        <NavLink to="/auth" className={navLinkClass} onClick={onNavigate}>
          Авторизація
        </NavLink>
      )}
    </>
  )
}
