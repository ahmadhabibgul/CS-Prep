export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(date) {
  return new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function toInputDate(date) {
  const d = new Date(date);
  return d.toISOString().slice(0, 10);
}

export function statusColor(status) {
  const map = {
    not_started: 'bg-slate-100 text-slate-700 dark:bg-white/8 dark:text-slate-200',
    in_progress: 'bg-amber-50 text-amber-700 dark:bg-amber-500/12 dark:text-amber-300',
    completed: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/12 dark:text-emerald-300',
    planning: 'bg-slate-100 text-slate-700 dark:bg-white/8 dark:text-slate-200',
    easy: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/12 dark:text-emerald-300',
    medium: 'bg-amber-50 text-amber-700 dark:bg-amber-500/12 dark:text-amber-300',
    hard: 'bg-rose-50 text-rose-700 dark:bg-rose-500/12 dark:text-rose-300',
  };
  return map[status] || map.not_started;
}

export const CATEGORY_LABELS = {
  python: 'Python',
  oop: 'OOP',
  sql: 'SQL',
  web: 'Web Dev',
  networking: 'Networking',
  security: 'Security',
  fullstack: 'Full Stack',
};

export const PHASES = ['June', 'July', 'August', 'September'];
