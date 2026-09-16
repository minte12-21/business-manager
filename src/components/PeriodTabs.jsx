// components/PeriodTabs.jsx
const PERIODS = [
  { key: 'today', label: 'Today' },
  { key: 'week', label: '7 Days' },
  { key: 'month', label: '30 Days' },
  { key: 'all', label: 'All Time' },
];

export default function PeriodTabs({ value, onChange }) {
  return (
    <div className="period-tabs">
      {PERIODS.map((p) => (
        <button
          key={p.key}
          type="button"
          className={value === p.key ? 'is-active' : ''}
          onClick={() => onChange(p.key)}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}
