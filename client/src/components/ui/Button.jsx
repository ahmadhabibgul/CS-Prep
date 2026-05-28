const variants = {
  primary:
    'border border-transparent bg-[var(--color-text)] text-[var(--color-surface-elevated)] shadow-sm hover:-translate-y-px hover:bg-[var(--color-accent)] hover:shadow-md dark:bg-white dark:text-slate-950 dark:hover:bg-[var(--color-accent-hover)]',
  secondary:
    'border border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-[var(--color-text)] shadow-sm hover:-translate-y-px hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-subtle)] hover:shadow-md',
  ghost:
    'border border-transparent text-[var(--color-muted)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]',
  danger:
    'border border-transparent bg-red-600 text-white shadow-sm hover:-translate-y-px hover:bg-red-500 hover:shadow-md',
};

const sizes = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-sm',
  icon: 'h-9 w-9 p-0',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={`focus-ring inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-semibold leading-none transition-all duration-150 disabled:pointer-events-none disabled:translate-y-0 disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
