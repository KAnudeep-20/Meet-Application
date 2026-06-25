# Create Community Feature

## Purpose
Allow users to create customized groups and invite their active connections to join immediately.

## Architecture
The modal handles the fields for community info and lists checkboxes next to all users in the active user's `friends` list. It triggers a POST call and broadcasts real-time added notifications to all invitees.

## Components
* **`CommunitiesDashboard.jsx`**: Incorporates the creation modal.
* **`Invite Connections List`**: Checklist element within the modal.

## Functions
* `handleCreateCommunity`: Submits details to the backend.
* `handleToggleInvite`: Toggles selections of contacts to invite.

## Variables
* `name`, `description`, `profilePicture`: Strings representing group profile values.
* `invitedMembers`: Array containing selected user IDs.

## APIs
* `POST /api/communities`: Sends payload `{ name, description, profilePicture, invitedMemberIds }`.

## Database Models
* `Community`: Stores name, description, picture, admins, and members.
* `Notification`: Stores "added_to_community" alerts.

## Permissions
* Any onboarded user can create communities and invite their own connections.

## User Flows
1. User clicks "+ Create Community".
2. Fills out title, bio, and uploads/links a profile image.
3. Selects which connected friends to invite.
4. Clicks "Create". On success, modal closes, list updates, and notifications are sent.

## Validation Results
* Community successfully persists in MongoDB: **PASSED**
* Invitations map members inside the community in DB: **PASSED**
