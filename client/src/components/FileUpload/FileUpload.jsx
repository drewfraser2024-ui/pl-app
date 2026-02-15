import { useState, useRef, useCallback } from 'react';
import { uploadFile } from '../../api/client';
import './FileUpload.css';

const ACCEPTED_EXTENSIONS = ['.csv', '.xlsx', '.xls', '.pdf'];

export default function FileUpload({ onUploadComplete, onLoading, onError, uploadedFiles, onFileRemove }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState(null);
  const fileInputRef = useRef(null);

  const handleFile = useCallback(async (file) => {
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!ACCEPTED_EXTENSIONS.includes(ext)) {
      onError('Unsupported file type. Please upload CSV, Excel (.xlsx), or PDF files.');
      return;
    }

    setUploading(true);
    setFileName(file.name);
    onLoading(true);
    onError(null);

    try {
      const result = await uploadFile(file);
      onUploadComplete(result.data, file.name);
    } catch (err) {
      onError(err.message);
    } finally {
      setUploading(false);
      onLoading(false);
    }
  }, [onUploadComplete, onLoading, onError]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) handleFile(files[0]);
  }, [handleFile]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleBrowse = () => fileInputRef.current?.click();

  const handleInputChange = (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  const hasFiles = uploadedFiles && uploadedFiles.length > 0;

  return (
    <div className="upload-container">
      <div
        className={`upload-zone ${isDragging ? 'dragging' : ''} ${uploading ? 'uploading' : ''} ${hasFiles ? 'compact' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={!uploading ? handleBrowse : undefined}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx,.xls,.pdf"
          onChange={handleInputChange}
          hidden
        />
        {uploading ? (
          <div className="upload-progress">
            <div className="spinner"></div>
            <div className="upload-progress-text">
              <p className="upload-status">Processing <strong>{fileName}</strong></p>
              <p className="upload-substatus">Parsing transactions and building your P&L statement</p>
            </div>
          </div>
        ) : (
          <div className="upload-prompt">
            <div className="upload-icon">
              <svg width={hasFiles ? 24 : 40} height={hasFiles ? 24 : 40} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <div className="upload-text-group">
              <p className="upload-text">
                {hasFiles ? 'Upload another file to add more data' : 'Drag & drop your file here'}, or <span className="browse-link">browse</span>
              </p>
              {!hasFiles && (
                <p className="upload-hint">Supports CSV, Excel (.xlsx), and PDF files. Upload multiple files to merge data.</p>
              )}
            </div>
          </div>
        )}
      </div>

      {hasFiles && (
        <div className="file-history">
          {uploadedFiles.map((f, i) => (
            <div className="file-chip" key={i}>
              <span className="file-chip-icon">
                {f.name.endsWith('.pdf') ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
                )}
              </span>
              <span>{f.name}</span>
              <span className="file-chip-count">{f.count} txns</span>
              <button className="file-chip-remove" onClick={() => onFileRemove(i)} title="Remove file">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
