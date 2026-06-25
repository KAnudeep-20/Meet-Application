# Friend Profile

> **Source Files**:
> [FriendProfile.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/FriendProfile.jsx) ·
> [ProfileSections.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/ProfileSections.jsx) ·
> [index.css L951–1165](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L951-L1165) ·
> [index.css L262–283](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L262-L283)
>
> **Related docs**: [UserProfile.md](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/docs/features/UserProfile.md) — shared `ProfileSections` components are documented in full detail there.

---

## Table of Contents

- [1. Feature Overview](#1-feature-overview)
- [2. FriendProfile Component](#2-friendprofile-component)
- [3. URL Parameter Extraction & Friend Lookup](#3-url-parameter-extraction--friend-lookup)
- [4. Not Found State](#4-not-found-state)
- [5. Section Composition](#5-section-composition)
- [6. Differences from UserProfile](#6-differences-from-userprofile)
- [7. Friend Data Model](#7-friend-data-model)
- [8. Navigation Flows](#8-navigation-flows)
- [9. Rendered DOM Structure](#9-rendered-dom-structure)
- [10. CSS Architecture & Style Reference](#10-css-architecture--style-reference)
- [11. Responsive Behavior](#11-responsive-behavior)
- [12. Theme Skin Variations](#12-theme-skin-variations)
- [13. Edge Cases & Error Handling](#13-edge-cases--error-handling)

---

## 1. Feature Overview

The Friend Profile page is a **read-only** profile viewer that displays a friend's information using shared `ProfileSections` components. It looks up the friend by ID extracted from the URL, and renders a subset of profile sections compared to the user's own profile view.

### Route

| Path | Component | Dynamic Segment | Props Received |
|---|---|---|---|
| `/friend/:id` | `<FriendProfile>` | `:id` — numeric friend identifier | `friends` (full array from `App.jsx`) |

### Key Characteristics

| Characteristic | Detail |
|---|---|
| **View mode** | Read-only — no edit functionality |
| **Data source** | URL param `id` → lookup in `friends` array |
| **Sections rendered** | 6 of 8 ProfileSections (omits PersonalInfo and Location) |
| **Hero card** | No children slot — no edit button rendered |
| **Error handling** | Renders "Profile Not Found" fallback for invalid IDs |
| **Back navigation** | Returns to `/friends` (Connections list) |

---

## 2. FriendProfile Component

**Source**: [FriendProfile.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/FriendProfile.jsx) (48 lines)

### Component Signature

```jsx
export default function FriendProfile({ friends })
```

### Props

| Prop | Type | Required | Source | Purpose |
|---|---|---|---|---|
| `friends` | `object[]` | Yes | `App.jsx` const | Full array of friend objects; the component searches this array to find the matching friend by URL parameter |

### Internal State

This component is **stateless** — no `useState`, `useEffect`, or `useRef` hooks.

### Hooks Consumed

| Hook | Import Source | Return Value Used | Purpose |
|---|---|---|---|
| `useParams()` | `react-router-dom` | `{ id }` (string) | Extracts the `:id` dynamic segment from the URL path |

### Imports

| Import | Source | Purpose |
|---|---|---|
| `useParams` | `react-router-dom` | URL parameter extraction |
| `Link` | `react-router-dom` | Back link navigation |
| `ProfileHero` | `./ProfileSections` | Hero card with avatar + name + meta |
| `ProfileGallery` | `./ProfileSections` | Photo gallery grid |
| `ProfileAbout` | `./ProfileSections` | About text card |
| `ProfileOccupation` | `./ProfileSections` | Job title + company grid |
| `ProfileLifestyle` | `./ProfileSections` | Lifestyle label-value grid |
| `ProfileInterests` | `./ProfileSections` | Interest tag pills |

> **Notably absent imports**: `ProfilePersonalInfo` and `ProfileLocation` are **not imported** — they are deliberately excluded from the friend view for privacy reasons.

### User Interactions

| Interaction | Element | Handler | Result |
|---|---|---|---|
| Click "← Friends" | `.back` `<Link>` | React Router `<Link to="/friends">` | Navigates to `/friends` |

---

## 3. URL Parameter Extraction & Friend Lookup

**Source**: [FriendProfile.jsx L12–15](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/FriendProfile.jsx#L12-L15)

### Implementation

```jsx
const { id } = useParams();
const friend = friends.find((fr) => fr.id === Number(id));
```

### Step-by-Step Lookup Process

```mermaid
graph LR
    URL["URL: /friend/3"]
    Params["useParams() → { id: '3' }"]
    Convert["Number('3') → 3"]
    Find["friends.find(fr => fr.id === 3)"]
    Result["friend = { id: 3, personalInfo: {...}, ... }"]

    URL --> Params --> Convert --> Find --> Result
```

### Type Coercion Detail

| Step | Operation | Input | Output | Type |
|---|---|---|---|---|
| 1 | `useParams()` extracts `:id` | URL path `/friend/3` | `"3"` | `string` |
| 2 | `Number(id)` converts | `"3"` | `3` | `number` |
| 3 | Strict equality `===` | `fr.id (number) === 3 (number)` | `true` / `false` | `boolean` |

The `Number()` conversion is necessary because:
- React Router's `useParams()` always returns strings
- Friend objects in `App.jsx` use numeric `id` values (`id: 1`, `id: 2`, etc.)
- Without conversion, `"3" === 3` would be `false` (strict equality, different types)

### Lookup Outcomes

| URL | `id` (string) | `Number(id)` | Friend Found? | Result |
|---|---|---|---|---|
| `/friend/1` | `"1"` | `1` | ✅ Yes | Rahul Sharma |
| `/friend/2` | `"2"` | `2` | ✅ Yes | Priya Reddy |
| `/friend/3` | `"3"` | `3` | ✅ Yes | Arjun Verma |
| `/friend/4` | `"4"` | `4` | ✅ Yes | Sneha Patel |
| `/friend/5` | `"5"` | `5` | ✅ Yes | Vikram Singh |
| `/friend/99` | `"99"` | `99` | ❌ No | `undefined` → Not Found state |
| `/friend/abc` | `"abc"` | `NaN` | ❌ No | `undefined` → Not Found state |

---

## 4. Not Found State

**Source**: [FriendProfile.jsx L17–24](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/FriendProfile.jsx#L17-L24)

When `friends.find()` returns `undefined`, the component renders a minimal fallback UI:

### Implementation

```jsx
if (!friend) {
    return (
        <div>
            <Link to="/friends" className="back">← Friends</Link>
            <h1>Profile Not Found</h1>
        </div>
    );
}
```

### Not Found DOM

```
<div>
  <a class="back" href="/friends">← Friends</a>
  <h1>Profile Not Found</h1>
</div>
```

### Not Found Behavior

| Aspect | Detail |
|---|---|
| **Trigger** | `friend` is `undefined` (no match in `friends` array) |
| **Visual** | Back link + "Profile Not Found" heading — no profile cards rendered |
| **Navigation** | "← Friends" link returns to `/friends` |
| **No redirect** | The component stays on the invalid URL — it does not auto-redirect |
| **No error boundary** | Uses simple conditional return, not React error boundaries |

### Not Found Flow Diagram

```mermaid
graph TD
    Navigate["User navigates to /friend/99"]
    Extract["useParams() → { id: '99' }"]
    Lookup["friends.find(fr => fr.id === 99)"]
    Check{{"friend exists?"}}
    NotFound["Render: 'Profile Not Found' + ← Friends link"]
    Profile["Render: Full profile view"]

    Navigate --> Extract --> Lookup --> Check
    Check -->|"undefined"| NotFound
    Check -->|"object"| Profile
```

---

## 5. Section Composition

FriendProfile renders **6 of 8** available ProfileSections components.

**Source**: [FriendProfile.jsx L26–47](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/FriendProfile.jsx#L26-L47)

### Section Rendering Order

| Order | Component | Prop Passed | Column | Card Type |
|---|---|---|---|---|
| 1 | `ProfileHero` | `profile={friend}` | Left | Hero (dark bg) |
| 2 | `ProfileGallery` | `gallery={friend.gallery}` | Left | Profile card |
| 3 | `ProfileAbout` | `about={friend.about}` | Right | Profile card |
| 4 | `ProfileOccupation` | `occupation={friend.occupation}` | Right | Profile card |
| 5 | `ProfileLifestyle` | `lifestyle={friend.lifestyle}` | Right | Profile card |
| 6 | `ProfileInterests` | `interests={friend.interests}` | Right | Profile card |

### Section Props Mapping

```jsx
<ProfileHero profile={friend} />
    // friend → profile.profile_pic, profile.personalInfo?.name,
    //          profile.personalInfo?.age, profile.personalInfo?.gender,
    //          profile.location?.city
    // No children passed → no edit button

<ProfileGallery gallery={friend.gallery} />
    // friend.gallery → ["https://..."]
    // Guard: returns null if empty

<ProfileAbout about={friend.about} />
    // friend.about → "Let's Connect and Grow Together..."

<ProfileOccupation occupation={friend.occupation} />
    // friend.occupation → { jobTitle, company }

<ProfileLifestyle lifestyle={friend.lifestyle} />
    // friend.lifestyle → { smoking, drinking, drugs, diet, exercise, pets }

<ProfileInterests interests={friend.interests} />
    // friend.interests → ["Reading", "Public Speaking", ...]
    // Guard: returns null if empty
```

### Omitted Sections

| Section | Reason for Omission |
|---|---|
| `ProfilePersonalInfo` | **Privacy** — DOB, exact age, and gender are considered sensitive. The hero card already shows age, gender, and city from the meta line. |
| `ProfileLocation` | **Privacy** — Full location breakdown (city, state, country) is considered too granular for a friend's view. City is still visible in the hero meta line. |

> **Note**: The hero meta line still displays `age • gender • city`, so basic demographic info is visible. The omitted sections provide the *detailed* versions (DOB, full address).

---

## 6. Differences from UserProfile

### Side-by-Side Comparison

| Aspect | UserProfile | FriendProfile |
|---|---|---|
| **Route** | `/profile` | `/friend/:id` |
| **Props received** | `profile` (single object) | `friends` (array) |
| **Data retrieval** | Direct prop access | `useParams()` + `friends.find()` |
| **Page heading** | `"My Relationship Profile"` | `"Friend's Profile"` |
| **Back link target** | `/` (Home) | `/friends` (Connections) |
| **Back link text** | `← Home` | `← Friends` |
| **Hero children** | `<button class="edit-btn">Update Profile</button>` | *(none)* |
| **Sections count** | 8 (all sections) | 6 (omits PersonalInfo, Location) |
| **Not found state** | N/A (profile always exists) | ✅ "Profile Not Found" fallback |
| **Edit capability** | ✅ (navigates to `/edit-profile`) | ❌ (read-only) |
| **Hooks used** | `useNavigate()` | `useParams()` |
| **Imports from ProfileSections** | All 8 components | 6 components (skips 2) |

### Visual Comparison of Layout Content

```
UserProfile:                       FriendProfile:
┌─────────────────────────┐        ┌─────────────────────────┐
│ ← Home                  │        │ ← Friends               │
│ My Relationship Profile  │        │ Friend's Profile         │
├──────────┬──────────────┤        ├──────────┬──────────────┤
│ Hero     │ About Me     │        │ Hero     │ About Me     │
│ + edit   │──────────────│        │ (no btn) │──────────────│
│ button   │ Personal Info│        │          │ Occupation   │
│──────────│──────────────│        │──────────│──────────────│
│ Gallery  │ Occupation   │        │ Gallery  │ Lifestyle    │
│          │──────────────│        │          │──────────────│
│          │ Location     │        │          │ Interests    │
│          │──────────────│        │          │              │
│          │ Lifestyle    │        └──────────┴──────────────┘
│          │──────────────│
│          │ Interests    │
└──────────┴──────────────┘
```

---

## 7. Friend Data Model

### Available Friends

**Source**: [App.jsx L46–210](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/App.jsx#L46-L210)

| ID | Name | Age | Gender | City, State | Job Title | Company |
|---|---|---|---|---|---|---|
| 1 | Rahul Sharma | 29 | Male | Mumbai, Maharashtra | Product Manager | Innovate Corp |
| 2 | Priya Reddy | 27 | Female | Bengaluru, Karnataka | Frontend Architect | Design Studio |
| 3 | Arjun Verma | 29 | Male | Delhi, NCR | Data Scientist | Analytics LLC |
| 4 | Sneha Patel | 30 | Female | Ahmedabad, Gujarat | Yoga Therapist | Wellness Center |
| 5 | Vikram Singh | 31 | Male | Chandigarh, Punjab | Musician | Self Employed |

### Friend Object Shape

```javascript
{
    id: number,                     // ← Matched against URL param
    personalInfo: {
        name: string,               // ← Hero: displayed as heading
        dob: string,                // ← NOT displayed (section omitted)
        age: number,                // ← Hero: meta line "X yrs"
        gender: string              // ← Hero: meta line
    },
    profile_pic: string,            // ← Hero: avatar image URL
    gallery: string[],              // ← ProfileGallery: image URLs
    about: string,                  // ← ProfileAbout: quoted text
    occupation: {
        jobTitle: string,           // ← ProfileOccupation: grid row
        company: string             // ← ProfileOccupation: grid row
    },
    location: {
        city: string,               // ← Hero meta: "• City" (NOT in Location card)
        state: string,              // ← NOT displayed (section omitted)
        country: string             // ← NOT displayed (section omitted)
    },
    lifestyle: {
        smoking: string,            // ← ProfileLifestyle: grid row
        drinking: string,           // ← ProfileLifestyle: grid row
        drugs: string,              // ← ProfileLifestyle: grid row
        diet: string,               // ← ProfileLifestyle: grid row
        exercise: string,           // ← ProfileLifestyle: grid row
        pets: string                // ← ProfileLifestyle: grid row
    },
    interests: string[]             // ← ProfileInterests: pill tags
}
```

### Data Usage Matrix

| Property | Hero Card | Gallery | About | Occupation | Lifestyle | Interests |
|---|---|---|---|---|---|---|
| `id` | — | — | — | — | — | — |
| `profile_pic` | ✅ avatar | — | — | — | — | — |
| `personalInfo.name` | ✅ heading | — | — | — | — | — |
| `personalInfo.age` | ✅ meta | — | — | — | — | — |
| `personalInfo.gender` | ✅ meta | — | — | — | — | — |
| `personalInfo.dob` | ❌ omitted | — | — | — | — | — |
| `location.city` | ✅ meta | — | — | — | — | — |
| `location.state` | ❌ omitted | — | — | — | — | — |
| `location.country` | ❌ omitted | — | — | — | — | — |
| `gallery[]` | — | ✅ images | — | — | — | — |
| `about` | — | — | ✅ text | — | — | — |
| `occupation.jobTitle` | — | — | — | ✅ row | — | — |
| `occupation.company` | — | — | — | ✅ row | — | — |
| `lifestyle.*` | — | — | — | — | ✅ rows | — |
| `interests[]` | — | — | — | — | — | ✅ pills |

---

## 8. Navigation Flows

### Incoming Navigation (How users reach FriendProfile)

```mermaid
graph LR
    Friends["/friends<br/>FriendsList"]
    Dashboard["/<br/>Dashboard"]
    Chat["/friend/chat/:id<br/>ChatPage"]
    FP["/friend/:id<br/>FriendProfile"]

    Friends -->|"View Profile btn<br/>useNavigate()"| FP
    Dashboard -->|"Featured card btn<br/>useNavigate()"| FP
    Dashboard -->|"Suggested View btn<br/>useNavigate()"| FP
    Chat -->|"Click friend name/avatar<br/>Link component"| FP
```

### Incoming Sources Detail

| Source Page | Element | Navigation Method | URL Generated |
|---|---|---|---|
| FriendsList | "View Profile" button | `onClick={() => nav(`/friend/${friend.id}`)}` | `/friend/1`, `/friend/2`, etc. |
| Dashboard (Featured) | "View Profile" button | `onClick={() => nav(`/friend/${friend.id}`)}` | `/friend/1`, `/friend/2` |
| Dashboard (Suggested) | "View" button | `onClick={() => nav(`/friend/${friend.id}`)}` | `/friend/3`, `/friend/4`, `/friend/5` |
| ChatPage | Friend name link | `<Link to={`/friend/${friend.id}`}>` | `/friend/1`, etc. |
| ChatPage | Friend avatar link | `<Link to={`/friend/${friend.id}`}>` | `/friend/1`, etc. |

### Outgoing Navigation (Where users go from FriendProfile)

| Destination | Element | Navigation Method |
|---|---|---|
| `/friends` | "← Friends" back link | `<Link to="/friends" className="back">` |

### Full Navigation Context

```mermaid
graph TD
    subgraph FriendProfile_Page["/friend/:id — FriendProfile"]
        BackLink["← Friends (back link)"]
    end

    Dashboard["/ (Dashboard)"]
    FriendsList["/friends (Connections)"]
    Chat["/friend/chat/:id (Chat)"]

    Dashboard -->|"Featured card click"| FriendProfile_Page
    Dashboard -->|"Suggested View btn"| FriendProfile_Page
    FriendsList -->|"View Profile btn"| FriendProfile_Page
    Chat -->|"Click avatar/name"| FriendProfile_Page
    BackLink -->|"Click"| FriendsList
```

> **Note**: There is no direct navigation from FriendProfile to the ChatPage. To chat with the friend, the user must return to `/friends` and use the "Chat" button there.

---

## 9. Rendered DOM Structure

### Normal State (Friend Found)

```
<div>
│
├── <a class="back" href="/friends">← Friends</a>
│
├── <h1>Friend's Profile</h1>
│
└── <div class="profile-layout">                    ← CSS Grid (320px | 1fr)
    │
    ├── <div class="profile-column-left">
    │   │
    │   ├── <div class="profile-hero-card">          ← ProfileHero
    │   │   ├── <div class="::before" />             ← Decorative gradient (CSS)
    │   │   ├── <img class="hero-pic" />             ← 190×190px circle avatar
    │   │   ├── <h2>Rahul Sharma</h2>                ← Serif name heading
    │   │   ├── <div class="hero-meta">              ← "29 yrs • Male • Mumbai"
    │   │   └── (no children)                        ← No edit button
    │   │
    │   └── <div class="profile-card">               ← ProfileGallery
    │       ├── <h3>Gallery</h3>
    │       └── <div class="gallery-grid">
    │           └── <img class="gallery-img" /> × N
    │
    └── <div class="profile-column-right">
        │
        ├── <div class="profile-card">               ← ProfileAbout
        │   ├── <h3>About Me</h3>
        │   └── <p class="about-text">"Let's Connect and Grow Together..."</p>
        │
        ├── <div class="profile-card">               ← ProfileOccupation
        │   ├── <h3>Occupation</h3>
        │   └── <div class="info-grid">
        │       ├── <div class="info-label">Job Title</div>
        │       ├── <div class="info-value">Product Manager</div>
        │       ├── <div class="info-label">Company</div>
        │       └── <div class="info-value">Innovate Corp</div>
        │
        ├── <div class="profile-card">               ← ProfileLifestyle
        │   ├── <h3>Lifestyle</h3>
        │   └── <div class="info-grid">
        │       ├── Smoking: No
        │       ├── Drinking: No
        │       ├── Drugs: No
        │       ├── Diet: Vegetarian
        │       ├── Exercise: Moderate
        │       └── Pets: None
        │
        └── <div class="profile-card">               ← ProfileInterests
            ├── <h3>Interests</h3>
            └── <div class="interests-pills">
                ├── <span class="interest-pill">Reading</span>
                ├── <span class="interest-pill">Public Speaking</span>
                ├── <span class="interest-pill">Networking</span>
                └── <span class="interest-pill">Chess</span>
```

### Not Found State

```
<div>
  <a class="back" href="/friends">← Friends</a>
  <h1>Profile Not Found</h1>
</div>
```

---

## 10. CSS Architecture & Style Reference

FriendProfile reuses the same CSS as UserProfile. All styles are documented in full detail in [UserProfile.md → Section 9](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/docs/features/UserProfile.md).

### CSS File Locations

| CSS Section | File | Lines | Content |
|---|---|---|---|
| Back link | `index.css` | L262–283 | `.back` link styling |
| Profile layout | `index.css` | L951–969 | `.profile-layout`, `.profile-column-left`, `.profile-column-right` |
| Hero card | `index.css` | L971–1051 | `.profile-hero-card`, `.hero-pic`, `.hero-meta` |
| Profile cards | `index.css` | L1053–1087 | `.profile-card`, `.profile-card h3`, `.profile-card h3::after` |
| About text | `index.css` | L1089–1096 | `.about-text` |
| Gallery grid | `index.css` | L1098–1119 | `.gallery-grid`, `.gallery-img` |
| Info grid | `index.css` | L1121–1140 | `.info-grid`, `.info-label`, `.info-value` |
| Interest pills | `index.css` | L1142–1165 | `.interests-pills`, `.interest-pill` |

### Key Style Differences from UserProfile

Since FriendProfile **does not pass children** to `ProfileHero`, the `.edit-btn` styles ([index.css L1032–1051](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L1032-L1051)) are never applied on this page. All other styles are identical.

### Back Link Styles

**Source**: [index.css L262–283](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L262-L283)

| Class | Property | Value |
|---|---|---|
| `.back` | `display` | `inline-flex` |
| | `color` | `var(--primary-rose)` |
| | `font-family` | `var(--font-sans)` |
| | `font-weight` | `600` |
| | `font-size` | `0.95rem` |
| | `padding` | `8px 16px` |
| | `background-color` | `var(--primary-rose-light)` |
| | `border-radius` | `var(--radius-full)` |
| | `border` | `1px solid transparent` |
| `.back:hover` | `background-color` | `var(--primary-rose)` |
| | `color` | `var(--text-light)` |
| | `transform` | `translateX(-3px)` — slides left to reinforce "back" direction |

---

## 11. Responsive Behavior

FriendProfile inherits the same responsive breakpoints as UserProfile.

### Breakpoint: `768px`

**Source**: [index.css L1797–1810](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L1797-L1810)

| Viewport | Profile Layout | Hero Avatar |
|---|---|---|
| **Desktop (> 768px)** | `320px 1fr` two-column grid | 190×190px |
| **Mobile (≤ 768px)** | `1fr` single column (stacked) | 160×160px |

### Mobile Stacking Order

On mobile, the two-column grid collapses to a single column in DOM order:

```
1. ← Friends (back link)
2. Friend's Profile (h1)
3. Hero Card (avatar + name + meta)          ← was left column
4. Gallery Card                               ← was left column
5. About Me Card                              ← was right column
6. Occupation Card                            ← was right column
7. Lifestyle Card                             ← was right column
8. Interests Card                             ← was right column
```

---

## 12. Theme Skin Variations

FriendProfile inherits all theme variations from the shared profile styles. See [UserProfile.md → Section 11](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/docs/features/UserProfile.md) for full per-theme tables.

### Quick Theme Reference (FriendProfile-specific elements)

#### Hero Card (no edit button)

| Theme | Background | Name Color | Meta Color | Avatar Border |
|---|---|---|---|---|
| **Base** | `var(--secondary-burgundy)` (dark) | White | `var(--accent-gold)` | 5px `accent-gold` |
| **Modern** | Blue→purple→pink gradient | `#F0F0FF` lavender | Gradient text | `rgba(59,130,246,0.3)` + neon glow |
| **Professional** | White `#FFFFFF` | Near-black | Navy `var(--primary-rose)` | `#E2E8F0` |
| **Traditional** | White `#FFFFFF` | Burgundy | Rose `var(--primary-rose)` | `var(--accent-gold)` |

#### Back Link ("← Friends")

| Theme | Background | Color | Hover Background | Hover Color |
|---|---|---|---|---|
| **Base** | `var(--primary-rose-light)` | `var(--primary-rose)` | `var(--primary-rose)` | White |
| **Modern** | `rgba(59,130,246,0.1)` | Blue | Gradient | White |
| **Professional** | `#F1F5F9` | `var(--text-primary)` | `var(--primary-rose)` (navy) | White |
| **Traditional** | `var(--primary-rose-light)` | `var(--secondary-burgundy)` | Burgundy | White |

---

## 13. Edge Cases & Error Handling

### Handled Edge Cases

| Scenario | Trigger | Behavior |
|---|---|---|
| Invalid numeric ID | URL: `/friend/99` | `friends.find()` returns `undefined` → "Profile Not Found" rendered |
| Non-numeric ID | URL: `/friend/abc` | `Number("abc")` → `NaN` → `NaN === fr.id` is `false` for all → "Profile Not Found" |
| Empty string ID | URL: `/friend/` | React Router would not match this route (`:id` requires a value) → falls through to no matching route |
| Empty gallery | `friend.gallery = []` | `ProfileGallery` returns `null` — gallery card not rendered |
| Empty interests | `friend.interests = []` | `ProfileInterests` returns `null` — interests card not rendered |

### Unhandled Edge Cases

| Scenario | What Happens | Potential Improvement |
|---|---|---|
| `friends` prop is `undefined` | `TypeError: Cannot read property 'find' of undefined` | Add guard: `if (!friends) return <NotFound />` |
| `friends` prop is empty array | `friends.find()` returns `undefined` → "Profile Not Found" | Works correctly — same as invalid ID |
| Friend object missing `personalInfo` | `profile.personalInfo?.name` → `undefined` displayed | Optional chaining prevents crash but shows blank values |
| Friend object missing `profile_pic` | `<img src={undefined}>` → broken image | Could add fallback avatar |
| Negative ID | URL: `/friend/-1` | `Number("-1")` → `-1` → no match → "Profile Not Found" | Works correctly |
| Float ID | URL: `/friend/1.5` | `Number("1.5")` → `1.5` → no match (IDs are integers) → "Profile Not Found" | Works correctly |

### Data Flow Integrity

```mermaid
graph TD
    URL["URL: /friend/:id"]
    Params["useParams() → { id: string }"]
    Convert["Number(id)"]
    Valid{{"Is valid number?"}}
    Find["friends.find(fr => fr.id === num)"]
    Found{{"Friend exists?"}}
    Render["Render profile sections"]
    NotFound["Render 'Profile Not Found'"]

    URL --> Params --> Convert --> Valid
    Valid -->|"NaN"| Found
    Valid -->|"number"| Find --> Found
    Found -->|"object"| Render
    Found -->|"undefined"| NotFound
```

> **Note**: `NaN === NaN` is `false` in JavaScript, so `NaN` from `Number("abc")` will never match any friend's `id`, correctly falling through to the Not Found state.
