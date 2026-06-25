# Register Module Documentation

This document describes the design, API contract, client-side validation logic, state management, and user experience decisions for the Register (Signup) feature of the Meet application.

---

## 1. Component Architecture

The Register feature is a layout-nested container page inside the routing hierarchy, using custom shared form fields for visual consistency across themes.

### File References
* Page Container: [SignupPage.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/SignupPage.jsx)
* Unified Layout Wrapper: [AuthLayout.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/AuthLayout.jsx)
* Shared Controls: [FormComponents.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/common/FormComponents.jsx)
* Layout Stylesheet: [Auth.css](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/Auth.css)

### Shared Form Elements
The module consumes three custom-made form components:
1. **`InputField`**: Handles inputs for Full Name, Email, Password, and Password Confirmation, supporting custom icons, visibility triggers, and validation error messages.
2. **`CheckboxField`**: Renders custom-styled checkboxes for agreeing to the Terms and Conditions.
3. **`Button`**: Renders primary registration action buttons, supporting mock loading spinners.

---

## 2. Component API Contracts

### Props
* `SignupPage` does not accept direct props since it pulls global context values via the `useAuth` hook and routes using React Router hooks.

### State Variables
The component manages the following inner state variables:

| State Variable | Type | Default Value | Description |
| :--- | :--- | :--- | :--- |
| `name` | `string` | `""` | Stores the user's full name. |
| `email` | `string` | `""` | Stores the target email address string. |
| `password` | `string` | `""` | Stores the requested account password. |
| `confirmPassword` | `string` | `""` | Stores the confirm password field string. |
| `agreeTerms` | `boolean` | `false` | Tracks terms and condition agreement. |
| `nameError` | `string` | `""` | Stores inline validation error text for the name field. |
| `emailError` | `string` | `""` | Stores inline validation error text for the email field. |
| `passwordError` | `string` | `""` | Stores inline validation error text for the password field. |
| `confirmPasswordError` | `string` | `""` | Stores inline validation error text for the confirm password field. |
| `agreeTermsError` | `string` | `""` | Stores inline validation error text for the terms checkbox. |
| `loading` | `boolean` | `false` | Toggles the active mock submission loading spinner and input disables. |

### Event Handlers
1. **`handleSubmit(e)`**: Intercepts standard form submits, fires validations, displays loading transitions, calls the authentication context's `signup(name)` hook, and redirects the session to onboarding.
2. **`onChange` binds**: Handles field modifications and resets error states instantly once a user starts typing.

---

## 3. Validation Logic

The registration form performs comprehensive validation checks before registering:

1. **Full Name Checks**:
   - Must not be empty (Failure displays: `"Full name is required."`).
   - Length check: Must contain at least `2` characters (Failure displays: `"Name must be at least 2 characters."`).
2. **Email Address Checks**:
   - Must not be empty (Failure displays: `"Email is required."`).
   - Format check: Must match standard email regex formatting: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` (Failure displays: `"Please enter a valid email address."`).
3. **Password Checks**:
   - Must not be empty (Failure displays: `"Password is required."`).
   - Length check: Must contain at least `6` characters (Failure displays: `"Password must be at least 6 characters."`).
4. **Confirm Password Checks**:
   - Must not be empty (Failure displays: `"Please confirm your password."`).
   - Identity check: Must match the `password` state exactly (Failure displays: `"Passwords do not match."`).
5. **Terms & Conditions Checkbox**:
   - Checkbox must be active (`true`) (Failure displays: `"You must agree to the Terms and Conditions to proceed."`).

---

## 4. Routing Flow

* The page is mapped under the public route gate `<PublicRoute />` preventing logged-in users from visiting it.
* Redirect to Onboarding: Upon successful registration, the signup handler calls the context's `signup(name)` which updates `isAuthenticated = true` and `isOnboarded = false`. The user is immediately navigated to the `/onboarding` wizard.

---

## 5. User Experience Decisions

1. **Integrated Left Branding Slogans**: On desktop, displays rotating marketing taglines matching the current layout theme, adding visual animation and interest.
2. **Password Validation & Visibility controls**: Promotes input security by adding toggles on both the password and confirm password fields, preventing typing errors.
3. **Adaptive Form Grids**: Form components stack vertically with proper spacing, utilizing custom variables for colors, shadow depths, borders, and animations across all three application skins.
4. **Responsive Layouts**: Layouts adapt seamlessly. Large margins are adjusted for tablets, and the branding pane hides on mobile to give full screen focus to the cards.

---

## 6. Viewport Layout Redesign

To eliminate vertical scrolling on standard laptop displays (e.g. 1366x768 or 1920x1080) and provide a polished user experience, the registration form was refactored for maximum vertical space optimization:

### Layout Decisions
* **Reduced Card Padding**: Shrunk `.auth-card` padding on desktop from `3rem 2.5rem` to `1.5rem 2rem` to minimize unused layout padding.
* **Tightened Margins**: Compressed the subtitle bottom margin from `2.5rem` to `1rem` and form group margins from `1.25rem` to `0.75rem`.
* **Two-Column Input Grid**: Converted the 4 stacked input fields into a 2-column grid (`.auth-form-grid`) on desktop viewports. This groups the input fields side-by-side:
  - Row 1: Full Name & Email Address
  - Row 2: Password & Confirm Password
  This effectively reduces the form height by two rows of fields (approx. 160px saved).

### Viewport and Stacking Strategy
* **Locked Main Height**: Set the main layout container (`.auth-layout-container`) to `height: 100vh; overflow: hidden;` on desktop to lock it to the browser's viewport.
* **Scrollable Forms Panel**: Set the right panel (`.auth-layout-right`) to `height: 100vh; overflow-y: auto;` to guarantee forms are fully scrollable and never cut off on extremely small portrait viewports or when mobile keyboards occupy screen real estate.
* **Card Dimensions**: shrunken overall register card height from **774px** to **~520px**, fully sitting inside viewports on laptop displays without triggering parent scrolling.

