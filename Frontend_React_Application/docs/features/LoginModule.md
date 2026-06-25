# Login Module Documentation

This document describes the design, API contract, client-side validation logic, state management, and user experience decisions for the Login feature of the Meet application.

---

## 1. Component Architecture

The Login feature is structured as a layout-nested container inside a routing module. It utilizes shared form inputs to ensure uniform design behavior.

### File References
* Page Container: [LoginPage.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/LoginPage.jsx)
* Unified Layout Wrapper: [AuthLayout.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/AuthLayout.jsx)
* Shared Controls: [FormComponents.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/common/FormComponents.jsx)
* Layout Stylesheet: [Auth.css](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/Auth.css)

### Shared Form Elements
The module consumes three custom-made form components:
1. **`InputField`**: Custom container for form elements, with label support, validation error alerts, and toggleable password visibility buttons.
2. **`CheckboxField`**: Styled checkbox element carrying labels and click zones.
3. **`Button`**: Form action button containing mock submission loaders and disabled state synchronization.

---

## 2. Component API Contracts

### Props
* `LoginPage` does not accept direct props since it pulls global context values via the `useAuth` hook and routes using React Router hooks.

### State Variables
The component manages the following inner state variables:

| State Variable | Type | Default Value | Description |
| :--- | :--- | :--- | :--- |
| `email` | `string` | `""` | Stores the active email address input string. |
| `password` | `string` | `""` | Stores the active password input string. |
| `rememberMe` | `boolean` | `false` | Tracks whether the user wishes to persist session data. |
| `emailError` | `string` | `""` | Stores the inline validation error text for the email field. |
| `passwordError` | `string` | `""` | Stores the inline validation error text for the password field. |
| `loading` | `boolean` | `false` | Toggles the active mock submission loading spinner and input disables. |

### Event Handlers
1. **`handleSubmit(e)`**: Intercepts standard form submits, fires validations, displays loading transitions, calls the authentication context, and redirects the session.
2. **`handleQuickSignIn()`**: Triggers an automated quick sign-in script by pre-filling the credentials for the default mock user (**Kandukoori Anudeep**) and initiating a mock sign-in.
3. **`onChange` binds**: Handles field modifications and resets error states instantly once a user starts typing.

---

## 3. Validation Logic

The login form checks input constraints client-side before mock logging:

1. **Email Address Checks**:
   - Must not be empty (Failure displays: `"Email is required."`).
   - Must match standard email formatting regex: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` (Failure displays: `"Please enter a valid email address."`).
2. **Password Checks**:
   - Must not be empty (Failure displays: `"Password is required."`).
   - Length check: Must contain at least `6` characters (Failure displays: `"Password must be at least 6 characters."`).

---

## 4. Routing Flow

* The page is mapped under the public route gate `<PublicRoute />` preventing logged-in users from visiting it.
* Redirection preserves paths: If a user attempts to access a protected page (e.g. `/profile`) while unauthenticated, the `<ProtectedRoute />` stores their original path in `location.state.from`. Upon successful sign-in, the login handler returns them to their original destination.

---

## 5. User Experience Decisions

1. **Brand Integration & Split Panel**: Desktop displays a split layout featuring a themed brand marketing panel beside the card. Mobile shifts to a centered glassmorphic card.
2. **Password Toggle Button**: Provides an eye/hide toggle to let users confirm passwords, improving login success.
3. **Instant Validation feedback**: Errors clear instantly as the user types, eliminating static form blockages.
4. **Mock quick sign-in**: Offers a single-button login shortcut for Kandukoori Anudeep, facilitating rapid verification.
5. **Theme Support**: Backgrounds, gradients, inputs, borders, and loaders automatically shift colors depending on the active skin attribute (`modern`, `professional`, or `traditional`).

---

## 6. Viewport Layout Redesign

To eliminate vertical scrolling on standard laptop displays (e.g. 1366x768 or 1920x1080) and provide a polished user experience, the layout was optimized for maximum vertical space saving:

### Layout Decisions
* **Reduced Card Padding**: Shrunk `.auth-card` padding on desktop from `3rem 2.5rem` to `1.5rem 2rem` to minimize unused layout padding.
* **Tightened Margins**: Compressed the subtitle bottom margin from `2.5rem` to `1rem` and form group margins from `1.25rem` to `0.75rem`.
* **Side-by-Side Secondary Controls**: Merged the dual stacked buttons ("Quick Sign In" and "Continue with Google") into a single, horizontal row (`.auth-social-row`) and eliminated one divider. The buttons utilize compact font sizing and paddings to fit cleanly inside `200px` columns on desktop.

### Viewport and Stacking Strategy
* **Locked Main Height**: Set the main layout container (`.auth-layout-container`) to `height: 100vh; overflow: hidden;` on desktop to lock it to the browser's viewport.
* **Scrollable Forms Panel**: Set the right panel (`.auth-layout-right`) to `height: 100vh; overflow-y: auto;` to guarantee forms are fully scrollable and never cut off on extremely small portrait viewports or when mobile keyboards occupy screen real estate.
* **Card Dimensions**: shrunken overall login card height from **774px** to **~480px**, fully sitting inside viewports on laptop displays without trigger parent scrolling.

