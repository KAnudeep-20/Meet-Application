# Layout & Navigation

> **Source Files**:
> [Layout.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Layout.jsx) ·
> [Header.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.jsx) ·
> [Header.css](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css) ·
> [Navbar.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/Navbar.jsx) ·
> [MeetLogo.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/assets/MeetLogo.jsx) ·
> [index.css L146–183, L262–283](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css)

---

## Table of Contents

- [1. Layout Shell Architecture](#1-layout-shell-architecture)
- [2. Header Component](#2-header-component)
- [3. Navigation System](#3-navigation-system)
- [4. NAV_ITEMS Configuration](#4-nav_items-configuration)
- [5. Active Route Detection](#5-active-route-detection)
- [6. Mobile Responsive Navigation](#6-mobile-responsive-navigation)
- [7. Hamburger Animation](#7-hamburger-animation)
- [8. MeetLogo Component](#8-meetlogo-component)
- [9. Brand Identity Section](#9-brand-identity-section)
- [10. Back Link Navigation Pattern](#10-back-link-navigation-pattern)
- [11. Legacy Navbar Component](#11-legacy-navbar-component)
- [12. CSS Architecture & Style Reference](#12-css-architecture--style-reference)
- [13. Z-Index Stacking Order](#13-z-index-stacking-order)
- [14. Responsive Breakpoints](#14-responsive-breakpoints)

---

## 1. Layout Shell Architecture

The `Layout` component is the root UI shell that wraps all page content. It uses React Router's **layout route** pattern to persist the header across navigations while swapping only the page content.

**Source**: [Layout.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Layout.jsx) (30 lines)

### Component Signature

```jsx
export default function Layout()
```

### Props

| Prop | Type | Required | Default | Purpose |
|---|---|---|---|---|
| *(none)* | — | — | — | Layout takes no props; it reads child routes via `<Outlet />` |

### State

This component is **stateless** — it has no `useState`, `useEffect`, or `useRef`.

### Rendered DOM Structure

```
<>                              ← React Fragment (no wrapping DOM element)
  <Header />                   ← Persistent sticky header (never re-mounts)
  <main class="app-main" id="app-main">
    <Outlet />                 ← Route-matched page component swaps here
  </main>
</>
```

### How It's Used in Routing

In [App.jsx L217](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/App.jsx#L217), Layout is used as a **layout route element**:

```jsx
<Routes>
    <Route element={<Layout />}>          {/* ← Layout route (no path) */}
        <Route path='/' element={<Home />} />
        <Route path='/profile' element={<UserProfile />} />
        <Route path="/edit-profile" element={<UpdateProfile />} />
        <Route path="/friends" element={<FriendsList />} />
        <Route path="/friend/:id" element={<FriendProfile />} />
        <Route path="/friend/chat/:id" element={<ChatPage />} />
    </Route>
</Routes>
```

**Key behavior**: Because the `<Route element={<Layout />}>` has no `path` prop, it wraps all child routes. The `<Header />` inside Layout is rendered **once** and persists across all route transitions — it never unmounts or re-mounts when the user navigates.

### Layout Architecture Diagram

```mermaid
graph TD
    subgraph BrowserWindow["Browser Viewport"]
        subgraph Layout["Layout Component"]
            Header["<Header /><br/>position: sticky · z-index: 1000<br/>64px tall · full viewport width"]
            Main["<main class='app-main'><br/>min-height: calc(100vh - 64px - 8px)"]
            subgraph Outlet["<Outlet /> — swapped per route"]
                PageA["Home"]
                PageB["UserProfile"]
                PageC["UpdateProfile"]
                PageD["FriendsList"]
                PageE["FriendProfile"]
                PageF["ChatPage"]
            end
        end
    end

    Header -.->|"persists"| Header
    Main --> Outlet
```

### Main Content Area Styles

**Source**: [Header.css L299–303](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css#L299-L303)

| Property | Value | Purpose |
|---|---|---|
| `width` | `100%` | Full width within `#root`'s `max-width: 900px` |
| `min-height` | `calc(100vh - var(--header-height) - var(--spacing-xs))` | Ensures content area fills viewport below header (64px header + 8px padding) |

---

## 2. Header Component

The primary navigation component — a sticky header bar containing the brand logo, desktop navigation links, theme switcher, and a mobile hamburger menu.

**Source**: [Header.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.jsx) (129 lines) · [Header.css](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css) (304 lines)

### Component Signature

```jsx
export default function Header()
```

### Props

| Prop | Type | Required | Default | Purpose |
|---|---|---|---|---|
| *(none)* | — | — | — | Header is self-contained; uses hooks for routing and context for theming |

### Internal State

| Variable | Hook | Type | Initial Value | Purpose |
|---|---|---|---|---|
| `mobileMenuOpen` | `useState` | `boolean` | `false` | Toggles the mobile slide-down navigation panel |

### Refs

| Ref | Variable | Attached To | Purpose |
|---|---|---|---|
| `menuRef` | `useRef(null)` | `.header-nav-mobile` nav element | Outside-click detection boundary for mobile menu |
| `toggleRef` | `useRef(null)` | `.header-mobile-toggle` button | Excluded from outside-click detection (toggle itself) |

### Hooks Consumed

| Hook | Import Source | Return Value Used | Purpose |
|---|---|---|---|
| `useLocation()` | `react-router-dom` | `location.pathname` | Determines active nav link and auto-closes mobile menu on route change |

### Children Rendered

| Child Component | Import Path | Purpose |
|---|---|---|
| `<MeetLogo />` | `../../assets/MeetLogo.jsx` | SVG brand mark in the header-brand section |
| `<ThemeSwitcher />` | `./ThemeSwitcher.jsx` | Theme skin dropdown selector |

### Lifecycle Behavior

#### Effect 1 — Close mobile menu on route change

**Source**: [Header.jsx L21–23](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.jsx#L21-L23)

| Aspect | Detail |
|---|---|
| **Dependency** | `[location.pathname]` |
| **Trigger** | Fires whenever the URL pathname changes (user navigates) |
| **Action** | `setMobileMenuOpen(false)` |
| **Purpose** | Ensures mobile menu auto-closes when the user taps a nav link (which triggers navigation) |

#### Effect 2 — Close mobile menu on outside click

**Source**: [Header.jsx L26–40](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.jsx#L26-L40)

| Aspect | Detail |
|---|---|
| **Dependency** | `[mobileMenuOpen]` |
| **Event** | `mousedown` on `document` |
| **Logic** | If `mobileMenuOpen === true` AND click target is outside both `menuRef` and `toggleRef` → close menu |
| **Cleanup** | Removes event listener on dependency change or unmount |

#### Effect 3 — Close mobile menu on Escape key

**Source**: [Header.jsx L43–49](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.jsx#L43-L49)

| Aspect | Detail |
|---|---|
| **Dependency** | `[]` (runs once on mount) |
| **Event** | `keydown` on `document` |
| **Logic** | If `e.key === "Escape"` → `setMobileMenuOpen(false)` |
| **Cleanup** | Removes event listener on unmount |

### User Interactions

| Interaction | Element | Handler | Result |
|---|---|---|---|
| Click brand logo | `.header-brand` `<Link>` | React Router `<Link to="/">` | Navigates to home page |
| Click desktop nav link | `.header-nav-link` `<Link>` | React Router `<Link to={path}>` | Navigates to target route |
| Click hamburger toggle | `.header-mobile-toggle` button | `onClick={() => setMobileMenuOpen(prev => !prev)}` | Opens/closes mobile menu |
| Click mobile nav link | `.header-mobile-link` `<Link>` | React Router `<Link to={path}>` | Navigates + auto-closes menu (via Effect 1) |
| Click backdrop overlay | `.header-mobile-backdrop` div | `onClick={() => setMobileMenuOpen(false)}` | Closes mobile menu |
| Click outside menu | `document` | `mousedown` listener (Effect 2) | Closes mobile menu |
| Press Escape key | `document` | `keydown` listener (Effect 3) | Closes mobile menu |

### Rendered DOM Structure

```
<header class="app-header" id="app-header">
│
├── <div class="header-inner">
│   │
│   ├── <a class="header-brand" id="header-brand" href="/">
│   │   ├── <svg class="meet-logo">...</svg>      ← MeetLogo component
│   │   └── <span class="header-brand-text">Meet</span>
│   │
│   ├── <nav class="header-nav-desktop" id="header-nav-desktop"
│   │        aria-label="Main navigation">
│   │   ├── <a class="header-nav-link [active]" id="nav-home">
│   │   │   ├── <span class="nav-link-icon">🏠</span>
│   │   │   └── <span class="nav-link-label">Home</span>
│   │   ├── <a class="header-nav-link [active]" id="nav-profile">...</a>
│   │   ├── <a class="header-nav-link [active]" id="nav-connections">...</a>
│   │   └── <a class="header-nav-link [active]" id="nav-messages">...</a>
│   │
│   ├── <div class="theme-switcher">...</div>      ← ThemeSwitcher component
│   │
│   └── <button class="header-mobile-toggle [open]"
│                id="header-mobile-toggle"
│                aria-label="Open/Close menu"
│                aria-expanded="true/false">
│       ├── <span class="hamburger-bar" />          ← Bar 1 (rotates to ╲)
│       ├── <span class="hamburger-bar" />          ← Bar 2 (fades out)
│       └── <span class="hamburger-bar" />          ← Bar 3 (rotates to ╱)
│
├── <nav class="header-nav-mobile [open]"
│        id="header-nav-mobile"
│        aria-label="Mobile navigation">
│   ├── <a class="header-mobile-link [active]" id="mobile-nav-home">
│   │   ├── <span class="mobile-link-icon">🏠</span>
│   │   ├── <span class="mobile-link-label">Home</span>
│   │   └── <span class="mobile-active-dot" />     ← only if active
│   ├── <a class="header-mobile-link" id="mobile-nav-profile">...</a>
│   ├── <a class="header-mobile-link" id="mobile-nav-connections">...</a>
│   └── <a class="header-mobile-link" id="mobile-nav-messages">...</a>
│
└── <div class="header-mobile-backdrop" />          ← only rendered when open
```

### Accessibility Attributes

| Element | Attribute | Value |
|---|---|---|
| `.header-nav-desktop` | `aria-label` | `"Main navigation"` |
| `.header-mobile-toggle` | `aria-label` | `"Close menu"` (open) / `"Open menu"` (closed) |
| `.header-mobile-toggle` | `aria-expanded` | `true` / `false` |
| `.header-nav-mobile` | `aria-label` | `"Mobile navigation"` |

### Element IDs for Testing

| Element | ID | Purpose |
|---|---|---|
| Header root | `app-header` | Page-level landmark |
| Brand link | `header-brand` | Logo + text link |
| Desktop nav | `header-nav-desktop` | Desktop navigation container |
| Nav links | `nav-home`, `nav-profile`, `nav-connections`, `nav-messages` | Individual desktop nav items |
| Mobile toggle | `header-mobile-toggle` | Hamburger button |
| Mobile nav | `header-nav-mobile` | Mobile navigation container |
| Mobile links | `mobile-nav-home`, `mobile-nav-profile`, `mobile-nav-connections`, `mobile-nav-messages` | Individual mobile nav items |

---

## 3. Navigation System

The application uses a **dual-nav** architecture: a desktop horizontal nav bar and a mobile slide-down panel. Both render the same `NAV_ITEMS` array and share the same `isActive` detection logic.

### Navigation Flow Diagram

```mermaid
graph LR
    subgraph Desktop["Desktop (> 768px)"]
        DesktopNav["header-nav-desktop<br/>Horizontal pill links"]
    end

    subgraph Mobile["Mobile (≤ 768px)"]
        Hamburger["header-mobile-toggle<br/>3-bar icon"]
        MobilePanel["header-nav-mobile<br/>Slide-down vertical list"]
        Backdrop["header-mobile-backdrop<br/>Dark overlay"]
    end

    DesktopNav -->|"Click link"| Router["React Router<br/>navigates"]
    Hamburger -->|"Tap"| MobilePanel
    MobilePanel -->|"Click link"| Router
    Backdrop -->|"Tap"| CloseMenu["setMobileMenuOpen(false)"]

    Router -->|"location changes"| CloseMenu
```

### Desktop vs. Mobile Comparison

| Feature | Desktop (`> 768px`) | Mobile (`≤ 768px`) |
|---|---|---|
| **Visibility** | Always visible | Hidden behind hamburger |
| **Container** | `.header-nav-desktop` | `.header-nav-mobile` |
| **Link class** | `.header-nav-link` | `.header-mobile-link` |
| **Layout** | Horizontal `flex` row with `gap: 4px` | Vertical `flex` column with `gap: 4px` |
| **Link padding** | `8px 16px` | `14px 18px` (taller touch targets) |
| **Font size** | `0.9rem` | `1rem` (larger for touch) |
| **Active indicator** | Gradient underline pseudo-element (`::after`) | Animated pulsing dot (`.mobile-active-dot`) |
| **Hover effect** | `translateY(-1px)` lift + background tint | `translateX(4px)` slide + background tint |
| **Icon size** | `1rem` | `1.2rem` |
| **Dismiss methods** | N/A (always visible) | Outside click, Escape key, route change, backdrop tap |

---

## 4. NAV_ITEMS Configuration

The navigation items are defined as a constant array at module scope.

**Source**: [Header.jsx L7–12](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.jsx#L7-L12)

```jsx
const NAV_ITEMS = [
  { label: "Home", path: "/", icon: "🏠" },
  { label: "Profile", path: "/profile", icon: "👤" },
  { label: "Connections", path: "/friends", icon: "💖" },
  { label: "Messages", path: "/friend/chat/1", icon: "💬" },
];
```

### Item Schema

| Property | Type | Purpose | Example |
|---|---|---|---|
| `label` | `string` | Display text for the link | `"Home"` |
| `path` | `string` | React Router destination path | `"/"` |
| `icon` | `string` | Emoji icon displayed before label | `"🏠"` |

### Item Details

| Label | Path | Icon | Route Resolves To | Notes |
|---|---|---|---|---|
| Home | `/` | 🏠 | `<Home>` | Root route; exact match required for active detection |
| Profile | `/profile` | 👤 | `<UserProfile>` | Prefix match: also active on `/profile/*` |
| Connections | `/friends` | 💖 | `<FriendsList>` | Prefix match: also active on `/friends/*` |
| Messages | `/friend/chat/1` | 💬 | `<ChatPage>` with friend ID `1` | Hardcoded to friend ID `1` (Rahul Sharma); prefix match: active on all `/friend/*` paths |

### How to Add a New Nav Item

Add a new object to the `NAV_ITEMS` array:

```jsx
const NAV_ITEMS = [
  { label: "Home", path: "/", icon: "🏠" },
  { label: "Profile", path: "/profile", icon: "👤" },
  { label: "Connections", path: "/friends", icon: "💖" },
  { label: "Messages", path: "/friend/chat/1", icon: "💬" },
  // ✅ New item
  { label: "Settings", path: "/settings", icon: "⚙️" },
];
```

Both desktop and mobile navs automatically render the new item. Ensure a matching `<Route>` exists in [App.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/App.jsx).

---

## 5. Active Route Detection

The `isActive` function determines which nav link receives the `.active` class.

**Source**: [Header.jsx L51–54](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.jsx#L51-L54)

### Function Signature

```jsx
const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
};
```

### Parameters

| Parameter | Type | Purpose |
|---|---|---|
| `path` | `string` | The `path` property from a `NAV_ITEMS` entry |

### Return Value

| Type | Description |
|---|---|
| `boolean` | `true` if the current URL matches this nav item |

### Matching Logic

| Nav Path | Matching Strategy | Example Matches | Example Non-Matches |
|---|---|---|---|
| `/` | **Exact match** (`===`) | `/` only | `/profile`, `/friends` |
| `/profile` | **Prefix match** (`startsWith`) | `/profile`, `/profile/edit` | `/`, `/friends` |
| `/friends` | **Prefix match** | `/friends`, `/friends/123` | `/`, `/profile` |
| `/friend/chat/1` | **Prefix match** | `/friend/chat/1`, `/friend/chat/1/details` | `/friends` (no match: `/friend` ≠ `/friends`) |

### Why Exact Match for Root

Without the `path === "/"` special case, the root `/` would prefix-match every URL (since all paths start with `/`), causing the Home link to appear active on every page.

### Active State Visual Effects

**Desktop** — [Header.css L102–118](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css#L102-L118):

| Property | Value |
|---|---|
| `color` | `var(--primary-rose)` |
| `background-color` | `var(--primary-rose-light)` |
| `font-weight` | `600` (bold compared to default 500) |
| `::after` pseudo-element | 18×3px gradient pill centered below link: `linear-gradient(90deg, var(--logo-left), var(--logo-right))` |

**Mobile** — [Header.css L226–230](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css#L226-L230):

| Property | Value |
|---|---|
| `background-color` | `var(--primary-rose-light)` |
| `color` | `var(--primary-rose)` |
| `font-weight` | `600` |
| `.mobile-active-dot` | 8×8px gradient circle with `pulse-active` animation |

---

## 6. Mobile Responsive Navigation

### Hamburger Toggle Button

**Source**: [Header.jsx L84–95](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.jsx#L84-L95) · [Header.css L130–175](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css#L130-L175)

| Property | Value |
|---|---|
| **Visibility** | `display: none` on desktop; `display: flex` at `≤ 768px` |
| **Size** | 40×40px with 8px padding |
| **Z-Index** | `1010` (above everything in the header) |
| **Bar dimensions** | 22×2.5px each, with `5px` gap between bars |
| **Bar color** | `var(--text-primary)` (adapts to theme) |
| **Hover** | Background tint: `var(--primary-rose-light)` |

### Mobile Panel

**Source**: [Header.css L178–203](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css#L178-L203)

| Property | Value |
|---|---|
| **Position** | `absolute`, top: `var(--header-height)` (directly below header), left/right: `0` |
| **Background** | `var(--bg-card)` (adapts to theme) |
| **Border** | `1px solid var(--border-light)` on bottom |
| **Shadow** | `var(--shadow-premium)` |
| **Z-Index** | `1005` |
| **Animation** | Slide-down: `opacity 0.25s ease`, `transform: translateY(-10px)` → `translateY(0)` |
| **Closed state** | `opacity: 0`, `pointer-events: none`, `transform: translateY(-10px)` |
| **Open state** | `opacity: 1`, `pointer-events: auto`, `transform: translateY(0)` |

### Backdrop Overlay

**Source**: [Header.css L263–278](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css#L263-L278)

| Property | Value |
|---|---|
| **Visibility** | `display: none` on desktop; `display: block` at `≤ 768px` |
| **Position** | `fixed`, covering from header bottom to viewport bottom |
| **Background** | `rgba(0, 0, 0, 0.3)` — semi-transparent black |
| **Z-Index** | `1000` (behind mobile panel at 1005, behind toggle at 1010) |
| **Animation** | `fadeIn 0.2s ease` |
| **Behavior** | Only rendered when `mobileMenuOpen === true` (conditional rendering in JSX) |

### Mobile Menu Close Triggers

| Trigger | Mechanism | Source |
|---|---|---|
| Tap nav link | Link navigates → `location.pathname` changes → Effect 1 closes menu | [Header.jsx L21–23](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.jsx#L21-L23) |
| Tap backdrop | `onClick` handler on backdrop div | [Header.jsx L123](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.jsx#L123) |
| Click outside | `mousedown` listener compares target against `menuRef` and `toggleRef` | [Header.jsx L26–40](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.jsx#L26-L40) |
| Press Escape | `keydown` listener checks for `e.key === "Escape"` | [Header.jsx L43–49](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.jsx#L43-L49) |
| Tap hamburger again | Toggle button calls `setMobileMenuOpen(prev => !prev)` | [Header.jsx L87](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.jsx#L87) |

---

## 7. Hamburger Animation

The three hamburger bars animate smoothly into an **X** shape when the mobile menu is open.

**Source**: [Header.css L161–175](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css#L161-L175)

### Animation States

| Bar | Closed State | Open State | Transition |
|---|---|---|---|
| **Bar 1** (top) | Default position, `var(--text-primary)` color | `translateY(7.5px) rotate(45deg)`, `var(--primary-rose)` color | `0.3s cubic-bezier(0.4, 0, 0.2, 1)` |
| **Bar 2** (middle) | Default position, full opacity | `opacity: 0`, `scaleX(0)` | `0.3s cubic-bezier(0.4, 0, 0.2, 1)` |
| **Bar 3** (bottom) | Default position, `var(--text-primary)` color | `translateY(-7.5px) rotate(-45deg)`, `var(--primary-rose)` color | `0.3s cubic-bezier(0.4, 0, 0.2, 1)` |

### Visual Breakdown

```
Closed (☰):          Open (✕):

 ─────────            ╲
 ─────────    →        (hidden)
 ─────────            ╱

Bar 1: translateY(+7.5px) + rotate(45°)  = moves down to center, tilts ╲
Bar 2: scaleX(0) + opacity(0)            = shrinks and fades
Bar 3: translateY(-7.5px) + rotate(-45°) = moves up to center, tilts ╱
```

The 7.5px vertical translation is calculated from: bar height (2.5px) + gap (5px) = 7.5px — ensuring bars 1 and 3 meet exactly at the center position of bar 2.

---

## 8. MeetLogo Component

A theme-aware SVG logo composed of two interlocking rings with a blended overlap region.

**Source**: [MeetLogo.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/assets/MeetLogo.jsx) (77 lines)

### Component Signature

```jsx
export default function MeetLogo({ size = 40, className = "" })
```

### Props

| Prop | Type | Required | Default | Purpose |
|---|---|---|---|---|
| `size` | `number` | No | `40` | Width of the SVG in pixels; height auto-calculated as `size × (80/120)` |
| `className` | `string` | No | `""` | Additional CSS class names appended to `.meet-logo` |

### State

This component is **stateless** — pure rendering based on props and CSS variables.

### SVG Architecture

The logo uses an SVG `viewBox="0 0 120 80"` with three visual layers:

```
SVG 120×80 viewBox
│
├── <defs>
│   ├── <mask id="meet-mask-left">    ← Cuts right ring area from left ring
│   ├── <mask id="meet-mask-right">   ← Cuts left ring area from right ring
│   └── <clipPath id="meet-clip-overlap"> ← Defines overlap intersection
│
├── Left ring:  cx=48, cy=36, r=22, strokeWidth=8
│   stroke: var(--logo-left, #4F6BF6)
│   mask: meet-mask-left
│
├── Right ring: cx=72, cy=36, r=22, strokeWidth=8
│   stroke: var(--logo-right, #E9327C)
│   mask: meet-mask-right
│
└── Overlap:    clipped to left ring area, draws right ring arc
    stroke: var(--logo-blend, #8B5CF6)
```

### How Masking Works

```
Left Ring Mask:                    Right Ring Mask:
┌──────────────────────┐          ┌──────────────────────┐
│  white (show)        │          │  white (show)        │
│      ┌──○──┐ black   │          │  black ┌──○──┐      │
│      │  ●  │ (hide)  │          │ (hide) │  ●  │      │
│      └─────┘         │          │        └─────┘      │
└──────────────────────┘          └──────────────────────┘

Result: Left ring visible except    Result: Right ring visible except
where right ring overlaps           where left ring overlaps

Overlap clipPath draws right ring arc inside left ring boundary → blend color
```

### CSS Variables Used

| CSS Variable | SVG Attribute | Default Fallback | Purpose |
|---|---|---|---|
| `--logo-left` | `stroke` on left ring circle | `#4F6BF6` | Left ring color |
| `--logo-right` | `stroke` on right ring circle | `#E9327C` | Right ring color |
| `--logo-blend` | `stroke` on overlap circle | `#8B5CF6` | Overlap blend color |

### Per-Theme Logo Colors

| Theme | `--logo-left` | `--logo-right` | `--logo-blend` | Visual |
|---|---|---|---|---|
| Modern | `#3B82F6` (blue) | `#EC4899` (pink) | `#8B5CF6` (purple) | Blue ○ Pink with purple overlap |
| Professional | `#1E3A8A` (navy) | `#64748B` (slate) | `#C5A059` (gold) | Navy ○ Slate with gold overlap |
| Traditional | `#5C1D24` (burgundy) | `#D6A85C` (gold) | `#C85C6F` (rose) | Burgundy ○ Gold with rose overlap |

### Accessibility

| Attribute | Value | Purpose |
|---|---|---|
| `aria-label` | `"Meet logo"` | Screen reader announcement |
| `role` | `"img"` | Identifies as an image to assistive tech |

### Logo Stroke Transition

**Source**: [Header.css L59–61](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css#L59-L61)

```css
.meet-logo circle {
    transition: stroke 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
```

When the theme switches, the logo ring colors animate smoothly over 400ms rather than snapping instantly.

---

## 9. Brand Identity Section

The header brand section combines the MeetLogo SVG with a gradient text wordmark.

**Source**: [Header.jsx L60–63](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.jsx#L60-L63) · [Header.css L46–72](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css#L46-L72)

### Structure

```jsx
<Link to="/" className="header-brand" id="header-brand">
    <MeetLogo size={38} />
    <span className="header-brand-text">Meet</span>
</Link>
```

### Brand Text Gradient

The word "Meet" uses CSS gradient text:

```css
.header-brand-text {
    font-family: var(--font-serif);
    font-size: 1.55rem;
    font-weight: 700;
    background: linear-gradient(135deg, var(--logo-left) 0%, var(--logo-right) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    letter-spacing: -0.5px;
}
```

| Theme | Gradient | Result |
|---|---|---|
| Modern | `#3B82F6` → `#EC4899` | Blue-to-pink gradient text |
| Professional | `#1E3A8A` → `#64748B` | Navy-to-slate gradient text |
| Traditional | `#5C1D24` → `#D6A85C` | Burgundy-to-gold gradient text |

### Hover Behavior

```css
.header-brand:hover {
    opacity: 0.85;
}
```

Subtle opacity reduction on hover. The brand link navigates to `/` (home page).

---

## 10. Back Link Navigation Pattern

In-page back navigation links are used on sub-pages to return to parent pages.

**Source**: [index.css L262–283](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L262-L283)

### Usage Locations

| Page | Back Link Text | Destination |
|---|---|---|
| `UserProfile` | `← Home` | `/` |
| `UpdateProfile` | `← Cancel` | `/profile` |
| `FriendsList` | `← Home` | `/` |
| `FriendProfile` | `← Friends` | `/friends` |
| `ChatPage` (not found state) | `Back to Connections` | `/friends` |

### Implementation Pattern

```jsx
<Link to="/friends" className="back">← Friends</Link>
```

### Styles

| Property | Value |
|---|---|
| Display | `inline-flex` with centered alignment |
| Color | `var(--primary-rose)` |
| Font | `var(--font-sans)`, weight 600, 0.95rem |
| Padding | `8px 16px` |
| Background | `var(--primary-rose-light)` |
| Border radius | `var(--radius-full)` (pill shape) |
| Border | `1px solid transparent` |
| Hover: background | `var(--primary-rose)` (solid primary) |
| Hover: color | `var(--text-light)` (white) |
| Hover: transform | `translateX(-3px)` (slides left, reinforcing "back" direction) |

---

## 11. Legacy Navbar Component

**Source**: [Navbar.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/Navbar.jsx) (12 lines)

> **Status**: ⚠️ **Unused / Superseded**. This component is not imported or rendered anywhere in the current application. It has been replaced by the `Header` component. It is retained in the codebase for reference.

### Component Signature

```jsx
export default function Navbar()
```

### What It Renders

```html
<ul class="menu-items">
    <li class="menu-item"><a class="menu-link" href="/">Home</a></li>
    <li class="menu-item"><a class="menu-link" href="/profile">Profile</a></li>
    <li class="menu-item"><a class="menu-link" href="/friends">Friends</a></li>
</ul>
```

### Legacy CSS

**Source**: [index.css L146–183](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L146-L183)

| Class | Purpose |
|---|---|
| `.menu-items` | Horizontal flexbox row with centered `gap: var(--spacing-sm)`, top border separator |
| `.menu-item` | List item reset (`list-style: none`) |
| `.menu-link` | Pill-shaped link buttons with `var(--primary-rose)` text, `var(--primary-rose-light)` background |
| `.menu-link:hover` | Solid primary background, white text, `translateY(-2px)` lift |

### Differences from Header Nav

| Feature | Legacy Navbar | Current Header |
|---|---|---|
| Responsive support | None | Full mobile hamburger menu |
| Active state detection | None | `isActive()` function with prefix matching |
| Theme awareness | Basic (via CSS vars only) | Full (ThemeSwitcher embedded) |
| Items | 3 (Home, Profile, Friends) | 4 (+ Messages) |
| Icon support | None | Emoji icons per item |
| Position | Inline in page flow | Sticky at top |

---

## 12. CSS Architecture & Style Reference

### Header.css Complete Class Reference

**Source**: [Header.css](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css) (304 lines)

#### Root Variables (L6–16)

| Variable | Value | Overridden By |
|---|---|---|
| `--logo-left` | `#4F6BF6` | Theme injection via `ThemeContext` |
| `--logo-right` | `#E9327C` | Theme injection via `ThemeContext` |
| `--logo-blend` | `#8B5CF6` | Theme injection via `ThemeContext` |
| `--header-height` | `64px` | Not overridden (constant across themes) |
| `--header-bg` | `rgba(255, 255, 255, 0.88)` | Theme injection via `ThemeContext` |
| `--header-border` | `rgba(243, 236, 226, 0.8)` | Theme injection via `ThemeContext` |
| `--header-shadow` | (complex box-shadow) | Theme injection via `ThemeContext` |

#### Base Header (L18–43)

| Class | Lines | Key Properties |
|---|---|---|
| `.app-header` | L19–33 | `position: sticky; top: 0; z-index: 1000; width: 100vw; backdrop-filter: blur(18px) saturate(180%); margin-left: calc(-50vw + 50%)` |
| `.header-inner` | L35–43 | `display: flex; height: var(--header-height); max-width: 900px; margin: 0 auto` |

The `margin-left: calc(-50vw + 50%)` trick combined with `width: 100vw` makes the header span the full viewport width while the inner content stays within the 900px max-width.

The `padding: 0 max(calc((100vw - 900px) / 2), 16px)` ensures horizontal padding matches the content area centering, with a minimum of 16px on small screens.

#### Brand (L45–72)

| Class | Lines | Key Properties |
|---|---|---|
| `.header-brand` | L46–53 | `display: flex; gap: 10px; text-decoration: none; flex-shrink: 0` |
| `.header-brand:hover` | L55–57 | `opacity: 0.85` |
| `.meet-logo circle` | L59–61 | `transition: stroke 0.4s` (smooth theme color change) |
| `.header-brand-text` | L63–72 | Gradient text via `background-clip: text; -webkit-text-fill-color: transparent` |

#### Desktop Nav (L74–127)

| Class | Lines | Key Properties |
|---|---|---|
| `.header-nav-desktop` | L75–79 | `display: flex; gap: 4px` |
| `.header-nav-link` | L81–94 | `color: var(--text-secondary); padding: 8px 16px; border-radius: var(--radius-full)` |
| `.header-nav-link:hover` | L96–100 | `color: var(--primary-rose); background: var(--primary-rose-light); translateY(-1px)` |
| `.header-nav-link.active` | L102–106 | `color: var(--primary-rose); background: var(--primary-rose-light); font-weight: 600` |
| `.header-nav-link.active::after` | L108–118 | `18×3px gradient underline pill, centered, bottom: -2px` |
| `.nav-link-icon` | L120–123 | `font-size: 1rem` |
| `.nav-link-label` | L125–127 | `line-height: 1` |

#### Hamburger Toggle (L129–175)

| Class | Lines | Key Properties |
|---|---|---|
| `.header-mobile-toggle` | L130–145 | `display: none (desktop); 40×40px; z-index: 1010` |
| `.header-mobile-toggle:hover` | L147–149 | `background: var(--primary-rose-light)` |
| `.hamburger-bar` | L151–159 | `22×2.5px; var(--text-primary) color; transform-origin: center` |
| `.open .hamburger-bar:nth-child(1)` | L162–165 | `translateY(7.5px) rotate(45deg); var(--primary-rose) color` |
| `.open .hamburger-bar:nth-child(2)` | L167–170 | `opacity: 0; scaleX(0)` |
| `.open .hamburger-bar:nth-child(3)` | L172–175 | `translateY(-7.5px) rotate(-45deg); var(--primary-rose) color` |

#### Mobile Panel (L177–260)

| Class | Lines | Key Properties |
|---|---|---|
| `.header-nav-mobile` | L178–197 | `position: absolute; display: none (desktop); opacity/transform animation` |
| `.header-nav-mobile.open` | L199–203 | `opacity: 1; translateY(0); pointer-events: auto` |
| `.header-mobile-link` | L205–218 | `padding: 14px 18px; font-size: 1rem; gap: 12px` |
| `.header-mobile-link:hover` | L220–224 | `translateX(4px); var(--primary-rose-light) background` |
| `.header-mobile-link.active` | L226–230 | `var(--primary-rose-light) background; font-weight: 600` |
| `.mobile-link-icon` | L232–236 | `font-size: 1.2rem; width: 28px` |
| `.mobile-link-label` | L238–240 | `flex: 1` |
| `.mobile-active-dot` | L242–249 | `8×8px gradient circle; pulse-active animation` |

#### Animations

| Keyframes | Lines | Duration | Effect |
|---|---|---|---|
| `pulse-active` | L251–260 | `1.8s ease-in-out infinite` | Scale 1 → 0.85, opacity 1 → 0.6 (breathing dot) |
| `fadeIn` | L275–278 | `0.2s ease` | Opacity 0 → 1 (backdrop entrance) |

#### Backdrop & Responsive (L262–304)

| Class | Lines | Key Properties |
|---|---|---|
| `.header-mobile-backdrop` | L263–273 | `display: none (desktop); position: fixed; rgba(0,0,0,0.3); z-index: 1000` |
| `@media (max-width: 768px)` | L281–297 | Hides desktop nav, shows hamburger + mobile nav + backdrop |
| `.app-main` | L300–303 | `min-height: calc(100vh - 64px - 8px)` |

---

## 13. Z-Index Stacking Order

| Z-Index | Element | Purpose |
|---|---|---|
| `1020` | `.theme-switcher` | Theme dropdown appears above everything (defined in [ThemeSwitcher.css L7](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/ThemeSwitcher.css#L7)) |
| `1010` | `.header-mobile-toggle` | Hamburger button stays clickable above panel |
| `1005` | `.header-nav-mobile` | Mobile navigation panel |
| `1000` | `.app-header` | Sticky header base layer |
| `1000` | `.header-mobile-backdrop` | Backdrop overlay (same as header, but visually behind panel) |

### Stacking Diagram

```
 ┌─────────────────────────────────────────┐
 │  ThemeSwitcher dropdown  (z: 1020)      │  ← highest
 ├─────────────────────────────────────────┤
 │  Hamburger toggle button (z: 1010)      │
 ├─────────────────────────────────────────┤
 │  Mobile nav panel        (z: 1005)      │
 ├─────────────────────────────────────────┤
 │  Header bar              (z: 1000)      │
 │  Backdrop overlay         (z: 1000)     │
 ├─────────────────────────────────────────┤
 │  Page content             (default)     │  ← lowest
 └─────────────────────────────────────────┘
```

---

## 14. Responsive Breakpoints

The layout system uses a **single primary breakpoint** at `768px`.

### Breakpoint: `768px`

**Source**: [Header.css L281–297](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.css#L281-L297)

| Element | Desktop (`> 768px`) | Mobile (`≤ 768px`) |
|---|---|---|
| `.header-nav-desktop` | `display: flex` | `display: none` |
| `.header-mobile-toggle` | `display: none` | `display: flex` |
| `.header-nav-mobile` | `display: none` | `display: flex` |
| `.header-mobile-backdrop` | `display: none` | `display: block` |
| ThemeSwitcher label | Visible | Hidden (icon-only mode, via [ThemeSwitcher.css L189–206](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/ThemeSwitcher.css#L189-L206)) |

### Full-Width Header Technique

The header needs to span the full viewport width despite the `#root` container being limited to `max-width: 900px`. This is achieved with:

```css
.app-header {
    width: 100vw;
    margin-left: calc(-50vw + 50%);
    padding: 0 max(calc((100vw - 900px) / 2), 16px);
}
```

| CSS | Purpose |
|---|---|
| `width: 100vw` | Forces header to viewport width |
| `margin-left: calc(-50vw + 50%)` | Negative margin pulls header out of the centered container to the left edge |
| `padding: 0 max(calc((100vw - 900px) / 2), 16px)` | Adds horizontal padding so inner content aligns with the 900px content area, with 16px minimum on small screens |
