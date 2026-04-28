import React from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'

export default function Navbar() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const user      = JSON.parse(localStorage.getItem('nx_user') || '{}')

  const logout = () => { localStorage.clear(); navigate('/login') }
  const active = (path) => location.pathname === path

  return (
    <nav className="sticky top-0 z-50 border-b border-nx-border bg-nx-surface/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">

        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-nx-accent/15 border border-nx-accent/30 flex items-center justify-center">
            <span className="font-mono text-nx-accent font-bold text-sm">N</span>
          </div>
          <span className="font-display font-bold text-nx-text text-lg tracking-tight">Nexus</span>
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-1">
          {[
            { to: '/dashboard',   label: 'Dashboard' },
            { to: '/documents',   label: 'Documents' },
            { to: '/add-document', label: '+ Add Doc' },
          ].map(({ to, label }) => (
            <Link key={to} to={to}
              className={`px-4 py-2 rounded-xl text-sm font-body transition-all duration-150 ${
                active(to)
                  ? 'bg-nx-accent/10 text-nx-accent border border-nx-accent/20'
                  : 'text-nx-muted hover:text-nx-text hover:bg-nx-card'
              }`}>
              {label}
            </Link>
          ))}
        </div>

        {/* User + logout */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right">
            <p className="text-nx-text text-sm font-display font-semibold leading-none">{user.name}</p>
            <p className="text-nx-accent font-mono text-xs mt-0.5">{user.nexid}</p>
          </div>
          <button onClick={logout}
            className="px-4 py-2 text-sm font-body text-nx-muted border border-nx-border rounded-xl
                       hover:border-red-500/40 hover:text-red-400 transition-all duration-150">
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}
