# Community Notifications Integration

## Purpose
Alerts users in real time when they are added/removed from groups, or when new posts and replies are created.

## Architecture
Whenever database updates occur, Mongoose hooks or controller triggers create `Notification` records. Socket.io then pushes a `new-notification` payload to the target user, which updates the header badge in real time.

## Components
* **`NotificationsPage.jsx`**: View list of notifications.
* **`Header.jsx`**: Displays unread count badge.

## Functions
* `fetchNotifications(token)`: Fetches notification list.
* `markNotificationAsRead(id)`: Marks notification as read in DB.
* `markAllNotificationsAsRead()`: Marks all unread alerts as read.

## Variables
* `notifications`: State array in `AuthContext`.
* `unreadNotificationsCount`: Derived unread count.

## APIs
* `GET /api/notifications`: Retrieve user's alerts.
* `PUT /api/notifications/:id/read`: Mark single notification as read.
* `PUT /api/notifications/read-all`: Mark all notifications as read.

## Database Models
* `Notification`: Schema storing recipient, type, content, read status, and timestamps.

## Permissions
* Users can only retrieve or modify their own notifications.

## User Flows
1. User receives a notification.
2. The Header badge increments.
3. User opens `/notifications`.
4. Clicks a notification. The app marks it as read, decrements the badge, and redirects them to the relevant community.

## Validation Results
* Header notification badges update in real-time on post/reply/adds: **PASSED**
* "Mark All as Read" successfully updates all entries in MongoDB: **PASSED**
