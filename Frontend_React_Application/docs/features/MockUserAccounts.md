# Mock User Accounts Integration Documentation

This document describes the design, schema, and implementation of the mock user accounts database within the frontend client of Meet.

## Objective
To facilitate authentic frontend testing, we restructured the static profiles into real authentication-ready accounts. Each account is structured to cleanly separate **Account Information** (credentials) and **Profile Information** (dating details), allowing any mock user to log in, customize their profile, and dynamically view/interact with the other mock users.

---

## 1. Account & Profile Architecture

The system uses a stateful data model synced with `localStorage` under the key `meet_mock_accounts`.

### Data Schema
The accounts array is a list of structured objects matching the following JSON structure:

```javascript
{
  accountInfo: {
    id: number,       // Unique identifier
    email: string,    // Login email (e.g., rahul@meet.com)
    password: string  // Password (e.g., password123)
  },
  profileInfo: {
    personalInfo: {
      name: string,
      dob: string,
      age: number,
      gender: string
    },
    profile_pic: string,
    gallery: string[],
    about: string,
    occupation: {
      jobTitle: string,
      company: string
    },
    location: {
      city: string,
      state: string,
      country: string
    },
    lifestyle: {
      smoking: string,
      drinking: string,
      drugs: string,
      diet: string,
      exercise: string,
      pets: string
    },
    interests: string[]
  }
}
```

---

## 2. Integrated Credentials

The application is pre-populated with 6 default mock accounts. All default accounts share the password `password123`.

| User Profile | Email ID | Password | Account ID |
| :--- | :--- | :--- | :--- |
| **Kandukoori Anudeep** | `anudeep@meet.com` | `password123` | `0` |
| **Rahul Sharma** | `rahul@meet.com` | `password123` | `1` |
| **Priya Reddy** | `priya@meet.com` | `password123` | `2` |
| **Arjun Verma** | `arjun@meet.com` | `password123` | `3` |
| **Sneha Patel** | `sneha@meet.com` | `password123` | `4` |
| **Vikram Singh** | `vikram@meet.com` | `password123` | `5` |

---

## 3. Core Context Operations

### Dynamic Friends Computation
To ensure that a user never matches with themselves, the connections/friends list is dynamically derived using `useMemo` in `AuthContext.jsx`:
```javascript
const friends = useMemo(() => {
  if (currentUser) {
    return accounts
      .filter(a => a.accountInfo.id !== currentUser.id)
      .map(flattenAccount);
  }
  return accounts.map(flattenAccount);
}, [accounts, currentUser]);
```

### Flattening Utility
For backward-compatibility, the context flattens the account structure when exposing the active `currentUser` and `friends` lists. This prevents having to update properties throughout the 10+ frontend UI modules.
```javascript
const flattenAccount = (account) => {
  if (!account) return null;
  return {
    id: account.accountInfo.id,
    email: account.accountInfo.email,
    ...account.profileInfo
  };
};
```

---

## 4. Testing & Verification Strategy

### Scenario 1: Correct Sign In
1. Navigate to `/login`.
2. Input `priya@meet.com` and `password123`.
3. Submit form.
4. Verify redirection to Dashboard `/` occurs and the profile navigation bar displays Priya Reddy's information.
5. Verify Priya Reddy does not see herself in the suggested connections, but does see Kandukoori Anudeep, Rahul, Arjun, Sneha, and Vikram.

### Scenario 2: Quick Sign In
1. Click **Quick Profile** on the sign-in form.
2. Verify Kandukoori Anudeep's credentials are auto-filled and the user is signed in automatically.

### Scenario 3: Registration and Onboarding
1. Navigate to `/signup`.
2. Fill name, a new email (e.g. `test@meet.com`), password, and submit.
3. Verify redirection to `/onboarding`.
4. Fill in all onboarding wizard steps and submit.
5. Verify the profile is saved, the dashboard loads, and the user appears as an active authenticated user.
