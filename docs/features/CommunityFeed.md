# Community Feed System

## Purpose
Supports a bulletin board/group feed containing chronicled posts and nested reply threads, visible to all members.

## Architecture
Integrates `CommunityPost` and `CommunityReply` collections. When a user posts, it appends to the feed. Members can reply to any post. Real-time updates are distributed via Socket.io.

## Components
* **`CommunityPage.jsx`**: Incorporates feed posting box, post items, and replies lists.

## Functions
* `handleCreatePost(e)`: Creates a post in the feed.
* `handleCreateReply(e, postId)`: Submits a reply under a specific post.
* `fetchCommunityDetails()`: Retrieves posts and populates nested reply arrays.

## Variables
* `posts`: Array of posts containing author information and replies.
* `newPostContent`: Input state for a new post.
* `replyContents`: Dictionary of input states for replies, keyed by `postId`.

## APIs
* `POST /api/communities/:communityId/posts`: Create a post.
* `GET /api/communities/:communityId/posts`: Get all posts and replies.
* `POST /api/communities/:communityId/posts/:postId/replies`: Create a reply.

## Database Models
* `CommunityPost`: Stores feed posts.
* `CommunityReply`: Stores reply messages.

## Permissions
* Visible only to community members. Only members can post or reply.

## User Flows
1. User types in the create post textarea and clicks "Post Update".
2. Post is persisted and rendered chronologically.
3. Another member views the post, types in the reply input, and clicks "Reply".
4. The reply appears instantly underneath the post.

## Validation Results
* Posts and replies persist in MongoDB and survive logouts/refreshes: **PASSED**
* Sockets distribute new posts/replies to all online members instantly: **PASSED**
