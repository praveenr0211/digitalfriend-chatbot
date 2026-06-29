import { useState, useRef, useEffect } from 'react';

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}

function LoadingSpinner() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="spin">
      <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
      <path d="M12 2a10 10 0 0 1 10 10" />
    </svg>
  );
}

export function InputBar({ onSend, isLoading, disabled }) {
  const [value, setValue] = useState('');
  const textareaRef = useRef(null);

  const canSend = value.trim().length > 0 && !isLoading && !disabled;

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
  }, [value]);

  const handleSend = () => {
    if (!canSend) return;
    const msg = value.trim();
    setValue('');
    onSend(msg);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="input-area">
      <div className="input-wrapper">
        <div className="input-box">
          <textarea
            id="chat-input"
            ref={textareaRef}
            className="input-textarea"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={disabled ? 'Start a new conversation first…' : 'Ask me anything…'}
            disabled={isLoading || disabled}
            rows={1}
            aria-label="Message input"
            aria-multiline="true"
          />
          <button
            id="send-btn"
            className="input-send-btn"
            onClick={handleSend}
            disabled={!canSend}
            aria-label="Send message"
            title="Send message"
          >
            {isLoading ? <LoadingSpinner /> : <SendIcon />}
          </button>
        </div>

        <p className="input-hint">
          <kbd>Enter</kbd> to send &nbsp;·&nbsp; <kbd>Shift+Enter</kbd> for new line
        </p>
      </div>
    </div>
  );
}
