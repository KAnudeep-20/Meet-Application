# Authentication & Onboarding Architecture

This document describes the architectural design for the authentication, routing protection, session management, and progressive profile onboarding system in the Meet application.

The design decouples user security states and form screens from the core application, while remaining fully prepared for a seamless backend integration.

---

## 1. Architecture Overview

The system is built on a provider-subscriber model using React Context and React Router v7 layout route wrappers.

```mermaid
graph TD
    A[App Root] --> B[ThemeProvider]
    B --> C[AuthProvider]
    C --> D[BrowserRouter]
    D --> E[Routes Entry]
    E --> F{PublicRoute Wrapper}
    E --> G{ProtectedRoute Wrapper}
    F --> H[LoginPage / SignupPage]
    G --> I[OnboardingPage]
    G --> J[Layout / Header Wrapper]
    J --> K[Home / UserProfile / Connection Modules]
```

### Core Architecture Components
1. **Session & Data Provider ([AuthContext.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/context/AuthContext.jsx))**: Orchestrates active profile states, authentication flags, and mock user databases.
2. **Route Interceptors**:
   - **[PublicRoute.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/PublicRoute.jsx)**: Blocks authenticated sessions from accessing login or registration layouts.
   - **[ProtectedRoute.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/ProtectedRoute.jsx)**: Ensures that anonymous traffic is routed to the entry screens, and restricts un-onboarded accounts to the onboarding wizard.
3. **Setup Wizard ([OnboardingPage.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/OnboardingPage.jsx))**: A progressive wizard enabling new accounts to build their multi-dimensional profile (personal data, lifestyle preference, matching criteria) prior to matching.

---

## 2. Route Flow Diagrams

The following state charts describe routing transitions depending on authentication and onboarding criteria:

### Route Selection Flow
```mermaid
graph TD
    User([User visits route]) --> AuthCheck{Is Authenticated?}
    
    AuthCheck -- No --> TargetPublic{Is Target Route Public?}
    TargetPublic -- Yes --> RenderPublic[Render Target Page e.g., Login/Signup]
    TargetPublic -- No --> RedirectLogin[Redirect to /login with state.from]
    
    AuthCheck -- Yes --> OnboardCheck{Is Onboarded?}
    
    OnboardCheck -- No --> TargetOnboarding{Is Route /onboarding?}
    TargetOnboarding -- Yes --> RenderOnboarding[Render Onboarding Wizard]
    TargetOnboarding -- No --> RedirectOnboarding[Redirect to /onboarding]
    
    OnboardCheck -- Yes --> TargetOnboarding2{Is Route /onboarding or /login/signup?}
    TargetOnboarding2 -- Yes --> RedirectHome[Redirect to /]
    TargetOnboarding2 -- No --> RenderProtected[Render Protected Page e.g. Home, Profile]
```

---

## 3. User Flow Diagrams

### Authentication & Profile Lifecycles

The lifecycle spans three flows: Signing in as the default profile, registering a new account, or logging out.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant App as App Navigation
    participant Auth as AuthProvider
    participant DB as LocalStorage Session
    
    Note over User, DB: Scenario A: Sign In as Default User
    User->>App: Clicks "Sign In as Kandukoori Anudeep"
    App->>Auth: login("anudeep")
    Note right of Auth: Restores default profile data & sets onboarded = true
    Auth->>DB: Saves authenticated=true, onboarded=true, profile=Anudeep
    Auth-->>App: State Updates
    App->>User: Navigates to / (Home)

    Note over User, DB: Scenario B: Sign Up & Onboard New Account
    User->>App: Fills out name and clicks "Register"
    App->>Auth: signup(name)
    Note right of Auth: Creates blank profile structure & sets onboarded = false
    Auth->>DB: Saves authenticated=true, onboarded=false, profile={name}
    Auth-->>App: State Updates
    App->>User: Navigates to /onboarding
    User->>App: Submits 4-step wizard
    App->>Auth: completeOnboarding(profileDetails)
    Auth->>DB: Saves onboarded=true, profile=profileDetails
    Auth-->>App: State Updates
    App->>User: Navigates to / (Home)

    Note over User, DB: Scenario C: Logout
    User->>App: Clicks "Logout"
    App->>Auth: logout()
    Auth->>DB: Clears localStorage flags
    Auth-->>App: State Updates
    App->>User: Redirects to /login
```

---

## 4. State Management Strategy

### State Synchronization
The architecture maintains local states aligned across three key sources:
1. **React State (`useState`)**: Serves as the single source of truth for immediate component re-renders.
2. **React Context (`createContext`)**: Distributes the state throughout the virtual DOM tree, avoiding prop drilling to modules.
3. **Web Storage API (`localStorage`)**: Persists the user's active session, custom themes, and onboarding information across page refreshes or browser reboots.

### Context Contract (API Interface)
The `AuthProvider` distributes the following data structure to all nested modules via the `useAuth` hook:

```typescript
interface AuthContextType {
  isAuthenticated: boolean;
  isOnboarded: boolean;
  currentUser: UserProfile | null;
  friends: FriendProfile[];
  login: (usernameOrEmail?: string) => void;
  logout: () => void;
  signup: (name: string) => void;
  completeOnboarding: (profileData: UserProfile) => void;
  updateProfile: (profileData: UserProfile) => void;
}
```

---

## 5. Future Integration Points

This mock architecture acts as an interface that can easily transition to real backend servers:

| Feature | Current Mock Implementation | Production Backend Integration Strategy |
| :--- | :--- | :--- |
| **Authentication** | Sets flags in `localStorage`. | Exchange credentials for access token (JWT) via `/api/auth/login`. Store JWT in memory or HttpOnly cookies. |
| **Token Refresh** | N/A (State is persistent until cleared). | Intercept 401 API responses using custom fetch/axios wrappers to exchange refresh tokens automatically. |
| **Onboarding** | Local merge, sets `isOnboarded` flags in client. | Send JSON payloads to `/api/users/onboard` with validation. Store completed status in database. |
| **Connections** | Static React array. | Query matching endpoints (`/api/users/matches`) and support WebSockets/SSE for live friend invitations. |
| **Profile Updates** | Direct mutate to localStorage. | Issue `PATCH` requests to `/api/users/profile` and update local client state on HTTP 200 OK. |

---

## 6. Verification and Maintenance

When upgrading or replacing modules:
- Ensure the `<AuthProvider>` continues to wrap routing libraries (like `<BrowserRouter>`).
- Maintain compatibility with the theme provider by ensuring theme files switch active layouts regardless of authentication state.
- Keep profile edits backward-compatible with layout structures defined in [LayoutAndNavigation.md](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/docs/features/LayoutAndNavigation.md).
