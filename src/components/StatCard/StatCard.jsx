// components/StatCard/StatCard.jsx
import './StatCard.css';

const TONE_CLASS = {
  neutral: '',
  positive: 'stat-card--positive',
  negative: 'stat-card--negative',
};

export default function StatCard({ label, value, tone = 'neutral', suffix = 'ETB' }) {
  const formatted = typeof value === 'number'
    ? value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })
    : value;

  return (
    <div className={`stat-card ${TONE_CLASS[tone] || ''}`}>
      <span className="stat-card__label">{label}</span>
      <span className="stat-card__value">
        {formatted} {suffix && <small>{suffix}</small>}
      </span>
    </div>
  );
}
