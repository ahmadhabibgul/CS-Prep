export default function ProgressBar({ value, max = 100, className = '', fillClassName = '' }) {
  const percent = Math.max(0, Math.min(100, (Number(value) / Number(max || 1)) * 100));

  return (
    <div className={`progress-track h-2 ${className}`}>
      <div className={`progress-fill ${fillClassName}`} style={{ width: `${percent}%` }} />
    </div>
  );
}
