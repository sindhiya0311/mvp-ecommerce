import { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Navbar from './Navbar';

export default function DashboardLayout({ navItems, title }) {
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
      isActive
        ? 'bg-[var(--color-primary-500)] text-white'
        : 'text-[var(--color-ink-muted)] hover:bg-black/5 dark:hover:bg-white/10 hover:text-[var(--color-ink)] dark:hover:text-[var(--color-dark-ink)]'
    }`;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Mobile toggle */}
        <button
          onClick={() => setOpen((o) => !o)}
          className="lg:hidden fixed bottom-5 right-5 z-30 w-12 h-12 rounded-full bg-[var(--color-primary-500)] text-white shadow-lg flex items-center justify-center"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <aside
          className={`fixed lg:static top-16 lg:top-0 left-0 z-20 h-[calc(100vh-4rem)] lg:h-auto w-64 shrink-0 border-r border-[var(--color-border)] dark:border-[var(--color-dark-border)] bg-[var(--color-surface)] dark:bg-[var(--color-dark-surface)] p-4 transition-transform lg:translate-x-0 ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)] mb-3">
            {title}
          </p>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass} onClick={() => setOpen(false)}>
                <item.icon className="w-4 h-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <div className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
