export default function Badge({ children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold leading-none ring-1 ring-inset ring-black/5 dark:ring-white/10 ${className}`}>
      {children}
    </span>
  );
}
