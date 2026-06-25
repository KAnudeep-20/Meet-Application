# Multi-Account Testing Support Documentation

This document describes the design, implementation, and utilization of the **Multi-Account Sandbox testing flow** in Meet.

---

## 1. Objectives & Testing Flow

To verify real-user messaging and complex matching workflows, developers must be able to switch sessions rapidly between any of the 6 mock users. 

This is accomplished via two developer-friendly integration features:
1. **Developer Sandbox Panel (Login Page)**: A 3x2 grid of all mock accounts on the `/login` route. Clicking any profile immediately auto-fills their credentials and signs them in.
2. **Floating Developer Switcher (App Layout)**: A floating settings toggle `🛠️` in the bottom-right corner of all authenticated screens. Expanding the toggle allows switching to any other user instantly (without manual logout-login redirections) and resetting the mock database.

---

## 2. Component Integration

### Floating Switcher Component
Located at [DevAccountSwitcher.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/common/DevAccountSwitcher.jsx), the component is mounted directly into the root route wrapper [Layout.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Layout.jsx):

```javascript
export default function Layout() {
  return (
    <>
      <Header />
      <main className="app-main">
        <Outlet />
      </main>
      <DevAccountSwitcher />
    </>
  );
}
```

### Reset Sandbox Database
To clean up stateful overrides and return the frontend to a baseline test state, the switcher includes a **Reset Sandbox Database** button. Clicking this clears all `localStorage` cache keys and hard-refreshes the page.

---

## 3. Session and Messaging Compatibility

Because chat transcripts and message histories are persisted centrally in `localStorage` under `meet_chat_history`, changing the active user immediately updates the conversation context.

Each message contains:
* `senderId`: ID of the dispatcher account
* `recipientId`: ID of the receiver account
* `text`: Body
* `timestamp`: Time of dispatch

When User A switches to User B, User B's conversation view with User A queries the central store for:
`senderId === B && recipientId === A` OR `senderId === A && recipientId === B`

This ensures that message history remains consistent, correctly aligned, and persistent across session switches.

---

## 4. Multi-User Walkthrough Scenario

To verify multi-user interaction, execute the following test sequence:

### Step 1: Send Message as User A (Anudeep)
1. Go to the login page and click the **Anudeep** card under *Developer Sandbox Logins*.
2. From the Home screen, click **Connections** and select **Rahul Sharma**.
3. Click **Message** to open the chat.
4. Send the message: *"Hey Rahul, did you check the updated engineering designs?"*

### Step 2: Switch Session to User B (Rahul)
1. Click the floating `🛠️` tool icon in the bottom-right corner.
2. Under *Switch Account*, find **Rahul Sharma** and click **Switch**.
3. The page will reload back to `/` under Rahul's session context.

### Step 3: Respond as User B (Rahul)
1. Go to **Connections** (or click the active badge indicator).
2. Select **Kandukoori Anudeep** and open the chat window.
3. Verify that the incoming message from Anudeep is visible: *"Hey Rahul, did you check the updated engineering designs?"*
4. Type and send the reply: *"Yes, they look fantastic! Clean viewports."*

### Step 4: Verify Response as User A (Anudeep)
1. Open the floating `🛠️` switcher again.
2. Select **Kandukoori Anudeep** and click **Switch**.
3. Open the chat history with **Rahul Sharma**.
4. Verify that Rahul's reply is displayed on the left (incoming) side of the bubble stream.
