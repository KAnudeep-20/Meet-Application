# Gallery Management Feature

The Gallery Management feature enables Meet application users to curate, add, delete, and organize their personal gallery photos independently from profile setup. Users can interact with the gallery via file uploads, drag-and-drop, or web URL entries.

## Overview

The feature introduces a reusable and context-aware media editor named `GalleryManager`. This component adapts seamlessly across three application contexts:
1. **Interactive Gallery Card** on the user's primary profile view (`/profile`).
2. **Edit Profile Form** on the profile editing view (`/edit-profile`).
3. **Setup Wizard Wizard Step 4** during new account onboarding setup (`/onboarding`).

It also degrades to a clean, read-only responsive grid for other users' profiles (e.g. friend profiles) without rendering any interactive overlays or modification buttons.

---

## Component API: `GalleryManager`

- **Path**: `src/components/common/GalleryManager.jsx`
- **Styling**: `src/components/common/GalleryManager.css`

### Props

| Prop | Type | Description |
| :--- | :--- | :--- |
| `value` | `Array<string>` | An array containing image sources (either web URLs or base64 Data URLs). Defaults to `[]`. |
| `onChange` | `Function` | A callback triggered on any update: `(newGalleryArray) => void`. |

### Component Local States

- `mode`: String indicating the active UI.
  - `"view"`: The standard state rendering the thumbnail grid (or empty placeholder).
  - `"urlInput"`: Displays the text input form for entering a web URL.
  - `"uploading"`: Renders a loading overlay with a spinning indicator when processing multiple files.
- `urlInput`: String state tracking the text input value for web images.
- `dragOver`: Boolean indicating whether file items are currently hovering over the dropzone container.

---

## Key User Flows & Interactions

### 1. The Empty Gallery State
When the `value` array is empty or null, the gallery editor renders a placeholder:
- A dashed container outline matching the theme.
- Action buttons: **Upload Photos** and **Add via URL**.
- Act as a drag-and-drop zone. Dragging image files over this card triggers a blur/highlight animation inviting drop events.

### 2. Multi-File Upload & Drag-and-Drop
- The component supports picking multiple images at once using `<input type="file" multiple accept="image/*" />`.
- When files are dropped or chosen, a loading overlay activates.
- Every valid file undergoes parallel `FileReader.readAsDataURL()` conversions.
- The resulting base64 strings are appended to the gallery array and sent to the parent state callback via `onChange`.

### 3. Adding via URL
- Clicking **Add via URL** opens an inline form inside the editor card.
- Users paste an image address (e.g., `https://example.com/photo.jpg`).
- Clicking **Apply** appends the URL to the gallery list and returns the component back to the view grid.

### 4. Removing Images
- Each photo in the grid renders a subtle hover overlay containing a red trash bin delete button.
- Clicking the delete button removes the selected index from the array and calls `onChange`.

---

## Technical Architecture & Theme Compatibility

- **CSS Variables**: `GalleryManager.css` uses pure CSS custom properties inherited from `:root` in `index.css`:
  - `--primary-rose` / `--primary-rose-light` / `--primary-rose-hover`
  - `--accent-gold`
  - `--border-light`
  - `--bg-card` / `--bg-warm-ivory`
  - `--radius-md` / `--radius-sm` / `--radius-full`
- **Responsive Layout**: Powered by CSS Grid:
  ```css
  .gm-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 1rem;
  }
  ```
  This grid adapts gracefully to mobile layouts by reducing the column minmax basis to `100px`.

---

## Integration Details

### Profile Card
- **File**: `src/components/ProfileSections.jsx` (component `ProfileGallery`)
- If the `onGalleryChange` handler is supplied:
  ```jsx
  <ProfileGallery gallery={profile.gallery} onGalleryChange={handleGalleryChange} />
  ```
  It renders the interactive editor card. If omitted, it renders a read-only list, returning `null` if empty (keeping friend profiles clean when they have no gallery).

### Edit Profile Form
- **File**: `src/components/UpdateProfile.jsx`
- Replaced the manual text list inputs and URL maps with the self-contained `GalleryManager`, keeping the local array state in sync with the primary save submit bar.

### Onboarding Setup
- **File**: `src/components/OnboardingPage.jsx`
- Mounted inside wizard Step 4, enabling drag/drop or URL additions immediately after interest tags and before completing profile onboarding.
