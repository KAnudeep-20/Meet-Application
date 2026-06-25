# Design System

> **Source Files**:
> [MeetLogo.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/assets/MeetLogo.jsx) ·
> [index.css](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css) (L1-411, L603-616, L735-742, L844-853, L2248-2252)

---

## Table of Contents

- [1. Design System Overview](#1-design-system-overview)
- [2. Color Palette & Theming Strategy](#2-color-palette--theming-strategy)
- [3. Typography Hierarchy](#3-typography-hierarchy)
- [4. Layout Spacing & Spacers](#4-layout-spacing--spacers)
- [5. Elevation Shadows & Border Radii](#5-elevation-shadows--border-radii)
- [6. Atomic UI Component Elements](#6-atomic-ui-component-elements)
  - [6.1 Standard Action Buttons](#61-standard-action-buttons)
  - [6.2 Navigation & "Go Back" Anchors](#62-navigation--go-back-anchors)
  - [6.3 Interest Tags / Pills](#63-interest-tags--pills)
  - [6.4 Custom Webkit Scrollbars](#64-custom-webkit-scrollbars)
  - [6.5 Dynamic Status Indicators](#65-dynamic-status-indicators)
- [7. SVG Brand Logo Component](#7-svg-brand-logo-component)
- [8. Responsiveness Rules & Flex/Grid Adaptations](#8-responsiveness-rules--flexgrid-adaptations)
- [9. Keyframe Animations Library](#9-keyframe-animations-library)

---

## 1. Design System Overview

The Meet application uses a token-driven Design System built using standard CSS custom properties. It maps primitive tokens (colors, font families, shadows, border radii) to interactive components. By altering these tokens at the `:root` level, developers can switch themes (Modern, Professional, and Traditional) without modifying markup.

---

## 2. Color Palette & Theming Strategy

The design system declares design tokens divided into three main colors (Primary, Secondary, Accent), canvas backgrounds, text scales, and border separators.

### Design Tokens Palette Reference

| Token Name | CSS Custom Property | Default Hex Value (Traditional) | Intended Design Purpose |
|---|---|---|---|
| **Bg Canvas** | `--bg-warm-ivory` | `#FDFBF8` | Page background canvas color |
| **Bg Card Surface** | `--bg-card` | `#FFFFFF` | Core card container surface background |
| **Primary** | `--primary-rose` | `#C85C6F` | Focus buttons, borders, highlights |
| **Primary Tint** | `--primary-rose-light` | `#FBF0F2` | Subtle backgrounds for highlights, hover state fills |
| **Primary Hover** | `--primary-rose-hover` | `#B54F61` | Pressed state or hover fill for buttons |
| **Secondary** | `--secondary-burgundy` | `#5C1D24` | Typography headers, dark action cards |
| **Secondary Tint** | `--secondary-burgundy-light` | `#F5EAEB` | Faint secondary colors |
| **Secondary Hover** | `--secondary-burgundy-hover`| `#4C171D` | Pressed state or hover fill for headers |
| **Accent** | `--accent-gold` | `#D6A85C` | Badges, underlines, indicators |
| **Accent Tint** | `--accent-gold-light` | `#FAF5E8` | Light background for decorative labels |
| **Accent Hover** | `--accent-gold-hover` | `#BC934E` | Click transitions for accents |
| **Text Main** | `--text-primary` | `#332B2B` | Standard readable content body copy |
| **Text Secondary** | `--text-secondary` | `#7A6C6C` | Muted subtitles and labels |
| **Text Light Contrast**| `--text-light` | `#FFFFFF` | Text overlaid on dark brand backgrounds |
| **Divider** | `--border-light` | `#F3ECE2` | Separator lines, inputs, borders |

---

## 3. Typography Hierarchy Hierarchy

The system defines two main typography families: serif for editorial headings, and sans-serif for high-readability body text and input forms.

### Typography Tokens

```css
--font-serif: 'Playfair Display', Georgia, serif;
--font-sans: 'Outfit', 'Inter', -apple-system, sans-serif;
```

### Typeface Styles Specs

| Selector / Class | Font Family | Size | Weight | Line Height | Case / Style |
|---|---|---|---|---|---|
| **App Title (`h1`)** | Serif | `2.2rem` | `700` | Standard | Centered |
| **Card Header (`h2`)** | Serif | `1.8rem` | `600` | Standard | Bold |
| **Section Header (`h3`)** | Serif | `1.3rem` | `600` / `700` | Standard | Left-aligned |
| **Body Content (`body`)** | Sans-Serif | `1rem` | `400` / `500` | Standard | Normal |
| **Muted Labels (`.headline`)**| Sans-Serif | `1rem` | `400` | Standard | Italic |
| **Metadata Labels** | Sans-Serif | `0.75rem` | `500` / `600` | Standard | Uppercase |
| **Buttons & Fills** | Sans-Serif | `0.95rem` | `600` | Standard | Bold |

---

## 4. Layout Spacing & Spacers

Layout spacing uses a five-tier pixel scale configured as static CSS properties. These variables define margins, paddings, and column gutters.

```css
--spacing-xs: 8px;   /* Tiny elements (status indicators, icon gaps) */
--spacing-sm: 16px;  /* Insets (list padding, field margins) */
--spacing-md: 24px;  /* Section paddings (card gutters, layout margins) */
--spacing-lg: 40px;  /* Outer content margins (form padding, hero spacing) */
--spacing-xl: 64px;  /* Global sections (hero margin to page bases) */
```

---

## 5. Elevation Shadows & Border Radii

Elevation states are represented through box-shadow tiers that create visual depth, paired with a set of rounded border radii.

### Box Shadow Elevation Tiers

- **Level 1 (Resting / Soft Elevation)**: `--shadow-soft`
  - *Definition*: `0 10px 30px rgba(92, 29, 36, 0.04), 0 2px 10px rgba(92, 29, 36, 0.02)`
  - *Applied to*: Cards, pills, thumbnail containers, switcher buttons.
- **Level 2 (Active Elevation)**: `--shadow-premium`
  - *Definition*: `0 20px 45px rgba(92, 29, 36, 0.08), 0 4px 15px rgba(92, 29, 36, 0.03)`
  - *Applied to*: Hero blocks, details blocks, dropdown panels, edit cards.
- **Level 3 (Hover State / Focus)**: `--shadow-hover`
  - *Definition*: `0 30px 60px rgba(92, 29, 36, 0.12), 0 8px 25px rgba(92, 29, 36, 0.05)`
  - *Applied to*: Profile card hover, CTA button hover transitions.

### Border Radius Tiers

- **Large Radius (`--radius-lg`)**: `24px` — Cards, profiles, chat frames, outer containers.
- **Medium Radius (`--radius-md`)**: `20px` — Dynamic lists, grid items, dashboard sub-panels.
- **Small Radius (`--radius-sm`)**: `12px` — Text inputs, select dropdowns, textareas, gallery blocks.
- **Full Radius (`--radius-full`)**: `9999px` — Buttons, circular avatars, badge elements, search inputs.

---

## 6. Atomic UI Component Elements

### 6.1 Standard Action Buttons

The design system uses several button variations to guide user actions:

```
[ Primary CTA ] -> Pink background, scale lift on hover
[ Secondary CTA ] -> Burgundy background, outline frame, hover shift
[ Back Anchor ] -> Soft pink link text, hover moves link icon to the left
```

#### Primary submit CTA (e.g. Save Profile `#b1`)
- **Base Class**: `#b1` (L390–404)
- **Normal State**: `background-color: var(--primary-rose); color: var(--text-light); border-radius: var(--radius-full); box-shadow: var(--shadow-soft);`
- **Hover State**: `background-color: var(--primary-rose-hover); transform: translateY(-2px); box-shadow: var(--shadow-premium);`

#### Option CTA (e.g. Add List elements `.add-btn`)
- **Base Class**: `.add-btn` (L1342–1357)
- **Normal State**: `background-color: var(--secondary-burgundy); color: var(--text-light); border-radius: var(--radius-sm); height: 44px;`
- **Hover State**: `background-color: var(--secondary-burgundy-hover);`

---

### 6.2 Navigation & "Go Back" Anchors

Navigation anchors link page states together.

#### Main Back Link
- **Selector**: `.back` (L282–300)
- **Properties**: `display: inline-flex; align-items: center; text-decoration: none; color: var(--text-secondary); font-family: var(--font-sans); font-weight: 500; font-size: 0.9rem; transition: all 0.2s ease;`
- **Hover behavior**: `color: var(--primary-rose); transform: translateX(-3px);`

#### Chat View Back Pill Button
- **Selector**: `.chat-back-btn` (L542–561)
- **Properties**: `display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: var(--radius-full); background-color: var(--primary-rose-light); color: var(--primary-rose); transition: all 0.3s ease;`
- **Hover behavior**: `background-color: var(--primary-rose); color: var(--text-light); transform: translateX(-2px);`

---

### 6.3 Interest Tags / Pills

Used to display dynamic lists of interests.

- **Selector**: `.interest-pill` (L1142–1165)
- **Base Style**: `background: var(--primary-rose-light); color: var(--primary-rose); border-radius: var(--radius-full); padding: 6px 14px; font-size: 0.85rem; font-weight: 600; border: 1px solid rgba(200, 92, 111, 0.1);`
- **Interactive Shift**: `transform: translateY(-1px); background: var(--primary-rose); color: var(--text-light);`

---

### 6.4 Custom Webkit Scrollbars

To maintain visual styling across browsers, scrollable lists (like chat logs) employ custom WebKit scrollbars.

- **Scrollbar Container Width**: `6px` (`::-webkit-scrollbar`)
- **Scrollbar Track**: Transparent background (`::-webkit-scrollbar-track`)
- **Scrollbar Handle (Resting)**: `background-color: rgba(92, 29, 36, 0.1); border-radius: var(--radius-full);` (`::-webkit-scrollbar-thumb`)
- **Scrollbar Handle (Hover)**: `background-color: rgba(92, 29, 36, 0.2);` (`::-webkit-scrollbar-thumb:hover`)

---

### 6.5 Dynamic Status Indicators

The status dot is absolute-positioned in the avatar badge, displaying the connection's connection status.

```css
.status-dot {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 10px;
  height: 10px;
  border-radius: var(--radius-full);
  background-color: #4CAF50;
  border: 2px solid var(--bg-card);
}
```

It is accompanied by a pulse animation:

```css
.status-dot.online {
  box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2);
  animation: pulse-dot 1.8s infinite;
}
```

---

## 7. SVG Brand Logo Component

The brand logo is rendered by `MeetLogo.jsx`, a reusable vector component. It uses SVG masks to create intersecting circular lines that change colors programmatically based on the active theme.

**Source**: [MeetLogo.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/assets/MeetLogo.jsx)

```
       LEFT RING                      RIGHT RING
 ┌───────────────────┐          ┌───────────────────┐
 │                   │          │                   │
 │     [var(--logo-left)]       │     [var(--logo-right)]
 │                   │          │                   │
 └─────────┬─────────┘          └─────────┬─────────┘
           │                              │
           │      OVERLAP INTERSECTION    │
           └──────────────┬───────────────┘
                          │
                          ▼
                [var(--logo-blend)]
```

### Mask Configuration

The component declares two masks (`#meet-mask-left`, `#meet-mask-right`) and a clip path (`#meet-clip-overlap`) inside `<defs>`:

- **Left Mask**: A white rectangle with a black circle centered over the right ring coordinates (`cx="72"`). This cuts out the right circle segment from the left circle.
- **Right Mask**: A white rectangle with a black circle centered over the left ring coordinates (`cx="48"`). This cuts out the left circle segment from the right circle.
- **Overlap Clip**: A circle overlapping the intersection coordinates. This isolates the middle overlap area, applying `--logo-blend` to create a visual intersection.

---

## 8. Responsiveness Rules & Flex/Grid Adaptations

Media queries handle responsiveness under the `768px` tablet/mobile threshold:

- **Desktop Layouts**: Cards use CSS Grid layouts (e.g., `.profile-layout` as `320px 1fr`, `.dashboard-layout` as `1fr 1fr`).
- **Mobile Stack**: Columns are reset to `1fr`, allowing layouts to stack vertically. Spacing between modules is reduced to `--spacing-sm` (16px) or `--spacing-md` (24px) for smaller viewports.

---

## 9. Keyframe Animations Library

The system uses custom keyframe animations to guide interactions and page changes.

### Animation Specifications

```css
/* 1. Status Dot Pulse */
@keyframes pulse-dot {
  0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(76, 175, 80, 0.5); }
  70% { transform: scale(1); box-shadow: 0 0 0 5px rgba(76, 175, 80, 0); }
  100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(76, 175, 80, 0); }
}

/* 2. Empty State Avatar Spin */
@keyframes spin-ring {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 3. Chat Bubble Popup */
@keyframes popIn {
  from { opacity: 0; transform: scale(0.95) translateY(5px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}

/* 4. Modern Submit Shifting Gradient (Injected via Modern Override) */
@keyframes gradientShift {
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
```
