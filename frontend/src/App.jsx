import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { ThemeToggle } from './components/ThemeToggle';
import { useChat } from './hooks/useChat';

// ─── Toast system ─────────────────────────────────────────────────────────────

function Toast({ toasts }) {
  if (!toasts.length) return null;
  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`} role="status">
          {t.type === 'success' ? (
            <svg className="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : (
            <svg className="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          )}
          {t.message}
        </div>
      ))}
    </div>
  );
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l1.4 6.3L20 6l-4.6 5 7 1.5-7 1.5 4.6 5-6.6-2.3L12 22l-1.4-6.3L4 18l4.6-5-7-1.5 7-1.5L4 6l6.6 2.3z" />
    </svg>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  // Theme — persisted in localStorage
  const [theme, setTheme] = useState(
    () => localStorage.getItem('df-theme') || 'dark'
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const {
    sessions,
    currentSession,
    messages,
    isLoading,
    isTyping,
    error,
    setError,
    loadSessions,
    createSession,
    loadSession,
    deleteSession,
    sendMessage,
    regenerate,
    exportChat,
  } = useChat();

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('df-theme', theme);
  }, [theme]);

  // Initialize: load existing sessions (or create a fresh one)
  useEffect(() => {
    const init = async () => {
      try {
        const data = await loadSessions();
        if (data.length === 0) {
          await createSession();
        } else {
          await loadSession(data[0].id);
        }
      } catch {
        // backend may not be running — show a clear error via the error state
      }
    };
    init();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Toast helpers ──────────────────────────────────────────────────────────
  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  }, []);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleNewChat = async () => {
    await createSession();
    setSidebarOpen(false);
  };

  const handleSelectSession = async (id) => {
    await loadSession(id);
    setSidebarOpen(false);
  };

  const handleDeleteSession = async (id) => {
    await deleteSession(id);
    showToast('Conversation deleted');
  };

  const handleExport = (format) => {
    if (!messages.length) {
      showToast('No messages to export', 'error');
      return;
    }
    const ok = exportChat(format);
    if (ok) showToast(`Chat exported as ${format.toUpperCase()}`);
  };

  const handleSend = async (content) => {
    if (!currentSession) {
      await createSession();
    }
    await sendMessage(content);
  };

  const handleCopyToast = () => showToast('Copied to clipboard');

  const toggleTheme = () =>
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <Sidebar
        sessions={sessions}
        currentSession={currentSession}
        onNewChat={handleNewChat}
        onSelectSession={handleSelectSession}
        onDeleteSession={handleDeleteSession}
        onExport={handleExport}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main chat area */}
      <div className="chat-area">
        {/* Header */}
        <header className="chat-header">
          <div className="chat-header-left">
            {/* Hamburger (mobile only) */}
            <button
              id="hamburger-btn"
              className="header-btn hamburger-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <MenuIcon />
            </button>

            <div className="chat-header-avatar" aria-hidden="true">
              <StarIcon />
            </div>

            <div className="chat-header-info">
              <h2>Digital Friend Support</h2>
              <div className="chat-header-status">
                <span className="status-dot" aria-hidden="true" />
                <span>Online</span>
              </div>
            </div>
          </div>

          <div className="chat-header-right">
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
        </header>

        {/* Chat content */}
        <ChatWindow
          messages={messages}
          isTyping={isTyping}
          isLoading={isLoading}
          error={error}
          onSend={handleSend}
          onRegenerate={regenerate}
          hasSession={!!currentSession}
          onCopyToast={handleCopyToast}
        />
      </div>

      {/* Toast notifications */}
      <Toast toasts={toasts} />
    </div>
  );
}
