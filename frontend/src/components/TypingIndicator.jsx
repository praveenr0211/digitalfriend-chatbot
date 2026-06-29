export function TypingIndicator() {
  return (
    <div className="typing-indicator-row">
      <div className="msg-avatar ai" aria-hidden="true">
        {/* Star / sparkle icon */}
        <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
          <path d="M12 2l1.4 6.3L20 6l-4.6 5 7 1.5-7 1.5 4.6 5-6.6-2.3L12 22l-1.4-6.3L4 18l4.6-5-7-1.5 7-1.5L4 6l6.6 2.3z" />
        </svg>
      </div>
      <div className="typing-bubble" role="status" aria-label="Digital Friend is typing">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
    </div>
  );
}
