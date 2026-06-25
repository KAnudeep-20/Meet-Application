# Profile Onboarding Module Documentation

This document describes the design, user flows, component API contracts, form architectures, validation gates, and optional media logics for the Profile Onboarding feature of the Meet application.

---

## 1. User Onboarding Flow

New users (registered via local form signup or new Google authentication accounts) are flagged with `isOnboarded = false`. The routing engine redirects them to `/onboarding` to complete their matching profiles.

### Onboarding Steps Flowchart
```mermaid
graph TD
    Start([User starts onboarding]) --> Step1[Step 1: Personal Information]
    Step1 -->|Click Next| Step2[Step 2: Location & Work]
    Step2 -->|Click Next| Step3[Step 3: Lifestyle & Bio]
    Step3 -->|Click Next| Step4[Step 4: Interests & Gallery]
    
    Step4 -->|Click Back| Step3
    Step3 -->|Click Back| Step2
    Step2 -->|Click Back| Step1
    
    Step4 -->|Click Complete Profile| Submit[Submit Profile]
    Submit --> UpdateContext[Save Profile to AuthContext]
    UpdateContext --> SetOnboardedTrue[Set isOnboarded = true]
    SetOnboardedTrue --> NavigateHome[Redirect to / Home]
```

---

## 2. Component Architecture

### File References
* Page Component: [OnboardingPage.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/OnboardingPage.jsx)
* Editing Ref: [UpdateProfile.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/UpdateProfile.jsx)
* Visual Fallback: [ProfileSections.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/ProfileSections.jsx)
* Stylesheet: [Auth.css](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/Auth.css)

### State Management
State is managed locally within `OnboardingPage.jsx` during progress, and is persisted globally to `localStorage` via the `completeOnboarding` call exposed by the `useAuth` context hook.

#### Form State Variables
- **Step 1 (Personal)**: `name` (string), `dob` (date), `age` (number), `gender` (string), `profilePic` (string, URL).
- **Step 2 (Location & Work)**: `city` (string), `stateName` (string), `country` (string), `jobTitle` (string), `company` (string).
- **Step 3 (Lifestyle & Bio)**: `about` (string), `smoking` (string), `drinking` (string), `drugs` (string), `diet` (string), `exercise` (string), `pets` (string).
- **Step 4 (Interests & Gallery)**: `interests` (array), `interestInput` (string), `gallery` (array), `galleryInput` (string).

---

## 3. Validation Rules

The wizard performs step-level checks when users click "Next" or "Complete Profile":

| Step | Fields Validated | Type | Rule | Failure Alert |
| :--- | :--- | :--- | :--- | :--- |
| **1** | Full Name | Text | Required, non-empty. | `"Please enter your name."` |
| **1** | Date of Birth | Date | Required. | `"Please select your date of birth."` |
| **1** | Age | Number | Required, numeric > 0. | `"Please enter a valid age."` |
| **2** | City, State, Country | Text | Required, non-empty. | `"Please fill out your city, state, and country."` |
| **2** | Job Title, Company | Text | Required, non-empty. | `"Please enter your job title and company."` |
| **3** | About Me (Bio) | Text | Required, non-empty. | `"Please tell us a bit about yourself."` |
| **3** | Exercise Habits | Text | Required, non-empty. | `"Please describe your exercise habits."` |
| **3** | Pets Detail | Text | Required, non-empty. | `"Please detail your pets or write 'None'."` |
| **4** | Interests & Gallery | Array | Optional (no constraints). | N/A |

---

## 4. Optional Media Logic (Profile Pic & Gallery)

To provide an optimal onboarding experience, **profile photos and gallery images are entirely optional**.

### Image Handling Safeguards

```mermaid
graph TD
    A[Onboarding Submit] --> B{Profile Pic Empty?}
    B -- Yes --> C[Apply DEFAULT_AVATAR Fallback]
    B -- No --> D[Use User Input URL]
    
    C --> E[Save Profile Payload]
    D --> E
    
    E --> F[My Profile Page rendering]
    F --> G{Render profile_pic}
    G -->|If Empty/Missing| H[Display DEFAULT_AVATAR Fallback in Hero & Cards]
    G -->|If Present| I[Display User Photo]
```

1. **Onboarding submission**:
   - If `profilePic` is empty, `handleSubmit` defaults `profile_pic` to `https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-vector-illustration_561158-3383.jpg`.
2. **Profile Rendering**:
   - The `<ProfileHero>` component in `ProfileSections.jsx` renders `const avatarSrc = profile.profile_pic || DEFAULT_AVATAR`. This guarantees that if a user deletes their profile picture from the edit form (making it blank), the application safely handles it without crashing.
3. **Gallery Omission**:
   - The `gallery` array remains an empty array `[]` if no images are added.
   - The `<ProfileGallery>` component handles this gracefully: `if (!gallery || gallery.length === 0) return null;` which automatically hides the Gallery card section from My Profile.
