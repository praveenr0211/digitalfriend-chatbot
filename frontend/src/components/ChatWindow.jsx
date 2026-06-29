import { useEffect, useRef } from 'react';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { InputBar } from './InputBar';

// ─── Quick-start suggestion chips ────────────────────────────────────────────
const SUGGESTION_CHIPS = [
  '👋 What services do you offer?',
  '💰 What are your pricing plans?',
  '🔒 How do I reset my password?',
  '🐛 I found a bug — how do I report it?',
  '📞 How can I reach a human agent?',
];

// ─── Icons ────────────────────────────────────────────────────────────────────
function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l1.4 6.3L20 6l-4.6 5 7 1.5-7 1.5 4.6 5-6.6-2.3L12 22l-1.4-6.3L4 18l4.6-5-7-1.5 7-1.5L4 6l6.6 2.3z" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function ChatWindow({
  messages,
  isTyping,
  isLoading,
  error,
  onSend,
  onRegenerate,
  hasSession,
  onCopyToast,
}) {
  const bottomRef = useRef(null);

  // Auto-scroll whenever messages or typing state changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Find index of the last AI message for regenerate button
  let lastAiIndex = -1;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === 'assistant') {
      lastAiIndex = i;
      break;
    }
  }

  return (
    <>
      {/* Messages area */}
      <main
        id="chat-messages"
        className="messages-container"
        aria-label="Conversation"
        aria-live="polite"
      >
        {messages.length === 0 ? (
          /* Welcome screen */
          <div className="welcome-screen">
            <div className="welcome-icon" aria-hidden="true">
              <StarIcon />
            </div>
            <h1>How can I help you today?</h1>
            <p>
              I'm your <strong>Digital Friend</strong> support assistant — powered by AI.
              Ask me anything about our services, plans, or how to get started.
            </p>

            {hasSession && (
              <div className="welcome-chips" role="list" aria-label="Suggested questions">
                {SUGGESTION_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    className="welcome-chip"
                    onClick={() => onSend(chip.replace(/^\S+\s/, ''))}
                    role="listitem"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Message list */
          <>
            {messages.map((msg, i) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isLastAI={i === lastAiIndex}
                onRegenerate={i === lastAiIndex ? onRegenerate : null}
                onCopyToast={onCopyToast}
              />
            ))}

            {isTyping && <TypingIndicator />}
          </>
        )}

        {/* Scroll anchor */}
        <div ref={bottomRef} />
      </main>

      {/* Error banner */}
      {error && (
        <div className="error-banner" role="alert">
          <AlertIcon />
          {error}
        </div>
      )}

      {/* Input bar */}
      <InputBar
        onSend={onSend}
        isLoading={isLoading}
        disabled={!hasSession}
      />
    </>
  );
}
