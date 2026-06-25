# Connections Module

> **Source Files**:
> [FriendsList.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/FriendsList.jsx) ·
> [index.css L1371–1503](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L1371-L1503) ·
> [index.css L412–514](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L412-L514) (legacy) ·
> [index.css L262–283](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L262-L283) (back link)

---

## Table of Contents

- [1. Feature Overview](#1-feature-overview)
- [2. FriendsList Component](#2-friendslist-component)
- [3. Connection Card Anatomy](#3-connection-card-anatomy)
- [4. Bio Truncation Logic](#4-bio-truncation-logic)
- [5. Connection Card Grid Layout](#5-connection-card-grid-layout)
- [6. Data Model & Card Bindings](#6-data-model--card-bindings)
- [7. Navigation Flows](#7-navigation-flows)
- [8. Rendered DOM Structure](#8-rendered-dom-structure)
- [9. CSS Architecture & Style Reference](#9-css-architecture--style-reference)
- [10. Legacy List Styles](#10-legacy-list-styles)
- [11. Responsive Behavior](#11-responsive-behavior)
- [12. Theme Skin Variations](#12-theme-skin-variations)

---

## 1. Feature Overview

The Connections Module presents all available friends in a **responsive card grid**. Each card shows a friend's avatar, demographics, occupation, location, a truncated bio, and dual action buttons for viewing the profile or starting a chat.

### Route

| Path | Component | Props Received |
|---|---|---|
| `/friends` | `<FriendsList>` | `friends` (full array from `App.jsx`) |

### Key Characteristics

| Characteristic | Detail |
|---|---|
| **Layout** | Auto-fill responsive grid (`minmax(280px, 1fr)`) |
| **Cards** | One card per friend, centered vertical layout |
| **Bio display** | Truncated to 90 characters with ellipsis |
| **Actions per card** | "View Profile" → `/friend/:id` · "Chat" → `/friend/chat/:id` |
| **Back navigation** | "← Home" → `/` |
| **Data iteration** | `friends.map()` — renders all friends (no pagination, filtering, or sorting) |

---

## 2. FriendsList Component

**Source**: [FriendsList.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/FriendsList.jsx) (50 lines)

### Component Signature

```jsx
export default function FriendsList({ friends })
```

### Props

| Prop | Type | Required | Source | Purpose |
|---|---|---|---|---|
| `friends` | `object[]` | Yes | `App.jsx` const | Full array of friend objects to render as connection cards |

### Internal State

This component is **stateless** — no `useState`, `useEffect`, or `useRef`.

### Hooks Consumed

| Hook | Import Source | Return Value Used | Purpose |
|---|---|---|---|
| `useNavigate()` | `react-router-dom` | `nav` function | Programmatic navigation from card action buttons |

### Imports

| Import | Source | Purpose |
|---|---|---|
| `Link` | `react-router-dom` | Back link to home page |
| `useNavigate` | `react-router-dom` | Button-based navigation to profile and chat |

### Lifecycle Behavior

None — this is a purely **render-only** component with no side effects.

### User Interactions

| Interaction | Element | Handler | Result |
|---|---|---|---|
| Click "← Home" | `.back` `<Link>` | React Router `<Link to="/">` | Navigates to `/` (Dashboard) |
| Click "View Profile" | `.view-profile-btn` `<button>` | `onClick={() => nav(`/friend/${fr.id}`)}` | Navigates to `/friend/:id` |
| Click "Chat" | `.chat-btn` `<button>` | `onClick={() => nav(`/friend/chat/${fr.id}`)}` | Navigates to `/friend/chat/:id` |
| Hover on card | `.connection-card` | CSS `:hover` pseudo-class | Card lifts (`translateY(-4px)`) + shadow elevates to `--shadow-premium` |

---

## 3. Connection Card Anatomy

Each connection card displays a friend's key information in a vertically-centered layout.

**Source**: [FriendsList.jsx L14–45](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/FriendsList.jsx#L14-L45)

### Card Visual Layout

```
┌─────────────────────────────────┐
│                                 │
│        ┌─────────────┐          │
│        │             │          │
│        │   Avatar    │          │  ← .connection-pic (120×120px circle)
│        │             │          │
│        └─────────────┘          │
│                                 │
│        Rahul Sharma             │  ← .connection-name (serif, 1.4rem)
│                                 │
│      29 YRS • MALE              │  ← .connection-meta (uppercase, gold)
│                                 │
│  Product Manager at Innovate    │  ← .connection-detail.occupation (bold, rose)
│                                 │
│       Mumbai, Maharashtra       │  ← .connection-detail.location (secondary text)
│                                 │
│  "Let's Connect and Grow        │  ← .connection-bio (italic, truncated)
│   Together. Passionate ab..."   │
│                                 │
│  ┌──────────────┐ ┌──────────┐  │
│  │ View Profile │ │   Chat   │  │  ← .connection-actions (2 buttons)
│  └──────────────┘ └──────────┘  │
│                                 │
└─────────────────────────────────┘
```

### Card Data Bindings

| UI Element | Class | Data Source | Example Value |
|---|---|---|---|
| Avatar | `.connection-pic` | `fr.profile_pic` | External image URL |
| Avatar alt text | `alt` attribute | `fr.personalInfo?.name` | `"Rahul Sharma"` |
| Name | `.connection-name` | `fr.personalInfo?.name` | `"Rahul Sharma"` |
| Meta line | `.connection-meta` | `fr.personalInfo?.age`, `fr.personalInfo?.gender` | `"29 yrs • Male"` |
| Occupation | `.connection-detail.occupation` | `fr.occupation?.jobTitle`, `fr.occupation?.company` | `"Product Manager at Innovate Corp"` |
| Location | `.connection-detail.location` | `fr.location?.city`, `fr.location?.state` | `"Mumbai, Maharashtra"` |
| Bio excerpt | `.connection-bio` | `fr.about` (truncated) | `"Let's Connect and Grow..."` |
| View Profile target | — | `fr.id` | `/friend/1` |
| Chat target | — | `fr.id` | `/friend/chat/1` |

---

## 4. Bio Truncation Logic

**Source**: [FriendsList.jsx L34](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/FriendsList.jsx#L34)

### Implementation

```jsx
{fr.about && fr.about.length > 90
    ? `"${fr.about.substring(0, 90)}..."`
    : `"${fr.about}"`}
```

### Logic Breakdown

```mermaid
graph TD
    Input["fr.about"]
    Check1{{"fr.about is truthy?"}}
    Check2{{"fr.about.length > 90?"}}
    Truncate["Output: \"first 90 chars...\""]
    Full["Output: \"full text\""]
    Empty["Output: (nothing rendered)"]

    Input --> Check1
    Check1 -->|"falsy"| Empty
    Check1 -->|"truthy"| Check2
    Check2 -->|"Yes"| Truncate
    Check2 -->|"No"| Full
```

### Truncation Examples

| Friend | About Text (length) | Displayed As |
|---|---|---|
| Rahul Sharma | "Let's Connect and Grow Together. Passionate about reading and personal growth." (79 chars) | `"Let's Connect and Grow Together. Passionate about reading and personal growth."` ← full text |
| Priya Reddy | "Coffee, Code, Repeat. Love exploring remote places and working from cafes." (75 chars) | `"Coffee, Code, Repeat. Love exploring remote places and working from cafes."` ← full text |
| Arjun Verma | "Just Another Human On The Internet. Enjoys deep conversations and good music." (78 chars) | `"Just Another Human On The Internet. Enjoys deep conversations and good music."` ← full text |
| Sneha Patel | "Sharing My Journey Through Life. Believer in minimal living and yoga practitioner." (82 chars) | `"Sharing My Journey Through Life. Believer in minimal living and yoga practitioner."` ← full text |
| Vikram Singh | "Making Memories & Meaningful Connections. Love road trips and acoustic guitar." (78 chars) | `"Making Memories & Meaningful Connections. Love road trips and acoustic guitar."` ← full text |

> **Note**: With the current dataset, all bios are under 90 characters — truncation would only activate for longer bios added in the future.

### Design Details

- The text is wrapped in **literal quotation marks** (`"..."`) regardless of truncation
- Truncation uses `substring(0, 90)` + `...` (three dots, not an ellipsis character)
- The guard `fr.about &&` prevents errors when `about` is `undefined` or `null`

---

## 5. Connection Card Grid Layout

**Source**: [index.css L1376–1382](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L1376-L1382)

### Grid Configuration

```css
.connections-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: var(--spacing-md);
    width: 100%;
    margin-top: var(--spacing-md);
}
```

| Property | Value | Purpose |
|---|---|---|
| `display` | `grid` | CSS Grid layout |
| `grid-template-columns` | `repeat(auto-fill, minmax(280px, 1fr))` | Auto-fill columns with minimum 280px width |
| `gap` | `var(--spacing-md)` (24px) | Card spacing |
| `margin-top` | `var(--spacing-md)` (24px) | Space below page heading |

### Column Count at Various Viewports

| Container Width | Columns | Cards Per Row | Layout |
|---|---|---|---|
| ≥ 868px | 3 | 3 | `280px × 3 + 24px × 2 = 888px` |
| 584–867px | 2 | 2 | `280px × 2 + 24px × 1 = 584px` |
| < 584px | 1 | 1 | Full width |

> **Note**: The container width is constrained by `#root { max-width: 900px }`, so the practical maximum is 3 columns.

### Auto-Fill Behavior Diagram

```
3 columns (> 868px container):
┌──────────┐  ┌──────────┐  ┌──────────┐
│  Card 1  │  │  Card 2  │  │  Card 3  │
└──────────┘  └──────────┘  └──────────┘
┌──────────┐  ┌──────────┐
│  Card 4  │  │  Card 5  │
└──────────┘  └──────────┘

2 columns (584–867px container):
┌──────────────┐  ┌──────────────┐
│    Card 1    │  │    Card 2    │
└──────────────┘  └──────────────┘
┌──────────────┐  ┌──────────────┐
│    Card 3    │  │    Card 4    │
└──────────────┘  └──────────────┘
┌──────────────┐
│    Card 5    │
└──────────────┘

1 column (< 584px container):
┌──────────────────────────────┐
│           Card 1             │
└──────────────────────────────┘
┌──────────────────────────────┐
│           Card 2             │
└──────────────────────────────┘
...
```

---

## 6. Data Model & Card Bindings

### Friend Object Properties Used

| Property | Accessor | Used For | Display Format |
|---|---|---|---|
| `id` | `fr.id` | Card `key` + navigation params | Not displayed |
| `profile_pic` | `fr.profile_pic` | Avatar image `src` | 120×120px circle |
| `personalInfo.name` | `fr.personalInfo?.name` | Card heading + avatar alt | `"Rahul Sharma"` |
| `personalInfo.age` | `fr.personalInfo?.age` | Meta line | `"29 yrs"` |
| `personalInfo.gender` | `fr.personalInfo?.gender` | Meta line | `"Male"` |
| `occupation.jobTitle` | `fr.occupation?.jobTitle` | Occupation detail | `"Product Manager"` |
| `occupation.company` | `fr.occupation?.company` | Occupation detail | `"at Innovate Corp"` |
| `location.city` | `fr.location?.city` | Location detail | `"Mumbai"` |
| `location.state` | `fr.location?.state` | Location detail | `", Maharashtra"` |
| `about` | `fr.about` | Bio excerpt | Truncated at 90 chars |

### Properties NOT Used

| Property | Reason |
|---|---|
| `personalInfo.dob` | Too detailed for card summary |
| `location.country` | Not needed for domestic context |
| `gallery` | No image gallery preview in cards |
| `lifestyle.*` | Too detailed for card summary |
| `interests` | No tag display in cards |

### Complete Card Rendering Template

```jsx
<div className="connection-card" key={fr.id}>
    <div className="connection-pic-wrapper">
        <img className="connection-pic"
             src={fr.profile_pic}
             alt={fr.personalInfo?.name} />
    </div>

    <h3 className="connection-name">{fr.personalInfo?.name}</h3>

    <div className="connection-meta">
        {fr.personalInfo?.age} yrs • {fr.personalInfo?.gender}
    </div>

    <div className="connection-detail occupation">
        {fr.occupation?.jobTitle} at {fr.occupation?.company}
    </div>

    <div className="connection-detail location">
        {fr.location?.city}, {fr.location?.state}
    </div>

    <p className="connection-bio">
        {/* truncation logic */}
    </p>

    <div className="connection-actions">
        <button className="view-profile-btn"
                onClick={() => nav(`/friend/${fr.id}`)}>
            View Profile
        </button>
        <button className="chat-btn"
                onClick={() => nav(`/friend/chat/${fr.id}`)}>
            Chat
        </button>
    </div>
</div>
```

---

## 7. Navigation Flows

### Outgoing Navigation

```mermaid
graph LR
    Friends["/friends<br/>(FriendsList)"]

    Friends -->|"← Home link"| Home["/ (Dashboard)"]
    Friends -->|"View Profile btn<br/>(per card)"| FriendProfile["/friend/:id"]
    Friends -->|"Chat btn<br/>(per card)"| Chat["/friend/chat/:id"]
```

### Incoming Navigation

| Source Page | Element | Navigation Method |
|---|---|---|
| Dashboard | "💖 Connections" quick nav link | `<Link to="/friends">` |
| Dashboard | Header "Connections" nav link | `<Link to="/friends">` |
| FriendProfile | "← Friends" back link | `<Link to="/friends">` |
| ChatPage | "← " back button | `onClick={() => nav("/friends")}` |
| Header | "Connections" nav link (desktop & mobile) | `<Link to="/friends">` |

### Full Navigation Context

```mermaid
graph TD
    Header["Header Nav<br/>'Connections' link"]
    Dashboard["/ (Dashboard)<br/>Quick nav + header"]
    FriendProfile["/friend/:id<br/>'← Friends' back link"]
    ChatPage["/friend/chat/:id<br/>'←' back button"]

    Header --> Friends["/friends<br/>FriendsList"]
    Dashboard --> Friends
    FriendProfile --> Friends
    ChatPage --> Friends

    Friends -->|"View Profile (card)"| FP2["/friend/:id"]
    Friends -->|"Chat (card)"| CP2["/friend/chat/:id"]
    Friends -->|"← Home"| D2["/ (Dashboard)"]
```

### Navigation Method Choices

| Element | Method | Reason |
|---|---|---|
| "← Home" back link | `<Link to="/">` | Static destination, semantic anchor |
| "View Profile" button | `useNavigate()` | Dynamic destination from `fr.id`, button element |
| "Chat" button | `useNavigate()` | Dynamic destination from `fr.id`, button element |

---

## 8. Rendered DOM Structure

```
<div class="connections-container">
│
├── <a class="back" href="/">← Home</a>
│
├── <h1>My Connections</h1>
│
└── <div class="connections-grid">                    ← Auto-fill CSS Grid
    │
    ├── <div class="connection-card" key="1">         ← Card for Rahul Sharma
    │   ├── <div class="connection-pic-wrapper">
    │   │   └── <img class="connection-pic" alt="Rahul Sharma" />
    │   ├── <h3 class="connection-name">Rahul Sharma</h3>
    │   ├── <div class="connection-meta">29 yrs • Male</div>
    │   ├── <div class="connection-detail occupation">Product Manager at Innovate Corp</div>
    │   ├── <div class="connection-detail location">Mumbai, Maharashtra</div>
    │   ├── <p class="connection-bio">"Let's Connect and Grow Together..."</p>
    │   └── <div class="connection-actions">
    │       ├── <button class="view-profile-btn">View Profile</button>
    │       └── <button class="chat-btn">Chat</button>
    │
    ├── <div class="connection-card" key="2">         ← Card for Priya Reddy
    │   └── ...
    │
    ├── <div class="connection-card" key="3">         ← Card for Arjun Verma
    │   └── ...
    │
    ├── <div class="connection-card" key="4">         ← Card for Sneha Patel
    │   └── ...
    │
    └── <div class="connection-card" key="5">         ← Card for Vikram Singh
        └── ...
```

---

## 9. CSS Architecture & Style Reference

### File Locations

| CSS Section | File | Lines | Content |
|---|---|---|---|
| Page container | `index.css` | L1371–1374 | `.connections-container` (shared with Dashboard) |
| Grid layout | `index.css` | L1376–1382 | `.connections-grid` |
| Card styles | `index.css` | L1384–1503 | `.connection-card`, avatar, name, meta, details, bio, actions, buttons |
| Back link | `index.css` | L262–283 | `.back` link styling |
| Legacy list | `index.css` | L412–514 | `.list-container`, `.list-item`, `.friend-pic`, `.buttons` (unused) |

### Complete Class Reference

#### Page Container (L1371–1374)

| Class | Property | Value |
|---|---|---|
| `.connections-container` | `width` | `100%` |

#### Grid Layout (L1376–1382)

| Class | Property | Value |
|---|---|---|
| `.connections-grid` | `display` | `grid` |
| | `grid-template-columns` | `repeat(auto-fill, minmax(280px, 1fr))` |
| | `gap` | `var(--spacing-md)` |

#### Connection Card (L1384–1401)

| Class | Property | Value |
|---|---|---|
| `.connection-card` | `background-color` | `var(--bg-card)` |
| | `border-radius` | `var(--radius-lg)` |
| | `padding` | `var(--spacing-md)` |
| | `box-shadow` | `var(--shadow-soft)` |
| | `border` | `1px solid var(--border-light)` |
| | `display` | `flex` |
| | `flex-direction` | `column` |
| | `align-items` | `center` |
| | `text-align` | `center` |
| | `transition` | `all 0.3s ease` |
| | `overflow` | `hidden` |
| `.connection-card:hover` | `box-shadow` | `var(--shadow-premium)` |
| | `transform` | `translateY(-4px)` |

#### Avatar (L1404–1418)

| Class | Property | Value |
|---|---|---|
| `.connection-pic-wrapper` | `position` | `relative` |
| | `width`, `height` | `120px` |
| | `margin-bottom` | `var(--spacing-sm)` |
| `.connection-pic` | `width`, `height` | `100%` |
| | `border-radius` | `var(--radius-full)` |
| | `object-fit` | `cover` |
| | `border` | `3px solid var(--accent-gold)` |
| | `box-shadow` | `var(--shadow-soft)` |

#### Name (L1420–1425)

| Class | Property | Value |
|---|---|---|
| `.connection-name` | `font-family` | `var(--font-serif)` |
| | `font-size` | `1.4rem` |
| | `color` | `var(--secondary-burgundy)` |

#### Meta Line (L1427–1434)

| Class | Property | Value |
|---|---|---|
| `.connection-meta` | `font-size` | `0.85rem` |
| | `color` | `var(--accent-gold-hover)` |
| | `font-weight` | `600` |
| | `text-transform` | `uppercase` |
| | `letter-spacing` | `0.5px` |

#### Detail Lines (L1436–1451)

| Class | Property | Value |
|---|---|---|
| `.connection-detail` | `font-size` | `0.9rem` |
| | `color` | `var(--text-primary)` |
| `.connection-detail.occupation` | `font-weight` | `600` |
| | `color` | `var(--primary-rose)` |
| `.connection-detail.location` | `color` | `var(--text-secondary)` |
| | `font-size` | `0.85rem` |

#### Bio Excerpt (L1453–1463)

| Class | Property | Value |
|---|---|---|
| `.connection-bio` | `font-family` | `var(--font-sans)` |
| | `font-size` | `0.9rem` |
| | `color` | `var(--text-secondary)` |
| | `line-height` | `1.5` |
| | `font-style` | `italic` |
| | `flex-grow` | `1` |
| | `text-align` | `center` |

#### Action Buttons (L1465–1503)

| Class | Property | Value |
|---|---|---|
| `.connection-actions` | `display` | `flex` |
| | `gap` | `var(--spacing-xs)` |
| | `width` | `100%` |
| | `justify-content` | `center` |
| `.connection-actions button` | `flex` | `1` (equal width) |
| | `padding` | `8px 16px` |
| | `border-radius` | `var(--radius-full)` |
| | `font-weight` | `600` |
| | `font-size` | `0.85rem` |
| `.view-profile-btn` | `background` | `var(--accent-gold-light)` |
| | `color` | `var(--accent-gold-hover)` |
| | `border` | `1px solid var(--accent-gold)` |
| `.view-profile-btn:hover` | `background` | `var(--accent-gold)` |
| | `color` | `var(--text-light)` |
| `.chat-btn` | `background` | `var(--primary-rose)` |
| | `color` | `var(--text-light)` |
| | `border` | `none` |
| `.chat-btn:hover` | `background` | `var(--primary-rose-hover)` |
| | `transform` | `translateY(-1px)` |

---

## 10. Legacy List Styles

**Source**: [index.css L412–514](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L412-L514)

> **Status**: ⚠️ **Unused / Superseded**. These styles were part of an older list-based friends view that has been replaced by the current card grid. The CSS remains in `index.css` but the corresponding JSX (`.list-container`, `.list-item`, `.friend-pic`, `.fr-info`, `.buttons`) is no longer rendered.

### Legacy Classes

| Class | Lines | Purpose (Historical) |
|---|---|---|
| `.list-container` | L413–416 | Full-width container with auto centering |
| `.list-container h1` | L418–422 | Burgundy left-aligned heading |
| `.list-item` | L424–435 | Horizontal flex row card (avatar + info + buttons) |
| `.list-item:hover` | L437–441 | `translateY(-3px)` lift + premium shadow |
| `.friend-pic` | L443–451 | 110×110px circular avatar with gold border |
| `.fr-info` | L453–458 | Flex column for name + headline |
| `.fr-name` | L460–466 | Serif heading, burgundy color |
| `.fr-headline` | L468–474 | Sans-serif italic subtext, secondary color |
| `.buttons` | L476–480 | Horizontal button group |
| `.buttons button` | L482–491 | Pill-shaped buttons, 0.85rem, bold |
| `.buttons button:first-child` | L493–496 | Rose-light bg, rose text (View Profile) |
| `.buttons button:last-child` | L505–508 | Burgundy bg, white text (Chat) |

### Legacy vs Current Comparison

| Aspect | Legacy (`.list-item`) | Current (`.connection-card`) |
|---|---|---|
| **Layout** | Horizontal row (avatar left, info center, buttons right) | Vertical column (avatar top, info middle, buttons bottom) |
| **Grid** | None — stacked list | `repeat(auto-fill, minmax(280px, 1fr))` responsive grid |
| **Avatar size** | 110×110px | 120×120px |
| **Info shown** | Name + headline only | Name + age/gender + occupation + location + bio |
| **Bio display** | Not shown | Truncated with quotation marks |
| **Button style** | Rose light + burgundy solid | Gold outline + rose solid |
| **Hover effect** | `translateY(-3px)` | `translateY(-4px)` |

---

## 11. Responsive Behavior

### Grid Responsive Behavior

The connections grid uses `auto-fill` with `minmax(280px, 1fr)`, which inherently provides responsive behavior **without media queries**. The column count adjusts automatically based on available container width.

| Container Width | Approximate Viewport | Columns |
|---|---|---|
| > 868px | Desktop (within 900px `#root`) | 3 |
| 584–867px | Tablet / narrow desktop | 2 |
| < 584px | Mobile | 1 |

### Media Query Effects (from global responsive block)

**Source**: [index.css L1792–1795](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L1792-L1795)

At `≤ 768px`:

| Change | Effect |
|---|---|
| `body { padding: var(--spacing-sm) }` | Reduces page padding from 24px to 16px |

> **Note**: The connections grid itself has no explicit `@media` query — its responsiveness is entirely handled by CSS Grid's `auto-fill` + `minmax()`.

### Card Overflow Handling

| Property | Value | Purpose |
|---|---|---|
| `overflow` | `hidden` | Prevents card content from overflowing rounded borders |
| `.connection-bio flex-grow` | `1` | Bio area expands to fill available space, pushing buttons to bottom |

---

## 12. Theme Skin Variations

### Connection Card Per-Theme

| Theme | Card Background | Border | Shadow | Hover Border |
|---|---|---|---|---|
| **Base** | `var(--bg-card)` | `1px solid var(--border-light)` | `var(--shadow-soft)` → `var(--shadow-premium)` on hover | N/A |
| **Modern** | `rgba(15,23,42,0.65)` + blur | `1px solid rgba(59,130,246,0.12)` | Blue neon glow | `rgba(59,130,246,0.25)` |
| **Professional** | `#FFFFFF` | `1px solid #E2E8F0` | Subtle ring shadow | N/A |
| **Traditional** | `#FFFFFF` | `1.5px solid var(--border-light)` | Premium warm shadow | `var(--accent-gold)` |

### Avatar Per-Theme

| Theme | Border Color | Shadow |
|---|---|---|
| **Base** | `var(--accent-gold)` | `var(--shadow-soft)` |
| **Modern** | `rgba(59,130,246,0.3)` | Blue neon glow |
| **Professional** | `#E2E8F0` | `var(--shadow-soft)` |
| **Traditional** | `var(--border-light)` | `var(--shadow-soft)` |

### View Profile Button Per-Theme

| Theme | Background | Border | Color | Hover |
|---|---|---|---|---|
| **Base** | `var(--accent-gold-light)` | `1px solid var(--accent-gold)` | `var(--accent-gold-hover)` | Gold bg, white text |
| **Modern** | `rgba(59,130,246,0.1)` | Neon blue border | Blue text | Gradient blue→pink bg |
| **Professional** | `#FFFFFF` | `1px solid #CBD5E1` | Slate text | `var(--primary-rose-light)` bg, navy border |
| **Traditional** | `#FFFFFF` | `1px solid var(--border-light)` | Secondary text | Rose-light bg, rose border |

### Chat Button Per-Theme

| Theme | Background | Hover |
|---|---|---|
| **Base** | `var(--primary-rose)` | `var(--primary-rose-hover)` |
| **Modern** | Gradient `linear-gradient(135deg, #3B82F6, #EC4899)` | Darker gradient |
| **Professional** | `var(--primary-rose)` (navy) | `var(--primary-rose-hover)` |
| **Traditional** | `var(--primary-rose)` (rose) | `var(--primary-rose-hover)` |

### Connection Name Per-Theme

| Theme | Font | Color |
|---|---|---|
| **Base** | `var(--font-serif)` | `var(--secondary-burgundy)` |
| **Modern** | Sans-serif (Outfit) | `#F0F0FF` (lavender) |
| **Professional** | Sans-serif (Inter) | `#475569` (slate) |
| **Traditional** | Serif (Playfair Display) | `#5C1D24` (burgundy) |
