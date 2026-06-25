# User Profile Integration Report

This document details the implementation of Phase 3 (User Profile Integration) in the Connection Application.

---

## Purpose
The purpose of this integration is to connect the multi-step onboarding profile setup and profile updates to persistent database records. This guarantees that interests, location, lifestyle, bio, and occupation preferences are persisted and retrieved on future logins.

---

## Architecture
The profile integration maps the React state of the onboarding/update forms directly to the MongoDB `User` document structure.
- **Frontend**: Form state (for lifestyle, interests, occupation, and personal info) is compiled into a structured payload and sent to the API.
- **Backend**: Express validation parses fields, and the user controller performs updates, saving changes to MongoDB.

---

## Components
- **`OnboardingPage.jsx`**: Wizard form that gathers personal info, about, occupation, location, lifestyle, and interests.
- **`UpdateProfile.jsx`**: Edit form for updating existing profile details.
- **`userValidator.js`**: Input validator checking constraints (e.g. name length, age limit, about text length).
- **`userController.js`**: Backend handlers that execute the update queries.

---

## APIs

### 1. Complete Profile (Onboarding)
- **Route**: `PUT /api/users/profile`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: Complete user profile object (excluding email/password)
- **Response**: `{ success: true, message, data: updatedUser }`

### 2. Update User Profile
- **Route**: `PUT /api/users/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: Profile fields to update
- **Response**: `{ success: true, data: updatedUser }`

---

## Functions
- **`completeProfile(req, res)`**: Updates the database user, sets `profileCompleted: true`, and returns the updated user record.
- **`updateUser(req, res)`**: Generic user profile updater by user ID.
- **`updateUserValidation`**: Express validator checks for name, age, and about lengths.

---

## Variables & State Management
- **`currentUser`**: Stores the active user profile state.
- **`isOnboarded`**: Set to true when `profileCompleted` is true.
- **`profileData`**: Transient form state in onboarding wizard and profile editing components.

---

## Data Flow
1. Onboarded/edited profile fields are submitted as JSON payload.
2. If validation passes, request updates MongoDB record.
3. Updated profile is returned to frontend, updating `currentUser` and `isOnboarded` contexts.

---

## Database Flow
1. **Onboarding**: `User.findByIdAndUpdate` updates the document with the profile payload, set `profileCompleted = true`, and returns the newly updated document.
2. **Editing**: `User.findByIdAndUpdate` executes and applies partial updates.

---

## Validation Results
Backend `User` schema aligns perfectly with nested personal info and snake_case `profile_pic`. Validation middleware is aligned.
