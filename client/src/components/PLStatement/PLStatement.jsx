import { useState, useCallback } from 'react';
import { recalculatePL } from '../../api/client';
import { formatCurrency, CATEGORY_LABELS } from '../../utils/formatters';
import CategoryEditor from './CategoryEditor';
import './PLStatement.css';

export default function PLStatement({ transactions, plStatement, onCategoryChange }) {
  const [expandedSections, setExpandedSections] = useState({});
  const [editingId, setEditingId] = useState(null);

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const handleCategorySave = useCallback(async (transactionId, newCategory) => {
    const updated = transactions.map((t) =>
      t.id === transactionId ? { ...t, category: newCategory } : t
    );
    try {
      const result = await recalculatePL(updated);
      onCategoryChange(updated, result.data.plStatement);
    } catch (err) {
      console.error('Failed to recalculate:', err);
    }
    setEditingId(null);
  }, [transactions, onCategoryChange]);

  const renderSection = (title, total, items, sectionKey) => {
    if (!items || items.length === 0) return null;
    const isExpanded = expandedSections[sectionKey];

    return (
      <div className="pl-section" key={sectionKey}>
        <div className="pl-section-header" onClick={() => toggleSection(sectionKey)}>
          <span className="toggle-icon">{isExpanded ? '\u25BC' : '\u25B6'}</span>
          <span className="section-title">{title}</span>
          <span className="section-count">({items.length})</span>
          <span className="section-total">{formatCurrency(total)}</span>
        </div>
        {isExpanded && (
          <div className="pl-section-items">
            <div className="pl-row pl-row-header">
              <span className="row-date">Date</span>
              <span className="row-desc">Description</span>
              <span className="row-category">Category</span>
              <span className="row-amount">Amount</span>
            </div>
            {items.map((item) => (
              <div className="pl-row" key={item.id}>
                <span className="row-date">{item.date || '-'}</span>
                <span className="row-desc" title={item.description}>{item.description}</span>
                <span className="row-category">
                  {editingId === item.id ? (
                    <CategoryEditor
                      currentCategory={item.category}
                      onSave={(cat) => handleCategorySave(item.id, cat)}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <span
                      className="category-badge"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingId(item.id);
                      }}
                      title="Click to change category"
                    >
                      {CATEGORY_LABELS[item.category] || item.category}
                    </span>
                  )}
                </span>
                <span className="row-amount">{formatCurrency(item.amount)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const opex = plStatement.operatingExpenses.byCategory;

  return (
    <div className="pl-statement">
      <h2 className="pl-title">Profit & Loss Statement</h2>

      {/* Revenue */}
      {renderSection('Revenue', plStatement.revenue.total, plStatement.revenue.items, 'revenue')}
      {plStatement.revenue.items.length === 0 && (
        <div className="pl-empty-section">
          <span className="section-title">Revenue</span>
          <span className="section-total">{formatCurrency(0)}</span>
        </div>
      )}

      {/* COGS */}
      {renderSection('Cost of Goods Sold', plStatement.cogs.total, plStatement.cogs.items, 'cogs')}

      {/* Gross Profit */}
      <div className={`pl-summary-row gross-profit ${plStatement.grossProfit >= 0 ? 'positive' : 'negative'}`}>
        <span>Gross Profit</span>
        <span className="summary-amount">{formatCurrency(plStatement.grossProfit)}</span>
      </div>

      {/* Operating Expenses */}
      <div className="pl-opex-header">
        <span>Operating Expenses</span>
      </div>
      {Object.entries(opex).map(([catId, catData]) =>
        catData.items.length > 0
          ? renderSection(catData.label, catData.total, catData.items, catId)
          : null
      )}
      <div className="pl-summary-row opex-total">
        <span>Total Operating Expenses</span>
        <span className="summary-amount">{formatCurrency(plStatement.operatingExpenses.total)}</span>
      </div>

      {/* Net Income */}
      <div className={`pl-summary-row net-income ${plStatement.netIncome >= 0 ? 'positive' : 'negative'}`}>
        <span>NET INCOME</span>
        <span className="summary-amount">{formatCurrency(plStatement.netIncome)}</span>
      </div>
    </div>
  );
}
