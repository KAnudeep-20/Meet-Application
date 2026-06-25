# Communities Dashboard

## Purpose
Provide a list of all communities in which the user is a member, and support creating a community.

## Architecture
Integrates `CommunitiesDashboard.jsx` with the `GET /api/communities` endpoint. If the user belongs to no groups, a call-to-action empty state is rendered.

## Components
* **`CommunitiesDashboard.jsx`**: Layout list component.
* **`Communities.css`**: Styling rules.

## Functions
* `fetchCommunities()`: Async routine to retrieve communities from `/api/communities`.
* `handleToggleInvite(friendId)`: Adds/removes a contact ID from the list of invited members.
* `handleCreateCommunity(e)`: Form submit handler that triggers the creation POST call.

## Variables
* `communities`: State array storing community documents.
* `showCreateModal`: Boolean state controlling modal visibility.
* `name`, `description`, `profilePicture`: Form input values.
* `invitedMembers`: State array of selected connection IDs.

## APIs
* `GET /api/communities`: Retrieve user's communities.
* `POST /api/communities`: Create a new community.

## Database Models
* Uses `Community` schema to display details and store new records.

## Permissions
* Any onboarded user can view the dashboard and create groups.

## User Flows
1. User navigates to `/communities`.
2. Communities list is fetched and displayed.
3. If empty, the page renders instructions and a "Create Community" button.
4. Clicking it opens the Creation Modal.

## Validation Results
* List populated correctly for multi-user setups: **PASSED**
* Empty states look premium and align with app styles: **PASSED**
