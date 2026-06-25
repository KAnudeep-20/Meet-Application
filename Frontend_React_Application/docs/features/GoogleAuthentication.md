# Google Authentication Module Documentation

This document describes the design, user flows, UI state machines, event handlers, and production integration guidelines for the Google Sign-In feature of the Meet application.

---

## 1. Component Architecture

The Google Sign-In flow is integrated directly into the login container, providing a secondary identity validation pathway alongside credentials.

### File References
* Sign-In Controller: [LoginPage.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/LoginPage.jsx)
* Shared Google Button: [FormComponents.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/common/FormComponents.jsx)
* Context Operations: [AuthContext.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/context/AuthContext.jsx)
* Style Rules: [Auth.css](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/Auth.css)

### UI Controls
1. **`GoogleSignInButton`**: Renders a branded button containing the official Google color logo in vectors (SVG). It inherits theme-specific text colors and provides micro-animations on hover/active states.
2. **`GoogleChooserModal` (Overlay)**: Renders a mock modal window representing Google's Identity Service account chooser.
3. **`AuthAlertBanner`**: Renders visual feedback (green checkmark for success, orange hazard symbol for errors) above the primary login card.

---

## 2. Authentication Flow

The diagram below maps the interactive flow from clicking the button to session initialization:

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Page as LoginPage
    participant Modal as Google Chooser Modal
    participant Context as AuthContext
    participant Router as Navigation Router

    User->>Page: Clicks "Continue with Google"
    Page->>Page: Clear previous error/success alerts
    Page->>Page: Show Google Chooser Modal
    
    alt User chooses to Cancel
        User->>Modal: Clicks "Cancel"
        Modal->>Page: Close Modal
        Page->>Page: Show Error Banner ("Google Auth canceled...")
    else User simulates connection error
        User->>Modal: Clicks "Simulate Connection Error"
        Modal->>Page: Close Modal & Toggle loading spinner (800ms)
        Page->>Page: Show Error Banner ("Connection timed out...")
    else User selects an Account (e.g. Kandukoori Anudeep / New User)
        User->>Modal: Clicks target Account
        Modal->>Page: Close Modal & Toggle loading spinner (1200ms)
        Page->>Page: Show Success Banner ("Signed in successfully...")
        Page->>Context: loginWithGoogle(isNewUser)
        Note over Context: Set isAuthenticated=true, profile details
        alt Existing User Selected (Anudeep)
            Context->>Router: Redirect back to original path
        else New Google User Selected
            Context->>Router: Redirect to /onboarding
        end
    end
```

---

## 3. UI States

The Google Sign-In module cycles through the following UI state variables:

| State Variable | Type | Default Value | Description |
| :--- | :--- | :--- | :--- |
| `showGoogleModal` | `boolean` | `false` | Toggles the visibility of the Google Account Chooser dialog overlay. |
| `googleAuthLoading` | `boolean` | `false` | Controls the loading indicator spinner on the button, disabling adjacent controls. |
| `authSuccessMessage` | `string` | `""` | Holds status text for successful identity checks. |
| `authErrorMessage` | `string` | `""` | Holds status text for user cancels or network failures. |

### Visual State Rules
- **Error State**: Displays a custom banner with CSS classes `.auth-alert-banner .error`. Styled with theme-adaptable soft red transparency borders.
- **Success State**: Displays a banner with CSS classes `.auth-alert-banner .success`. Styled with soft green transparency borders.
- **Loading State**: The button spinner is rendered using a CSS keyframe animation `.btn-spinner { animation: spin 1s linear infinite }`. Inputs are disabled to prevent duplicate submissions.

---

## 4. Event Handlers

1. **`GoogleSignInButton.onClick`**: Clears alert states and opens the mock chooser popup by setting `showGoogleModal = true`.
2. **`handleGoogleSelectAccount(name, isNewUser)`**: Handles mock profile selections. Closes popup, initiates loading spinners, sets success notifications, logs into `AuthContext`, and redirects.
3. **`handleGoogleError(errorType)`**: Handles mock errors. Closes popup, runs loading delays, and triggers error notifications based on `errorType` ("timeout" or "cancel").
4. **`btn-close-google-modal.onClick`**: Closes the dialog without changing auth states.

---

## 5. Production Integration Points

To transition this frontend flow to a live server:

### A. Google Identity Services (GSI) Client SDK
In production, load the GSI script in the header:
```html
<script src="https://accounts.google.com/gsi/client" async defer></script>
```
Inside [LoginPage.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/LoginPage.jsx), initialize the client button:
```javascript
useEffect(() => {
  /* global google */
  google.accounts.id.initialize({
    client_id: "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com",
    callback: handleCredentialResponse
  });
  
  google.accounts.id.renderButton(
    document.getElementById("btn-google-auth"),
    { theme: "outline", size: "large", width: "100%" } 
  );
}, []);
```

### B. Firebase Auth
If utilizing Firebase Authentication, bind the popup action directly to the button event:
```javascript
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";

const handleGoogleSignIn = async () => {
  setLoading(true);
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    loginWithGoogle({
      name: user.displayName,
      email: user.email,
      avatar: user.photoURL
    });
  } catch (error) {
    setAuthErrorMessage(error.message);
  } finally {
    setLoading(false);
  }
};
```
