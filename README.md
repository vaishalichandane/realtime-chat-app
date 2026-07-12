# Real-Time Chat App

A real-time chat application built with React (frontend), Node.js + Express (backend REST API), Socket.io (real-time transport), and MongoDB (persistence).

## Stack

- **Frontend:** React (Create React App), socket.io-client
- **Backend:** Node.js, Express, Socket.io, Mongoose (MongoDB)
- **Database:** MongoDB

## Folder Structure

```
chat-app/
  backend/
    src/
      config/db.js              # MongoDB connection
      models/Message.js         # Mongoose schema
      controllers/messageController.js  # REST handlers
      routes/messageRoutes.js   # /api/messages routes
      socket/socketHandler.js   # Socket.io events (message, typing, presence)
      server.js                 # App entry point
    .env.example
    package.json
  frontend/
    src/
      components/                # Login, ChatWindow, MessageList, MessageInput,
                                  # TypingIndicator, OnlineUsers
      hooks/useSocket.js         # Socket connection + event state, single hook
      services/api.js            # REST calls (history fetch)
      App.jsx
      index.js
      styles/index.css
    .env.example
    package.json
  README.md
```

## Setup

### Prerequisites

- Node.js 18+
- MongoDB running locally (`mongod`) or a MongoDB Atlas connection string

### Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env if your Mongo URI or port differs
npm start          # or: npm run dev (with nodemon, auto-restart)
```

Backend runs on `http://localhost:5000` by default. Health check: `GET /health`.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
# edit .env if your backend runs on a different host/port
npm start
```

Frontend runs on `http://localhost:3000` by default.

### Environment Variables

**backend/.env**
| Variable | Description | Default |
|---|---|---|
| `PORT` | Backend server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/chat-app` |
| `CLIENT_ORIGIN` | Frontend origin, used for CORS | `http://localhost:3000` |

**frontend/.env**
| Variable | Description | Default |
|---|---|---|
| `REACT_APP_API_URL` | Backend REST API base URL | `http://localhost:5000/api` |
| `REACT_APP_SOCKET_URL` | Backend Socket.io URL | `http://localhost:5000` |

## REST API

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/messages` | Save a message. Body: `{ sender, text }` |
| `GET` | `/api/messages?limit=50&before=<id>` | Fetch chat history, oldest first. `before` supports basic pagination. |
| `GET` | `/health` | Health check |

## Socket.io Events

| Event | Direction | Payload | Purpose |
|---|---|---|---|
| `user:join` | client → server | `username` | Registers a user as online after connecting |
| `message:send` | client → server | `{ sender, text }` (+ ack callback) | Sends a message; server persists it and broadcasts |
| `message:new` | server → client | message object | Broadcast of a new message to all connected clients |
| `typing:start` / `typing:stop` | client → server | `username` | Typing indicator toggle |
| `typing:update` | server → client | `{ username, isTyping }` | Broadcast typing state to others |
| `presence:update` | server → client | `string[]` of usernames | Current online user list |

## Design Decisions

- **Single source of truth for messages:** the server persists to MongoDB and then broadcasts via `message:new` to every connected client, including the sender. Clients do not do local optimistic inserts that could drift from the DB copy — the sender's own message only appears once the server confirms it. This trades a few milliseconds of perceived latency for correctness.
- **REST + Socket both write:** `POST /api/messages` exists per the spec, and `message:send` over the socket also persists. This means the app works even for a client that can only do REST (though real-time delivery obviously requires the socket).
- **History loads via REST, live updates via socket:** on mount, the client calls `GET /api/messages` once, then all subsequent messages arrive over the socket. This avoids needing to reconcile duplicate messages between two channels.
- **Presence tracked by username → set of socket ids:** a user can have the chat open in multiple tabs; they only show "offline" once every tab disconnects.
- **Dummy auth stored in localStorage:** username is not verified against any credential store. This satisfies the "username-based login" bonus requirement without pretending it's real authentication.
- **Web frontend instead of React Native:** see Assumptions below.

## Assumptions

- **Frontend platform:** the brief said "React Native (preferred) or React." Producing a signed APK inside a 24-hour window without a pre-existing React Native/Android build environment is a real risk (Expo build queues, signing config, first-time setup errors). React (web) was chosen instead to guarantee a working, demoable deliverable within the deadline. The submission uses the explicit fallback the brief allows: a screen recording instead of an APK.
- **Auth is intentionally fake.** "Username-based login (dummy authentication)" was read literally — no password, no backend user table, just a display name.
- **Message editing/deletion is out of scope** — the brief doesn't ask for it.
- **Single global chat room** — no concept of separate rooms/DMs, since the brief describes one chat, not multiple channels.
- **Message status** is simplified to `sent` → `delivered` (delivered as soon as the server persists and broadcasts it). A true per-recipient "read" receipt would need read-tracking per user per message, which the brief's data model doesn't call for.

## Known Limitations

- No pagination UI on the frontend yet (backend supports `before` cursor pagination, but the client always requests the latest 50).
- No message delivery retry/queue if the socket is disconnected when a user hits send — the send call will reject and the UI surfaces an error so the user can retry manually.
- No rate limiting on the REST or socket layer.
