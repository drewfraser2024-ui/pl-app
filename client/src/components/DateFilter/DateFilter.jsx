import { useState, useMemo } from 'react';
import './DateFilter.css';

const PRESETS = [
  { label: 'All', value: 'all' },
  { label: 'This Month', value: 'month' },
  { label: 'This Quarter', value: 'quarter' },
  { label: 'This Year', value: 'year' },
  { label: 'Custom', value: 'custom' },
];

function parseDate(dateStr) {
  if (!dateStr) return null;
  // Handle MM/DD/YYYY, MM-DD-YYYY
  const parts = dateStr.split(/[\/\-]/);
  if (parts.length !== 3) return null;
  const [a, b, c] = parts;
  // If first part is 4 digits, it's YYYY-MM-DD
  if (a.length === 4) return new Date(+a, +b - 1, +c);
  // Otherwise MM/DD/YYYY
  const year = c.length === 2 ? 2000 + +c : +c;
  return new Date(year, +a - 1, +b);
}

export default function DateFilter({ transactions, onFilterChange }) {
  const [activePreset, setActivePreset] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const dateRange = useMemo(() => {
    const dates = transactions
      .map((t) => parseDate(t.date))
      .filter(Boolean)
      .sort((a, b) => a - b);
    if (dates.length === 0) return { min: null, max: null };
    return { min: dates[0], max: dates[dates.length - 1] };
  }, [transactions]);

  const applyFilter = (preset, customStart, customEnd) => {
    setActivePreset(preset);
    if (preset === 'all') {
      onFilterChange(null, null);
      return;
    }

    const now = new Date();
    let start, end;

    if (preset === 'month') {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    } else if (preset === 'quarter') {
      const q = Math.floor(now.getMonth() / 3);
      start = new Date(now.getFullYear(), q * 3, 1);
      end = new Date(now.getFullYear(), q * 3 + 3, 0);
    } else if (preset === 'year') {
      start = new Date(now.getFullYear(), 0, 1);
      end = new Date(now.getFullYear(), 11, 31);
    } else if (preset === 'custom') {
      start = customStart ? new Date(customStart) : null;
      end = customEnd ? new Date(customEnd) : null;
    }

    onFilterChange(start, end);
  };

  return (
    <div className="date-filter-container">
      <div className="date-filter-presets">
        {PRESETS.map((p) => (
          <button
            key={p.value}
            className={`date-filter-btn ${activePreset === p.value ? 'active' : ''}`}
            onClick={() => {
              if (p.value === 'custom') {
                setActivePreset('custom');
              } else {
                applyFilter(p.value);
              }
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {activePreset === 'custom' && (
        <div className="date-filter-custom">
          <input
            type="date"
            className="date-input"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            placeholder="Start date"
          />
          <span className="date-filter-separator">to</span>
          <input
            type="date"
            className="date-input"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            placeholder="End date"
          />
          <button
            className="date-filter-apply"
            onClick={() => applyFilter('custom', startDate, endDate)}
          >
            Apply
          </button>
        </div>
      )}
    </div>
  );
}

export { parseDate };
