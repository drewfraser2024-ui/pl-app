import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatCurrency, CATEGORY_LABELS } from '../../utils/formatters';
import './Charts.css';

const COLORS = [
  '#2563eb', '#7c3aed', '#db2777', '#dc2626', '#ea580c',
  '#d97706', '#059669', '#0891b2', '#4f46e5', '#6366f1',
  '#84cc16', '#64748b',
];

export default function Charts({ plStatement }) {
  // Pie chart data - expense breakdown
  const opex = plStatement.operatingExpenses.byCategory;
  const pieData = Object.entries(opex)
    .filter(([, catData]) => catData.total > 0)
    .map(([catId, catData], i) => ({
      name: catData.label,
      value: catData.total,
      color: COLORS[i % COLORS.length],
    }));

  if (plStatement.cogs.total > 0) {
    pieData.unshift({
      name: 'Cost of Goods Sold',
      value: plStatement.cogs.total,
      color: '#94a3b8',
    });
  }

  // Bar chart data - income vs expenses by category
  const barData = [
    { name: 'Revenue', amount: plStatement.revenue.total, fill: '#059669' },
    { name: 'COGS', amount: plStatement.cogs.total, fill: '#94a3b8' },
    ...Object.entries(opex)
      .filter(([, catData]) => catData.total > 0)
      .map(([catId, catData], i) => ({
        name: catData.label.length > 15 ? catData.label.substring(0, 15) + '...' : catData.label,
        amount: catData.total,
        fill: COLORS[i % COLORS.length],
      })),
  ];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="chart-tooltip">
          <p className="chart-tooltip-label">{payload[0].name || payload[0].payload.name}</p>
          <p className="chart-tooltip-value">{formatCurrency(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    if (percent < 0.05) return null;
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600}>
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="charts-container fade-in">
      <div className="chart-card">
        <h3 className="chart-title">Expense Breakdown</h3>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={110}
                paddingAngle={2}
                dataKey="value"
                labelLine={false}
                label={renderCustomLabel}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(value) => <span className="chart-legend-text">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="chart-card">
        <h3 className="chart-title">Category Comparison</h3>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={barData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
                angle={-35}
                textAnchor="end"
                height={70}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                {barData.map((entry, index) => (
                  <Cell key={`bar-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
