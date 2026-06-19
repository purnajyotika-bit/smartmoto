import { Link, useLocation } from '@tanstack/react-router'
import { useState } from 'react'

export function Navbar({ cartCount = 0 }: { cartCount?: number }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  const isActive = (path: string) =>
    location.pathname === path ? 'text-orange-400' : 'text-slate-300 hover:text-orange-400'

  return (
    <nav className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-lg">
            <span className="text-2xl">🔧</span>
            <span className="gradient-text">AutoParts Pro</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link to="/" className={`transition-colors ${isActive('/')}`}>Home</Link>
            <Link to="/products" className={`transition-colors ${isActive('/products')}`}>Products</Link>
            <Link to="/ai-mechanic" className={`transition-colors ${isActive('/ai-mechanic')}`}>AI Mechanic</Link>
            <Link to="/part-finder" className={`transition-colors ${isActive('/part-finder')}`}>Part Finder</Link>
            <Link to="/vin-check" className={`transition-colors ${isActive('/vin-check')}`}>VIN Check</Link>
            <Link to="/maintenance" className={`transition-colors ${isActive('/maintenance')}`}>Maintenance</Link>
            <Link to="/dashboard" className={`transition-colors ${isActive('/dashboard')}`}>Dashboard</Link>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <Link to="/cart" className="relative p-2 text-slate-300 hover:text-orange-400 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 6M7 13l-2.5 6m0 0h13m-13 0a1 1 0 100 2 1 1 0 000-2zm13 0a1 1 0 100 2 1 1 0 000-2z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>
            <button
              className="md:hidden p-2 text-slate-300"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 space-y-2 text-sm font-medium">
            {[
              { to: '/', label: 'Home' },
              { to: '/products', label: 'Products' },
              { to: '/ai-mechanic', label: 'AI Mechanic' },
              { to: '/part-finder', label: 'Part Finder' },
              { to: '/vin-check', label: 'VIN Check' },
              { to: '/maintenance', label: 'Maintenance' },
              { to: '/dashboard', label: 'Dashboard' },
            ].map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMenuOpen(false)}
                className="block py-2 px-3 rounded-lg text-slate-300 hover:text-orange-400 hover:bg-slate-800 transition-colors"
              >
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}
