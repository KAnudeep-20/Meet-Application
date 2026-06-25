# Communities Navigation Integration

## Purpose
Integrate "Communities" and "Notifications" items into the application's desktop and mobile headers, enabling easy routing.

## Architecture
Uses React Router (`Link`, `useLocation`) inside the persisted `Header` component to direct users. Real-time updates from `AuthContext` are synchronized with unread notification badges.

## Components
* **`Header.jsx`**: Persistent navigation component.
* **`Layout.jsx`**: Layout route nesting the Header.

## Functions
* `isActive(path)`: Returns a boolean indicating if the given route path is the current route.
* `unreadNotificationsCount`: Derived from the `notifications` array, representing notifications where `read` is false.

## Variables
* `NAV_ITEMS`: List of objects specifying the label, path, and icon for navigation.

## APIs
* None directly. Employs AuthContext notifications data retrieved from GET `/api/notifications`.

## Database Models
* Enlists `Notification` to compute unread badges.

## Permissions
* Visible to all authenticated, onboarded users.

## User Flows
1. User logs in.
2. The Header renders the "Communities" (👥) and "Notifications" (🔔) links.
3. If unread notifications exist, a gold circular badge appears displaying the count.
4. Clicking navigation updates routing.

## Validation Results
* Desktop, tablet, and mobile views successfully display Communities and Notifications tabs with correct active highlights: **PASSED**
* Real-time notifications badge updates immediately when new socket events occur: **PASSED**
