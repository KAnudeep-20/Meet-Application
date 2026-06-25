# Community Permissions System

## Purpose
Enforces role-based permissions (Admin vs. Member) and restricts community route access to valid group members.

## Architecture
Exposes middleware checks in Mongoose queries. The backend controllers validate the requester's membership and role in the database before completing operations (like posting, deleting, or removing).

## Components
* **`CommunityPage.jsx`**: Hides or exposes admin actions (such as member removal context options) based on `userRole`.

## Functions
* `isRequesterAdmin`: Boolean validation flag in communityController.
* `isMember`: Boolean validation flag in communityController.

## Variables
* `userRole`: local component role state.

## APIs
* Implemented in `/api/communities` controllers to block unauthorized actions.

## Database Models
* `Community`: Stores members and admin roles.

## Permissions
* **Admin**: All member privileges plus: removing members, managing community.
* **Member**: View community feed, write posts, write replies, and leave.

## User Flows
1. Standard member clicks a name in the member list.
2. Context menu shows: "View Profile", "Send Chat Message" (no removal option).
3. If a standard member attempts to trigger the member delete API endpoint manually, the backend returns `403 Forbidden` (Only admins can remove members).

## Validation Results
* Direct API calls are guarded against privilege escalation: **PASSED**
* Context menus correctly adapt to user roles: **PASSED**
