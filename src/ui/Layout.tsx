import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { LEGAL_AS_OF } from '../domain/legal/sources'
import { formatDate } from '../domain/legal/dates'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/new', label: 'New assessment' },
  { to: '/register', label: 'Register' },
  { to: '/about', label: 'About' },
]

export function Layout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])
  return (
    <>
      <a href="#main" className="sr-only">
        Skip to content
      </a>
      <header className="nav no-print">
        <div className="wrap nav-inner">
          <NavLink to="/" className="nav-logo">
            <span className="dot" aria-hidden="true" />
            AI Use-Case Triage Desk
          </NavLink>
          <nav className="nav-links" aria-label="Primary">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className="nav-link">
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main id="main" className="wrap page">
        <Outlet />
      </main>
      <footer className="wrap footer">
        <span>Indicative screening, not legal advice. Legal content as of {formatDate(LEGAL_AS_OF)}.</span>
        <span>Local-first. Nothing leaves this browser.</span>
      </footer>
    </>
  )
}
