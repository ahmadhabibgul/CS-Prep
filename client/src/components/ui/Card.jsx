export function Card({ children, className = '', interactive = false }) {
  return (
    <div
      className={`panel ${interactive ? 'interactive-panel' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] px-5 py-4 sm:px-6">
      <div className="min-w-0">
        <h3 className="section-title">{title}</h3>
        {subtitle && <p className="section-subtitle mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function CardBody({ children, className = '' }) {
  return <div className={`p-5 sm:p-6 ${className}`}>{children}</div>;
}
