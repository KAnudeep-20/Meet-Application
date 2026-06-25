# Profile Photo Management Module Documentation

This document describes the design, component API, user flows, and integration architecture for the Profile Photo Management feature of the Meet application.

---

## 1. Overview

Users can **upload**, **replace**, or **remove** their profile picture at any time. Profile photos are fully optional — users can create and maintain profiles without ever setting a photo, and a neutral default avatar is displayed as a fallback.

### Key Capabilities

| Action | Description |
|:-------|:-----------|
| **No photo** | Default avatar placeholder displayed. "No photo set" badge shown. |
| **Upload** | Select a local image file (via file picker or drag-and-drop). Converted to base64 data URL. |
| **URL paste** | Enter an external image URL manually. |
| **Replace** | Upload a new file or enter a new URL to swap the current photo. |
| **Remove** | Clear the current photo and revert to the default avatar. |

---

## 2. Component Architecture

### Core Component

**[ProfilePicManager.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/common/ProfilePicManager.jsx)**

A reusable, self-contained component handling all profile picture management states.

#### Props

| Prop | Type | Default | Description |
|:-----|:-----|:--------|:-----------|
| `value` | `string` | `""` | Current profile picture URL (or base64 data URL). Empty = no photo. |
| `onChange` | `(newValue: string) => void` | required | Callback invoked with the new value when the user uploads, pastes a URL, or removes the photo. |
| `size` | `"large" \| "small"` | `"large"` | Controls avatar dimensions. `large` = 160px (profile page), `small` = 100px (edit forms). |

#### Internal State

| State | Type | Purpose |
|:------|:-----|:--------|
| `mode` | `"view" \| "urlInput" \| "uploading"` | Controls which UI panel is active. |
| `urlInput` | `string` | Tracks the URL being entered in URL mode. |
| `dragOver` | `boolean` | Tracks drag-and-drop hover state for visual feedback. |
| `previewError` | `boolean` | Tracks whether the current image URL failed to load. |

### Stylesheet

**[ProfilePicManager.css](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/common/ProfilePicManager.css)**

Uses the application's CSS custom properties (`--primary-rose`, `--accent-gold`, `--bg-warm-ivory`, etc.) for full theme compatibility across Classic, Modern, and Elegant skins.

---

## 3. UI States & Flow

```mermaid
stateDiagram-v2
    [*] --> ViewMode
    ViewMode --> URLInput: Click "URL" button
    ViewMode --> FileDialog: Click "Upload"/"Replace" button
    ViewMode --> ViewMode: Click "Remove" (clears photo)
    
    URLInput --> ViewMode: Click "Apply" (sets URL)
    URLInput --> ViewMode: Click "Cancel"
    
    FileDialog --> Uploading: File selected
    FileDialog --> ViewMode: Dialog cancelled
    
    Uploading --> ViewMode: FileReader completes (sets base64)
```

### View Mode

The default state showing the avatar image with interactive overlays and action buttons:

- **With photo**: Shows "Replace", "URL", and "Remove" buttons
- **Without photo**: Shows "Upload" and "URL" buttons; displays "No photo set" badge
- **On hover**: Camera icon overlay appears on the avatar
- **On drag-over**: Drop zone indicator with upload icon appears

### URL Input Mode

Triggered by clicking "URL". Displays:
- A text input pre-populated with the current URL (if any)
- "Apply" button (disabled if empty) and "Cancel" button

### Uploading Mode

Brief transitional state while `FileReader` converts a local file to base64. Displays a spinner overlay on the avatar.

---

## 4. Integration Points

The `ProfilePicManager` is integrated into three locations:

### Profile Page (`/profile`)

**[UserProfile.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/UserProfile.jsx)**

- Passes `onProfilePicChange` callback to `ProfileHero`
- Changes are immediately persisted to `AuthContext` state and `localStorage`
- Users can manage their photo directly from the profile view

### Edit Profile Page (`/edit-profile`)

**[UpdateProfile.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/UpdateProfile.jsx)**

- Replaces the former plain text URL input in the "Personal Information" section
- Uses `small` size variant for compact form layout
- Profile picture state is managed locally and saved with the full form submission

### Onboarding Wizard (`/onboarding`)

**[OnboardingPage.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/OnboardingPage.jsx)**

- Replaces the former URL input in Step 1 (Personal Information)
- Uses `small` size variant
- Entirely optional — users can complete onboarding without setting a photo

### Profile Hero (shared component)

**[ProfileSections.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/ProfileSections.jsx)**

- `ProfileHero` accepts an optional `onProfilePicChange` prop
- When provided: renders the interactive `ProfilePicManager` (used on `/profile`)
- When omitted: renders a static `<img>` with fallback (used on friend profiles)

---

## 5. File Upload Architecture

Since the application currently operates without a backend, file uploads use the browser's `FileReader` API:

```mermaid
sequenceDiagram
    participant User
    participant ProfilePicManager
    participant FileReader
    participant AuthContext
    participant localStorage

    User->>ProfilePicManager: Select file or drop image
    ProfilePicManager->>FileReader: readAsDataURL(file)
    FileReader-->>ProfilePicManager: base64 data URL
    ProfilePicManager->>AuthContext: onChange(dataURL)
    AuthContext->>localStorage: Persist profile state
```

> **Integration-ready**: When a backend is added, the `onChange` callback can be replaced with an API upload call that returns a server URL. No changes to the `ProfilePicManager` component itself are needed.

---

## 6. Default Avatar Fallback

When `profile_pic` is empty or falsy, the application displays a neutral vector avatar:

```
https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-vector-illustration_561158-3383.jpg
```

This fallback is applied at two levels:
1. **Component level**: `ProfilePicManager` shows the fallback in its avatar display
2. **Rendering level**: `ProfileHero` and `Home.jsx` dashboard card use `profile.profile_pic || DEFAULT_AVATAR`

If a URL-based image fails to load, `ProfilePicManager` detects this via `onError` and automatically falls back to the default avatar, plus shows an "Image failed to load" error badge.

---

## 7. Accessibility

- All buttons include descriptive `title` attributes
- Camera overlay button has appropriate hover/focus states
- File input uses `accept="image/*"` to filter non-image files
- URL input uses `type="url"` for browser-native validation
- All interactive elements are keyboard accessible

---

## 8. Responsive Design

| Breakpoint | Avatar Size (large) | Avatar Size (small) | Button Size |
|:-----------|:-------------------|:-------------------|:-----------|
| `> 480px` | 160px | 100px | Standard |
| `≤ 480px` | 120px | 100px | Compact |

---

## 9. Validation Summary

| Scenario | Expected Behavior | Status |
|:---------|:-----------------|:-------|
| New user with no photo | Default avatar displayed, "No photo set" badge, "Upload" and "URL" buttons | ✅ |
| Existing user with photo URL | Photo displayed, "Replace", "URL", and "Remove" buttons | ✅ |
| Remove photo | Reverts to default avatar, "No photo set" badge appears | ✅ |
| Upload local file | File converted to base64, avatar updates immediately | ✅ |
| Enter URL | URL applied, avatar updates to new image | ✅ |
| Invalid/broken URL | Fallback to default avatar, "Image failed to load" badge | ✅ |
| Drag and drop | Drop zone indicator shown, file processed on drop | ✅ |
| Theme compatibility | CSS variables ensure styling adapts to all three themes | ✅ |
| Mobile responsive | Avatar and buttons scale down at 480px breakpoint | ✅ |
