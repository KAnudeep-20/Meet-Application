# Real-Time Messaging Architecture

This specification document outlines the frontend message model, conversation history tracking, and user identity flows for the Meet application chat module. It establishes an integration-ready data architecture designed for bi-directional communication, bypassing static mock reply timers.

---

## 1. Architectural Design Overview

To move from a static system with hardcoded timers and auto-responses to a true user-to-user model, the messaging logic is decoupled from individual page views and centralized inside the primary application authentication store (`AuthContext`).

This centralization guarantees:
1. **Persistent Message History**: Conversations remain stored across route changes, page reloads, and logout events.
2. **Unified State Hooking**: Component updates automatically re-render when new messages are added or received.
3. **Decoupled Data Store**: Chat files are fully prepared to shift from localStorage persistence to websocket endpoints (e.g. Socket.io, Firebase, or WebSync channels) with zero changes to component rendering trees.

---

## 2. Data Models

### Message Model
Every message exchanged in the system is represented by a flat JSON object:

```typescript
interface Message {
  id: string;            // Globally unique message identifier (RFC4122 UUID or unique hash string)
  senderId: number;      // Unique ID of the sending account (e.g., 0 for current user, 1+ for connections)
  recipientId: number;   // Unique ID of the destination account (e.g., 0 or 1+)
  text: string;          // Plaintext message body content
  timestamp: string;     // ISO 8601 extended date-time string indicating when the message was sent
}
```

### Conversation Model
Conversations do not require a separate schema table in the frontend database. Instead, they are dynamically aggregated from the flat `chatHistory` array using indices:

```typescript
// Filtering message history between currentUser (ID: 0) and the targeted connection (ID: friendId)
const activeMessages = chatHistory.filter(
    (m) =>
        (m.senderId === currentUser.id && m.recipientId === friendId) ||
        (m.senderId === friendId && m.recipientId === currentUser.id)
);
```

---

## 3. Communication & User Identity Flow

The system uses a true multi-account identity structure where messages only appear when sent by another logged-in account. There are no automated mock reply timers or client-side simulator forms.

```mermaid
sequenceDiagram
    autonumber
    actor UserA as User A (Anudeep, ID: 0)
    participant AuthContext as Auth Context / State
    participant LocalStorage as Local Storage Store
    actor UserB as User B (Rahul, ID: 1)

    Note over UserA, UserB: Step 1: User A sends message
    UserA->>AuthContext: sendMessage(senderId: 0, recipientId: 1, text)
    AuthContext->>AuthContext: Append message to chatHistory state
    AuthContext->>LocalStorage: Sync to localStorage (meet_chat_history)
    
    Note over UserA, UserB: Step 2: Session Switch (A logout, B login)
    UserA->>AuthContext: logout()
    UserB->>AuthContext: login("rahul@meet.com", "password123")
    
    Note over UserA, UserB: Step 3: User B replies
    AuthContext->>LocalStorage: Load chatHistory
    AuthContext-->>UserB: Render message from Anudeep (senderId: 0)
    UserB->>AuthContext: sendMessage(senderId: 1, recipientId: 0, replyText)
    AuthContext->>LocalStorage: Sync updated chatHistory
```

### Core APIs exposed by AuthContext:
- `chatHistory`: Centralized array tracking all messages.
- `sendMessage(senderId, recipientId, text)`: Appends the message to `chatHistory` and persists state.

---

## 4. Frontend Integration & Testing Workflow

The page [ChatPage.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/ChatPage.jsx) leverages `useAuth()` to load messaging data and send messages.

### Message and Conversation Ownership
The active chat view verifies ownership of messages dynamically:
- If `m.senderId === currentUser.id`, the message belongs to the current user (renders on the right side of the bubble stream).
- If `m.senderId === friend.id`, the message belongs to the friend (renders on the left side of the bubble stream with their avatar).
- Messages between other accounts are filtered out completely, ensuring conversation privacy and ownership.

### Testing Workflow
Developers can verify account-based message transport as follows:
1. **Login as User A (Anudeep)**: Go to `/login` and select Anudeep from the Developer Sandbox logins.
2. **Send message**: Open the chat page for Rahul Sharma (`/friend/chat/1`) and send a message.
3. **Logout & Login as User B (Rahul)**: Click the floating `🛠️` Dev Switcher, select Rahul Sharma.
4. **Verify incoming message**: Open the chat page with Anudeep (`/friend/chat/0`). The message sent by Anudeep will be displayed on the incoming (left) bubble stream.
5. **Reply**: Send a response to Anudeep.
6. **Verify reply**: Use the floating Dev Switcher to return to Anudeep, open Rahul's chat page, and confirm the reply is displayed on the left side.

---

## 5. Future Backend Integration Points

When migrating this architecture to support a real production backend database and web socket service, the following components should be swapped out:

### 1. Connection Protocol (WebSockets)
- **Current**: In-memory `chatHistory` synchronized with `localStorage`.
- **Target**: Establish a websocket or server-sent-events (SSE) connection in `AuthContext`:
  ```javascript
  useEffect(() => {
    const socket = io(BACKEND_WS_URL, { query: { token: userToken } });
    
    socket.on("message", (incomingMsg) => {
      setChatHistory((prev) => [...prev, incomingMsg]);
    });
    
    return () => socket.disconnect();
  }, []);
  ```

### 2. Message Dispatching
- **Current**: Direct state pushing inside the local `sendMessage` function.
- **Target**: Send message payload to the backend server via socket emit or REST API, which persists the message in database (e.g. MongoDB/PostgreSQL) and broadcasts it to the recipient's websocket channel:
  ```javascript
  const sendMessage = (senderId, recipientId, text) => {
    socket.emit("send_message", { recipientId, text });
  };
  ```

### 3. Historical Synchronization (REST API)
- **Current**: Full history load from local storage.
- **Target**: Query HTTP API endpoint on chat initialization to download message history from the last active conversation window:
  ```javascript
  useEffect(() => {
    fetch(`/api/chat/history?recipientId=${friendId}`)
      .then(res => res.json())
      .then(history => setChatHistory(history));
  }, [friendId]);
  ```
