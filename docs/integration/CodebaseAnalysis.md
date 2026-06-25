# Codebase Analysis Report

This document details the codebase analysis for the Connection Application Integration, outlining the frontend and backend architectures, existing gaps, and required updates to connect them into a single, cohesive application.

---

## Purpose
The purpose of this analysis is to evaluate both the React frontend and the Express backend codebases to identify architectural differences, model schema conflicts, and integration requirements. This codebase analysis serves as the blueprint for integrating authentication, profile management, discovery, connections, and messaging.

---

## Frontend Architecture
The frontend is a React application built with Vite and structured around modern functional components and hooks.

### Components
- **`LoginPage.jsx`**: Handles credentials authentication and Google Auth simulation, showing sandbox accounts.
- **`SignupPage.jsx`**: Manages registration forms and initial validations.
- **`OnboardingPage.jsx`**: Guides new users to set up profile details (interests, lifestyle, bio).
- **`Home.jsx`**: Shows the discovery dashboard with featured matches and suggestions.
- **`FriendsList.jsx`**: Lists all active connections.
- **`FriendProfile.jsx`**: Shows the detailed profile of another user.
- **`ChatPage.jsx`**: Renders the conversation interface with message bubbles and icebreakers.
- **`UserProfile.jsx` / `UpdateProfile.jsx`**: Allows view/edit of the active user profile.

### State Management & Contexts
- **`AuthContext.jsx` (`AuthProvider`)**: The core state manager, maintaining `currentUser`, `isAuthenticated`, `isOnboarded`, `accounts` (mock database), `friends` (derived list of other profiles), and `chatHistory`.
- **`ThemeContext.jsx`**: Manages styling themes.
- **`localStorage`**: Stores authentication state and mock data to persist changes across page reloads.

### Data Flow
1. Auth screens interact with `AuthContext` functions (`login`, `signup`, `loginWithGoogle`).
2. If authenticated, pages load state from `currentUser` and derived `friends` arrays.
3. Message sends call `sendMessage` in `AuthContext` which appends to `chatHistory` state, which synced back to `localStorage`.

---

## Backend Architecture
The backend is a Node/Express application backed by MongoDB (Mongoose ODM) with Socket.io for real-time capabilities.

### Directory Structure
- **`config/`**: Database connection setup in `database.js`.
- **`models/`**: MongoDB schemas (`User.js`, `Connection.js`, `Conversation.js`, `Message.js`).
- **`controllers/`**: HTTP request handlers.
- **`routes/`**: Express routes mapping endpoints to controllers.
- **`middleware/`**: JWT validation (`authMiddleware.js`) and error handling (`errorHandler.js`).
- **`validators/`**: Input validation schemas (`userValidator.js`).
- **`socket/`**: Real-time event handling (`socketServer.js`, `chatEvents.js`).

### Database Flow
1. Models define mongoose schemas mapping to MongoDB collections.
2. Controllers make async database queries (`find`, `create`, `findByIdAndUpdate`, etc.).
3. Relations are linked via Mongoose `ObjectId` references and resolved via `.populate()`.

---

## Integration Gaps (Conflicts & Mismatches)

### 1. User Model Gaps
- **Google Auth vs Credentials**: The backend `User` model requires `googleId` and has no `password` field. Credentials registration/login are not supported on the backend.
- **Nested vs Top-Level Fields**:
  - The frontend stores the user's name as `personalInfo.name` (nested). The backend stores it as `name` (top level).
  - The frontend uses `profile_pic` (snake_case). The backend uses `profilePicture` (camelCase).
- **Validation Inconsistencies**: The backend `userValidator.js` validates `personalInfo.name` and `profile_pic`, which conflicts with the backend model's definitions of `name` and `profilePicture`.

### 2. Mock User Accounts & ID Types
- **Numeric vs ObjectId**: The frontend uses numbers (0, 1, 2, ...) for user and friend IDs. The backend uses Mongoose `ObjectId` hex strings.
- **Mocks Missing in DB**: The database does not contain the unified `MOCK_ACCOUNTS` needed for quick sandbox logins.

### 3. Messaging Flow
- **Direct Appending vs Database Persistence**: The frontend appends messages directly to `chatHistory` in memory/localStorage. The backend uses a structured `Conversation` and `Message` model setup.
- **Socket Integration**: The backend has socket-based handlers, but the frontend lacks socket connections and real-time listeners.

---

## Required Backend Updates

1. **Modify `models/User.js`**:
   - Add `password` field (hashed using `bcryptjs`).
   - Make `googleId` optional.
   - Rename `profilePicture` to `profile_pic` to match the frontend.
   - Move `name` field inside `personalInfo` object as `name`.
2. **Modify `controllers/authController.js` and `routes/authRoutes.js`**:
   - Implement `register` endpoint (create user, hash password, issue JWT).
   - Implement `login` endpoint (validate email/password, issue JWT).
   - Update `googleLogin` and `testGoogleLogin` to match the updated `User` model field names (`profile_pic`, `personalInfo.name`).
3. **Update Other Controllers & Seed Scripts**:
   - Adjust `connectionController.js`, `chatController.js`, `recommendationController.js`, and `seedDatabase.js` to reference `personalInfo.name` and `profile_pic` instead of `name` and `profilePicture`.
   - Remove obsolete imports or files (e.g. `Friend.js`, `ReplyTemplate.js` references in seed script).
   - Seed database with all 6 mock sandbox profiles from the frontend (`MOCK_ACCOUNTS`) using correctly formatted database structures and hashed passwords.

---

## Validation Results
Initial codebase review has been completed. Mismatches and gaps have been documented. The integration plan is ready to be structured and reviewed by the developer/user.
