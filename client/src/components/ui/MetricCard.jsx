import { Card, CardBody } from './Card';
import Icon from './Icon';

export default function MetricCard({
  label,
  value,
  helper,
  icon = 'activity',
  tone = 'blue',
  className = '',
}) {
  const tones = {
    blue: 'bg-blue-50 text-blue-700 dark:bg-blue-500/12 dark:text-blue-300',
    emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/12 dark:text-emerald-300',
    amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/12 dark:text-amber-300',
    rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/12 dark:text-rose-300',
    zinc: 'bg-[var(--color-surface-subtle)] text-[var(--color-text-soft)]',
  };

  return (
    <Card interactive className={className}>
      <CardBody className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <p className="metric-label">{label}</p>
          <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${tones[tone] || tones.blue}`}>
            <Icon name={icon} size={17} />
          </span>
        </div>
        <div>
          <p className="metric-value">{value}</p>
          {helper && <p className="mt-1.5 text-sm leading-5 text-[var(--color-muted)]">{helper}</p>}
        </div>
      </CardBody>
    </Card>
  );
}
