# Authentication Integration Report

This document details the implementation of Phase 2 (Authentication Integration) in the Connection Application, specifically covering credentials authentication and real Google OAuth.

---

## Purpose
The purpose of this integration is to replace the simulated frontend login/signup/Google flows with a live, secure database-backed authentication system. This ensures passwords are securely hashed, user sessions are managed via JWT, and Google Sign-In operates exactly like modern production applications.

---

## Architecture
The authentication system uses a JWT-based session architecture:
- **Frontend**: Handles user credentials input, displays error states, saves JWT to `localStorage`, loads the Google Identity Services SDK, and renders Google's official Sign-In button. It intercepts Google's ID Token (credential) and sends it to the backend.
- **Backend**: Exposes Express REST endpoints, handles password hashing via `bcryptjs`, verifies Google ID Tokens using `google-auth-library` (`verifyIdToken`), and issues signed JSON Web Tokens (JWT) for sessions.
- **Database**: Stores account records (email, hashed password, googleId) in the `User` collection.

---

## Components
- **`LoginPage.jsx`**: Displays email/password fields, quick-signin credentials for developers, and renders Google's official Sign-In button dynamically on mount.
- **`SignupPage.jsx`**: Standard email/password registration with validation checks.
- **`AuthContext.jsx`**: Maintains authentication state (`isAuthenticated`, `isOnboarded`) and implements API client requests, including the real Google OAuth token POST callback.
- **`authMiddleware.js`**: Validates request headers for a valid JWT before granting access to protected endpoints.

---

## APIs
The authentication module implements the following HTTP endpoints:

### 1. Register User
- **Route**: `POST /api/auth/register`
- **Body**: `{ name, email, password }`
- **Response**: `{ success: true, accessToken, user }`

### 2. Login User
- **Route**: `POST /api/auth/login`
- **Body**: `{ email, password }`
- **Response**: `{ success: true, accessToken, user }`

### 3. Real Google OAuth Callback
- **Route**: `POST /api/auth/google`
- **Body**: `{ token: "google-id-token-credential" }`
- **Response**: `{ success: true, accessToken, user }`

### 4. Fetch Current User Profile
- **Route**: `GET /api/auth/me`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: `{ success: true, data: user }`

---

## Functions
- **`google.accounts.id.initialize`**: Registers client ID and specifies GSI token callback.
- **`google.accounts.id.renderButton`**: Renders the official Google button in the targeted DOM container.
- **`client.verifyIdToken(token, audience)`**: Google auth library helper on the backend validating the signature of the ID Token against Google public keys.

---

## Variables & State Management
- **`VITE_GOOGLE_CLIENT_ID`**: Frontend variable containing the Google Web Client ID.
- **`GOOGLE_CLIENT_ID`**: Backend environment variable validating the audience claim of incoming ID tokens.
- **`accessToken`**: JWT session token.

---

## Data Flow (Google OAuth)
1. User clicks the official Google button.
2. Google Identity Services displays the account selection popup chooser.
3. User selects their Google account and authenticates.
4. Google SDK triggers the callback, passing a JWT ID Token (credential).
5. Frontend context calls POST `/api/auth/google` sending the token.
6. Backend verifies the token's validity and signature.
7. Backend signs a local JWT session token and returns it to the client.
8. Client stores the token in `localStorage`, establishes the session, and redirects the user.

---

## Database Flow
1. **Google Login (New Account)**: Validates token -> retrieves details -> inserts a new document in `users` collection with `googleId`, `email`, `personalInfo: { name }`, `profile_pic`, and `profileCompleted: false` -> returns user.
2. **Google Login (Existing Account)**: Validates token -> finds user by `email` -> if found but `googleId` is missing, links `googleId` to the record -> returns user.

---

## Validation Results
Proper Google OAuth is fully integrated:
- GSI SDK script tag loaded asynchronously.
- Popup chooser displays native Google account select panel when client ID is active.
- Verification endpoint is functional.
