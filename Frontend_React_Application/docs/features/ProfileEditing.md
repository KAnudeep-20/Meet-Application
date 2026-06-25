# Profile Editing

> **Source Files**:
> [UpdateProfile.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/UpdateProfile.jsx) ·
> [index.css](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css) (L335–411, L1168–1370, L1812–1814, L2074, L2450, L2859)

---

## Table of Contents

- [1. Feature Overview](#1-feature-overview)
- [2. UpdateProfile Component Architecture](#2-updateprofile-component-architecture)
- [3. Dynamic List & Array Manipulation Systems](#3-dynamic-list--array-manipulation-systems)
  - [3.1 Interest Tag Management](#31-interest-tag-management)
  - [3.2 Gallery Photo Management](#32-gallery-photo-management)
- [4. Form Fields & Data Mapping Reference](#4-form-fields--data-mapping-reference)
- [5. Form Submission & State Lifecycle](#5-form-submission--state-lifecycle)
- [6. CSS Architecture & Style Reference](#6-css-architecture--style-reference)
- [7. Responsive Layout Stack](#7-responsive-layout-stack)
- [8. Theme Skin Customizations](#8-theme-skin-customizations)

---

## 1. Feature Overview

The Profile Editing feature enables users to modify their personal details, locate their profile geographically, choose lifestyle attributes, update biography texts, and dynamically manage photo collections and interest tags. Changes made in the editor instantly update the master application state and propagate throughout the entire profile view.

### Covered Flows

1. **Navigating to Editor**: From the detailed [UserProfile](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/UserProfile.jsx) view (`/profile`), clicking "Update Profile" routes the user to `/edit-profile`.
2. **Form Editing**: The user fills out static metadata inputs (e.g., text, date, numbers, dropdown options) structured in card sections.
3. **Pills & Gallery Management**: The user adds and deletes items inside local list arrays (Interests, Gallery URL lists).
4. **Cancelling Changes**: Clicking "← Cancel" discards the form updates and navigates back to `/profile` without editing the state.
5. **Saving Changes**: Clicking "Save Profile" submits the form, updates the React state, triggers form validation, and redirects the user back to the profile dashboard view.

---

## 2. UpdateProfile Component Architecture

**Source**: [UpdateProfile.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/UpdateProfile.jsx) (360 lines)

### Component Signature

```jsx
export default function UpdateProfile(props)
```

### Component Props

| Prop | Type | Required | Source | Purpose |
|---|---|---|---|---|
| `profile` | `Object` | Yes | `App.jsx` state | Master user profile object containing all personal information to populate form defaults |
| `setProfile` | `Function` | Yes | `App.jsx` setter callback | Callback function invoked to submit and write updated data into the master profile state |

### Internal Local States

To handle list-based updates dynamically without submitting the main form, the editor employs isolated local state hooks:

| State Variable | Hook | Initial Value | Purpose |
|---|---|---|---|
| `interests` | `useState` | `profile.interests \|\| []` | Active array list of string interests |
| `gallery` | `useState` | `profile.gallery \|\| []` | Active array list of photo attachment URLs |
| `interestInput` | `useState` | `""` | Controlled input string value of the "Add new interest" input field |
| `galleryInput` | `useState` | `""` | Controlled input string value of the "Add image URL" input field |

### Consumed Hooks

| Hook | Import Source | Return Value / Binding | Purpose |
|---|---|---|---|
| `useNavigate()` | `react-router-dom` | `nav` | Redirects the user programmatically after form submission |

---

## 3. Dynamic List & Array Manipulation Systems

The component handles list insertions and deletions dynamically using local component state arrays before submitting the form.

### 3.1 Interest Tag Management

**Source**: [UpdateProfile.jsx L15–25](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/UpdateProfile.jsx#L15-L25)

```javascript
const handleAddInterest = (e) => {
    e.preventDefault();
    if (interestInput.trim() !== "" && !interests.includes(interestInput.trim())) {
        setInterests([...interests, interestInput.trim()]);
        setInterestInput("");
    }
};

const handleRemoveInterest = (interestToRemove) => {
    setInterests(interests.filter((i) => i !== interestToRemove));
};
```

#### Array Operations
- **Add Tag**: Triggers on click of the "Add" button. Cleans whitespace with `.trim()`, guards against duplicate tags using `!interests.includes()`, merges the new string into local state using the spread operator, and resets the input field.
- **Delete Tag**: Triggers on click of the `×` delete button inside the pill. Uses `.filter()` to return an array omitting the target string.

---

### 3.2 Gallery Photo Management

**Source**: [UpdateProfile.jsx L27–37](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/UpdateProfile.jsx#L27-L37)

```javascript
const handleAddGallery = (e) => {
    e.preventDefault();
    if (galleryInput.trim() !== "" && !gallery.includes(galleryInput.trim())) {
        setGallery([...gallery, galleryInput.trim()]);
        setGalleryInput("");
    }
};

const handleRemoveGallery = (urlToRemove) => {
    setGallery(gallery.filter((url) => url !== urlToRemove));
};
```

#### Array Operations
- **Add Photo URL**: Validates url input, guards against duplicate URLs, appends to the gallery state array, and clears the URL field.
- **Delete Photo URL**: Triggers on click of the "Remove" overlay button. Filters out the chosen image URL string from local state.

---

## 4. Form Fields & Data Mapping Reference

The editor maps the input values to the database schema. Native HTML values use `defaultValue` references mapped to existing fields, allowing editing without binding individual keyup events.

### Field Mapping Matrix

| Input Label | Form Element Name | HTML Type / Options | Data Schema Endpoint | Required? |
|---|---|---|---|---|
| **Full Name** | `name` | `text` | `profile.personalInfo.name` | Yes |
| **Profile Picture URL** | `profile_pic` | `url` | `profile.profile_pic` | Yes |
| **Date of Birth** | `dob` | `date` | `profile.personalInfo.dob` | Yes |
| **Age** | `age` | `number` | `profile.personalInfo.age` | Yes |
| **Gender** | `gender` | `select`: Male, Female, Other | `profile.personalInfo.gender` | Yes |
| **Description** | `about` | `textarea` | `profile.about` | Yes |
| **Job Title** | `jobTitle` | `text` | `profile.occupation.jobTitle` | Yes |
| **Company** | `company` | `text` | `profile.occupation.company` | Yes |
| **City** | `city` | `text` | `profile.location.city` | Yes |
| **State** | `state` | `text` | `profile.location.state` | Yes |
| **Country** | `country` | `text` | `profile.location.country` | Yes |
| **Smoking** | `smoking` | `select`: No, Yes, Socially | `profile.lifestyle.smoking` | Yes (fallback) |
| **Drinking** | `drinking` | `select`: No, Yes, Socially | `profile.lifestyle.drinking` | Yes (fallback) |
| **Drugs** | `drugs` | `select`: No, Yes | `profile.lifestyle.drugs` | Yes (fallback) |
| **Diet** | `diet` | `select`: Vegetarian, Non-Vegetarian, Vegan, Halal, Kosher, Other | `profile.lifestyle.diet` | Yes (fallback) |
| **Exercise** | `exercise` | `text` | `profile.lifestyle.exercise` | Yes |
| **Pets** | `pets` | `text` | `profile.lifestyle.pets` | Yes |
| *(Interests)* | Controlled | Array list pills | `profile.interests` | Dynamic |
| *(Gallery)* | Controlled | Array gallery list | `profile.gallery` | Dynamic |

---

## 5. Form Submission & State Lifecycle

Form submission bypasses individual field listeners. The submit handler reads the DOM element inputs directly, coerces numbers, maps arrays, and triggers the update callback.

**Source**: [UpdateProfile.jsx L39–72](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/UpdateProfile.jsx#L39-L72)

```mermaid
sequenceDiagram
    actor User
    participant UpdateProfile
    participant DOM:FormEvent
    participant Parent:App.jsx
    participant Router:ReactRouter

    User->>UpdateProfile: Click "Save Profile"
    UpdateProfile->>DOM: onSubmit={handleSubmit} triggered
    Note over UpdateProfile: Extract values from e.target.[name].value
    Note over UpdateProfile: Cast numeric age: Number(age)
    Note over UpdateProfile: Attach local array states (interests, gallery)
    UpdateProfile->>Parent: props.setProfile(compiledObject)
    Note over Parent: Update state "profile" & re-render tree
    UpdateProfile->>Router: navigate("/profile")
```

---

## 6. CSS Architecture & Style Reference

All styling configurations for the editing layout are defined in [index.css](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css).

### Layout Grid Elements

- **`.edit-profile-layout`** (L1168–1174): Houses form cards in a stacked column block.
  ```css
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--spacing-md);
  width: 100%;
  margin-top: var(--spacing-sm);
  ```
- **`.form-grid`** (L1176–1180): Organizes metadata fields in columns inside cards.
  ```css
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-sm);
  ```

### Inputs & Text Areas

- **`.input-field-wrapper`** (L1182–1196): Encloses a field label and input control. Label elements are styled with a bold serif/sans font: `font-size: 0.9rem; font-weight: 600; color: var(--secondary-burgundy);`.
- **`select` & `textarea`** (L1198–1236): Inputs feature padding and rounded corners matching design guidelines. Focus state triggers border color and shadow ring changes:
  ```css
  border-color: var(--primary-rose);
  box-shadow: 0 0 0 3px rgba(200, 92, 111, 0.12);
  ```

### Interests Pill Editor

- **`.edit-interest-pill`** (L1245–1257): Styled with pink background and primary rose fonts. It includes an `inline-flex` container to display string values and delete button attachments.
- **`.delete-pill-btn`** (L1259–1273): Borderless transparent hover element inside pills. Hovering changes color to deep burgundy.

### Photo Gallery Editor

- **`.edit-gallery-grid`** (L1275–1281): Grid layout wrapper. Uses `repeat(auto-fill, minmax(120px, 1fr))` to dynamically scale column capacity based on wrapper size.
- **`.edit-gallery-item`** (L1283–1297): Square container wrapping photos. Restricts image bounds with `aspect-ratio: 1; overflow: hidden;`.
- **`.delete-img-overlay`** (L1298–1316): Translucent red overlay (`rgba(92, 29, 36, 0.75)`) that is hidden (`opacity: 0`) in normal states and transitions smoothly (`transition: opacity 0.3s ease`) to display on hover.
- **`.delete-img-btn`** (L1317–1329): Centered action button inside hover overlays styled using accent gold and soft shadows.

---

## 7. Responsive Layout Stack

For screens under `768px`, media queries modify layout rules to construct a single-column layout fit for smaller displays.

**Source**: [index.css L1812–1814](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L1812-L1814)

```css
@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr; /* Inputs stack vertically instead of side-by-side */
  }
}
```

---

## 8. Theme Skin Customizations

Theme customizations override default form element styling when different themes are active.

### Theme Overrides Summary

| Styling Element | Modern Skin (`modern`) | Professional Skin (`professional`) | Traditional Skin (`traditional`) |
|---|---|---|---|
| **Base Form Card** | Blurred dark glassmorphism card surfaces | Solid flat opaque card white with gray borders | Warm card white with 1.5px warm borders |
| **Input Backgrounds** | Semi-transparent dark slate | Pure opaque white | Warm ivory off-white (`var(--bg-warm-ivory)`) |
| **Focus Highlight Border** | Neon blue glow | Professional navy blue | Soft golden highlight |
| **Focus Ring Shadow** | `0 0 0 3px rgba(59, 130, 246, 0.12)` | `0 0 0 3px rgba(30, 58, 138, 0.08)` | `0 0 0 3px rgba(214, 168, 92, 0.12)` |
| **Save Profile Button** | Dynamic moving neon gradient (Blue ➔ Purple ➔ Pink) | Solid navy blue button with hover transitions | Deep burgundy button with warm beige borders |

---

### Key CSS Theme Override Snippets

#### Modern Theme Form Overrides (L1911, L2074)

```css
[data-theme="modern"] {
  & .form {
    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(16px);
    border: 1px solid rgba(59, 130, 246, 0.12);
  }
  & .form input:focus, 
  & select:focus, 
  & textarea:focus {
    border-color: #3B82F6;
    background-color: rgba(15, 23, 42, 0.6);
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12);
  }
  & #b1 {
    background: linear-gradient(135deg, #3B82F6, #EC4899);
    background-size: 200% 200%;
    animation: gradientShift 4s ease infinite;
  }
}
```

#### Professional Theme Form Overrides (L2272, L2450)

```css
[data-theme="professional"] {
  & .form {
    background: #FFFFFF;
    border: 1px solid #E2E8F0;
  }
  & .form input:focus, 
  & select:focus, 
  & textarea:focus {
    border-color: var(--primary-rose);
    background-color: #FFFFFF;
    box-shadow: 0 0 0 3px rgba(30, 58, 138, 0.08);
  }
  & #b1 {
    background-color: var(--primary-rose);
    color: #FFFFFF;
    border: 1px solid var(--primary-rose);
  }
}
```

#### Traditional Theme Form Overrides (L2664, L2859)

```css
[data-theme="traditional"] {
  & .form {
    background: #FFFFFF;
    border: 1.5px solid var(--border-light);
  }
  & .form input:focus, 
  & select:focus, 
  & textarea:focus {
    border-color: var(--accent-gold);
    background-color: #FFFFFF;
    box-shadow: 0 0 0 3px rgba(214, 168, 92, 0.12);
  }
  & #b1 {
    background-color: var(--secondary-burgundy);
    color: #FFFFFF;
    border: 1px solid var(--secondary-burgundy);
  }
}
```
