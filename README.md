# Real-Time Chat Application

PPT link -https://drive.google.com/drive/folders/14ODPxNX12UqFPwpY8lWaiVpOimeMiO3A?usp=sharing

A one-to-one real-time chat app built with the **MERN stack**, **Socket.io** and **Redux Toolkit**.

## Features

- Register and login with JWT authentication (passwords hashed with bcrypt)
- Friends list with last message and unread count
- Real-time messaging with Socket.io
- Emoji and image messages
- Live active-user indicator
- Notification toast for new messages
- Message status: sent ✓, delivered ✓✓, seen ✓✓ (blue)
- Friend search, dark/light theme, logout

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Redux Toolkit, React Router, socket.io-client |
| Backend | Node.js, Express, Socket.io, JWT, bcryptjs, Multer |
| Database | MongoDB with Mongoose |

## Project Structure

```
mern-chat/
├── backend/
│   ├── models/        User.js, Message.js
│   ├── routes/        auth.js, messenger.js
│   ├── middleware/    auth.js (JWT check)
│   └── server.js      Express + Socket.io server
└── frontend/
    └── src/
        ├── pages/     Login, Register, Messenger
        ├── store/     authSlice, messengerSlice (Redux)
        └── api.js     fetch helper
```

## Getting Started

**Requirements:** Node.js 18+ and MongoDB (local or MongoDB Atlas).

### 1. Backend

```bash
cd backend
cp .env.example .env     # on Windows: copy .env.example .env
npm install
npm run dev
```

`.env` values:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/mern-chat
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env     # on Windows: copy .env.example .env
npm install
npm run dev
```

Open **http://localhost:5173**.

### 3. Try it out

Register two users in two different browsers (or one normal and one incognito window), log in, and start chatting.

## How a Message Travels

1. The sender calls `POST /api/messenger/messages`, which saves the message to MongoDB (status: `sent`).
2. The client emits a Socket.io `sendMessage` event and the server pushes it to the receiver live.
3. The receiver's client emits `delivered`, and the sender sees ✓✓.
4. When the receiver opens the chat, `seen` is emitted and the sender sees blue ✓✓.

## Known Limitations

- Messages to an offline user stay at "sent" until the next session.
- New users appear in others' friends lists only after a refresh.
- The socket connection is not authenticated yet (the client sends its own userId).
- JWT is kept in localStorage; there is no rate limiting.
- Images are stored on local disk; chat history is not paginated.
- One-to-one chat only (no groups).

## Future Scope

- Verify JWT in the Socket.io handshake
- Group chats and rooms
- Cloud image storage (Cloudinary or S3)
- Message pagination and search
- Typing indicator, edit and delete messages
- Voice and video calls with WebRTC
