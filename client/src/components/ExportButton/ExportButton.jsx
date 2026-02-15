import { useState } from 'react';
import { downloadExcel } from '../../api/client';
import './ExportButton.css';

export default function ExportButton({ transactions, plStatement }) {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      await downloadExcel(transactions, plStatement);
    } catch {
      alert('Failed to export. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <button className="export-btn" onClick={handleExport} disabled={exporting}>
      {exporting ? (
        <>
          <span className="export-spinner"></span>
          Generating...
        </>
      ) : (
        <>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Download Excel (.xlsx)
        </>
      )}
    </button>
  );
}
