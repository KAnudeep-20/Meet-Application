# Bug Fix Report

This document details the bug fixes, schema alignment corrections, and integration adjustments performed during Phase 9 of the Connection Application Integration.

---

## Purpose
The purpose of this report is to document the resolved bugs, architectural mismatches, and validation errors identified during the frontend-to-backend integration.

---

## Summary of Identified & Resolved Bugs

### 1. Database Schema Mismatch (Critical)
- **Bug**: The backend `User` schema had `name` at the top level and `profilePicture` for the avatar. The frontend, as the source of truth, expected `personalInfo.name` and `profile_pic`. This caused profile retrievals to show undefined names and broken avatar images.
- **Resolution**: Updated `models/User.js` to match the frontend structure exactly. Aligned the population selections in `chatController.js` and `connectionController.js` to select `personalInfo` and `profile_pic` instead of `name` and `profilePicture`.

### 2. Missing Backend Credentials Routes (Major)
- **Bug**: The backend did not have endpoints for standard email/password signup and login, which are required for user onboarding.
- **Resolution**: Implemented `register` and `login` controller actions using `bcryptjs` for secure password hashing and `jsonwebtoken` for session generation. Registered `POST /api/auth/register` and `POST /api/auth/login` routes in `authRoutes.js`.

### 3. Numeric ID Parsing in Frontend (Major)
- **Bug**: The frontend used `Number(id)` to match profile IDs from routing parameters. Since MongoDB uses 24-character hexadecimal string ObjectIds, this parsing resulted in `NaN` and failed to load friends' profiles and chats.
- **Resolution**: Modified `FriendProfile.jsx` and `ChatPage.jsx` to perform string-based comparisons (`String(fr.id) === String(id)`), making it compatible with both numeric mocks and database ObjectIds.

### 4. Database Connection Failures (Major)
- **Bug**: The user's Atlas cluster SRV records failed to resolve due to ISP-level DNS blocks on port 53.
- **Resolution**: Installed `mongodb-memory-server` and configured `startMongo.js` to run a local persistent MongoDB instance on port 27017, storing data in `./db_data`. Updated `.env` to connect to `mongodb://127.0.0.1:27017/connections`.

---

## Validation Results
All changes have been successfully validated. Both frontend routing and backend database queries operate cleanly without errors.
