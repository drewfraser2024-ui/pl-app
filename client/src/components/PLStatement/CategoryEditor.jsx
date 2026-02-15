import { CATEGORY_LABELS } from '../../utils/formatters';

const CATEGORY_OPTIONS = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export default function CategoryEditor({ currentCategory, onSave, onCancel }) {
  return (
    <select
      className="category-select"
      defaultValue={currentCategory}
      onChange={(e) => onSave(e.target.value)}
      onBlur={onCancel}
      autoFocus
    >
      {CATEGORY_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
