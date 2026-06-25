# Discovery Dashboard

> **Source Files**:
> [Home.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/Home.jsx) ·
> [index.css L1371–1789](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L1371-L1789) ·
> [index.css L1791–1891](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L1791-L1891) (responsive)

---

## Table of Contents

- [1. Feature Overview](#1-feature-overview)
- [2. Home Component](#2-home-component)
- [3. Page Layout Architecture](#3-page-layout-architecture)
- [4. User Summary Card](#4-user-summary-card)
- [5. Quick Navigation Card](#5-quick-navigation-card)
- [6. Featured Connections Grid](#6-featured-connections-grid)
- [7. Suggested Matches List](#7-suggested-matches-list)
- [8. Data Model & Friend Slicing](#8-data-model--friend-slicing)
- [9. Navigation Flows](#9-navigation-flows)
- [10. CSS Architecture & Style Reference](#10-css-architecture--style-reference)
- [11. Responsive Behavior](#11-responsive-behavior)
- [12. Theme Skin Variations](#12-theme-skin-variations)

---

## 1. Feature Overview

The Discovery Dashboard is the application's **landing page** (route: `/`). It serves as the central hub for exploring connections, presenting a two-column layout with a user summary sidebar on the left and discovery content (featured connections + suggested matches) on the right.

### Capabilities

| Capability | Description |
|---|---|
| **User Summary** | Displays the logged-in user's avatar, name, and city/state with a "My Profile" CTA |
| **Quick Navigation** | Card with shortcut links to Discovery Home, My Profile, and Connections |
| **Featured Connections** | Responsive card grid showcasing the top 2 friends with avatar, name, job title, and "View Profile" button |
| **Suggested Matches** | Vertical list of remaining friends with avatar, name, age/location metadata, and dual "View" / "Chat" action buttons |

### Route

| Path | Component | Props Received |
|---|---|---|
| `/` | `<Home>` | `profile`, `friends` |

---

## 2. Home Component

**Source**: [Home.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/Home.jsx) (84 lines)

### Component Signature

```jsx
export default function Home({ profile, friends })
```

### Props

| Prop | Type | Required | Source | Purpose |
|---|---|---|---|---|
| `profile` | `object` | Yes | `App.jsx` state | User's own profile object (for user summary card) |
| `friends` | `array` | Yes | `App.jsx` const | Full array of friend objects (for featured + suggested sections) |

### Internal State

This component is **stateless** — no `useState`, `useEffect`, or `useRef`.

### Hooks Consumed

| Hook | Import Source | Return Value Used | Purpose |
|---|---|---|---|
| `useNavigate()` | `react-router-dom` | `nav` function | Programmatic navigation from button `onClick` handlers |

### Imports

| Import | Source | Purpose |
|---|---|---|
| `React` | `react` | JSX transformation |
| `Link` | `react-router-dom` | Declarative navigation for Quick Navigation links |
| `useNavigate` | `react-router-dom` | Programmatic navigation for button-based navigation |

### Local Variables

| Variable | Type | Derivation | Purpose |
|---|---|---|---|
| `nav` | `function` | `useNavigate()` | Shorthand reference for navigation function |
| `featuredFriends` | `array` | `friends.slice(0, 2)` | First 2 friends → rendered in Featured Connections grid |
| `suggestedFriends` | `array` | `friends.slice(2)` | Remaining friends (index 2+) → rendered in Suggested Matches list |

### Lifecycle Behavior

None — this is a purely **render-only** component with no side effects.

### User Interactions

| Interaction | Element | Handler | Result |
|---|---|---|---|
| Click "My Profile" button | `.view-profile-btn` in user card | `onClick={() => nav("/profile")}` | Navigates to `/profile` |
| Click "✨ Discovery Home" link | `.dashboard-nav-link` | React Router `<Link to="/">` | Navigates to `/` (current page) |
| Click "👤 My Profile" link | `.dashboard-nav-link` | React Router `<Link to="/profile">` | Navigates to `/profile` |
| Click "💖 Connections" link | `.dashboard-nav-link` | React Router `<Link to="/friends">` | Navigates to `/friends` |
| Click "View Profile" on featured card | `.action-btn` | `onClick={() => nav(`/friend/${friend.id}`)}` | Navigates to `/friend/:id` |
| Click "View" on suggested match | `.view-btn` | `onClick={() => nav(`/friend/${friend.id}`)}` | Navigates to `/friend/:id` |
| Click "Chat" on suggested match | `.chat-btn` | `onClick={() => nav(`/friend/chat/${friend.id}`)}` | Navigates to `/friend/chat/:id` |

---

## 3. Page Layout Architecture

The dashboard uses a **CSS Grid two-column layout** with a fixed-width sidebar and a fluid content area.

### Layout Diagram

```
┌─────────────────────────────────────────────────────────────┐
│  <h1>Discovery Dashboard</h1>                               │
├───────────────┬─────────────────────────────────────────────┤
│               │                                             │
│  LEFT COLUMN  │  RIGHT COLUMN                               │
│  (300px)      │  (1fr — fills remaining space)              │
│               │                                             │
│ ┌───────────┐ │ ┌─────────────────────────────────────────┐ │
│ │  User     │ │ │  "Featured Connections"                 │ │
│ │  Summary  │ │ │                                         │ │
│ │  Card     │ │ │  ┌──────────┐  ┌──────────┐            │ │
│ │           │ │ │  │ Featured │  │ Featured │            │ │
│ │  [avatar] │ │ │  │ Card 1   │  │ Card 2   │            │ │
│ │  Name     │ │ │  │ (friend  │  │ (friend  │            │ │
│ │  City,ST  │ │ │  │  #1)     │  │  #2)     │            │ │
│ │           │ │ │  └──────────┘  └──────────┘            │ │
│ │ [My Prof] │ │ └─────────────────────────────────────────┘ │
│ └───────────┘ │                                             │
│               │ ┌─────────────────────────────────────────┐ │
│ ┌───────────┐ │ │  "Suggested Matches"                   │ │
│ │  Quick    │ │ │                                         │ │
│ │  Nav Card │ │ │  ┌──── Suggestion Row ────────────────┐ │ │
│ │           │ │ │  │ [pic] Name         [View] [Chat]  │ │ │
│ │ ✨ Home   │ │ │  │       Age • City, ST               │ │ │
│ │ 👤 Profile│ │ │  └────────────────────────────────────┘ │ │
│ │ 💖 Conns  │ │ │  ┌──── Suggestion Row ────────────────┐ │ │
│ └───────────┘ │ │  │ [pic] Name         [View] [Chat]  │ │ │
│               │ │  │       Age • City, ST               │ │ │
│               │ │  └────────────────────────────────────┘ │ │
│               │ │  ┌──── Suggestion Row ────────────────┐ │ │
│               │ │  │ [pic] Name         [View] [Chat]  │ │ │
│               │ │  │       Age • City, ST               │ │ │
│               │ │  └────────────────────────────────────┘ │ │
│               │ └─────────────────────────────────────────┘ │
└───────────────┴─────────────────────────────────────────────┘
```

### Grid Configuration

**Source**: [index.css L1506–1517](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L1506-L1517)

| Property | Value | Purpose |
|---|---|---|
| `display` | `grid` | CSS Grid layout |
| `grid-template-columns` | `300px 1fr` | Fixed 300px sidebar + fluid content area |
| `gap` | `var(--spacing-md)` (24px) | Gutter between columns |
| `align-items` | `start` | Prevents columns from stretching to equal height |

### Rendered DOM Structure

```
<div class="connections-container">
│
├── <h1>Discovery Dashboard</h1>
│
└── <div class="dashboard-layout">                    ← CSS Grid (300px | 1fr)
    │
    ├── <div class="dashboard-column">                ← Left sidebar
    │   ├── <div class="dashboard-user-card">         ← User summary
    │   │   ├── <img class="profile-pic" />
    │   │   ├── <h3 class="name">User Name</h3>
    │   │   ├── <div class="location">City, State</div>
    │   │   └── <button class="view-profile-btn">My Profile</button>
    │   │
    │   └── <div class="dashboard-nav-card">          ← Quick navigation
    │       ├── <h4>Quick Navigation</h4>
    │       └── <div class="dashboard-nav-links">
    │           ├── <a class="dashboard-nav-link">✨ Discovery Home</a>
    │           ├── <a class="dashboard-nav-link">👤 My Profile</a>
    │           └── <a class="dashboard-nav-link">💖 Connections</a>
    │
    └── <div class="dashboard-column">                ← Right content
        ├── <h2 class="discovery-section-title">Featured Connections</h2>
        ├── <div class="featured-grid">               ← Auto-fill grid
        │   └── <div class="featured-card"> × 2       ← One per featured friend
        │       ├── <span class="featured-badge">Featured</span>
        │       ├── <img class="pic" />
        │       ├── <h4 class="name">Friend Name</h4>
        │       ├── <div class="occupation">Job Title</div>
        │       └── <button class="action-btn">View Profile</button>
        │
        ├── <h2 class="discovery-section-title">Suggested Matches</h2>
        └── <div class="suggestions-list">            ← Vertical flex list
            └── <div class="suggestion-item"> × N     ← One per suggested friend
                ├── <img class="pic" />
                ├── <div class="suggestion-details">
                │   ├── <h4 class="name">Friend Name</h4>
                │   └── <div class="meta">Age yrs • City, State</div>
                └── <div class="suggestion-actions">
                    ├── <button class="view-btn">View</button>
                    └── <button class="chat-btn">Chat</button>
```

---

## 4. User Summary Card

The sidebar's primary card displays the authenticated user's profile snapshot.

**Source**: [Home.jsx L18–27](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/Home.jsx#L18-L27) · [index.css L1519–1572](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L1519-L1572)

### Data Bindings

| UI Element | Data Source | Accessor | Example Value |
|---|---|---|---|
| Avatar image | `profile.profile_pic` | Direct string URL | `"https://encrypted-tbn0.gstatic.com/..."` |
| User name | `profile.personalInfo?.name` | Optional chaining | `"Kandukoori Anudeep"` |
| Location | `profile.location?.city`, `profile.location?.state` | Optional chaining | `"Hyderabad, Telangana"` |

### Style Properties

| Element | Class | Key Styles |
|---|---|---|
| Card container | `.dashboard-user-card` | `bg-card` background, `radius-lg`, `shadow-soft`, `border-light` border, centered flex column |
| Avatar | `.dashboard-user-card .profile-pic` | 110×110px, `radius-full` (circle), 3px `accent-gold` border, `shadow-soft` |
| Name | `.dashboard-user-card .name` | `font-serif`, 1.3rem, `secondary-burgundy` color |
| Location | `.dashboard-user-card .location` | 0.85rem, `text-secondary` color |
| CTA button | `.dashboard-user-card .view-profile-btn` | Full-width pill, `primary-rose` background, white text, 0.85rem bold |
| CTA hover | `.view-profile-btn:hover` | `primary-rose-hover` background |

---

## 5. Quick Navigation Card

A secondary sidebar card with shortcut links to key areas of the application.

**Source**: [Home.jsx L29–36](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/Home.jsx#L29-L36) · [index.css L1574–1616](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L1574-L1616)

### Navigation Links

| Label | Icon | Path | Component |
|---|---|---|---|
| Discovery Home | ✨ | `/` | `<Home>` |
| My Profile | 👤 | `/profile` | `<UserProfile>` |
| Connections | 💖 | `/friends` | `<FriendsList>` |

### Implementation

Uses React Router `<Link>` components (not `<button>` + `useNavigate`) for declarative, accessible navigation.

```jsx
<Link to="/" className="dashboard-nav-link">✨ Discovery Home</Link>
```

### Style Properties

| Element | Class | Key Styles |
|---|---|---|
| Card container | `.dashboard-nav-card` | `bg-card` background, `radius-lg`, `shadow-soft`, `border-light` border |
| Card heading | `.dashboard-nav-card h4` | `font-serif`, 1.05rem, `secondary-burgundy`, bottom border separator |
| Links container | `.dashboard-nav-links` | Vertical flex column, `spacing-xs` (8px) gap |
| Link item | `.dashboard-nav-link` | `bg-warm-ivory` background, `text-primary` color, `radius-sm`, left-aligned, 0.9rem |
| Link hover | `.dashboard-nav-link:hover` | `primary-rose-light` background, `primary-rose` text, `translateX(4px)` slide-right |

---

## 6. Featured Connections Grid

Highlights the top connections with visually prominent cards in a responsive grid.

**Source**: [Home.jsx L42–55](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/Home.jsx#L42-L55) · [index.css L1618–1706](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L1618-L1706)

### Data Source

```jsx
const featuredFriends = friends.slice(0, 2);
```

Takes the **first 2 friends** from the `friends` array. With the current dataset:

| Index | Friend | ID | Job Title |
|---|---|---|---|
| 0 | Rahul Sharma | 1 | Product Manager |
| 1 | Priya Reddy | 2 | Frontend Architect |

### Per-Card Data Bindings

| UI Element | Data Source | Accessor | Example |
|---|---|---|---|
| Badge text | Hardcoded | `"Featured"` | "Featured" |
| Avatar | `friend.profile_pic` | Direct string URL | External image URL |
| Name | `friend.personalInfo?.name` | Optional chaining | "Rahul Sharma" |
| Occupation | `friend.occupation?.jobTitle` | Optional chaining | "Product Manager" |
| CTA target | `friend.id` | Template literal | `/friend/1` |

### Grid Configuration

| Property | Value | Purpose |
|---|---|---|
| `display` | `grid` | CSS Grid |
| `grid-template-columns` | `repeat(auto-fill, minmax(220px, 1fr))` | Auto-fill columns with min 220px width |
| `gap` | `var(--spacing-sm)` (16px) | Card spacing |
| `margin-bottom` | `var(--spacing-lg)` (40px) | Space before Suggested Matches |

### Card Anatomy

```
┌─────────────────────────────┐
│                   [Featured]│  ← .featured-badge (absolute positioned)
│                             │
│        ┌─────────┐          │
│        │  Avatar │          │  ← .pic (80×80px circle)
│        └─────────┘          │
│                             │
│       Friend Name           │  ← .name (serif, 1.15rem)
│       Job Title             │  ← .occupation (0.8rem, primary-rose)
│                             │
│    ┌─────────────────┐      │
│    │  View Profile   │      │  ← .action-btn (full-width pill)
│    └─────────────────┘      │
└─────────────────────────────┘
```

### Style Properties

| Element | Class | Key Styles |
|---|---|---|
| Grid container | `.featured-grid` | Auto-fill grid, min 220px columns |
| Card | `.featured-card` | `bg-card`, `radius-md`, `shadow-soft`, `border-light` border, centered column |
| Card hover | `.featured-card:hover` | `shadow-premium` elevation, `translateY(-2px)` lift |
| Badge | `.featured-badge` | Absolute top-right, `accent-gold` background, 0.7rem bold uppercase, pill shape |
| Avatar | `.featured-card .pic` | 80×80px circle, 2px `accent-gold` border |
| Name | `.featured-card .name` | `font-serif`, 1.15rem, `secondary-burgundy` |
| Occupation | `.featured-card .occupation` | 0.8rem, `primary-rose` color, weight 500 |
| Action button | `.featured-card .action-btn` | Full-width, `bg-warm-ivory` background, `border-light` border, `secondary-burgundy` text |
| Action hover | `.action-btn:hover` | `accent-gold` background, white text, `accent-gold` border |

---

## 7. Suggested Matches List

A vertical list of remaining friends with horizontal row layout for each match.

**Source**: [Home.jsx L58–79](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/Home.jsx#L58-L79) · [index.css L1708–1789](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L1708-L1789)

### Data Source

```jsx
const suggestedFriends = friends.slice(2);
```

Takes friends from **index 2 onward**. With the current 5-friend dataset:

| Index | Friend | ID | Age | City, State |
|---|---|---|---|---|
| 2 | Arjun Verma | 3 | 29 | Delhi, NCR |
| 3 | Sneha Patel | 4 | 30 | Ahmedabad, Gujarat |
| 4 | Vikram Singh | 5 | 31 | Chandigarh, Punjab |

### Per-Row Data Bindings

| UI Element | Data Source | Accessor | Example |
|---|---|---|---|
| Avatar | `friend.profile_pic` | Direct string URL | External image URL |
| Name | `friend.personalInfo?.name` | Optional chaining | "Arjun Verma" |
| Meta line | `friend.personalInfo?.age`, `friend.location?.city`, `friend.location?.state` | Template literal | "29 yrs • Delhi, NCR" |
| View target | `friend.id` | Template literal | `/friend/3` |
| Chat target | `friend.id` | Template literal | `/friend/chat/3` |

### Row Anatomy

```
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│  ┌────────┐   Friend Name              ┌──────┐ ┌──────┐   │
│  │ Avatar │   29 yrs • Delhi, NCR      │ View │ │ Chat │   │
│  └────────┘                             └──────┘ └──────┘   │
│                                                              │
└──────────────────────────────────────────────────────────────┘
     .pic         .suggestion-details      .suggestion-actions
   (60×60px)      (.name + .meta)          (.view-btn + .chat-btn)
```

### Style Properties

| Element | Class | Key Styles |
|---|---|---|
| List container | `.suggestions-list` | Vertical flex column, `spacing-sm` (16px) gap |
| Row item | `.suggestion-item` | `bg-card`, `radius-md`, horizontal flex, `spacing-md` gap, `shadow-soft`, `border-light` |
| Row hover | `.suggestion-item:hover` | `shadow-premium` elevation, `translateY(-1px)` lift |
| Avatar | `.suggestion-item .pic` | 60×60px circle, 2px `border-light` border |
| Details container | `.suggestion-details` | `flex-grow: 1`, left-aligned |
| Name | `.suggestion-details .name` | `font-serif`, 1.1rem, `secondary-burgundy` |
| Meta text | `.suggestion-details .meta` | 0.8rem, `text-secondary` |
| Actions container | `.suggestion-actions` | Horizontal flex, `spacing-xs` gap |
| View button | `.suggestion-actions .view-btn` | `bg-warm-ivory` background, `text-primary` color, `border-light` border, 0.8rem bold |
| View hover | `.view-btn:hover` | `border-light` background (darkens slightly) |
| Chat button | `.suggestion-actions .chat-btn` | `primary-rose` background, white text, no border |
| Chat hover | `.chat-btn:hover` | `primary-rose-hover` background |

---

## 8. Data Model & Friend Slicing

### How Friends Are Partitioned

```mermaid
graph LR
    subgraph Input["friends[] (5 items from App.jsx)"]
        F1["[0] Rahul Sharma (id:1)"]
        F2["[1] Priya Reddy (id:2)"]
        F3["[2] Arjun Verma (id:3)"]
        F4["[3] Sneha Patel (id:4)"]
        F5["[4] Vikram Singh (id:5)"]
    end

    subgraph Featured["featuredFriends = friends.slice(0, 2)"]
        FF1["Rahul Sharma"]
        FF2["Priya Reddy"]
    end

    subgraph Suggested["suggestedFriends = friends.slice(2)"]
        SF1["Arjun Verma"]
        SF2["Sneha Patel"]
        SF3["Vikram Singh"]
    end

    F1 --> FF1
    F2 --> FF2
    F3 --> SF1
    F4 --> SF2
    F5 --> SF3
```

### Profile Object Shape (used by User Summary Card)

```javascript
{
    personalInfo: {
        name: string,       // → displayed as user name
        dob: string,        // → not used on dashboard
        age: number,        // → not used on dashboard
        gender: string      // → not used on dashboard
    },
    profile_pic: string,    // → displayed as avatar
    location: {
        city: string,       // → displayed as "City, State"
        state: string,      // → displayed as "City, State"
        country: string     // → not used on dashboard
    },
    // gallery, about, occupation, lifestyle, interests → not used on dashboard
}
```

### Friend Object Shape (used by Featured Cards and Suggested Rows)

```javascript
{
    id: number,             // → navigation parameter for /friend/:id
    personalInfo: {
        name: string,       // → displayed in both Featured and Suggested
        age: number         // → displayed only in Suggested meta line
    },
    profile_pic: string,    // → displayed as avatar in both sections
    occupation: {
        jobTitle: string    // → displayed only in Featured cards
    },
    location: {
        city: string,       // → displayed only in Suggested meta line
        state: string       // → displayed only in Suggested meta line
    }
}
```

### Data Usage Matrix

| Friend Property | Featured Card | Suggestion Row |
|---|---|---|
| `id` | ✅ (navigation) | ✅ (navigation) |
| `personalInfo.name` | ✅ (displayed) | ✅ (displayed) |
| `personalInfo.age` | ❌ | ✅ (meta line) |
| `profile_pic` | ✅ (avatar) | ✅ (avatar) |
| `occupation.jobTitle` | ✅ (displayed) | ❌ |
| `location.city` | ❌ | ✅ (meta line) |
| `location.state` | ❌ | ✅ (meta line) |
| `about` | ❌ | ❌ |
| `gallery` | ❌ | ❌ |
| `lifestyle` | ❌ | ❌ |
| `interests` | ❌ | ❌ |

---

## 9. Navigation Flows

### Outgoing Navigation from Dashboard

```mermaid
graph TD
    Dashboard["/ (Discovery Dashboard)"]

    Dashboard -->|"My Profile btn"| Profile["/profile"]
    Dashboard -->|"✨ Discovery Home link"| Dashboard
    Dashboard -->|"👤 My Profile link"| Profile
    Dashboard -->|"💖 Connections link"| Friends["/friends"]
    Dashboard -->|"Featured: View Profile btn"| FriendDetail["/friend/:id"]
    Dashboard -->|"Suggested: View btn"| FriendDetail
    Dashboard -->|"Suggested: Chat btn"| Chat["/friend/chat/:id"]
```

### Navigation Method Comparison

| Element | Method | Component | Reason |
|---|---|---|---|
| Quick Nav links | `<Link to="...">` | React Router `<Link>` | Declarative, semantic anchor tags — appropriate for static destinations |
| My Profile button | `onClick={() => nav("/profile")}` | `useNavigate()` | Imperative — button element, not an anchor |
| Featured "View Profile" | `onClick={() => nav(`/friend/${id}`)}` | `useNavigate()` | Dynamic destination requires template literal |
| Suggested "View" | `onClick={() => nav(`/friend/${id}`)}` | `useNavigate()` | Dynamic destination |
| Suggested "Chat" | `onClick={() => nav(`/friend/chat/${id}`)}` | `useNavigate()` | Dynamic destination |

### Incoming Navigation to Dashboard

| Source Page | Element | Method |
|---|---|---|
| Header | "Home" nav link (`<Link to="/">`) | Desktop and mobile header nav |
| UserProfile | "← Home" back link | `<Link to="/" className="back">` |
| FriendsList | "← Home" back link | `<Link to="/" className="back">` |

---

## 10. CSS Architecture & Style Reference

### File Locations

| CSS Section | File | Lines | Content |
|---|---|---|---|
| Page container | `index.css` | L1371–1374 | `.connections-container` (shared with FriendsList) |
| Connections grid | `index.css` | L1376–1503 | `.connections-grid`, `.connection-card`, etc. (FriendsList — shared file section) |
| Dashboard layout | `index.css` | L1505–1616 | `.dashboard-layout`, `.dashboard-user-card`, `.dashboard-nav-card` |
| Section titles | `index.css` | L1618–1624 | `.discovery-section-title` |
| Featured grid | `index.css` | L1626–1706 | `.featured-grid`, `.featured-card`, `.featured-badge` |
| Suggestions list | `index.css` | L1708–1789 | `.suggestions-list`, `.suggestion-item`, `.suggestion-actions` |
| Responsive | `index.css` | L1802–1805 | `.dashboard-layout` responsive override |

### Complete Class Reference

#### Page Container (L1371–1374)

| Class | Property | Value | Notes |
|---|---|---|---|
| `.connections-container` | `width` | `100%` | Shared wrapper used by both Home and FriendsList |

#### Dashboard Grid (L1506–1517)

| Class | Property | Value |
|---|---|---|
| `.dashboard-layout` | `display` | `grid` |
| | `grid-template-columns` | `300px 1fr` |
| | `gap` | `var(--spacing-md)` |
| | `align-items` | `start` |
| `.dashboard-column` | `display` | `flex` |
| | `flex-direction` | `column` |

#### User Summary Card (L1519–1572)

| Class | Property | Value |
|---|---|---|
| `.dashboard-user-card` | `background-color` | `var(--bg-card)` |
| | `border-radius` | `var(--radius-lg)` |
| | `padding` | `var(--spacing-md)` |
| | `box-shadow` | `var(--shadow-soft)` |
| | `border` | `1px solid var(--border-light)` |
| | `text-align` | `center` |
| | `margin-bottom` | `var(--spacing-md)` |
| `.dashboard-user-card .profile-pic` | `width`, `height` | `110px` |
| | `border-radius` | `var(--radius-full)` |
| | `border` | `3px solid var(--accent-gold)` |
| `.dashboard-user-card .name` | `font-family` | `var(--font-serif)` |
| | `font-size` | `1.3rem` |
| | `color` | `var(--secondary-burgundy)` |
| `.dashboard-user-card .location` | `font-size` | `0.85rem` |
| | `color` | `var(--text-secondary)` |
| `.dashboard-user-card .view-profile-btn` | `background-color` | `var(--primary-rose)` |
| | `color` | `var(--text-light)` |
| | `width` | `100%` |
| | `border-radius` | `var(--radius-full)` |
| | `font-weight` | `600` |

#### Quick Navigation Card (L1574–1616)

| Class | Property | Value |
|---|---|---|
| `.dashboard-nav-card` | `background-color` | `var(--bg-card)` |
| | `border-radius` | `var(--radius-lg)` |
| | `padding` | `var(--spacing-md)` |
| | `box-shadow` | `var(--shadow-soft)` |
| `.dashboard-nav-card h4` | `font-family` | `var(--font-serif)` |
| | `color` | `var(--secondary-burgundy)` |
| | `border-bottom` | `1px solid var(--border-light)` |
| `.dashboard-nav-links` | `display` | `flex` |
| | `flex-direction` | `column` |
| | `gap` | `var(--spacing-xs)` |
| `.dashboard-nav-link` | `background-color` | `var(--bg-warm-ivory)` |
| | `color` | `var(--text-primary)` |
| | `border-radius` | `var(--radius-sm)` |
| | `padding` | `var(--spacing-xs) var(--spacing-sm)` |
| `.dashboard-nav-link:hover` | `background-color` | `var(--primary-rose-light)` |
| | `color` | `var(--primary-rose)` |
| | `transform` | `translateX(4px)` |

#### Section Title (L1618–1624)

| Class | Property | Value |
|---|---|---|
| `.discovery-section-title` | `font-family` | `var(--font-serif)` |
| | `font-size` | `1.5rem` |
| | `color` | `var(--secondary-burgundy)` |
| | `text-align` | `left` |

#### Featured Grid & Cards (L1626–1706)

| Class | Property | Value |
|---|---|---|
| `.featured-grid` | `grid-template-columns` | `repeat(auto-fill, minmax(220px, 1fr))` |
| | `gap` | `var(--spacing-sm)` |
| `.featured-card` | `background-color` | `var(--bg-card)` |
| | `border-radius` | `var(--radius-md)` |
| | `box-shadow` | `var(--shadow-soft)` |
| | `border` | `1px solid var(--border-light)` |
| `.featured-card:hover` | `box-shadow` | `var(--shadow-premium)` |
| | `transform` | `translateY(-2px)` |
| `.featured-badge` | `position` | `absolute` top-right |
| | `background-color` | `var(--accent-gold)` |
| | `font-size` | `0.7rem` |
| | `text-transform` | `uppercase` |
| `.featured-card .pic` | `width`, `height` | `80px` |
| | `border` | `2px solid var(--accent-gold)` |
| `.featured-card .action-btn` | `background` | `var(--bg-warm-ivory)` |
| | `width` | `100%` |
| `.action-btn:hover` | `background` | `var(--accent-gold)` |
| | `color` | `var(--text-light)` |

#### Suggestions List & Items (L1708–1789)

| Class | Property | Value |
|---|---|---|
| `.suggestions-list` | `flex-direction` | `column` |
| | `gap` | `var(--spacing-sm)` |
| `.suggestion-item` | `display` | `flex` |
| | `align-items` | `center` |
| | `gap` | `var(--spacing-md)` |
| | `background-color` | `var(--bg-card)` |
| | `border-radius` | `var(--radius-md)` |
| `.suggestion-item:hover` | `box-shadow` | `var(--shadow-premium)` |
| | `transform` | `translateY(-1px)` |
| `.suggestion-item .pic` | `width`, `height` | `60px` |
| | `border` | `2px solid var(--border-light)` |
| `.suggestion-details` | `flex-grow` | `1` |
| `.suggestion-actions button` | `border-radius` | `var(--radius-full)` |
| | `font-size` | `0.8rem` |
| `.view-btn` | `background` | `var(--bg-warm-ivory)` |
| | `border` | `1px solid var(--border-light)` |
| `.chat-btn` | `background` | `var(--primary-rose)` |
| | `color` | `var(--text-light)` |
| `.chat-btn:hover` | `background` | `var(--primary-rose-hover)` |

---

## 11. Responsive Behavior

### Breakpoint: `768px`

**Source**: [index.css L1802–1805](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L1802-L1805)

```css
@media (max-width: 768px) {
    .dashboard-layout {
        grid-template-columns: 1fr;
        gap: var(--spacing-sm);
    }
}
```

| Viewport | Layout | Behavior |
|---|---|---|
| **Desktop (> 768px)** | `300px 1fr` two-column grid | Sidebar + content side-by-side |
| **Mobile (≤ 768px)** | `1fr` single column | Sidebar cards stack above content, gap shrinks from 24px to 16px |

### Mobile Layout Stacking Order

On mobile, the DOM order dictates visual order:

```
1. <h1>Discovery Dashboard</h1>
2. User Summary Card              ← was left sidebar
3. Quick Navigation Card          ← was left sidebar
4. "Featured Connections" title
5. Featured Cards grid
6. "Suggested Matches" title
7. Suggestion rows
```

### Featured Grid Responsive Behavior

The featured grid uses `auto-fill` with `minmax(220px, 1fr)`, so:

| Viewport Width | Columns | Behavior |
|---|---|---|
| ≥ 440px (in content area) | 2 | Two cards side by side |
| < 440px (in content area) | 1 | Cards stack vertically |

---

## 12. Theme Skin Variations

The dashboard elements are themed through CSS custom properties defined in each theme. Additionally, some elements receive **skin-specific CSS overrides** via `[data-theme]` selectors.

### Custom Property Usage by Section

| Element | Properties Used | Theme-Dependent Appearance |
|---|---|---|
| All cards | `--bg-card`, `--border-light`, `--shadow-soft`, `--shadow-premium`, `--radius-lg`/`--radius-md` | Card surface, border, shadow, and radius change per theme |
| User avatar | `--accent-gold` (border), `--shadow-soft` | Gold border in Traditional/Professional, pink in Modern |
| Names | `--secondary-burgundy`, `--font-serif` | Burgundy in Traditional, slate in Professional, lavender in Modern; serif only in Traditional |
| Location/meta | `--text-secondary` | Warm gray in Traditional, slate in Professional, muted slate in Modern |
| CTA buttons | `--primary-rose`, `--primary-rose-hover`, `--text-light` | Rose in Traditional, navy in Professional, blue in Modern |
| Action button | `--bg-warm-ivory`, `--accent-gold` (hover) | Ivory in Traditional, white in Professional, dark in Modern |
| Nav links | `--bg-warm-ivory`, `--primary-rose-light`, `--primary-rose` | Background and text color adapt per skin |
| Badge | `--accent-gold`, `--secondary-burgundy` | Gold bg + burgundy text in Traditional, gold bg + white in Professional, pink bg + white in Modern |
| Section titles | `--font-serif`, `--secondary-burgundy` | Playfair Display in Traditional, Inter in Professional/Modern |

### Per-Theme Dashboard Nav Link Hover

| Theme | CSS Override Source | Hover Background | Hover Color |
|---|---|---|---|
| Modern | [index.css L2068–2071](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L2068-L2071) | `rgba(59, 130, 246, 0.1)` | `#3B82F6` (blue) |
| Professional | [index.css L2444–2447](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L2444-L2447) | `var(--primary-rose-light)` | `var(--primary-rose)` (navy) |
| Traditional | [index.css L2853–2856](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L2853-L2856) | `var(--primary-rose-light)` | `var(--secondary-burgundy)` |

### Per-Theme Featured Card CTA Hover

| Theme | Hover Background | Hover Color |
|---|---|---|
| Modern | `linear-gradient(135deg, #3B82F6, #EC4899)` | White |
| Professional | `var(--primary-rose)` (navy) | White |
| Traditional | `var(--secondary-burgundy)` | White |

### Per-Theme Card Surfaces (Modern only)

In the Modern theme, all dashboard cards receive glassmorphism treatment via the `[data-theme="modern"]` override block:

```css
[data-theme="modern"] {
    & .dashboard-user-card,
    & .dashboard-nav-card,
    & .featured-card,
    & .suggestion-item {
        background: rgba(15, 23, 42, 0.65);
        backdrop-filter: blur(16px) saturate(150%);
        border: 1px solid rgba(59, 130, 246, 0.12);
    }
}
```

Professional and Traditional themes use opaque white card backgrounds with structured borders.
