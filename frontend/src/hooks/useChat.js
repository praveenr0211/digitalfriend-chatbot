import { useState, useCallback } from 'react';
import { api } from '../api/client';

export function useChat() {
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);

  // ── Session Management ─────────────────────────────────────────────────────

  const loadSessions = useCallback(async () => {
    try {
      const data = await api.getSessions();
      setSessions(data);
      return data;
    } catch (err) {
      console.error('Failed to load sessions:', err);
      return [];
    }
  }, []);

  const createSession = useCallback(async () => {
    try {
      const session = await api.createSession();
      setSessions((prev) => [session, ...prev]);
      setCurrentSession(session);
      setMessages([]);
      setError(null);
      return session;
    } catch (err) {
      setError('Could not create a new conversation. Is the backend running?');
      throw err;
    }
  }, []);

  const loadSession = useCallback(async (id) => {
    try {
      setError(null);
      const data = await api.getSession(id);
      setCurrentSession(data);
      setMessages(data.messages || []);
    } catch (err) {
      setError('Failed to load conversation.');
      console.error(err);
    }
  }, []);

  const deleteSession = useCallback(
    async (id) => {
      try {
        await api.deleteSession(id);
        setSessions((prev) => prev.filter((s) => s.id !== id));
        if (currentSession?.id === id) {
          setCurrentSession(null);
          setMessages([]);
        }
      } catch (err) {
        setError('Failed to delete conversation.');
        console.error(err);
      }
    },
    [currentSession]
  );

  // ── Messaging ──────────────────────────────────────────────────────────────

  const sendMessage = useCallback(
    async (content) => {
      if (!currentSession || !content.trim() || isLoading) return;

      setError(null);
      setIsLoading(true);
      setIsTyping(true);

      const isFirstMessage = messages.length === 0;

      try {
        const result = await api.sendMessage(currentSession.id, content.trim());

        // Add _usedMock flag to ai message (client-only metadata)
        const aiMsg = { ...result.ai_message, _usedMock: result.used_mock };

        setMessages((prev) => [...prev, result.user_message, aiMsg]);

        // Update session in sidebar (title + timestamp)
        setSessions((prev) => {
          return prev
            .map((s) => {
              if (s.id !== currentSession.id) return s;
              const newTitle = isFirstMessage
                ? result.session?.title || s.title
                : s.title;
              return { ...s, title: newTitle, updated_at: result.ai_message.created_at };
            })
            .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
        });

        // Keep currentSession title in sync
        if (isFirstMessage && result.session) {
          setCurrentSession((prev) => ({ ...prev, title: result.session.title }));
        }
      } catch (err) {
        setError('Failed to send message. Please try again.');
        console.error(err);
      } finally {
        setIsLoading(false);
        setIsTyping(false);
      }
    },
    [currentSession, isLoading, messages]
  );

  const regenerate = useCallback(async () => {
    if (!currentSession || isLoading) return;

    setError(null);
    setIsLoading(true);
    setIsTyping(true);

    try {
      const result = await api.regenerate(currentSession.id);
      const aiMsg = { ...result.ai_message, _usedMock: result.used_mock };

      setMessages((prev) => [
        ...prev.filter((m) => m.id !== result.deleted_message_id),
        aiMsg,
      ]);
    } catch (err) {
      setError('Failed to regenerate response.');
      console.error(err);
    } finally {
      setIsLoading(false);
      setIsTyping(false);
    }
  }, [currentSession, isLoading]);

  // ── Export ─────────────────────────────────────────────────────────────────

  const exportChat = useCallback(
    (format = 'txt') => {
      if (!messages.length) return false;

      let content, filename, mimeType;

      if (format === 'json') {
        content = JSON.stringify(
          {
            session: { id: currentSession?.id, title: currentSession?.title },
            messages,
            exported_at: new Date().toISOString(),
          },
          null,
          2
        );
        filename = `digitalfriend-chat-${Date.now()}.json`;
        mimeType = 'application/json';
      } else {
        const header = `Digital Friend Support Chat\nExported: ${new Date().toLocaleString()}\n${'─'.repeat(50)}\n\n`;
        content =
          header +
          messages
            .map((m) => {
              const time = new Date(m.created_at).toLocaleString();
              const role = m.role === 'user' ? 'You' : 'Digital Friend Support';
              return `[${time}] ${role}:\n${m.content}`;
            })
            .join('\n\n' + '─'.repeat(50) + '\n\n');
        filename = `digitalfriend-chat-${Date.now()}.txt`;
        mimeType = 'text/plain';
      }

      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      return true;
    },
    [messages, currentSession]
  );

  return {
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
  };
}
