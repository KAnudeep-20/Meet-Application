# Messaging Integration Report

This document details the implementation of Phase 5 (Messaging Integration) in the Connection Application.

---

## Purpose
The purpose of this integration is to remove all simulated/mock messaging replies and connect the frontend chat interface to live backend messaging database controllers and Socket.io for instant, real-time message delivery.

---

## Architecture
The messaging system uses a hybrid REST and WebSocket (Socket.io) architecture:
- **Database Persistence**: Messages are saved to MongoDB via HTTP POST requests to guarantee persistence.
- **Real-Time Notification**: Socket connections broadcast incoming messages to online users instantly.
- **Offline Delivery**: Unread messages are stored in MongoDB and loaded upon the recipient's next sign-in.

---

## Components
- **`ChatPage.jsx`**: Renders message bubbles, triggers sends, and handles scroll-to-bottom and icebreaker clicks.
- **`AuthContext.jsx`**: Coordinates the API requests and manages the global socket connection.
- **`chatController.js`**: Backend handler for conversation creation, message retrieval, and unread marks.
- **`socketServer.js` & `chatEvents.js`**: Socket server events for connection lifecycle and real-time emits.

---

## APIs & Socket Events

### 1. APIs
- **Create Chat**: `POST /api/chats/create` -> Returns/creates a `conversationId` for a participant pair.
- **Send Message**: `POST /api/chats/send-message` -> Saves message to DB and links it as `lastMessage` in the conversation.
- **Retrieve Messages**: `GET /api/chats/:conversationId/messages` -> Loads message history sorted chronologically.
- **Retrieve Conversations**: `GET /api/chats/user/:userId` -> Loads user's active chats.

### 2. Socket Events
- **`user-auth`**: Authenticates the socket with the active user ID.
- **`user-online`**: Flags the user as active and broadcasts online users list.
- **`send-message`**: Informs the socket server of a new message.
- **`new-message`**: Relays the incoming message to the recipient's active socket.

---

## Functions
- **`sendMessage(senderId, recipientId, text)`**: AuthContext function that triggers the REST send and socket emit.
- **`getOrCreateChat(req, res)`**: Backend controller that finds or creates a conversation.

---

## Variables & State Management
- **`chatHistory`**: State array containing all retrieved and sent messages.
- **`activeMessages`**: Computed array filtering `chatHistory` for the current active conversation.
- **`socket`**: Active Socket.io client instance.

---

## Data Flow & Database Flow
1. User clicks send in `ChatPage`.
2. UI submits message to `/api/chats/send-message` (persists to `messages` collection).
3. UI emits `send-message` socket event.
4. Socket server relays `new-message` event to recipient's socket if online.
5. Recipient's UI appends the new message to `chatHistory` in real-time.

---

## Validation Results
Multi-account testing completed. Messages deliver immediately via Socket.io and persist in MongoDB.
