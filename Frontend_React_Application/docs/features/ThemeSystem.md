# Theme System

> **Source Files**:
> [ThemeContext.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/context/ThemeContext.jsx) ·
> [ThemeSwitcher.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/ThemeSwitcher.jsx) ·
> [ThemeSwitcher.css](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/ThemeSwitcher.css) ·
> [index.css](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css) (L1893–3044)

---

## Table of Contents

- [1. ThemeProvider Architecture](#1-themeprovider-architecture)
- [2. ThemeContext Architecture](#2-themecontext-architecture)
- [3. ThemeSwitcher Component](#3-themeswitcher-component)
- [4. Theme Definitions](#4-theme-definitions)
- [5. CSS Variable System](#5-css-variable-system)
- [6. Token Inheritance & Override Chain](#6-token-inheritance--override-chain)
- [7. Modern Theme](#7-modern-theme)
- [8. Professional Theme](#8-professional-theme)
- [9. Traditional Theme](#9-traditional-theme)
- [10. Creating a New Theme](#10-creating-a-new-theme)

---

## 1. ThemeProvider Architecture

The `ThemeProvider` is a React context provider component that manages the active theme state, injects CSS custom properties into the DOM, and persists the user's choice to `localStorage`.

**Source**: [ThemeContext.jsx L201–249](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/context/ThemeContext.jsx#L201-L249)

### Component Signature

```jsx
export function ThemeProvider({ children, defaultTheme = "traditional" })
```

### Props

| Prop | Type | Required | Default | Purpose |
|---|---|---|---|---|
| `children` | `ReactNode` | Yes | — | Child component tree to wrap with theme context |
| `defaultTheme` | `string` | No | `"traditional"` | Fallback theme key when no saved preference exists in `localStorage` |

> **Note**: In the actual `App.jsx` usage, `defaultTheme` is overridden to `"modern"`:
> ```jsx
> <ThemeProvider defaultTheme="modern">
> ```

### Internal State

| State Variable | Hook | Initial Value | Purpose |
|---|---|---|---|
| `theme` | `useState` | Restored from `localStorage('meet-theme')`, or `defaultTheme` if unavailable | The active theme key string (e.g., `"modern"`, `"professional"`, `"traditional"`) |

### State Initialization Logic

```
1. Try reading localStorage.getItem('meet-theme')
2. If value exists AND is a valid key in THEMES object → use it
3. If localStorage is unavailable or value is invalid → use defaultTheme prop
```

This is implemented as a lazy initializer function passed to `useState`:

```jsx
const [theme, setThemeState] = useState(() => {
    try {
        const saved = localStorage.getItem("meet-theme");
        if (saved && THEMES[saved]) return saved;
    } catch {
        // localStorage unavailable — fall through
    }
    return defaultTheme;
});
```

### Lifecycle Behavior

#### `useEffect` — CSS Variable Injection (fires on every `theme` change)

**Source**: [ThemeContext.jsx L214–234](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/context/ThemeContext.jsx#L214-L234)

| Aspect | Detail |
|---|---|
| **Dependency** | `[theme]` |
| **Trigger** | Runs on mount and whenever `theme` state changes |
| **Side Effect 1** | Iterates over every key-value pair in `THEMES[theme]`, skipping metadata keys (`name`, `description`, `icon`). For each token, calls `document.documentElement.style.setProperty('--key', value)`. |
| **Side Effect 2** | Sets `data-theme` attribute on `<html>` element: `document.documentElement.setAttribute("data-theme", theme)` |
| **Side Effect 3** | Persists to `localStorage`: `localStorage.setItem("meet-theme", theme)` |
| **Error Handling** | Both `localStorage` operations are wrapped in `try/catch` to handle unavailable storage (private browsing, storage quota, etc.) |

**Execution flow diagram**:

```mermaid
graph LR
    ThemeChanges["theme state changes"]
    GetTokens["Get THEMES[theme] object"]
    Loop["For each token (skip name/description/icon)"]
    SetProp["document.documentElement<br/>.style.setProperty('--key', value)"]
    SetAttr["setAttribute('data-theme', theme)"]
    Persist["localStorage.setItem('meet-theme', theme)"]

    ThemeChanges --> GetTokens --> Loop --> SetProp
    GetTokens --> SetAttr
    GetTokens --> Persist
```

### Context Value Provided

The `ThemeProvider` provides a single context value object to all consumers:

```jsx
const value = { theme, setTheme, themes: THEMES };
```

| Property | Type | Description |
|---|---|---|
| `theme` | `string` | Current active theme key (e.g., `"modern"`) |
| `setTheme` | `(newTheme: string) => void` | Memoized setter — only accepts valid theme keys present in `THEMES` |
| `themes` | `object` | The complete `THEMES` dictionary (all theme definitions) |

### Render Output

```jsx
<ThemeContext.Provider value={value}>
    {children}
</ThemeContext.Provider>
```

The provider adds **no DOM elements** — it only provides context to the subtree.

---

## 2. ThemeContext Architecture

The context layer consists of the React context object, a consumer hook, and two utility functions.

### Context Object

**Source**: [ThemeContext.jsx L195](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/context/ThemeContext.jsx#L195)

```jsx
const ThemeContext = createContext(undefined);
```

| Property | Value |
|---|---|
| **Initial value** | `undefined` (enforced via `useTheme` guard) |
| **Export** | Default export of the module |

### Exported Functions

#### `useTheme()`

**Source**: [ThemeContext.jsx L255–261](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/context/ThemeContext.jsx#L255-L261)

| Aspect | Detail |
|---|---|
| **Parameters** | None |
| **Return Value** | `{ theme: string, setTheme: (key: string) => void, themes: object }` |
| **Side Effects** | None (pure context consumer) |
| **Error Behavior** | Throws `Error("useTheme must be used within a <ThemeProvider>")` if called outside provider |
| **Usage Locations** | [ThemeSwitcher.jsx L10](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/ThemeSwitcher.jsx#L10) |

**Usage example**:

```jsx
import { useTheme } from "../../context/ThemeContext.jsx";

function MyComponent() {
    const { theme, setTheme, themes } = useTheme();
    // theme === "modern" | "professional" | "traditional"
    // setTheme("professional") — switches the active skin
    // themes — full THEMES dictionary
}
```

---

#### `THEME_KEYS`

**Source**: [ThemeContext.jsx L184](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/context/ThemeContext.jsx#L184)

| Aspect | Detail |
|---|---|
| **Type** | `string[]` |
| **Value** | `["modern", "professional", "traditional"]` |
| **Derivation** | `Object.keys(THEMES)` |
| **Parameters** | N/A (constant) |
| **Side Effects** | None |
| **Usage Locations** | [ThemeSwitcher.jsx L2](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/ThemeSwitcher.jsx#L2) — iterates over keys to render theme options |

**Usage example**:

```jsx
import { THEME_KEYS } from "../../context/ThemeContext.jsx";

THEME_KEYS.map((key) => {
    // key: "modern", "professional", "traditional"
});
```

---

#### `getThemeMeta(key)`

**Source**: [ThemeContext.jsx L187–192](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/context/ThemeContext.jsx#L187-L192)

| Aspect | Detail |
|---|---|
| **Parameters** | `key: string` — a theme key (e.g., `"modern"`) |
| **Return Value** | `{ key: string, name: string, description: string, icon: string }` |
| **Side Effects** | None (pure function) |
| **Error Behavior** | Will throw if `key` is not a valid key in `THEMES` (no guard) |
| **Usage Locations** | [ThemeSwitcher.jsx L15](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/ThemeSwitcher.jsx#L15) (current meta), [ThemeSwitcher.jsx L75](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/ThemeSwitcher.jsx#L75) (option meta) |

**Return values per theme**:

| `key` | `name` | `description` | `icon` |
|---|---|---|---|
| `"modern"` | `"Modern"` | `"Neon gradients & glassmorphism"` | `"🎨"` |
| `"professional"` | `"Professional"` | `"Clean, corporate & trustworthy"` | `"💼"` |
| `"traditional"` | `"Traditional"` | `"Warm, elegant & timeless"` | `"🏛️"` |

**Usage example**:

```jsx
import { getThemeMeta } from "../../context/ThemeContext.jsx";

const meta = getThemeMeta("modern");
// meta.key         → "modern"
// meta.name        → "Modern"
// meta.description → "Neon gradients & glassmorphism"
// meta.icon        → "🎨"
```

---

#### `setTheme(newTheme)` (context method, memoized)

**Source**: [ThemeContext.jsx L236–240](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/context/ThemeContext.jsx#L236-L240)

| Aspect | Detail |
|---|---|
| **Parameters** | `newTheme: string` — the theme key to activate |
| **Return Value** | `void` |
| **Memoization** | Wrapped in `useCallback` with no dependencies (`[]`) — stable identity across renders |
| **Guard** | Only calls `setThemeState` if `THEMES[newTheme]` exists; silently ignores invalid keys |
| **Side Effects** | Updates React state → triggers the CSS injection `useEffect` |
| **Usage Locations** | [ThemeSwitcher.jsx L85](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/ThemeSwitcher.jsx#L85) |

**Usage example**:

```jsx
const { setTheme } = useTheme();
setTheme("professional");  // Switches to Professional skin
setTheme("invalid_key");   // Silently ignored — no error, no state change
```

---

## 3. ThemeSwitcher Component

A dropdown UI component embedded in the Header that lets users switch between theme skins at runtime.

**Source**: [ThemeSwitcher.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/ThemeSwitcher.jsx) (108 lines) · [ThemeSwitcher.css](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/ThemeSwitcher.css) (207 lines)

### Component Signature

```jsx
export default function ThemeSwitcher()
```

### Props

| Prop | Type | Required | Default | Purpose |
|---|---|---|---|---|
| *(none)* | — | — | — | Component is self-contained; all data comes from `useTheme()` context |

### Internal State

| Variable | Hook | Initial Value | Purpose |
|---|---|---|---|
| `open` | `useState` | `false` | Controls dropdown panel visibility |

### Refs

| Ref | Attached To | Purpose |
|---|---|---|
| `panelRef` | `.theme-panel` div | Detect outside clicks to close dropdown |
| `triggerRef` | `.theme-trigger` button | Exclude trigger from "outside click" detection |

### Context Consumed

```jsx
const { theme, setTheme, themes } = useTheme();
```

| Consumed Value | Usage |
|---|---|
| `theme` | Determines which option shows the `✓` checkmark and `active` class |
| `setTheme` | Called when user clicks a theme option |
| `themes` | Accesses raw theme token objects to render color preview dots |

### Lifecycle Behavior

#### Effect 1 — Close on outside click

**Source**: [ThemeSwitcher.jsx L18–32](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/ThemeSwitcher.jsx#L18-L32)

| Aspect | Detail |
|---|---|
| **Dependency** | `[open]` |
| **Event** | `mousedown` on `document` |
| **Logic** | If `open === true` AND click target is outside both `panelRef` and `triggerRef` → `setOpen(false)` |
| **Cleanup** | Removes event listener on unmount or dependency change |

#### Effect 2 — Close on Escape key

**Source**: [ThemeSwitcher.jsx L35–41](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/ThemeSwitcher.jsx#L35-L41)

| Aspect | Detail |
|---|---|
| **Dependency** | `[]` (runs once on mount) |
| **Event** | `keydown` on `document` |
| **Logic** | If `e.key === "Escape"` → `setOpen(false)` |
| **Cleanup** | Removes event listener on unmount |

### User Interactions

| Interaction | Element | Handler | Result |
|---|---|---|---|
| Click trigger button | `.theme-trigger` | `onClick={() => setOpen(prev => !prev)}` | Toggles dropdown open/closed |
| Click theme option | `.theme-option` button | `onClick={() => { setTheme(key); setOpen(false); }}` | Switches theme + closes dropdown |
| Click outside dropdown | `document` | `mousedown` listener | Closes dropdown |
| Press `Escape` | `document` | `keydown` listener | Closes dropdown |

### Rendered DOM Structure

```
div.theme-switcher
├── button.theme-trigger
│   ├── span.theme-trigger-icon     →  "🎨" (current theme icon)
│   ├── span.theme-trigger-label    →  "Modern" (current theme name)
│   └── span.theme-trigger-chevron  →  "▾" (rotates 180° when open)
│
└── div.theme-panel (.open when visible)
    ├── div.theme-panel-header
    │   └── span.theme-panel-title  →  "Choose Skin"
    │
    └── div.theme-panel-options
        └── button.theme-option  (×3, one per theme)
            ├── span.theme-option-icon      →  "🎨" / "💼" / "🏛️"
            ├── div.theme-option-info
            │   ├── span.theme-option-name  →  "Modern"
            │   └── span.theme-option-desc  →  "Neon gradients & glassmorphism"
            ├── div.theme-option-previews
            │   ├── span.theme-preview-dot.dot-bg       →  bg-warm-ivory color
            │   ├── span.theme-preview-dot.dot-primary   →  primary-rose color
            │   └── span.theme-preview-dot.dot-accent    →  accent-gold color
            └── span.theme-option-check     →  "✓" (only on active theme)
```

### Accessibility Attributes

| Element | Attribute | Value |
|---|---|---|
| `.theme-trigger` | `aria-label` | `"Current theme: {name}. Click to change."` |
| `.theme-trigger` | `aria-expanded` | `true` / `false` |
| `.theme-trigger` | `aria-haspopup` | `"true"` |
| `.theme-trigger` | `title` | `"Switch Theme"` |
| `.theme-panel` | `role` | `"listbox"` |
| `.theme-panel` | `aria-label` | `"Select theme"` |
| `.theme-option` | `role` | `"option"` |
| `.theme-option` | `aria-selected` | `true` (active) / `false` |

### CSS Styles Reference

**Source**: [ThemeSwitcher.css](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/ThemeSwitcher.css)

| Class | Lines | Purpose |
|---|---|---|
| `.theme-switcher` | L5–8 | Positioning container with `z-index: 1020` |
| `.theme-trigger` | L11–27 | Pill-shaped button with border, shadow, and hover lift |
| `.theme-trigger:hover` | L29–35 | Border color change + background tint + translate up |
| `.theme-trigger-icon` | L37–40 | Emoji icon sizing |
| `.theme-trigger-label` | L42–44 | Label text line-height |
| `.theme-trigger-chevron` | L46–54 | Chevron arrow with 180° rotation when `.open` |
| `.theme-panel` | L57–73 | Absolute dropdown with opacity/scale transition animation |
| `.theme-panel.open` | L75–79 | Visible state: `opacity: 1`, `scale(1)`, `pointer-events: auto` |
| `.theme-panel-header` | L81–84 | Top section with bottom border |
| `.theme-panel-title` | L86–93 | Uppercase serif label: "Choose Skin" |
| `.theme-panel-options` | L95–100 | Vertical flex container with `gap: 2px` |
| `.theme-option` | L103–117 | Full-width button with flex layout, transparent background |
| `.theme-option:hover` | L119–121 | Background tint on hover |
| `.theme-option.active` | L123–125 | Background tint for selected theme |
| `.theme-option-icon` | L127–132 | Fixed-width emoji column |
| `.theme-option-info` | L134–139 | Flex column for name + description |
| `.theme-option-name` | L141–146 | Bold theme name |
| `.theme-option-desc` | L148–152 | Small secondary description |
| `.theme-option-check` | L154–159 | Checkmark indicator for active theme |
| `.theme-option-previews` | L161–172 | Pill container for 3 color preview dots |
| `.theme-preview-dot` | L174–182 | 10×10px circles with border and shadow |
| `.theme-option:hover .theme-preview-dot` | L184–186 | Scale up dots on hover |
| `@media (max-width: 768px)` | L189–206 | Hides label + chevron; trigger becomes icon-only; panel shifts left |

---

## 4. Theme Definitions

Each theme is a JavaScript object inside the `THEMES` constant. Every object contains three **metadata keys** (not injected as CSS) and **28 design token keys** (injected as CSS custom properties).

**Source**: [ThemeContext.jsx L7–181](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/context/ThemeContext.jsx#L7-L181)

### Metadata Keys (per theme)

| Key | Type | Purpose | Injected as CSS? |
|---|---|---|---|
| `name` | `string` | Human-readable theme name for UI display | **No** — skipped in `useEffect` |
| `description` | `string` | Short tagline shown in ThemeSwitcher dropdown | **No** — skipped in `useEffect` |
| `icon` | `string` | Emoji icon shown in trigger button and options | **No** — skipped in `useEffect` |

### Design Token Keys (per theme) — All 28 Tokens

Every key below becomes a CSS custom property prefixed with `--`. For example, `"bg-warm-ivory"` becomes `--bg-warm-ivory`.

#### Background Tokens

| Token Name | CSS Variable | Type | Purpose | Usage Locations |
|---|---|---|---|---|
| `bg-warm-ivory` | `--bg-warm-ivory` | Color | Page background color | `body { background-color }`, form inputs background, chat messages area, dashboard nav links, suggestion view button |
| `bg-card` | `--bg-card` | Color / RGBA | Card surface color | `.profile-card`, `.connection-card`, `.featured-card`, `.suggestion-item`, `.chat-container`, `.chat-header`, `.chat-input-area`, `.dashboard-user-card`, `.dashboard-nav-card`, `.icebreaker-pill` |

#### Primary Color Tokens

| Token Name | CSS Variable | Type | Purpose | Usage Locations |
|---|---|---|---|---|
| `primary-rose` | `--primary-rose` | Color | Primary action/brand color | Buttons, nav links, active indicators, back links, chat send button, interest pills, `.edit-btn`, `#b1` submit, `.chat-btn`, `.view-profile-btn`, focus borders |
| `primary-rose-light` | `--primary-rose-light` | Color / RGBA | Light tint of primary | Button backgrounds (rest), nav link hover/active bg, interest pill background, back link background, dashboard nav link hover |
| `primary-rose-hover` | `--primary-rose-hover` | Color | Darkened primary for hover | Button `:hover` states, nav link hover, send button hover, `.chat-btn:hover` |

#### Secondary Color Tokens

| Token Name | CSS Variable | Type | Purpose | Usage Locations |
|---|---|---|---|---|
| `secondary-burgundy` | `--secondary-burgundy` | Color | Deep accent for headings, hero cards, and dark CTAs | `h1`, `.name`, `.profile-hero-card` background, `.user` card background, `.connection-name`, `.add-btn`, chat user bubble gradient endpoint, hero meta, profile card headings |
| `secondary-burgundy-light` | `--secondary-burgundy-light` | Color / RGBA | Light tint of secondary | Not directly used in base CSS; available as design token for extensions |
| `secondary-burgundy-hover` | `--secondary-burgundy-hover` | Color | Darkened secondary for hover | `.add-btn:hover`, `.buttons button:last-child:hover` |

#### Accent Color Tokens

| Token Name | CSS Variable | Type | Purpose | Usage Locations |
|---|---|---|---|---|
| `accent-gold` | `--accent-gold` | Color | Decorative/highlight accent | Profile pic borders, `.featured-badge` background, `.profile-card h3::after` underline, `.hero-meta` color, `.details > button` background, `.delete-img-btn` background, gallery image hover border, connection meta color |
| `accent-gold-light` | `--accent-gold-light` | Color / RGBA | Light tint of accent | `.connection-actions .view-profile-btn` background |
| `accent-gold-hover` | `--accent-gold-hover` | Color | Darkened accent for hover | `.details > button:hover`, `.profile-hero-card .edit-btn:hover`, `.connection-meta` text color |

#### Text Color Tokens

| Token Name | CSS Variable | Type | Purpose | Usage Locations |
|---|---|---|---|---|
| `text-primary` | `--text-primary` | Color | Main body text color | `body { color }`, `.info-value`, `.text-primary` usages, hamburger bar color, `.chat-message-bubble` (friend side) |
| `text-secondary` | `--text-secondary` | Color | Subdued/secondary text | `.headline`, `.chat-status`, `.info-label`, `.about-text`, `.connection-bio`, `.suggestion-details .meta`, `.chat-message-time`, `.chat-action-icon` |
| `text-light` | `--text-light` | Color | Text on dark backgrounds | Buttons with dark bg, `.user .details .name`, `.profile-hero-card h2`, user chat bubble text |

#### Border Token

| Token Name | CSS Variable | Type | Purpose | Usage Locations |
|---|---|---|---|---|
| `border-light` | `--border-light` | Color / RGBA | Card borders, dividers, and input borders | `.profile-card` border, `.connection-card` border, `.form input` border, `.chat-container` border, `.chat-header` border-bottom, `.chat-input-area` border-top, `.edit-gallery-item` border, `.featured-card` border, `.suggestion-item` border, `.profile-card h3` border-bottom |

#### Shadow Tokens

| Token Name | CSS Variable | Type | Purpose | Usage Locations |
|---|---|---|---|---|
| `shadow-soft` | `--shadow-soft` | Box-shadow | Resting elevation (Tier 1) | `.profile-card`, `.dashboard-user-card`, `.dashboard-nav-card`, `.featured-card`, `.suggestion-item`, `.connection-pic`, `.gallery-img`, `.profile-pic`, `.theme-trigger`, `.chat-message-bubble`, `.icebreaker-pill`, `.edit-gallery-item` |
| `shadow-premium` | `--shadow-premium` | Box-shadow | Default card elevation (Tier 2) | `.info`, `.user`, `.profile-hero-card`, `.connection-card`, `.chat-container`, `.form`, `.list-item`, `.header-nav-mobile` |
| `shadow-hover` | `--shadow-hover` | Box-shadow | Hover/active elevation (Tier 3) | `.info:hover`, `.connection-card:hover`, `.theme-panel` (dropdown), card hover states |

#### Border Radius Tokens

| Token Name | CSS Variable | Type | Purpose | Usage Locations |
|---|---|---|---|---|
| `radius-lg` | `--radius-lg` | Length | Large radius for cards | `.info`, `.profile-hero-card`, `.profile-card`, `.connection-card`, `.chat-container`, `.dashboard-user-card`, `.dashboard-nav-card` |
| `radius-md` | `--radius-md` | Length | Medium radius for sub-cards | `.item`, `.featured-card`, `.suggestion-item`, `.icebreaker-pill`, `.theme-panel` |
| `radius-sm` | `--radius-sm` | Length | Small radius for inputs | `form input`, `select`, `textarea`, `.gallery-img`, `.edit-gallery-item`, `.header-mobile-link`, `.theme-option` |
| `radius-full` | `--radius-full` | Length | Full pill/circle radius | `.profile-pic`, buttons, nav links, `.interest-pill`, `.status-dot`, `.theme-trigger`, `.featured-badge`, `.connection-pic` |

#### Typography Tokens

| Token Name | CSS Variable | Type | Purpose | Usage Locations |
|---|---|---|---|---|
| `font-serif` | `--font-serif` | Font stack | Display/heading typeface | `h1`, `.name`, `.profile-card h3`, `.connection-name`, `.chat-meta h3`, `.dashboard-nav-card h4`, `.chat-empty-state h4`, `.discovery-section-title`, `.header-brand-text`, `.theme-panel-title` |
| `font-sans` | `--font-sans` | Font stack | Body/UI typeface | `body`, `.headline`, `.menu-link`, `.info-label`, `.info-value`, `.about-text`, buttons, form labels, inputs, `.interest-pill`, nav links, `.chat-message-bubble`, `.icebreaker-pill` |

#### Logo Tokens

| Token Name | CSS Variable | Type | Purpose | Usage Locations |
|---|---|---|---|---|
| `logo-left` | `--logo-left` | Color | Left ring stroke in MeetLogo SVG | [MeetLogo.jsx L47](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/assets/MeetLogo.jsx#L47) `stroke="var(--logo-left)"`, [Header.css L67](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css#L67) `.header-brand-text` gradient start, [Header.css L116](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css#L116) active nav indicator gradient |
| `logo-right` | `--logo-right` | Color | Right ring stroke in MeetLogo SVG | [MeetLogo.jsx L58](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/assets/MeetLogo.jsx#L58) `stroke="var(--logo-right)"`, header brand text gradient end, mobile active dot gradient end |
| `logo-blend` | `--logo-blend` | Color | Overlap region stroke in MeetLogo SVG | [MeetLogo.jsx L70](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/assets/MeetLogo.jsx#L70) `stroke="var(--logo-blend)"` |

#### Header Tokens

| Token Name | CSS Variable | Type | Purpose | Usage Locations |
|---|---|---|---|---|
| `header-bg` | `--header-bg` | Color / RGBA | Header background (supports transparency for blur) | [Header.css L25](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css#L25) `.app-header { background }` |
| `header-border` | `--header-border` | Color / RGBA | Header bottom border | [Header.css L28](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css#L28) `.app-header { border-bottom }` |
| `header-shadow` | `--header-shadow` | Box-shadow | Header drop shadow | [Header.css L29](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css#L29) `.app-header { box-shadow }` |

---

## 5. CSS Variable System

### How Variables Are Injected

```
ThemeContext.jsx useEffect
        │
        ▼
for (const [key, value] of Object.entries(THEMES[theme])) {
    if (key === "name" || key === "description" || key === "icon") continue;
    document.documentElement.style.setProperty(`--${key}`, value);
}
        │
        ▼
<html style="--bg-warm-ivory: #050816; --bg-card: rgba(15,23,42,0.75); ...">
```

### Variable Consumption in CSS

All theme tokens are consumed in CSS via `var()` function calls. The base values in `:root` (defined in [index.css L3–43](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L3-L43)) serve as the **Traditional** theme defaults. When a different theme is activated, the `useEffect` overwrites every `--` property on `document.documentElement`, cascading to all elements.

### Non-Token `:root` Variables

These variables are defined in `:root` in `index.css` but are **NOT** part of theme definitions (constant across all themes):

| Variable | Value | Defined In | Purpose |
|---|---|---|---|
| `--spacing-xs` | `8px` | [index.css L38](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L38) | Extra-small spacing |
| `--spacing-sm` | `16px` | [index.css L39](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L39) | Small spacing |
| `--spacing-md` | `24px` | [index.css L40](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L40) | Medium spacing |
| `--spacing-lg` | `40px` | [index.css L41](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L41) | Large spacing |
| `--spacing-xl` | `64px` | [index.css L42](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L42) | Extra-large spacing |
| `--header-height` | `64px` | [Header.css L12](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css#L12) | Fixed header height |

These are defined in [Header.css L6–16](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css#L6-L16) as well (logo colors and header tokens as fallback defaults), but are overwritten by theme injection at runtime.

---

## 6. Token Inheritance & Override Chain

The theming system uses a **three-layer override cascade**:

```
Layer 1: :root { } in index.css            ← Static defaults (Traditional values)
         ↓ overridden by
Layer 2: document.documentElement.style     ← Runtime JS injection (active theme tokens)
         ↓ extended by
Layer 3: [data-theme="X"] { } in index.css ← Per-skin CSS overrides for hardcoded values
```

### Why Layer 3 Exists

CSS custom properties handle most theming, but some CSS values in the base styles are **hardcoded** (e.g., `rgba(92, 29, 36, 0.04)` shadow colors, `linear-gradient(135deg, var(--primary-rose) 0%, var(--secondary-burgundy) 100%)` using Traditional-era assumptions). The `[data-theme]` override blocks correct these hardcoded values per skin.

### Override Chain Diagram

```mermaid
graph TD
    subgraph Layer1[":root defaults (index.css L3-43)"]
        RootVars["--bg-warm-ivory: #FDFBF8<br/>--primary-rose: #C85C6F<br/>--shadow-soft: 0 10px 30px rgba(92,29,36,0.04)...<br/>...28 tokens"]
    end

    subgraph Layer2["JS Injection (ThemeContext useEffect)"]
        JSVars["document.documentElement.style<br/>setProperty('--bg-warm-ivory', '#050816')<br/>setProperty('--primary-rose', '#3B82F6')<br/>...overwrites all 28 tokens"]
    end

    subgraph Layer3["CSS Skin Overrides (index.css L1893+)"]
        SkinCSS["[data-theme='modern'] {<br/>  & .chat-container { background: rgba(15,23,42,0.65) }<br/>  & .user .chat-message-bubble { background: linear-gradient(...) }<br/>  ... hardcoded value corrections<br/>}"]
    end

    Layer1 -->|"overridden at runtime"| Layer2
    Layer2 -->|"extended by"| Layer3

    subgraph Result["Final Computed Styles"]
        Final["All var() references resolve to active theme<br/>+ hardcoded rgba/gradient values corrected per skin"]
    end

    Layer3 --> Result
```

### What Each Layer Controls

| Layer | Controls | Example |
|---|---|---|
| **Layer 1** (:root) | Default token values; consumed by all `var()` references | `--primary-rose: #C85C6F` |
| **Layer 2** (JS) | Overwrites Layer 1 tokens with active theme values | `--primary-rose` → `#3B82F6` (Modern) |
| **Layer 3** (CSS) | Corrects hardcoded `rgba()`, `linear-gradient()`, `backdrop-filter` values that can't use `var()` | `.user .chat-message-bubble { background: linear-gradient(135deg, #3B82F6 0%, #8B5CF6 50%, #EC4899 100%) }` |

---

## 7. Modern Theme

**Key**: `"modern"` · **Name**: "Modern" · **Icon**: 🎨 · **Description**: "Neon gradients & glassmorphism"

### Visual Identity

Dark background, glassmorphism cards (`backdrop-filter: blur`), neon blue-pink-purple gradients, sans-serif typography only.

### Token Values

| Token | Value | Visual Effect |
|---|---|---|
| `bg-warm-ivory` | `#050816` | Near-black page background |
| `bg-card` | `rgba(15, 23, 42, 0.75)` | Semi-transparent dark card surfaces (enables blur-through) |
| `primary-rose` | `#3B82F6` | Vibrant blue primary |
| `primary-rose-light` | `rgba(59, 130, 246, 0.12)` | Faint blue tint |
| `primary-rose-hover` | `#2563EB` | Darker blue hover |
| `secondary-burgundy` | `#F0F0FF` | Light lavender (inverted from Traditional's dark burgundy) |
| `secondary-burgundy-light` | `rgba(236, 72, 153, 0.08)` | Faint pink tint |
| `secondary-burgundy-hover` | `#E0E0FF` | Slightly darker lavender |
| `accent-gold` | `#EC4899` | Hot pink accent (replaces gold) |
| `accent-gold-light` | `rgba(139, 92, 246, 0.10)` | Faint purple tint |
| `accent-gold-hover` | `#DB2777` | Deep pink hover |
| `text-primary` | `#E2E8F0` | Light gray text (for dark background readability) |
| `text-secondary` | `#94A3B8` | Muted slate secondary text |
| `text-light` | `#FFFFFF` | Pure white |
| `border-light` | `rgba(59, 130, 246, 0.15)` | Faint blue neon border |
| `shadow-soft` | `0 4px 20px rgba(59,130,246,0.08), 0 2px 8px rgba(0,0,0,0.3)` | Blue-tinted glow + dark shadow |
| `shadow-premium` | `0 8px 32px rgba(59,130,246,0.12), 0 4px 16px rgba(0,0,0,0.35)` | Stronger blue glow |
| `shadow-hover` | `0 12px 48px rgba(59,130,246,0.18), 0 8px 24px rgba(0,0,0,0.4)` | Maximum neon glow |
| `radius-lg` | `20px` | Slightly tighter than Traditional (24px) |
| `radius-md` | `16px` | |
| `radius-sm` | `10px` | |
| `radius-full` | `9999px` | Full pill |
| `font-serif` | `'Outfit', 'Inter', -apple-system, sans-serif` | Sans-serif only (no serif for Modern) |
| `font-sans` | `'Outfit', 'Inter', -apple-system, sans-serif` | Same as serif — unified sans font |
| `logo-left` | `#3B82F6` | Blue ring |
| `logo-right` | `#EC4899` | Pink ring |
| `logo-blend` | `#8B5CF6` | Purple overlap |
| `header-bg` | `rgba(5, 8, 22, 0.88)` | Near-black with transparency for blur |
| `header-border` | `rgba(59, 130, 246, 0.10)` | Faint blue neon border |
| `header-shadow` | `0 1px 30px rgba(59,130,246,0.08), 0 1px 4px rgba(0,0,0,0.3)` | Subtle blue underglow |

### CSS Override Block

**Source**: [index.css L1893–2252](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L1893-L2252) (~360 lines)

Key overrides unique to Modern:

| Override Category | What It Does |
|---|---|
| **Glassmorphism cards** | Adds `backdrop-filter: blur(16px) saturate(150%)` + semi-transparent `rgba(15,23,42,0.65)` background to all card classes |
| **Neon hover borders** | Hover states get `border-color: rgba(59,130,246,0.25)` + blue glow shadow |
| **Gradient hero card** | `.profile-hero-card` gets `linear-gradient(135deg, rgba(59,130,246,0.20), rgba(139,92,246,0.15), rgba(236,72,153,0.12))` |
| **Neon profile pics** | `.profile-pic` gets `box-shadow: 0 0 16px rgba(59,130,246,0.15), 0 0 32px rgba(236,72,153,0.08)` |
| **Gradient buttons** | All CTAs use `linear-gradient(135deg, #3B82F6, #EC4899)` or `linear-gradient(135deg, #3B82F6, #8B5CF6)` |
| **Animated submit** | `#b1` gets `background-size: 200% 200%` with `animation: gradientShift 4s ease infinite` |
| **Chat bubble gradient** | User bubbles use `linear-gradient(135deg, #3B82F6, #8B5CF6, #EC4899)` |
| **Dark chat area** | `.chat-messages` background: `rgba(5, 8, 22, 0.6)` |
| **Interest pill gradient hover** | `.interest-pill:hover` gets `linear-gradient(135deg, #3B82F6, #EC4899)` |

### `@keyframes gradientShift`

**Source**: [index.css L2248–2252](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L2248-L2252)

```css
@keyframes gradientShift {
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
```

Used by: `[data-theme="modern"] #b1` — animates the gradient position on the Save Profile submit button.

---

## 8. Professional Theme

**Key**: `"professional"` · **Name**: "Professional" · **Icon**: 💼 · **Description**: "Clean, corporate & trustworthy"

### Visual Identity

Clean white surfaces, structured borders, navy primary, slate secondary, soft gold accent, minimal shadows, sans-serif typography.

### Token Values

| Token | Value | Visual Effect |
|---|---|---|
| `bg-warm-ivory` | `#F8FAFC` | Very light cool gray |
| `bg-card` | `#FFFFFF` | Pure white cards |
| `primary-rose` | `#1E3A8A` | Deep navy blue |
| `primary-rose-light` | `rgba(30, 58, 138, 0.06)` | Barely visible navy tint |
| `primary-rose-hover` | `#172554` | Darker navy |
| `secondary-burgundy` | `#475569` | Neutral slate gray |
| `secondary-burgundy-light` | `rgba(71, 85, 105, 0.06)` | Faint slate tint |
| `secondary-burgundy-hover` | `#334155` | Darker slate |
| `accent-gold` | `#C5A059` | Muted warm gold |
| `accent-gold-light` | `rgba(197, 160, 89, 0.08)` | Faint gold tint |
| `accent-gold-hover` | `#B08B46` | Deeper gold |
| `text-primary` | `#0F172A` | Near-black (maximum contrast) |
| `text-secondary` | `#475569` | Medium slate |
| `text-light` | `#FFFFFF` | White |
| `border-light` | `#E2E8F0` | Solid light gray border |
| `shadow-soft` | `0 1px 3px rgba(15,23,42,0.04), 0 1px 2px rgba(15,23,42,0.02)` | Minimal shadow |
| `shadow-premium` | `0 4px 6px -1px rgba(15,23,42,0.06), 0 2px 4px -2px rgba(15,23,42,0.06), 0 0 0 1px rgba(15,23,42,0.04)` | Subtle structured shadow with ring |
| `shadow-hover` | `0 10px 15px -3px rgba(15,23,42,0.08), 0 4px 6px -4px rgba(15,23,42,0.08), 0 0 0 1px rgba(15,23,42,0.05)` | Modest lift with ring |
| `radius-lg` | `12px` | Tighter, more structured |
| `radius-md` | `10px` | |
| `radius-sm` | `8px` | |
| `radius-full` | `9999px` | Full pill |
| `font-serif` | `'Inter', -apple-system, BlinkMacSystemFont, sans-serif` | Sans-serif only (no serif font) |
| `font-sans` | `'Inter', -apple-system, BlinkMacSystemFont, sans-serif` | Same as serif — Inter throughout |
| `logo-left` | `#1E3A8A` | Navy ring |
| `logo-right` | `#64748B` | Slate ring |
| `logo-blend` | `#C5A059` | Gold overlap |
| `header-bg` | `rgba(255, 255, 255, 0.94)` | Near-opaque white with blur |
| `header-border` | `rgba(226, 232, 240, 0.8)` | Soft gray border |
| `header-shadow` | `0 1px 4px -1px rgba(15, 23, 42, 0.06)` | Minimal bottom shadow |

### CSS Override Block

**Source**: [index.css L2254–2634](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L2254-L2634) (~380 lines)

Key overrides unique to Professional:

| Override Category | What It Does |
|---|---|
| **Solid white cards** | `background: #FFFFFF; border: 1px solid #E2E8F0` — no gradients, no blur |
| **No hero decorations** | `.user::before` and `.profile-hero-card::before` set to `display: none` |
| **White hero card** | `.profile-hero-card { background: #FFFFFF }` with `h2 { color: var(--text-primary) }` |
| **Solid navy buttons** | All CTAs use solid `var(--primary-rose)` (navy) — no gradients |
| **Tighter bubble radius** | Chat bubbles use `border-radius: 12px 12px 2px 12px` (user) and `12px 12px 12px 2px` (friend) |
| **Structured focus** | Input focus uses `box-shadow: 0 0 0 3px rgba(30,58,138,0.08)` |
| **Scrollbar styling** | Chat scrollbar thumb uses `#CBD5E1` (solid slate) |
| **Clean icebreakers** | `border: 1px solid #CBD5E1` on white background |

---

## 9. Traditional Theme

**Key**: `"traditional"` · **Name**: "Traditional" · **Icon**: 🏛️ · **Description**: "Warm, elegant & timeless"

### Visual Identity

Warm ivory canvas with linen dot texture, burgundy + gold palette, serif display fonts (Playfair Display), elegant rounded cards, warm shadows.

### Token Values

| Token | Value | Visual Effect |
|---|---|---|
| `bg-warm-ivory` | `#FDFBF8` | Warm off-white ivory |
| `bg-card` | `#FFFFFF` | Clean white cards |
| `primary-rose` | `#C85C6F` | Muted rose/pink |
| `primary-rose-light` | `#FBF0F2` | Soft pink tint |
| `primary-rose-hover` | `#B54F61` | Deeper rose |
| `secondary-burgundy` | `#5C1D24` | Rich deep burgundy |
| `secondary-burgundy-light` | `#F5EAEB` | Faint burgundy tint |
| `secondary-burgundy-hover` | `#4C171D` | Darker burgundy |
| `accent-gold` | `#D6A85C` | Warm classic gold |
| `accent-gold-light` | `#FAF5E8` | Light gold wash |
| `accent-gold-hover` | `#BC934E` | Deeper gold |
| `text-primary` | `#332B2B` | Warm near-black |
| `text-secondary` | `#7A6C6C` | Warm gray |
| `text-light` | `#FFFFFF` | White |
| `border-light` | `#F3ECE2` | Warm beige border |
| `shadow-soft` | `0 10px 30px rgba(92,29,36,0.04), 0 2px 10px rgba(92,29,36,0.02)` | Warm burgundy-tinted shadow |
| `shadow-premium` | `0 20px 45px rgba(92,29,36,0.08), 0 4px 15px rgba(92,29,36,0.03)` | Prominent warm elevation |
| `shadow-hover` | `0 30px 60px rgba(92,29,36,0.12), 0 8px 25px rgba(92,29,36,0.05)` | Deep warm lift |
| `radius-lg` | `24px` | Generously rounded |
| `radius-md` | `20px` | |
| `radius-sm` | `12px` | |
| `radius-full` | `9999px` | Full pill |
| `font-serif` | `'Playfair Display', Georgia, serif` | Classic editorial serif |
| `font-sans` | `'Outfit', 'Inter', -apple-system, sans-serif` | Modern geometric sans for body |
| `logo-left` | `#5C1D24` | Burgundy ring |
| `logo-right` | `#D6A85C` | Gold ring |
| `logo-blend` | `#C85C6F` | Rose overlap |
| `header-bg` | `rgba(255, 255, 255, 0.88)` | Warm translucent white |
| `header-border` | `rgba(243, 236, 226, 0.8)` | Warm beige border |
| `header-shadow` | `0 1px 24px rgba(92,29,36,0.06), 0 1px 4px rgba(92,29,36,0.03)` | Subtle warm glow |

### CSS Override Block

**Source**: [index.css L2636–3044](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L2636-L3044) (~408 lines)

Key overrides unique to Traditional:

| Override Category | What It Does |
|---|---|
| **Linen canvas** | `body` gets `background-image` with two `radial-gradient` layers creating a subtle dot pattern at 24×24px spacing |
| **Warm card borders** | `border: 1.5px solid var(--border-light)` (thicker than other themes' 1px) |
| **Serif headings** | `h1, h2, .profile-card h3` forced to `font-family: var(--font-serif)` with `font-weight: 700` |
| **Gold heading underline** | `.profile-card h3::after` uses `height: 3px` (thicker) + `border-radius: var(--radius-full)` (rounded) |
| **No hero decorations** | `.user::before` and `.profile-hero-card::before` set to `display: none` |
| **White hero card** | `.profile-hero-card { background: #FFFFFF }` with burgundy heading, rose meta |
| **Serif headline** | `.user .details .headline` gets `font-family: var(--font-serif); font-style: italic; font-size: 1.1rem` |
| **Burgundy CTAs** | Primary CTAs use `var(--secondary-burgundy)` — deep burgundy rather than rose |
| **Gold focus ring** | Input focus uses `border-color: var(--accent-gold)` + `box-shadow: 0 0 0 3px rgba(214,168,92,0.12)` |
| **Warm bubble radius** | Chat bubbles use `border-radius: 16px 16px 2px 16px` (larger) |
| **Burgundy send button** | `.chat-send-btn { background: var(--secondary-burgundy) }` |
| **Warm scrollbar** | Chat scrollbar thumb uses `var(--border-light)`, hover uses `var(--accent-gold)` |

---

## 10. Creating a New Theme

Follow these steps to add a fourth theme skin:

### Step 1 — Define the theme object

Open [ThemeContext.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/context/ThemeContext.jsx) and add a new entry to the `THEMES` object after the `traditional` entry:

```jsx
const THEMES = {
    modern: { ... },
    professional: { ... },
    traditional: { ... },

    // ✅ Add your new theme here
    midnight: {
        name: "Midnight",
        description: "Deep purple & starlight",
        icon: "🌙",

        // Backgrounds
        "bg-warm-ivory": "#0D0221",
        "bg-card": "rgba(20, 10, 50, 0.80)",

        // Primary
        "primary-rose": "#7C3AED",
        "primary-rose-light": "rgba(124, 58, 237, 0.12)",
        "primary-rose-hover": "#6D28D9",

        // Secondary
        "secondary-burgundy": "#E0E7FF",
        "secondary-burgundy-light": "rgba(196, 181, 253, 0.08)",
        "secondary-burgundy-hover": "#C7D2FE",

        // Accent
        "accent-gold": "#F59E0B",
        "accent-gold-light": "rgba(245, 158, 11, 0.10)",
        "accent-gold-hover": "#D97706",

        // Text
        "text-primary": "#E0E7FF",
        "text-secondary": "#A5B4FC",
        "text-light": "#FFFFFF",

        // Border
        "border-light": "rgba(124, 58, 237, 0.15)",

        // Shadows
        "shadow-soft": "0 4px 20px rgba(124, 58, 237, 0.08), 0 2px 8px rgba(0, 0, 0, 0.3)",
        "shadow-premium": "0 8px 32px rgba(124, 58, 237, 0.12), 0 4px 16px rgba(0, 0, 0, 0.35)",
        "shadow-hover": "0 12px 48px rgba(124, 58, 237, 0.18), 0 8px 24px rgba(0, 0, 0, 0.4)",

        // Radius
        "radius-lg": "20px",
        "radius-md": "16px",
        "radius-sm": "10px",
        "radius-full": "9999px",

        // Typography
        "font-serif": "'Outfit', 'Inter', -apple-system, sans-serif",
        "font-sans": "'Outfit', 'Inter', -apple-system, sans-serif",

        // Logo
        "logo-left": "#7C3AED",
        "logo-right": "#F59E0B",
        "logo-blend": "#A78BFA",

        // Header
        "header-bg": "rgba(13, 2, 33, 0.90)",
        "header-border": "rgba(124, 58, 237, 0.10)",
        "header-shadow": "0 1px 30px rgba(124, 58, 237, 0.08), 0 1px 4px rgba(0, 0, 0, 0.3)",
    },
};
```

**That's it for basic functionality.** The `THEME_KEYS` array auto-derives from `Object.keys(THEMES)`, and the `ThemeSwitcher` will automatically render a fourth option. The `useEffect` in `ThemeProvider` will inject all your token values as CSS custom properties.

### Step 2 — Add CSS skin overrides (optional but recommended)

If your theme uses a dark background (like Modern), you'll need to add a `[data-theme="midnight"]` override block at the bottom of [index.css](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css). Copy the Modern block as a starting template:

```css
/* =====================================================
   MIDNIGHT SKIN — Deep Purple & Starlight Overrides
   ===================================================== */

[data-theme="midnight"] {
    /* Glassmorphism cards */
    & .info,
    & .profile-card,
    & .dashboard-user-card,
    /* ... same card selectors as Modern ... */
    & .form {
        background: rgba(20, 10, 50, 0.65);
        backdrop-filter: blur(16px) saturate(150%);
        -webkit-backdrop-filter: blur(16px) saturate(150%);
        border: 1px solid rgba(124, 58, 237, 0.12);
    }

    /* ... continue with gradient buttons, chat overrides, etc. ... */
}
```

### Step 3 — Verify the checklist

| Check | How to Verify |
|---|---|
| All 28 design token keys present | Compare your object's keys against the table in [Section 4](#4-theme-definitions) |
| All 3 metadata keys present | `name`, `description`, `icon` must exist |
| ThemeSwitcher renders new option | Run `npm run dev` and open the theme dropdown |
| Color preview dots work | The dropdown shows 3 dots using `themes[key]["bg-warm-ivory"]`, `themes[key]["primary-rose"]`, and `themes[key]["accent-gold"]` |
| `localStorage` persistence | Select your theme, refresh — should persist |
| Dark themes need CSS overrides | Add `[data-theme]` block if background is dark or uses transparency |

### Token Checklist for New Themes

Use this checklist to ensure you've defined all required tokens:

```
□ bg-warm-ivory           □ bg-card
□ primary-rose            □ primary-rose-light      □ primary-rose-hover
□ secondary-burgundy      □ secondary-burgundy-light □ secondary-burgundy-hover
□ accent-gold             □ accent-gold-light       □ accent-gold-hover
□ text-primary            □ text-secondary          □ text-light
□ border-light
□ shadow-soft             □ shadow-premium          □ shadow-hover
□ radius-lg               □ radius-md               □ radius-sm    □ radius-full
□ font-serif              □ font-sans
□ logo-left               □ logo-right              □ logo-blend
□ header-bg               □ header-border           □ header-shadow
□ name                    □ description             □ icon
```

### Theme Comparison Matrix

| Token | Modern | Professional | Traditional |
|---|---|---|---|
| Background Lightness | Dark (`#050816`) | Light (`#F8FAFC`) | Warm (`#FDFBF8`) |
| Card Transparency | Semi-transparent (rgba) | Opaque (`#FFFFFF`) | Opaque (`#FFFFFF`) |
| Primary Hue | Blue (`#3B82F6`) | Navy (`#1E3A8A`) | Rose (`#C85C6F`) |
| Accent Hue | Pink (`#EC4899`) | Gold (`#C5A059`) | Gold (`#D6A85C`) |
| Heading Font | Sans-serif (Outfit) | Sans-serif (Inter) | Serif (Playfair Display) |
| Body Font | Sans-serif (Outfit) | Sans-serif (Inter) | Sans-serif (Outfit) |
| Card Border Width | 1px | 1px | 1.5px |
| Border Radius Scale | 20/16/10px | 12/10/8px | 24/20/12px |
| Shadow Tint | Blue (`rgba(59,130,246,...)`) | Neutral (`rgba(15,23,42,...)`) | Burgundy (`rgba(92,29,36,...)`) |
| Hero Card Background | Gradient (blue→purple→pink) | White | White |
| Button Style | Gradient | Solid | Solid |
| Chat Bubble Radius | 18px | 12px | 16px |
| Special Effects | Glassmorphism, neon glow, gradient shift animation | Clean lines, ring shadows | Linen canvas texture, gold accents |
| Logo Colors | Blue / Pink / Purple | Navy / Slate / Gold | Burgundy / Gold / Rose |
| Needs CSS Overrides? | Yes (~360 lines) | Yes (~380 lines) | Yes (~408 lines) |
