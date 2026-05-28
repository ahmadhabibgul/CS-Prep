import Icon from './Icon';

export default function EmptyState({ title, description, action, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center px-6 py-14 text-center ${className}`}>
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-muted)]">
        <Icon name="spark" size={19} />
      </div>
      <p className="text-lg font-bold">{title}</p>
      {description && <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--color-muted)]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
