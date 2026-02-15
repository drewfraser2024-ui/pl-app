import { formatCurrency, formatPercent } from '../../utils/formatters';
import './Dashboard.css';

export default function Dashboard({ plStatement }) {
  const metrics = [
    {
      label: 'Total Revenue',
      value: formatCurrency(plStatement.revenue.total),
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
      color: '#2563eb',
      bgColor: '#eff6ff',
    },
    {
      label: 'Total Expenses',
      value: formatCurrency(plStatement.totalExpenses),
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" />
        </svg>
      ),
      color: '#dc2626',
      bgColor: '#fef2f2',
    },
    {
      label: 'Net Income',
      value: formatCurrency(plStatement.netIncome),
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      ),
      color: plStatement.netIncome >= 0 ? '#059669' : '#dc2626',
      bgColor: plStatement.netIncome >= 0 ? '#ecfdf5' : '#fef2f2',
    },
    {
      label: 'Profit Margin',
      value: formatPercent(plStatement.netMargin),
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21.21 15.89A10 10 0 1 1 8 2.83" /><path d="M22 12A10 10 0 0 0 12 2v10z" />
        </svg>
      ),
      color: plStatement.netMargin >= 0 ? '#059669' : '#dc2626',
      bgColor: plStatement.netMargin >= 0 ? '#ecfdf5' : '#fef2f2',
    },
  ];

  return (
    <div className="dashboard fade-in">
      {metrics.map((m) => (
        <div className="metric-card" key={m.label}>
          <div className="metric-header">
            <div className="metric-icon" style={{ background: m.bgColor, color: m.color }}>
              {m.icon}
            </div>
            <span className="metric-label">{m.label}</span>
          </div>
          <span className="metric-value" style={{ color: m.color }}>
            {m.value}
          </span>
        </div>
      ))}
    </div>
  );
}
