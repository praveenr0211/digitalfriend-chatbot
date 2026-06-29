import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// ─── Icons ───────────────────────────────────────────────────────────────────

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function BotIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
      <path d="M12 2l1.4 6.3L20 6l-4.6 5 7 1.5-7 1.5 4.6 5-6.6-2.3L12 22l-1.4-6.3L4 18l4.6-5-7-1.5 7-1.5L4 6l6.6 2.3z" />
    </svg>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(dateStr) {
  return new Date(dateStr).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers / insecure contexts
    const el = document.createElement('textarea');
    el.value = text;
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const success = document.execCommand('copy');
    document.body.removeChild(el);
    return success;
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export function MessageBubble({ message, isLastAI, onRegenerate, onCopyToast }) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(message.content);
    if (ok) {
      setCopied(true);
      onCopyToast?.();
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className={`message-row ${isUser ? 'user' : 'ai'}`} role="article">
      {/* Avatar */}
      <div className={`msg-avatar ${isUser ? 'user' : 'ai'}`} aria-hidden="true">
        {isUser ? <UserIcon /> : <BotIcon />}
      </div>

      {/* Content */}
      <div className="msg-content">
        <div className="msg-sender">{isUser ? 'You' : 'Digital Friend'}</div>

        <div className={`msg-bubble ${isUser ? 'user' : 'ai'}`}>
          {isUser ? (
            <span>{message.content}</span>
          ) : (
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          )}
        </div>

        {/* Footer: time + actions */}
        <div className="msg-footer">
          <span className="msg-time">{formatTime(message.created_at)}</span>

          {/* Copy button */}
          <button
            id={`copy-msg-${message.id}`}
            className="msg-action-btn"
            onClick={handleCopy}
            title={copied ? 'Copied!' : 'Copy message'}
            aria-label="Copy message to clipboard"
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
          </button>

          {/* Regenerate button (only on last AI message) */}
          {!isUser && isLastAI && onRegenerate && (
            <button
              id={`regen-btn-${message.id}`}
              className="msg-action-btn"
              onClick={onRegenerate}
              title="Regenerate response"
              aria-label="Regenerate AI response"
            >
              <RefreshIcon />
            </button>
          )}

          {/* Mock badge — shown when Gemini API was unavailable */}
          {!isUser && message._usedMock && (
            <span className="mock-badge" title="AI API unavailable — mock response used">
              mock
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
