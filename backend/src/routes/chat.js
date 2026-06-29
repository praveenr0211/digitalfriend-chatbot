import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDB } from '../db/database.js';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

// ─── System Prompt ───────────────────────────────────────────────────────────
const SYSTEM_PROMPT =
  'Digital Friend customer support. Friendly, professional, under 100 words. Escalate if unsure.';

const FALLBACK_RESPONSE = "I'm sorry, I am currently having trouble reaching the virtual assistant services. Please try again in a few moments.";

// ─── AI Helper ───────────────────────────────────────────────────────────────
async function getAIResponse(dbMessages) {
  const apiKey = process.env.GROQ_API_KEY;
  const modelName = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';

  if (!apiKey || apiKey.trim() === '') {
    throw new Error('GROQ_API_KEY not configured');
  }

  // Limit history window to the last 10 messages to save tokens
  const maxHistory = 10;
  const historyMessages = dbMessages.slice(-maxHistory);

  // Format messages into Chat Completion format for Groq/OpenAI
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...historyMessages.map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.content,
    }))
  ];

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey.trim()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: modelName,
      messages: messages,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Groq API returned ${response.status}: ${errText}`);
  }

  const data = await response.json();
  if (data.choices && data.choices.length > 0) {
    return data.choices[0].message.content;
  }

  throw new Error('No completion choices returned by Groq API');
}

// ─── Routes ──────────────────────────────────────────────────────────────────

// POST /api/chat/sessions — Create a new session
router.post('/sessions', (req, res) => {
  const db = getDB();
  const id = uuidv4();
  const now = new Date().toISOString();
  const title = req.body?.title || 'New Conversation';

  db.prepare(
    'INSERT INTO sessions (id, title, created_at, updated_at) VALUES (?, ?, ?, ?)'
  ).run(id, title, now, now);

  const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(id);
  res.status(201).json(session);
});

// GET /api/chat/sessions — List all sessions (most recent first)
router.get('/sessions', (_req, res) => {
  const db = getDB();
  const sessions = db
    .prepare('SELECT * FROM sessions ORDER BY updated_at DESC')
    .all();
  res.json(sessions);
});

// GET /api/chat/sessions/:id — Get a session with its messages
router.get('/sessions/:id', (req, res) => {
  const db = getDB();
  const session = db
    .prepare('SELECT * FROM sessions WHERE id = ?')
    .get(req.params.id);

  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }

  const messages = db
    .prepare(
      'SELECT * FROM messages WHERE session_id = ? ORDER BY created_at ASC'
    )
    .all(req.params.id);

  res.json({ ...session, messages });
});

// DELETE /api/chat/sessions/:id — Delete a session and its messages
router.delete('/sessions/:id', (req, res) => {
  const db = getDB();
  const session = db
    .prepare('SELECT id FROM sessions WHERE id = ?')
    .get(req.params.id);

  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }

  db.prepare('DELETE FROM sessions WHERE id = ?').run(req.params.id);
  res.json({ success: true, deleted_id: req.params.id });
});

// PATCH /api/chat/sessions/:id — Rename a session
router.patch('/sessions/:id', (req, res) => {
  const db = getDB();
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: 'title is required' });

  const now = new Date().toISOString();
  db.prepare('UPDATE sessions SET title = ?, updated_at = ? WHERE id = ?').run(
    title,
    now,
    req.params.id
  );

  const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(req.params.id);
  res.json(session);
});

// POST /api/chat/message — Send a message and receive an AI reply
router.post('/message', async (req, res) => {
  const { session_id, content } = req.body;

  if (!session_id || typeof session_id !== 'string') {
    return res.status(400).json({ error: 'session_id is required' });
  }
  if (!content || typeof content !== 'string' || !content.trim()) {
    return res.status(400).json({ error: 'content is required' });
  }

  const db = getDB();

  // Verify session exists
  const session = db
    .prepare('SELECT * FROM sessions WHERE id = ?')
    .get(session_id);
  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }

  const now = new Date().toISOString();
  const trimmedContent = content.trim();

  // Persist user message
  const userMsgId = uuidv4();
  db.prepare(
    'INSERT INTO messages (id, session_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(userMsgId, session_id, 'user', trimmedContent, now);

  // Load all messages for this session (for conversation context)
  const allMessages = db
    .prepare(
      'SELECT * FROM messages WHERE session_id = ? ORDER BY created_at ASC'
    )
    .all(session_id);

  // Auto-title session from first user message
  if (allMessages.length === 1) {
    const title =
      trimmedContent.length > 45
        ? trimmedContent.substring(0, 45) + '…'
        : trimmedContent;
    db.prepare('UPDATE sessions SET title = ?, updated_at = ? WHERE id = ?').run(
      title,
      now,
      session_id
    );
  } else {
    db.prepare('UPDATE sessions SET updated_at = ? WHERE id = ?').run(now, session_id);
  }

  // Get AI response (with fallback)
  let aiContent;
  let usedMock = false;

  try {
    aiContent = await getAIResponse(allMessages);
  } catch (err) {
    console.warn('⚠️  AI API unavailable, using fallback response:', err.message);
    aiContent = FALLBACK_RESPONSE;
    usedMock = true;
  }

  // Persist AI message
  const aiMsgId = uuidv4();
  const aiNow = new Date().toISOString();
  db.prepare(
    'INSERT INTO messages (id, session_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(aiMsgId, session_id, 'assistant', aiContent, aiNow);

  // Fetch updated session for current title
  const updatedSession = db
    .prepare('SELECT * FROM sessions WHERE id = ?')
    .get(session_id);

  res.json({
    user_message: {
      id: userMsgId,
      session_id,
      role: 'user',
      content: trimmedContent,
      created_at: now,
    },
    ai_message: {
      id: aiMsgId,
      session_id,
      role: 'assistant',
      content: aiContent,
      created_at: aiNow,
    },
    session: updatedSession,
    used_mock: usedMock,
  });
});

// POST /api/chat/regenerate — Regenerate the last AI response
router.post('/regenerate', async (req, res) => {
  const { session_id } = req.body;
  if (!session_id) return res.status(400).json({ error: 'session_id is required' });

  const db = getDB();

  const session = db
    .prepare('SELECT * FROM sessions WHERE id = ?')
    .get(session_id);
  if (!session) return res.status(404).json({ error: 'Session not found' });

  const allMessages = db
    .prepare(
      'SELECT * FROM messages WHERE session_id = ? ORDER BY created_at ASC'
    )
    .all(session_id);

  if (allMessages.length < 2) {
    return res.status(400).json({ error: 'Not enough messages to regenerate' });
  }

  const lastMsg = allMessages[allMessages.length - 1];
  if (lastMsg.role !== 'assistant') {
    return res.status(400).json({ error: 'Last message is not from the assistant' });
  }

  // Delete last AI message
  db.prepare('DELETE FROM messages WHERE id = ?').run(lastMsg.id);

  const contextMessages = allMessages.slice(0, -1);

  let aiContent;
  let usedMock = false;

  try {
    aiContent = await getAIResponse(contextMessages);
  } catch (err) {
    console.warn('⚠️  AI API unavailable, using fallback response:', err.message);
    aiContent = FALLBACK_RESPONSE;
    usedMock = true;
  }

  const aiMsgId = uuidv4();
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO messages (id, session_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(aiMsgId, session_id, 'assistant', aiContent, now);
  db.prepare('UPDATE sessions SET updated_at = ? WHERE id = ?').run(now, session_id);

  res.json({
    ai_message: {
      id: aiMsgId,
      session_id,
      role: 'assistant',
      content: aiContent,
      created_at: now,
    },
    deleted_message_id: lastMsg.id,
    used_mock: usedMock,
  });
});

export default router;
