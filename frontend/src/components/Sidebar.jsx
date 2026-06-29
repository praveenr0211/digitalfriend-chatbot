// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatRelativeTime(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 60) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString();
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function PlusIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function FileIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
      <path d="M12 2l1.4 6.3L20 6l-4.6 5 7 1.5-7 1.5 4.6 5-6.6-2.3L12 22l-1.4-6.3L4 18l4.6-5-7-1.5 7-1.5L4 6l6.6 2.3z" />
    </svg>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function Sidebar({
  sessions,
  currentSession,
  onNewChat,
  onSelectSession,
  onDeleteSession,
  onExport,
  isOpen,
  onClose,
}) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
          aria-label="Close sidebar"
        />
      )}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Conversations sidebar">
        {/* Branding */}
        <div className="sidebar-logo">
          <div className="logo-icon" aria-hidden="true">
            <StarIcon />
          </div>
          <div className="logo-text">
            <span className="logo-name">Digital Friend</span>
            <span className="logo-tagline">AI Customer Support</span>
          </div>
        </div>

        {/* New Chat */}
        <div className="sidebar-actions">
          <button
            id="new-chat-btn"
            className="btn-new-chat"
            onClick={onNewChat}
            aria-label="Start a new conversation"
          >
            <PlusIcon />
            New Conversation
          </button>
        </div>

        {/* Sessions list */}
        {sessions.length > 0 && (
          <p className="sidebar-section-title">Recent Chats</p>
        )}

        <div className="sessions-list" role="list" aria-label="Past conversations">
          {sessions.length === 0 ? (
            <div className="sessions-empty">
              <ChatIcon />
              <p>No conversations yet.</p>
              <p>Start a new chat to begin!</p>
            </div>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                id={`session-${session.id}`}
                className={`session-item ${currentSession?.id === session.id ? 'active' : ''}`}
                onClick={() => onSelectSession(session.id)}
                role="listitem"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onSelectSession(session.id)}
                aria-current={currentSession?.id === session.id ? 'true' : undefined}
              >
                <div className="session-icon" aria-hidden="true">
                  <ChatIcon />
                </div>
                <div className="session-info">
                  <div className="session-title" title={session.title}>
                    {session.title}
                  </div>
                  <div className="session-time">
                    {formatRelativeTime(session.updated_at)}
                  </div>
                </div>
                <button
                  className="session-delete"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(session.id);
                  }}
                  title="Delete conversation"
                  aria-label={`Delete conversation: ${session.title}`}
                >
                  <TrashIcon />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer: export buttons */}
        <div className="sidebar-footer">
          <button
            id="export-txt-btn"
            className="btn-icon"
            onClick={() => onExport('txt')}
            title="Export chat as plain text"
            aria-label="Export chat as TXT"
          >
            <DownloadIcon />
            TXT
          </button>
          <button
            id="export-json-btn"
            className="btn-icon"
            onClick={() => onExport('json')}
            title="Export chat as JSON"
            aria-label="Export chat as JSON"
          >
            <FileIcon />
            JSON
          </button>
        </div>
      </aside>
    </>
  );
}
