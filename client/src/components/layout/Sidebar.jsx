import { NavLink } from 'react-router-dom';
import Icon from '../ui/Icon';

const links = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', hint: 'Overview' },
  { to: '/weekly', label: 'Weekly Planner', icon: 'calendar', hint: 'Planning' },
  { to: '/daily', label: 'Daily Log', icon: 'edit', hint: 'Sessions' },
  { to: '/projects', label: 'Projects', icon: 'folder', hint: 'Portfolio' },
  { to: '/skills', label: 'Skills', icon: 'target', hint: 'Confidence' },
  { to: '/github', label: 'GitHub', icon: 'codeBranch', hint: 'Repos' },
  { to: '/roadmap', label: 'Roadmap', icon: 'map', hint: 'Path' },
];

export default function Sidebar({ onNavigate }) {
  return (
    <aside className="flex h-full w-72 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface-elevated)]/95 backdrop-blur-xl">
      <div className="border-b border-[var(--color-border)] px-4 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-text)] text-[var(--color-surface-elevated)] shadow-sm dark:bg-white dark:text-slate-950">
            <Icon name="book" size={19} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold leading-tight">CS Prep</p>
            <p className="mt-0.5 truncate text-xs text-[var(--color-muted)]">University study planner</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 space-y-1.5 p-3">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-all duration-150 ${
                isActive
                  ? 'bg-[var(--color-text)] text-[var(--color-surface-elevated)] shadow-sm dark:bg-white dark:text-slate-950'
                  : 'text-[var(--color-muted)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]'
              }`
            }
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white/0 transition group-hover:bg-white/50 dark:group-hover:bg-white/5">
              <Icon name={link.icon} size={17} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate">{link.label}</span>
              <span className="block text-xs font-medium opacity-60">{link.hint}</span>
            </span>
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-[var(--color-border)] p-4">
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3">
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--color-muted)]">Focus system</p>
          <p className="mt-1 text-sm font-semibold">Plan, log, improve.</p>
        </div>
      </div>
    </aside>
  );
}
