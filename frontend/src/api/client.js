const BASE_URL = 'http://localhost:3001/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `HTTP ${res.status}`);
  }

  return res.json();
}

export const api = {
  health: () => request('/health'),

  createSession: (title = 'New Conversation') =>
    request('/chat/sessions', {
      method: 'POST',
      body: JSON.stringify({ title }),
    }),

  getSessions: () => request('/chat/sessions'),

  getSession: (id) => request(`/chat/sessions/${id}`),

  deleteSession: (id) =>
    request(`/chat/sessions/${id}`, { method: 'DELETE' }),

  renameSession: (id, title) =>
    request(`/chat/sessions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ title }),
    }),

  sendMessage: (session_id, content) =>
    request('/chat/message', {
      method: 'POST',
      body: JSON.stringify({ session_id, content }),
    }),

  regenerate: (session_id) =>
    request('/chat/regenerate', {
      method: 'POST',
      body: JSON.stringify({ session_id }),
    }),
};
