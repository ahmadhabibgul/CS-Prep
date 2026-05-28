import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import Sidebar from './Sidebar';
import Button from '../ui/Button';
import Icon from '../ui/Icon';

const pageMeta = {
  '/': 'Dashboard',
  '/weekly': 'Weekly Planner',
  '/daily': 'Daily Log',
  '/projects': 'Projects',
  '/skills': 'Skills',
  '/github': 'GitHub Tracker',
  '/roadmap': 'Roadmap',
};

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const currentPage =
    pageMeta[location.pathname] || (location.pathname.startsWith('/projects/') ? 'Project Details' : 'Workspace');

  return (
    <div className="flex min-h-screen text-[var(--color-text)]">
      <div className={`fixed inset-y-0 left-0 z-40 transform transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <Sidebar onNavigate={() => setMobileOpen(false)} />
      </div>
      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-slate-950/45 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)} />
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-[var(--color-border)] bg-[var(--color-surface)]/82 px-4 py-3 backdrop-blur-xl lg:px-8">
          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <Button
                variant="secondary"
                size="icon"
                className="lg:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
              >
                <Icon name="menu" size={18} />
              </Button>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{currentPage}</p>
                <p className="hidden text-xs text-[var(--color-muted)] sm:block">
                  A disciplined command center for university-level CS prep
                </p>
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={toggleTheme}>
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
              <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </Button>
          </div>
        </header>
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
