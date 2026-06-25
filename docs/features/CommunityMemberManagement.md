# Community Member Management

## Purpose
Expose community members directory and handle exiting groups or removing members.

## Architecture
The right sidebar displays all members. Clicking a member opens a context menu. If the active user is an Admin, the context menu displays a "Remove Member" option which triggers a DELETE endpoint. If the user clicks "Leave Community", it removes them from the membership.

## Components
* **`CommunityPage.jsx`**: Incorporates right sidebar member list, left sidebar community metadata, and context action dropdowns.

## Functions
* `handleExitCommunity()`: Calls the exit route. Handles sole admin validation.
* `handleRemoveMember(memberId)`: Calls the delete route. Available for admins only.
* `handleMemberClickAction(action, memberId)`: Redirects to view profile or chat.

## Variables
* `userRole`: "Admin" or "Member" based on community database values.
* `activeMemberMenuId`: Controls which member action dropdown is open.

## APIs
* `POST /api/communities/:communityId/leave`: Exits the user.
* `DELETE /api/communities/:communityId/members/:memberId`: Removes a member (Admin only).

## Database Models
* `Community`: Updates `members` list.
* `Notification`: Stores "removed_from_community" alerts.

## Permissions
* **Admin**: Can remove any standard member or exit. Sole admins cannot leave without appointing another admin.
* **Member**: Can view members, view profiles, start chats, and exit.

## User Flows
1. Admin clicks a member.
2. Clicks "Remove Member".
3. Member is immediately removed from the community and receives a socket push to redirect them out of the feed if they are online.

## Validation Results
* Admin permission check enforced correctly at both frontend and API level: **PASSED**
* Sole admins blocked from leaving without designating successor: **PASSED**
