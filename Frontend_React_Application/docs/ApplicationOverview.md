# Application Overview

## Table of Contents

- [Product Purpose](#product-purpose)
- [Frontend Architecture](#frontend-architecture)
- [Technology Stack](#technology-stack)
- [Routing Architecture](#routing-architecture)
- [Theme Architecture](#theme-architecture)
- [Component Architecture](#component-architecture)
- [State Management Architecture](#state-management-architecture)
- [Folder Structure](#folder-structure)
- [Data Flow](#data-flow)
- [Design Philosophy](#design-philosophy)

---

## Product Purpose

**Meet** is a social discovery and relationship platform that enables users to manage their personal profiles, browse potential connections, view detailed friend profiles, and engage in one-to-one chat conversations.

### Core Capabilities

| Capability | Description |
|---|---|
| **Profile Management** | Users maintain a rich relationship profile including personal info, occupation, location, lifestyle choices, interests, and a photo gallery. |
| **Profile Editing** | A comprehensive multi-section form allows users to update every aspect of their profile, including dynamic list management for interests and gallery images. |
| **Discovery Dashboard** | A two-column landing page surfaces featured connections and suggested matches, with quick navigation to all areas of the app. |
| **Connections Browsing** | A card grid displays all available connections with avatar, bio excerpt, occupation, and quick-action buttons. |
| **Friend Profiles** | Read-only profile views for friends, reusing the same section components as the user's own profile. |
| **Chat & Messaging** | A full-featured chat interface with contextual icebreakers, message bubbles, auto-scroll, and simulated friend replies. |
| **Multi-Skin Theming** | Three switchable visual themes (Modern, Professional, Traditional) that completely transform the look and feel of the application via CSS custom properties. |

---

## Frontend Architecture

The application follows a **single-page application (SPA)** architecture built with React. All routing is handled client-side via React Router. The UI is wrapped in a persistent layout shell (Header + content outlet), and a context-based theming engine allows full visual skin switching at runtime.

### High-Level Architecture Diagram

```mermaid
graph TB
    subgraph Browser
        HTML["index.html<br/>#root mount point"]
    end

    subgraph React_App["React Application"]
        Main["main.jsx<br/>StrictMode + App mount"]
        App["App.jsx<br/>ThemeProvider + BrowserRouter + Routes"]

        subgraph Layout_Shell["Persistent Layout Shell"]
            Layout["Layout.jsx<br/>Header + Outlet"]
            Header["Header.jsx<br/>Sticky nav + ThemeSwitcher"]
            Outlet["Outlet<br/>Route content swaps here"]
        end

        subgraph Pages["Page Components"]
            Home["Home.jsx<br/>Discovery Dashboard"]
            UserProfile["UserProfile.jsx<br/>My Profile"]
            UpdateProfile["UpdateProfile.jsx<br/>Edit Profile Form"]
            FriendsList["FriendsList.jsx<br/>Connections Grid"]
            FriendProfile["FriendProfile.jsx<br/>Friend Detail"]
            ChatPage["ChatPage.jsx<br/>Chat Interface"]
        end

        subgraph Shared["Shared Components"]
            ProfileSections["ProfileSections.jsx<br/>8 reusable profile blocks"]
            MeetLogo["MeetLogo.jsx<br/>SVG brand mark"]
            ThemeSwitcher["ThemeSwitcher.jsx<br/>Skin selector dropdown"]
            Navbar["Navbar.jsx<br/>Legacy nav (unused)"]
        end

        subgraph Context["React Context"]
            ThemeCtx["ThemeContext.jsx<br/>Theme state + CSS var injection"]
        end
    end

    HTML --> Main
    Main --> App
    App --> ThemeCtx
    App --> Layout
    Layout --> Header
    Layout --> Outlet
    Header --> MeetLogo
    Header --> ThemeSwitcher
    ThemeSwitcher --> ThemeCtx
    Outlet --> Pages
    UserProfile --> ProfileSections
    FriendProfile --> ProfileSections
```

### Request Lifecycle

```
Browser URL change
       │
       ▼
React Router matches route
       │
       ▼
Layout.jsx renders (Header persists)
       │
       ▼
<Outlet /> swaps to matched page component
       │
       ▼
Page component renders with props from App.jsx
       │
       ▼
Shared ProfileSections render if profile view
```

---

## Technology Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| **UI Library** | React | 19.2.6 | Component-based UI rendering |
| **Routing** | React Router DOM | 7.17.0 | Client-side SPA routing with layout routes |
| **Build Tool** | Vite | 8.0.12 | Dev server, HMR, and production bundling |
| **Build Plugin** | @vitejs/plugin-react | 6.0.1 | JSX transform and React Fast Refresh |
| **Styling** | Vanilla CSS | — | Global stylesheet + component-scoped CSS files |
| **Theming** | CSS Custom Properties | — | Runtime theme switching via `document.documentElement.style` |
| **Fonts** | Google Fonts | — | Inter, Outfit, Playfair Display |
| **Linting** | ESLint | 10.3.0 | Code quality enforcement |
| **Language** | JavaScript (ES Modules) | ES2022+ | No TypeScript; JSX for component templates |

### Key Architectural Decisions

- **No state management library** — React's built-in `useState` and `useContext` are sufficient for the current data model scope.
- **No CSS preprocessor or utility framework** — Vanilla CSS with custom properties provides full theming control without build-time dependencies.
- **No backend integration** — All data (profile, friends) is hardcoded in `App.jsx` as local state. Chat replies are simulated client-side with `setTimeout`.
- **No TypeScript** — The project uses plain JavaScript with JSX.

---

## Routing Architecture

The application uses **React Router v7** with a layout route pattern. All page routes are nested under a shared `<Layout>` component, ensuring the header persists across all navigations without re-mounting.

### Route Table

| Path | Component | Description |
|---|---|---|
| `/` | `<Home>` | Discovery dashboard with featured and suggested connections |
| `/profile` | `<UserProfile>` | Authenticated user's profile view |
| `/edit-profile` | `<UpdateProfile>` | Multi-section profile edit form |
| `/friends` | `<FriendsList>` | Connections grid with action buttons |
| `/friend/:id` | `<FriendProfile>` | Individual friend profile (read-only) |
| `/friend/chat/:id` | `<ChatPage>` | One-to-one chat interface |

### Route Hierarchy Diagram

```mermaid
graph TD
    BrowserRouter["BrowserRouter"]
    Routes["Routes"]
    LayoutRoute["Route element={Layout}"]

    R1["Route path='/' → Home"]
    R2["Route path='/profile' → UserProfile"]
    R3["Route path='/edit-profile' → UpdateProfile"]
    R4["Route path='/friends' → FriendsList"]
    R5["Route path='/friend/:id' → FriendProfile"]
    R6["Route path='/friend/chat/:id' → ChatPage"]

    BrowserRouter --> Routes
    Routes --> LayoutRoute
    LayoutRoute --> R1
    LayoutRoute --> R2
    LayoutRoute --> R3
    LayoutRoute --> R4
    LayoutRoute --> R5
    LayoutRoute --> R6
```

### Navigation Flow Between Pages

```mermaid
graph LR
    Home["/ (Dashboard)"]
    Profile["/profile"]
    Edit["/edit-profile"]
    Friends["/friends"]
    FriendDetail["/friend/:id"]
    Chat["/friend/chat/:id"]

    Home -->|"My Profile"| Profile
    Home -->|"Connections"| Friends
    Home -->|"Featured card click"| FriendDetail
    Home -->|"Suggested Chat btn"| Chat

    Profile -->|"Update Profile"| Edit
    Profile -->|"← Home"| Home

    Edit -->|"Save / Cancel"| Profile

    Friends -->|"View Profile"| FriendDetail
    Friends -->|"Chat"| Chat
    Friends -->|"← Home"| Home

    FriendDetail -->|"← Friends"| Friends

    Chat -->|"← (back arrow)"| Friends
    Chat -->|"Click avatar/name"| FriendDetail
```

### Key Routing Patterns

- **Layout Route**: `<Route element={<Layout />}>` wraps all child routes; the `<Layout>` renders `<Header>` and `<Outlet />`.
- **Dynamic Segments**: `/friend/:id` and `/friend/chat/:id` use `useParams()` to extract the friend ID.
- **Programmatic Navigation**: Most page transitions use `useNavigate()` hook via button `onClick` handlers.
- **Link-Based Navigation**: Header nav links and back buttons use React Router's `<Link>` component.

---

## Theme Architecture

The application implements a **runtime CSS custom property theming engine** that supports three distinct visual skins. Theme switching is instantaneous — no page reload or CSS file swap is required.

### Theme Skins

| Theme Key | Display Name | Visual Identity | Font Strategy |
|---|---|---|---|
| `modern` | Modern | Dark glassmorphism, neon gradients, blue-pink-purple palette | Outfit / Inter (sans-serif only) |
| `professional` | Professional | Clean white surfaces, navy primary, slate secondary, gold accent | Inter (sans-serif) |
| `traditional` | Traditional | Warm ivory background, burgundy + gold, linen canvas texture | Playfair Display (serif) + Outfit (sans) |

### Theming Pipeline Diagram

```mermaid
graph LR
    User["User clicks<br/>ThemeSwitcher"]
    SetTheme["setTheme('modern')"]
    Context["ThemeContext<br/>state updates"]
    Effect["useEffect triggers"]
    CSSVars["document.documentElement<br/>.style.setProperty()"]
    DataAttr["data-theme='modern'<br/>on html element"]
    Storage["localStorage<br/>'meet-theme'"]
    BaseCSS["index.css :root vars<br/>apply new values"]
    SkinCSS["index.css [data-theme]<br/>override blocks activate"]
    Visual["UI re-renders<br/>with new skin"]

    User --> SetTheme --> Context --> Effect
    Effect --> CSSVars --> BaseCSS --> Visual
    Effect --> DataAttr --> SkinCSS --> Visual
    Effect --> Storage
```

### How It Works

1. **Theme Definitions**: Each theme is a JavaScript object in `ThemeContext.jsx` mapping CSS variable names to values (colors, shadows, radii, fonts).
2. **CSS Variable Injection**: When the theme changes, a `useEffect` iterates over the theme's tokens and calls `document.documentElement.style.setProperty('--key', value)` for each.
3. **Data Attribute**: The `data-theme` attribute is set on `<html>`, enabling CSS selectors like `[data-theme="modern"]` to apply skin-specific overrides.
4. **Skin Override Blocks**: The bottom ~1,150 lines of `index.css` contain three large `[data-theme="..."]` blocks that override hardcoded `rgba()` values, add glassmorphism effects (Modern), structured borders (Professional), or linen textures (Traditional).
5. **Persistence**: The selected theme key is saved to `localStorage` under `'meet-theme'` and restored on next visit.

### CSS Custom Properties (Design Tokens)

The theming system controls **30+ design tokens** organized into these categories:

| Token Category | Example Variables | Purpose |
|---|---|---|
| Backgrounds | `--bg-warm-ivory`, `--bg-card` | Page and card surface colors |
| Primary Colors | `--primary-rose`, `--primary-rose-light`, `--primary-rose-hover` | Primary action color + variants |
| Secondary Colors | `--secondary-burgundy`, `--secondary-burgundy-light` | Deep accent color for headings and CTAs |
| Accent Colors | `--accent-gold`, `--accent-gold-light`, `--accent-gold-hover` | Highlight and decorative elements |
| Text | `--text-primary`, `--text-secondary`, `--text-light` | Typography color scale |
| Borders | `--border-light` | Card and divider borders |
| Shadows | `--shadow-soft`, `--shadow-premium`, `--shadow-hover` | Elevation levels (3-tier shadow system) |
| Radii | `--radius-lg`, `--radius-md`, `--radius-sm`, `--radius-full` | Border radius scale |
| Typography | `--font-serif`, `--font-sans` | Font family stacks |
| Logo | `--logo-left`, `--logo-right`, `--logo-blend` | MeetLogo SVG ring colors |
| Header | `--header-bg`, `--header-border`, `--header-shadow` | Header-specific surface treatments |

---

## Component Architecture

Components are organized into three tiers: **page components** (full routes), **layout components** (persistent shell), and **shared components** (reusable building blocks).

### Component Hierarchy Diagram

```mermaid
graph TD
    App["App.jsx"]

    subgraph Layout_Tier["Layout Tier (persistent)"]
        Layout["Layout"]
        Header["Header"]
        ThemeSwitcher["ThemeSwitcher"]
        MeetLogo["MeetLogo"]
    end

    subgraph Page_Tier["Page Tier (route-swapped)"]
        Home["Home"]
        UserProfile["UserProfile"]
        UpdateProfile["UpdateProfile"]
        FriendsList["FriendsList"]
        FriendProfile["FriendProfile"]
        ChatPage["ChatPage"]
    end

    subgraph Shared_Tier["Shared Tier (reusable)"]
        PH["ProfileHero"]
        PG["ProfileGallery"]
        PA["ProfileAbout"]
        PPI["ProfilePersonalInfo"]
        PO["ProfileOccupation"]
        PL["ProfileLocation"]
        PLS["ProfileLifestyle"]
        PI["ProfileInterests"]
    end

    App --> Layout
    Layout --> Header
    Header --> ThemeSwitcher
    Header --> MeetLogo
    Layout -->|"Outlet"| Page_Tier

    UserProfile --> PH
    UserProfile --> PG
    UserProfile --> PA
    UserProfile --> PPI
    UserProfile --> PO
    UserProfile --> PL
    UserProfile --> PLS
    UserProfile --> PI

    FriendProfile --> PH
    FriendProfile --> PG
    FriendProfile --> PA
    FriendProfile --> PO
    FriendProfile --> PLS
    FriendProfile --> PI
```

### Component Inventory

| Component | File | Type | Props Received | Key Responsibilities |
|---|---|---|---|---|
| `App` | `App.jsx` | Root | — | Holds profile/friends state, wraps in ThemeProvider + BrowserRouter, defines routes |
| `Layout` | `layout/Layout.jsx` | Layout | — | Renders Header + `<Outlet>` for child routes |
| `Header` | `layout/Header.jsx` | Layout | — | Sticky header with brand, desktop nav, mobile hamburger menu, ThemeSwitcher |
| `ThemeSwitcher` | `layout/ThemeSwitcher.jsx` | Layout | — | Dropdown skin selector; consumes `useTheme` context |
| `MeetLogo` | `assets/MeetLogo.jsx` | Shared | `size`, `className` | SVG interlocking rings; colors via CSS vars |
| `Navbar` | `Navbar.jsx` | Shared | — | Legacy navigation (superseded by Header; kept for reference) |
| `Home` | `Home.jsx` | Page | `profile`, `friends` | Discovery dashboard with sidebar + featured/suggested grids |
| `UserProfile` | `UserProfile.jsx` | Page | `profile`, `setProfile` | User's own profile assembled from ProfileSections |
| `UpdateProfile` | `UpdateProfile.jsx` | Page | `profile`, `setProfile` | Multi-section edit form with dynamic list management |
| `FriendsList` | `FriendsList.jsx` | Page | `friends` | Connection cards grid with View Profile / Chat actions |
| `FriendProfile` | `FriendProfile.jsx` | Page | `friends` | Read-only friend profile; uses `useParams` for friend lookup |
| `ChatPage` | `ChatPage.jsx` | Page | `friends` | Chat UI with icebreakers, message thread, simulated replies |
| `ProfileHero` | `ProfileSections.jsx` | Shared | `profile`, `children` | Avatar, name, age/gender/city, optional action slot |
| `ProfileGallery` | `ProfileSections.jsx` | Shared | `gallery` | 2-column image grid |
| `ProfileAbout` | `ProfileSections.jsx` | Shared | `about` | Quoted bio text block |
| `ProfilePersonalInfo` | `ProfileSections.jsx` | Shared | `personalInfo` | Label-value grid (name, DOB, age, gender) |
| `ProfileOccupation` | `ProfileSections.jsx` | Shared | `occupation` | Label-value grid (job title, company) |
| `ProfileLocation` | `ProfileSections.jsx` | Shared | `location` | Label-value grid (city, state, country) |
| `ProfileLifestyle` | `ProfileSections.jsx` | Shared | `lifestyle` | Label-value grid (smoking, drinking, diet, exercise, pets) |
| `ProfileInterests` | `ProfileSections.jsx` | Shared | `interests` | Horizontal pill/tag display |

---

## State Management Architecture

The application uses **React's built-in state primitives** exclusively — no external state management libraries.

### State Locations Diagram

```mermaid
graph TD
    subgraph App_Level["App.jsx (top-level state)"]
        ProfileState["profile (useState)<br/>User's profile object"]
        FriendsData["friends (const)<br/>Hardcoded friends array"]
    end

    subgraph Context_Level["ThemeContext (React Context)"]
        ThemeState["theme (useState)<br/>Active theme key string"]
        SetTheme["setTheme (useCallback)<br/>Theme setter function"]
    end

    subgraph Component_Level["Component-Local State"]
        HeaderState["Header: mobileMenuOpen"]
        SwitcherState["ThemeSwitcher: open"]
        UpdateState["UpdateProfile: interests, gallery,<br/>interestInput, galleryInput"]
        ChatState["ChatPage: msg, messages"]
    end

    ProfileState -->|"props"| UserProfile
    ProfileState -->|"props"| UpdateProfile
    ProfileState -->|"props"| Home
    FriendsData -->|"props"| Home
    FriendsData -->|"props"| FriendsList
    FriendsData -->|"props"| FriendProfile
    FriendsData -->|"props"| ChatPage

    ThemeState -->|"useTheme()"| ThemeSwitcher
    ThemeState -->|"useEffect"| CSSVars["CSS Variable Injection"]
```

### State Categories

| Category | Location | Mechanism | Scope | Persistence |
|---|---|---|---|---|
| **User Profile** | `App.jsx` | `useState` | Global (prop-drilled) | In-memory only (resets on refresh) |
| **Friends Data** | `App.jsx` | `const` (immutable) | Global (prop-drilled) | Hardcoded |
| **Active Theme** | `ThemeContext.jsx` | `useState` + `useContext` | Global (context) | `localStorage` (`'meet-theme'`) |
| **Mobile Menu** | `Header.jsx` | `useState` | Component-local | None |
| **Theme Dropdown** | `ThemeSwitcher.jsx` | `useState` | Component-local | None |
| **Edit Form Lists** | `UpdateProfile.jsx` | `useState` | Component-local | None (committed on submit) |
| **Chat Messages** | `ChatPage.jsx` | `useState` | Component-local | None (resets on navigation) |

### Data Propagation Pattern

The application uses **top-down prop drilling** from `App.jsx` to all page components. There is no prop-drilling through intermediary components — `App.jsx` passes props directly to each route's `element` prop:

```
App.jsx
  ├── <Home profile={profile} friends={friends} />
  ├── <UserProfile profile={profile} setProfile={setProfile} />
  ├── <UpdateProfile profile={profile} setProfile={setProfile} />
  ├── <FriendsList friends={friends} />
  ├── <FriendProfile friends={friends} />
  └── <ChatPage friends={friends} />
```

---

## Folder Structure

```
Frontend_React_Application/
├── index.html                          # HTML shell with #root mount point
├── package.json                        # Dependencies and npm scripts
├── vite.config.js                      # Vite build configuration
├── eslint.config.js                    # ESLint rules
├── .gitignore                          # Git exclusion patterns
├── README.md                           # Project readme
│
├── public/                             # Static assets (served as-is)
│   ├── favicon.svg                     # Browser tab icon
│   └── icons.svg                       # SVG icon sprite
│
├── src/                                # Application source code
│   ├── main.jsx                        # Entry point — React DOM mount
│   ├── App.jsx                         # Root component — state, routing, providers
│   ├── index.css                       # Global stylesheet (3,044 lines)
│   │                                   #   L1-70:     Design tokens & resets
│   │                                   #   L71-514:   Base component styles
│   │                                   #   L516-949:  Chat feature styles
│   │                                   #   L951-1369: Profile & edit form styles
│   │                                   #   L1371-1789: Dashboard & connections styles
│   │                                   #   L1791-1891: Responsive media queries
│   │                                   #   L1893-3044: Theme skin overrides
│   │
│   ├── assets/                         # React-managed assets
│   │   └── MeetLogo.jsx                # SVG logo component (theme-aware)
│   │
│   ├── context/                        # React Context providers
│   │   └── ThemeContext.jsx            # Theme definitions, provider, useTheme hook
│   │
│   └── components/                     # UI components
│       ├── Home.jsx                    # Discovery dashboard page
│       ├── UserProfile.jsx             # User's own profile page
│       ├── UpdateProfile.jsx           # Profile editing form page
│       ├── FriendsList.jsx             # Connections grid page
│       ├── FriendProfile.jsx           # Friend detail page
│       ├── ChatPage.jsx                # Chat interface page
│       ├── ProfileSections.jsx         # 8 shared profile display components
│       ├── Navbar.jsx                  # Legacy navigation (unused)
│       │
│       └── layout/                     # Persistent layout components
│           ├── Layout.jsx              # Layout route wrapper
│           ├── Header.jsx              # Sticky header + responsive nav
│           ├── Header.css              # Header-specific styles (304 lines)
│           ├── ThemeSwitcher.jsx        # Theme skin selector dropdown
│           └── ThemeSwitcher.css        # ThemeSwitcher-specific styles (207 lines)
│
├── dist/                               # Production build output (git-ignored)
└── docs/                               # Documentation (this folder)
    └── ApplicationOverview.md          # This file
```

### Architectural Conventions

| Convention | Description |
|---|---|
| **Co-located CSS** | Layout components (`Header`, `ThemeSwitcher`) have dedicated `.css` files imported directly in their `.jsx` files. |
| **Monolithic global CSS** | All page-level and shared component styles live in `src/index.css`, organized by feature section with comment headers. |
| **Flat component directory** | Page components sit directly in `src/components/`; only layout components are nested in a `layout/` subdirectory. |
| **Single-file shared components** | All 8 `ProfileSection` components are exported from a single `ProfileSections.jsx` file as named exports. |
| **Assets as components** | The logo is a React component (`MeetLogo.jsx`) rather than a static SVG file, enabling theme-aware CSS variable references. |

---

## Data Flow

### Profile Data Flow Diagram

```mermaid
sequenceDiagram
    participant App as App.jsx
    participant UP as UserProfile
    participant EP as UpdateProfile
    participant PS as ProfileSections

    Note over App: profile state initialized<br/>with hardcoded object

    App->>UP: profile (props)
    UP->>PS: profile.gallery, profile.about,<br/>profile.personalInfo, etc.
    PS-->>UP: Rendered section cards

    App->>EP: profile, setProfile (props)
    Note over EP: Local state copies:<br/>interests[], gallery[]

    EP->>EP: User edits form fields
    EP->>EP: Add/remove interests & gallery items

    EP->>App: setProfile(newProfile) on submit
    Note over App: profile state updates,<br/>React re-renders downstream

    App->>UP: Updated profile (props)
```

### Chat Data Flow Diagram

```mermaid
sequenceDiagram
    participant App as App.jsx
    participant CP as ChatPage
    participant Timer as setTimeout

    App->>CP: friends[] (props)
    Note over CP: useParams() extracts :id<br/>finds friend in array

    CP->>CP: User types message
    CP->>CP: messages[] updated with user bubble
    CP->>Timer: Schedule mock reply (1.5s)
    Timer-->>CP: Simulated friend reply added
    CP->>CP: Auto-scroll to bottom
```

### Theme Data Flow Diagram

```mermaid
sequenceDiagram
    participant User
    participant TS as ThemeSwitcher
    participant TC as ThemeContext
    participant DOM as document.documentElement
    participant LS as localStorage

    User->>TS: Clicks theme option
    TS->>TC: setTheme('professional')
    TC->>TC: useState updates theme key
    TC->>DOM: useEffect → setProperty()<br/>for each CSS variable
    TC->>DOM: setAttribute('data-theme', 'professional')
    TC->>LS: setItem('meet-theme', 'professional')
    Note over DOM: CSS vars cascade to all elements<br/>[data-theme] selectors activate
```

---

## Design Philosophy

### 1. Multi-Skin Visual Identity

The application is designed around three complete visual skins, each targeting a different user sensibility:

| Principle | Implementation |
|---|---|
| **Modern** | Dark backgrounds (`#050816`), glassmorphism (`backdrop-filter: blur`), neon gradient CTAs (`blue → pink → purple`), animated gradient shifts |
| **Professional** | Clean white surfaces, structured borders (`#E2E8F0`), navy primary (`#1E3A8A`), minimal shadows, corporate trust aesthetic |
| **Traditional** | Warm ivory canvas with linen dot pattern, burgundy (`#5C1D24`) + gold (`#D6A85C`) palette, serif headings (Playfair Display), elegant rounded cards |

### 2. Three-Tier Shadow System

Every interactive card uses a progressive shadow elevation model:

```
--shadow-soft     → Resting state (subtle depth)
--shadow-premium  → Default card elevation (prominent presence)
--shadow-hover    → Hover/active state (maximum elevation)
```

### 3. Component Reusability via Composition

Profile display is decomposed into 8 atomic section components (`ProfileHero`, `ProfileGallery`, `ProfileAbout`, etc.) that are composed differently by `UserProfile` and `FriendProfile`:

```
UserProfile renders:                FriendProfile renders:
  ProfileHero (+ edit button)         ProfileHero (no children)
  ProfileGallery                      ProfileGallery
  ProfileAbout                        ProfileAbout
  ProfilePersonalInfo                 (skipped)
  ProfileOccupation                   ProfileOccupation
  ProfileLocation                     (skipped)
  ProfileLifestyle                    ProfileLifestyle
  ProfileInterests                    ProfileInterests
```

`ProfileHero` accepts a `children` prop, enabling `UserProfile` to inject an "Update Profile" button without modifying the shared component.

### 4. CSS Architecture Strategy

```
┌──────────────────────────────────────────────────────────┐
│  index.css                                               │
│  ┌────────────────────────────────────────┐               │
│  │  :root { design tokens }              │  ← Tier 1     │
│  │  Base component styles                │    (always)    │
│  │  Feature-grouped styles               │               │
│  │  Responsive media queries             │               │
│  └────────────────────────────────────────┘               │
│  ┌────────────────────────────────────────┐               │
│  │  [data-theme="modern"] { ... }        │  ← Tier 2     │
│  │  [data-theme="professional"] { ... }  │    (per-skin)  │
│  │  [data-theme="traditional"] { ... }   │               │
│  └────────────────────────────────────────┘               │
├──────────────────────────────────────────────────────────┤
│  Header.css          — co-located with Header.jsx        │ ← Tier 3
│  ThemeSwitcher.css   — co-located with ThemeSwitcher.jsx │   (component)
└──────────────────────────────────────────────────────────┘
```

- **Tier 1 (Global)**: Design tokens in `:root`, resets, and all feature styles live in `index.css`.
- **Tier 2 (Skin Overrides)**: Theme-specific override blocks at the bottom of `index.css` use `[data-theme]` attribute selectors with CSS nesting (`& .class`).
- **Tier 3 (Component-Scoped)**: Complex layout components (`Header`, `ThemeSwitcher`) have co-located CSS files for encapsulation.

### 5. Responsive Design Approach

The application uses a **desktop-first** approach with a single primary breakpoint at `768px`:

| Viewport | Layout Behavior |
|---|---|
| **> 768px** | Two-column grids for dashboard and profile; desktop header nav visible; full theme switcher label |
| **≤ 768px** | Single-column stacks; hamburger menu replaces desktop nav; theme switcher shows icon only; chat goes full-height |

### 6. Micro-Interactions & Animation

| Animation | Element | Effect |
|---|---|---|
| `translateY(-2px to -4px)` | Cards, buttons | Hover lift effect |
| `scale(1.03-1.05)` | Profile pics, gallery images | Hover zoom |
| `popIn` keyframes | Chat bubbles | Scale + fade entrance |
| `spin-ring` keyframes | Chat empty state | Rotating dashed ring around avatar |
| `pulse-dot` keyframes | Online status indicator | Pulsing green dot |
| `pulse-active` keyframes | Mobile nav active dot | Breathing opacity cycle |
| `gradientShift` keyframes | Modern theme submit button | Animated gradient position shift |
| `fadeIn` keyframes | Mobile backdrop overlay | Opacity transition |
| Hamburger → X | Mobile menu toggle | Three bars transform into cross via `rotate` + `translateY` |

### 7. Accessibility Baseline

| Feature | Implementation |
|---|---|
| `aria-label` | Applied to all icon-only buttons (send, back, call, video, attachments) |
| `aria-expanded` | Used on hamburger toggle and theme switcher trigger |
| `aria-haspopup` | Theme switcher trigger indicates dropdown presence |
| `role="listbox"` / `role="option"` / `aria-selected` | Theme panel options implement listbox pattern |
| Keyboard support | Escape key closes mobile menu and theme dropdown |
| Semantic HTML | `<header>`, `<main>`, `<nav>` elements used for document structure |
