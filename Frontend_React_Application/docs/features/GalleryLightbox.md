# Fullscreen Gallery Lightbox Experience

The Fullscreen Gallery Lightbox provides an immersive, premium, and theme-compatible image viewer for the Meet application. When a user clicks on any photo in a gallery—whether viewing a connection's profile or managing their own gallery—the images open in a fullscreen overlay with fluid animations, intuitive navigation controls, keyboard accessibility, and mobile touch swipe gestures.

## Overview

The feature is encapsulated inside the `GalleryLightbox` component. It implements:
- **React Portal Mounting**: Utilizes React Portals (`createPortal`) to attach the modal overlay directly to `document.body`. This avoids any CSS stacking context limitations from ancestor elements, ensuring the modal is always rendered on top of all page elements (including headers, navigation bars, and column content blocks).
- A high-fidelity fullscreen modal overlay with a frosted glass backdrop.
- Interactive navigation controls (Previous and Next buttons) which float absolutely over the layout.
- Keyboard listener hooks supporting desktop arrows (`ArrowLeft` / `ArrowRight`) and exit on `Escape`.
- Touch swipe gesture detection for mobile devices.
- Image index counter tracking the active photo.
- Close trigger capabilities via close buttons or clicking outside the main image container on the dark backdrop.

---

## Component API: `GalleryLightbox`

- **Path**: `src/components/common/GalleryLightbox.jsx`
- **Styling**: `src/components/common/GalleryLightbox.css`

### Props

| Prop | Type | Description |
| :--- | :--- | :--- |
| `images` | `Array<string>` | An array containing image sources (either web URLs or base64 Data URLs) to browse. Defaults to `[]`. |
| `startIndex` | `number` | The zero-indexed position of the image clicked, indicating which image the lightbox should open with. Defaults to `0`. |
| `onClose` | `Function` | A callback triggered to close the lightbox when exit actions are performed: `() => void`. |

### Component Local States

- `currentIndex`: Number state tracking the index of the currently active image in the viewport.
- `touchStartX`: Number state tracking the horizontal starting position (`clientX`) of touch events to compute swipe directions.

---

## Core Features & Interactions

### 1. Navigation Flow
- **Next Image**: Changes index to `(currentIndex + 1) % images.length`. Appears as a floating right arrow button.
- **Previous Image**: Changes index to `(currentIndex - 1 + images.length) % images.length`. Appears as a floating left arrow button.
- *Note: Navigation controls are automatically hidden if the gallery contains only a single image.*

### 2. Desktop Keyboard Navigation
The component registers a window event listener on mount to capture arrow key events:
- **Left Arrow Key (`ArrowLeft`)**: Navigates to the previous image.
- **Right Arrow Key (`ArrowRight`)**: Navigates to the next image.
- **Escape Key (`Escape`)**: Triggers the `onClose` callback to exit.

### 3. Mobile Touch Swipe Support
Touch start and end event listeners are mounted to detect horizontal swipe gestures on touch screens:
- **Swipe Left**: Triggers `handleNext()` to transition to the next photo.
- **Swipe Right**: Triggers `handlePrev()` to transition to the previous photo.
- **Threshold**: Requires a horizontal distance of at least `50px` to register a swipe, preventing accidental shifts during scrolling.

### 4. Background Overlay Dismissal
- Clicking on the dark overlay background outside of the image wrapper directly fires the `onClose` callback.
- The modal uses event target filtering (`e.target.classList.contains`) to ensure clicking the image itself or navigation buttons does not close the lightbox.

---

## Styling & Theme Integration

- **Theme Consistency**: The lightbox inherits variables defined in the theme system (`index.css`) for consistent button shapes, outline rings, and accents:
  - Font families and custom variables (`--font-sans`).
  - Standard border radius controls (`--radius-full`, `--radius-sm`).
  - Accent brand coloring (`--primary-rose`) for hovering states on navigation controls.
- **Aesthetic Depth**: The overlay uses a dark backing color (`rgba(0, 0, 0, 0.92)`) mixed with a glassmorphism backdrop blur filter (`backdrop-filter: blur(16px)`).
- **Animations**:
  - **Fade-in (`gl-fade-in`)**: Appends a smooth fade effect on the overlay backdrop when opening.
  - **Zoom-in (`gl-zoom-in`)**: A bouncy spring-like zoom scale transition (`cubic-bezier(0.34, 1.56, 0.64, 1)`) makes the image ease smoothly into fullscreen.
- **Responsive Adaptations**:
  - On screens `<= 768px`, physical navigation buttons (`.gl-nav-btn`) are adjusted to a compact size (44px) and positioned at `1rem` from the side boundaries to float elegantly on top of the image sides rather than being hidden. This ensures mobile users can use both touch swipes and click navigation.
  - Image scaling bounds are set dynamically using viewport units (`max-width: 90vw; max-height: 80vh` on desktop; `max-width: 95vw; max-height: 75vh` on mobile) to ensure photos never overflow screen edges.


---

## Integration Details

The Gallery Lightbox is integrated into two primary interfaces:

### 1. Read-Only Gallery Views
- **File**: `src/components/ProfileSections.jsx`
- Mounted inside the `ProfileGallery` component. When a thumbnail is clicked, the lightbox index state opens:
```jsx
const [lightboxIndex, setLightboxIndex] = useState(null);

// Inside JSX:
{gallery.map((img, idx) => (
    <img 
        key={idx} 
        className="gallery-img" 
        src={img} 
        alt={`Gallery ${idx + 1}`} 
        onClick={() => setLightboxIndex(idx)}
    />
))}

{lightboxIndex !== null && (
    <GalleryLightbox 
        images={gallery} 
        startIndex={lightboxIndex} 
        onClose={() => setLightboxIndex(null)} 
    />
)}
```

### 2. Gallery Management Views
- **File**: `src/components/common/GalleryManager.jsx`
- Mounted inside the edit grid. Users can click any of their uploaded thumbnails to view them fullscreen before deciding to keep or delete them, providing an intuitive, premium editing experience.
