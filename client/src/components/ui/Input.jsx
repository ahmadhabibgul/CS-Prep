const controlClasses =
  'focus-ring w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--color-text)] outline-none transition-all placeholder:text-slate-400 hover:border-[var(--color-border-strong)] focus:border-[var(--color-accent)]';

export function Input({ label, className = '', controlClassName = '', ...props }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[var(--color-muted)]">{label}</span>}
      <input
        className={`${controlClasses} ${controlClassName}`}
        {...props}
      />
    </label>
  );
}

export function Textarea({ label, className = '', controlClassName = '', ...props }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[var(--color-muted)]">{label}</span>}
      <textarea
        className={`${controlClasses} min-h-24 resize-y ${controlClassName}`}
        rows={3}
        {...props}
      />
    </label>
  );
}

export function Select({ label, children, className = '', controlClassName = '', ...props }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[var(--color-muted)]">{label}</span>}
      <select
        className={`${controlClasses} ${controlClassName}`}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function Checkbox({ label, className = '', ...props }) {
  return (
    <label className={`flex items-center gap-2.5 text-sm font-medium text-[var(--color-text-soft)] ${className}`}>
      <input
        type="checkbox"
        className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-accent)]"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}
