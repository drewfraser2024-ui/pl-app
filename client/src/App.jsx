import { useState, useCallback, useMemo, useEffect } from 'react';
import FileUpload from './components/FileUpload/FileUpload';
import Dashboard from './components/Dashboard/Dashboard';
import Charts from './components/Charts/Charts';
import PLStatement from './components/PLStatement/PLStatement';
import ExportButton from './components/ExportButton/ExportButton';
import DateFilter, { parseDate } from './components/DateFilter/DateFilter';
import AuthModal from './components/Auth/AuthModal';
import { useAuth } from './context/AuthContext';
import { saveFullSession, getSessions, loadFullSession, deleteSession } from './lib/supabase-data';
import { recalculatePL } from './api/client';
import './styles/global.css';
import './components/Auth/Auth.css';

function App() {
  const { user, loading: authLoading, signOut } = useAuth();
  const [allTransactions, setAllTransactions] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [plStatement, setPLStatement] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dateStart, setDateStart] = useState(null);
  const [dateEnd, setDateEnd] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [savedSessions, setSavedSessions] = useState([]);
  const [showSessions, setShowSessions] = useState(false);
  const [saving, setSaving] = useState(false);
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('pl-theme') || 'light';
    }
    return 'light';
  });

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('pl-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Load saved sessions when user logs in
  useEffect(() => {
    if (user) {
      getSessions().then(setSavedSessions).catch(() => {});
    } else {
      setSavedSessions([]);
    }
  }, [user]);

  // Filter transactions by date range
  const filteredTransactions = useMemo(() => {
    if (!dateStart && !dateEnd) return allTransactions;
    return allTransactions.filter((t) => {
      const d = parseDate(t.date);
      if (!d) return true;
      if (dateStart && d < dateStart) return false;
      if (dateEnd && d > dateEnd) return false;
      return true;
    });
  }, [allTransactions, dateStart, dateEnd]);

  // Recalculate P&L when filtered transactions change
  useEffect(() => {
    if (filteredTransactions.length === 0) {
      if (allTransactions.length === 0) {
        setPLStatement(null);
      }
      return;
    }
    recalculatePL(filteredTransactions)
      .then((result) => setPLStatement(result.data.plStatement))
      .catch(() => {});
  }, [filteredTransactions]);

  const handleUploadComplete = useCallback((data, fileName) => {
    const newTransactions = data.transactions.map((t, i) => ({
      ...t,
      id: allTransactions.length + i + 1,
      _fileIndex: uploadedFiles.length,
    }));

    const merged = [...allTransactions, ...newTransactions];
    setAllTransactions(merged);
    setUploadedFiles((prev) => [
      ...prev,
      { name: fileName, count: newTransactions.length },
    ]);
    setError(null);

    recalculatePL(merged)
      .then((result) => setPLStatement(result.data.plStatement))
      .catch(() => setPLStatement(data.plStatement));
  }, [allTransactions, uploadedFiles]);

  const handleFileRemove = useCallback((fileIndex) => {
    const remaining = allTransactions.filter((t) => t._fileIndex !== fileIndex);
    const newFiles = uploadedFiles.filter((_, i) => i !== fileIndex);
    const reindexed = remaining.map((t) => ({
      ...t,
      _fileIndex: t._fileIndex > fileIndex ? t._fileIndex - 1 : t._fileIndex,
    }));

    setAllTransactions(reindexed);
    setUploadedFiles(newFiles);

    if (reindexed.length === 0) {
      setPLStatement(null);
    } else {
      recalculatePL(reindexed)
        .then((result) => setPLStatement(result.data.plStatement))
        .catch(() => {});
    }
  }, [allTransactions, uploadedFiles]);

  const handleCategoryChange = useCallback((updatedTransactions, updatedPL) => {
    setAllTransactions(updatedTransactions);
    setPLStatement(updatedPL);
  }, []);

  const handleDateFilter = useCallback((start, end) => {
    setDateStart(start);
    setDateEnd(end);
  }, []);

  // Save session to Supabase
  const handleSave = async () => {
    if (!user) {
      setShowAuth(true);
      return;
    }
    setSaving(true);
    try {
      const name = `P&L - ${new Date().toLocaleDateString()}`;
      await saveFullSession(name, allTransactions, uploadedFiles);
      const sessions = await getSessions();
      setSavedSessions(sessions);
    } catch (err) {
      setError('Failed to save: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Load session from Supabase
  const handleLoadSession = async (sessionId) => {
    setIsLoading(true);
    try {
      const transactions = await loadFullSession(sessionId);
      setAllTransactions(transactions);
      setUploadedFiles([{ name: 'Saved session', count: transactions.length }]);
      setShowSessions(false);

      const result = await recalculatePL(transactions);
      setPLStatement(result.data.plStatement);
    } catch (err) {
      setError('Failed to load session: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Delete session
  const handleDeleteSession = async (sessionId) => {
    try {
      await deleteSession(sessionId);
      setSavedSessions((prev) => prev.filter((s) => s.id !== sessionId));
    } catch (err) {
      setError('Failed to delete: ' + err.message);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Profit & Loss Statement</h1>
        <div className="header-actions">
          {user && plStatement && (
            <button className="sign-out-btn" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
          )}
          {user && savedSessions.length > 0 && (
            <button className="sign-out-btn" onClick={() => setShowSessions(!showSessions)}>
              Load
            </button>
          )}
          <button className="theme-toggle" onClick={toggleTheme} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
            {theme === 'light' ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            )}
          </button>
          {!authLoading && (
            user ? (
              <div className="user-info">
                <span className="user-email">{user.email}</span>
                <button className="sign-out-btn" onClick={signOut}>Sign Out</button>
              </div>
            ) : (
              <button className="sign-in-btn" onClick={() => setShowAuth(true)}>Sign In</button>
            )
          )}
        </div>
      </header>

      <main className="app-main">
        {/* Saved Sessions Dropdown */}
        {showSessions && savedSessions.length > 0 && (
          <div className="sessions-dropdown fade-in">
            <h3>Saved Sessions</h3>
            {savedSessions.map((s) => (
              <div className="session-item" key={s.id}>
                <div className="session-info" onClick={() => handleLoadSession(s.id)}>
                  <span className="session-name">{s.name}</span>
                  <span className="session-date">{new Date(s.created_at).toLocaleDateString()}</span>
                </div>
                <button className="session-delete" onClick={() => handleDeleteSession(s.id)}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>
            ))}
          </div>
        )}

        <FileUpload
          onUploadComplete={handleUploadComplete}
          onLoading={setIsLoading}
          onError={setError}
          uploadedFiles={uploadedFiles}
          onFileRemove={handleFileRemove}
        />

        {isLoading && <div className="loading-banner">Processing your file...</div>}
        {error && <div className="error-banner">{error}</div>}

        {plStatement && (
          <>
            <Dashboard plStatement={plStatement} />

            <div className="toolbar fade-in">
              <div className="toolbar-left">
                <DateFilter
                  transactions={allTransactions}
                  onFilterChange={handleDateFilter}
                />
              </div>
              <div className="toolbar-right">
                <ExportButton transactions={filteredTransactions} plStatement={plStatement} />
              </div>
            </div>

            <Charts plStatement={plStatement} />

            <PLStatement
              transactions={filteredTransactions}
              plStatement={plStatement}
              onCategoryChange={handleCategoryChange}
            />
          </>
        )}
      </main>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}

export default App;
