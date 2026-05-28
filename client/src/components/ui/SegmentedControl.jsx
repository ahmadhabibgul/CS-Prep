export default function SegmentedControl({ options, value, onChange, className = '' }) {
  return (
    <div className={`segmented-control ${className}`}>
      {options.map((option) => {
        const optionValue = option.value ?? option.id;
        const label = option.label ?? optionValue;
        const active = value === optionValue;

        return (
          <button
            key={optionValue}
            type="button"
            onClick={() => onChange(optionValue)}
            className={`segmented-item capitalize ${active ? 'segmented-item-active' : ''}`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
