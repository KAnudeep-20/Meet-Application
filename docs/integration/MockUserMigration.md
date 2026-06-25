# Mock User Migration Report

This document details the implementation of Phase 4 (Existing Mock User Migration) in the Connection Application.

---

## Purpose
The purpose of this migration is to convert all client-side simulated mock profiles into permanent database records. This allows developers to log in as any of the 6 standard sandbox users (Anudeep, Rahul, Priya, Arjun, Sneha, Vikram) to test interactions like connections and messaging.

---

## Architecture
The migration is implemented as a standalone Node.js seed script:
- **Migration Data**: A static array of the 6 mock user records matching the frontend structure exactly.
- **Password Protection**: Passwords are secure credentials (`password123`) hashed using `bcryptjs` before insertion.
- **Direct Insertion**: The script executes direct database commands using Mongoose to reset collections and seed records.

---

## Components
- **`seedDatabase.js`**: Database initializer located in `seed/` directory.
- **`User` Model**: Validates structure during insertion.

---

## APIs
Seeded users are fully accessible via the standard login endpoint:
- **Endpoint**: `POST /api/auth/login`
- **Payload**: `{ email: "<mock_email>", password: "password123" }`

---

## Functions
- **`seedDatabase()`**: Async function that connects to the database, wipes out legacy collections, hashes passwords, inserts mock users, inserts initial matches, and shuts down safely.

---

## Variables & State Management
- **`MOCK_PROFILES`**: Struct representing the mock account credentials and profile info.
- **`seededUsers`**: The array of returned user documents, used to reference IDs for connection seeding.

---

## Data Flow
1. Developer runs `npm run seed`.
2. Seed script hashes passwords and inserts records.
3. Developer opens UI and clicks a sandbox profile (quick sign-in).
4. UI calls the backend login API with the credentials, authenticating the user successfully.

---

## Database Flow
1. Wipes `users`, `connections`, `conversations`, and `messages` collections.
2. Inserts mock users with encrypted credentials.
3. Inserts pre-established connections (Anudeep connected to Rahul and Priya) to showcase discovery matches.

---

## Validation Results
Seeding run completed successfully:
- 6 mock users seeded with hashed credentials.
- 2 accepted connections seeded.
- Database clean-up and seeding took less than 2 seconds.
