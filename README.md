# ⭐ Digital Friend – AI Support Chatbot

> A production-quality AI-powered customer support chatbot built with **React + Node.js + SQLite + Groq API**. Includes every core feature plus all bonus features.

---

## ✨ Features

### Core
| Feature | Status |
|---|---|
| Chat interface (user + AI bubbles) | ✅ |
| Auto-scroll to latest message | ✅ |
| Typing indicator (animated dots) | ✅ |
| Groq AI integration (`openai/gpt-oss-20b`) | ✅ |
| Connection fallback response | ✅ |
| Conversation memory (full context) | ✅ |
| Persistent history via SQLite | ✅ |
| Loading state + error handling | ✅ |

### Bonus
| Feature | Status |
|---|---|
| Markdown support (tables, code, lists…) | ✅ |
| Dark / Light mode (persisted) | ✅ |
| Copy message to clipboard | ✅ |
| Regenerate last AI response | ✅ |
| Export chat as TXT or JSON | ✅ |
| Session history sidebar | ✅ |

---

## 🗂️ Project Structure

```
digitalfriend/
├── backend/
│   ├── src/
│   │   ├── index.js          # Express server entry point
│   │   ├── routes/chat.js    # All chat API endpoints
│   │   └── db/database.js    # SQLite initialization & helpers
│   ├── data/                 # Auto-created — holds digitalfriend.db
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── api/client.js           # Typed API client
│   │   ├── hooks/useChat.js        # All chat state & logic
│   │   ├── components/
│   │   │   ├── Sidebar.jsx         # Session list + export
│   │   │   ├── ChatWindow.jsx      # Message list + welcome screen
│   │   │   ├── MessageBubble.jsx   # User & AI bubbles w/ markdown
│   │   │   ├── TypingIndicator.jsx # Animated typing dots
│   │   │   ├── InputBar.jsx        # Auto-resize textarea + send
│   │   │   └── ThemeToggle.jsx     # Dark/light switch
│   │   ├── App.jsx                 # Root — layout, toasts, theme
│   │   ├── main.jsx
│   │   └── index.css               # Full design system
│   ├── index.html
│   └── package.json
│
├── package.json    # Root — `npm run dev` starts everything
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+** — [nodejs.org](https://nodejs.org)
- **A Groq API key** — [console.groq.com](https://console.groq.com)

---

### 1. Clone the repository

```bash
git clone https://github.com/your-username/digitalfriend-chatbot.git
cd digitalfriend-chatbot
```

### 2. Install all dependencies

```bash
npm run install:all
```

This installs root, backend, and frontend dependencies in one command.

### 3. Configure environment variables

```bash
cp backend/.env.example backend/.env
```

Open `backend/.env` and add your key:

```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-20b
PORT=3001
```

### 4. Run the app

```bash
npm run dev
```

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3001 |
| Health check | http://localhost:3001/api/health |

---

## 🔌 REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Server health check |
| `POST` | `/api/chat/sessions` | Create new session |
| `GET` | `/api/chat/sessions` | List all sessions |
| `GET` | `/api/chat/sessions/:id` | Get session + messages |
| `DELETE` | `/api/chat/sessions/:id` | Delete session |
| `PATCH` | `/api/chat/sessions/:id` | Rename session |
| `POST` | `/api/chat/message` | Send a message, get AI reply |
| `POST` | `/api/chat/regenerate` | Regenerate last AI response |

---

## 🤖 AI System Prompt

```
You are a customer support executive of Digital Friend.
Answer politely in less than 150 words. Be helpful,
friendly, and professional. If you do not know the answer,
politely say so and offer to escalate.
```

---

## 🧩 Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 18 + Vite | Fast, modern, no overhead |
| Styling | Vanilla CSS + CSS variables | Full control, no framework lock-in |
| Backend | Node.js + Express | Lightweight, great ecosystem |
| Database | SQLite (better-sqlite3) | Zero-config, fast, portable |
| AI | Groq (openai/gpt-oss-20b) | Ultra-fast language models |
| Markdown | react-markdown + remark-gfm | Full GFM support |

---

## 🔑 Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `GROQ_API_KEY` | Yes | — | Your Groq API key |
| `GROQ_MODEL` | No | `openai/gpt-oss-20b` | Groq model name |
| `PORT` | No | `3001` | Backend port |

---

## 🛠️ Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start backend + frontend concurrently |
| `npm run install:all` | Install all dependencies |
| `npm run start:backend` | Start backend only |
| `npm run build:frontend` | Build frontend for production |

---

## 📄 License

MIT — free to use, modify, and distribute.
