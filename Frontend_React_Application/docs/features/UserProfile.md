# User Profile & Friend Profile

> **Source Files**:
> [UserProfile.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/UserProfile.jsx) ·
> [FriendProfile.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/FriendProfile.jsx) ·
> [ProfileSections.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/ProfileSections.jsx) ·
> [index.css L951–1165](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L951-L1165)

---

## Table of Contents

- [1. Feature Overview](#1-feature-overview)
- [2. UserProfile Page Component](#2-userprofile-page-component)
- [3. FriendProfile Page Component](#3-friendprofile-page-component)
- [4. Profile Layout Architecture](#4-profile-layout-architecture)
- [5. Shared ProfileSections Components](#5-shared-profilesections-components)
  - [5.1 ProfileHero](#51-profilehero)
  - [5.2 ProfileGallery](#52-profilegallery)
  - [5.3 ProfileAbout](#53-profileabout)
  - [5.4 ProfilePersonalInfo](#54-profilepersonalinfo)
  - [5.5 ProfileOccupation](#55-profileoccupation)
  - [5.6 ProfileLocation](#56-profilelocation)
  - [5.7 ProfileLifestyle](#57-profilelifestyle)
  - [5.8 ProfileInterests](#58-profileinterests)
- [6. Composition Differences: UserProfile vs FriendProfile](#6-composition-differences-userprofile-vs-friendprofile)
- [7. Profile Data Model](#7-profile-data-model)
- [8. Navigation Flows](#8-navigation-flows)
- [9. CSS Architecture & Style Reference](#9-css-architecture--style-reference)
- [10. Responsive Behavior](#10-responsive-behavior)
- [11. Theme Skin Variations](#11-theme-skin-variations)

---

## 1. Feature Overview

The profile feature provides two page-level views that share 8 reusable section components:

| Page | Route | Purpose | Edit Capability |
|---|---|---|---|
| **UserProfile** | `/profile` | Display the authenticated user's own full profile | ✅ "Update Profile" button navigates to edit form |
| **FriendProfile** | `/friend/:id` | Display a friend's profile (read-only) | ❌ No edit functionality |

Both pages use the same two-column layout and compose from the same `ProfileSections.jsx` component library, but with different section selections and no edit button on the friend view.

---

## 2. UserProfile Page Component

**Source**: [UserProfile.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/UserProfile.jsx) (48 lines)

### Component Signature

```jsx
export default function UserProfile({ profile })
```

### Props

| Prop | Type | Required | Source | Purpose |
|---|---|---|---|---|
| `profile` | `object` | Yes | `App.jsx` state (`useState`) | The authenticated user's complete profile object |

### Internal State

This component is **stateless** — no `useState`, `useEffect`, or `useRef`.

### Hooks Consumed

| Hook | Import Source | Return Value Used | Purpose |
|---|---|---|---|
| `useNavigate()` | `react-router-dom` | `nav` function | Navigates to `/edit-profile` when "Update Profile" button is clicked |

### Imports

| Import | Source | Purpose |
|---|---|---|
| `useNavigate` | `react-router-dom` | Programmatic navigation |
| `Link` | `react-router-dom` | Back link to home |
| `ProfileHero` | `./ProfileSections` | Hero card with avatar + name |
| `ProfileGallery` | `./ProfileSections` | Photo gallery grid |
| `ProfileAbout` | `./ProfileSections` | About me text card |
| `ProfilePersonalInfo` | `./ProfileSections` | Name, DOB, age, gender grid |
| `ProfileOccupation` | `./ProfileSections` | Job title + company grid |
| `ProfileLocation` | `./ProfileSections` | City, state, country grid |
| `ProfileLifestyle` | `./ProfileSections` | Smoking, drinking, diet, etc. grid |
| `ProfileInterests` | `./ProfileSections` | Interest tag pills |

### User Interactions

| Interaction | Element | Handler | Result |
|---|---|---|---|
| Click "← Home" | `.back` `<Link>` | React Router `<Link to="/">` | Navigates to `/` |
| Click "Update Profile" | `.edit-btn` `<button>` | `onClick={() => nav("/edit-profile")}` | Navigates to `/edit-profile` |

### Section Composition

UserProfile renders **all 8** shared profile sections:

```jsx
<ProfileHero profile={profile}>
    <button className="edit-btn">Update Profile</button>   {/* ← children slot */}
</ProfileHero>
<ProfileGallery gallery={profile.gallery} />
<ProfileAbout about={profile.about} />
<ProfilePersonalInfo personalInfo={profile.personalInfo} />
<ProfileOccupation occupation={profile.occupation} />
<ProfileLocation location={profile.location} />
<ProfileLifestyle lifestyle={profile.lifestyle} />
<ProfileInterests interests={profile.interests} />
```

> **Key pattern**: The "Update Profile" button is injected into `ProfileHero` via the `children` prop — the shared component doesn't know about the edit button.

---

## 3. FriendProfile Page Component

**Source**: [FriendProfile.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/FriendProfile.jsx) (48 lines)

### Component Signature

```jsx
export default function FriendProfile({ friends })
```

### Props

| Prop | Type | Required | Source | Purpose |
|---|---|---|---|---|
| `friends` | `array` | Yes | `App.jsx` const | Full array of friend objects; component looks up the friend by URL param |

### Internal State

This component is **stateless**.

### Hooks Consumed

| Hook | Import Source | Return Value Used | Purpose |
|---|---|---|---|
| `useParams()` | `react-router-dom` | `{ id }` | Extracts the friend ID from the URL path `/friend/:id` |

### Friend Lookup Logic

**Source**: [FriendProfile.jsx L12–15](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/FriendProfile.jsx#L12-L15)

```jsx
const { id } = useParams();
const friend = friends.find((fr) => fr.id === Number(id));
```

| Step | Operation | Purpose |
|---|---|---|
| 1 | `useParams()` returns `{ id: "3" }` | URL parameter is always a string |
| 2 | `Number(id)` converts `"3"` → `3` | Friends have numeric `id` properties |
| 3 | `friends.find(fr => fr.id === Number(id))` | Finds matching friend object or `undefined` |

### Not Found State

If `friend` is `undefined` (invalid ID), the component renders a fallback:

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

### User Interactions

| Interaction | Element | Handler | Result |
|---|---|---|---|
| Click "← Friends" | `.back` `<Link>` | React Router `<Link to="/friends">` | Navigates to `/friends` |

### Section Composition

FriendProfile renders **6 of 8** shared profile sections (omits PersonalInfo and Location):

```jsx
<ProfileHero profile={friend} />                    {/* No children = no edit button */}
<ProfileGallery gallery={friend.gallery} />
<ProfileAbout about={friend.about} />
<ProfileOccupation occupation={friend.occupation} />
<ProfileLifestyle lifestyle={friend.lifestyle} />
<ProfileInterests interests={friend.interests} />
```

---

## 4. Profile Layout Architecture

Both UserProfile and FriendProfile use the same CSS Grid two-column layout.

**Source**: [index.css L951–969](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L951-L969)

### Layout Diagram

```
┌─────────────────────────────────────────────────────────────┐
│  ← Home (back link)                                         │
│  My Relationship Profile  /  Friend's Profile               │
├───────────────────┬─────────────────────────────────────────┤
│                   │                                         │
│  LEFT COLUMN      │  RIGHT COLUMN                           │
│  (320px)          │  (1fr — fills remaining space)          │
│                   │                                         │
│ ┌───────────────┐ │ ┌─────────────────────────────────────┐ │
│ │  HERO CARD    │ │ │  About Me                           │ │
│ │               │ │ │  "Looking to connect with..."       │ │
│ │   [Avatar]    │ │ └─────────────────────────────────────┘ │
│ │  190×190px    │ │                                         │
│ │               │ │ ┌─────────────────────────────────────┐ │
│ │  User Name    │ │ │  Personal Information               │ │
│ │  27 yrs •     │ │ │  Name      | Kandukoori Anudeep     │ │
│ │  Male •       │ │ │  DOB       | 1998-08-24             │ │
│ │  Hyderabad    │ │ │  Age       | 27 years               │ │
│ │               │ │ │  Gender    | Male                   │ │
│ │ [Update Prof] │ │ └─────────────────────────────────────┘ │
│ └───────────────┘ │                                         │
│                   │ ┌─────────────────────────────────────┐ │
│ ┌───────────────┐ │ │  Occupation                         │ │
│ │  Gallery      │ │ │  Job Title | Software Engineer      │ │
│ │ ┌─────┬─────┐ │ │ │  Company   | Tech Solutions         │ │
│ │ │ img │ img │ │ │ └─────────────────────────────────────┘ │
│ │ └─────┴─────┘ │ │                                         │
│ └───────────────┘ │ ┌─────────────────────────────────────┐ │
│                   │ │  Location                            │ │
│                   │ │  City    | Hyderabad                 │ │
│                   │ │  State   | Telangana                 │ │
│                   │ │  Country | India                     │ │
│                   │ └─────────────────────────────────────┘ │
│                   │                                         │
│                   │ ┌─────────────────────────────────────┐ │
│                   │ │  Lifestyle                           │ │
│                   │ │  Smoking  | No                       │ │
│                   │ │  Drinking | Socially                 │ │
│                   │ │  ...                                 │ │
│                   │ └─────────────────────────────────────┘ │
│                   │                                         │
│                   │ ┌─────────────────────────────────────┐ │
│                   │ │  Interests                           │ │
│                   │ │  [Coding] [Coffee] [Hiking] ...      │ │
│                   │ └─────────────────────────────────────┘ │
└───────────────────┴─────────────────────────────────────────┘
```

### Grid Configuration

| Property | Value | Purpose |
|---|---|---|
| `display` | `grid` | CSS Grid layout |
| `grid-template-columns` | `320px 1fr` | Fixed 320px left column + fluid right column |
| `gap` | `var(--spacing-md)` (24px) | Gutter between columns |
| `align-items` | `start` | Columns don't stretch to equal height |
| `margin-top` | `var(--spacing-sm)` (16px) | Space below page heading |

---

## 5. Shared ProfileSections Components

All 8 profile section components are exported from a **single file**: [ProfileSections.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/ProfileSections.jsx) (133 lines).

They are **all named exports** (no default export):

```jsx
export function ProfileHero({ ... }) { ... }
export function ProfileGallery({ ... }) { ... }
export function ProfileAbout({ ... }) { ... }
export function ProfilePersonalInfo({ ... }) { ... }
export function ProfileOccupation({ ... }) { ... }
export function ProfileLocation({ ... }) { ... }
export function ProfileLifestyle({ ... }) { ... }
export function ProfileInterests({ ... }) { ... }
```

### Component Summary Table

| Component | Props | CSS Class | Renders | Line Count |
|---|---|---|---|---|
| `ProfileHero` | `profile`, `children` | `.profile-hero-card` | Avatar + name + meta + optional action slot | L3–14 |
| `ProfileGallery` | `gallery` | `.profile-card` + `.gallery-grid` | 2-column image grid (or null if empty) | L16–28 |
| `ProfileAbout` | `about` | `.profile-card` + `.about-text` | Quoted bio paragraph | L30–37 |
| `ProfilePersonalInfo` | `personalInfo` | `.profile-card` + `.info-grid` | 4-row label-value grid | L39–57 |
| `ProfileOccupation` | `occupation` | `.profile-card` + `.info-grid` | 2-row label-value grid | L60–72 |
| `ProfileLocation` | `location` | `.profile-card` + `.info-grid` | 3-row label-value grid | L75–91 |
| `ProfileLifestyle` | `lifestyle` | `.profile-card` + `.info-grid` | 6-row label-value grid | L93–117 |
| `ProfileInterests` | `interests` | `.profile-card` + `.interests-pills` | Horizontal tag pill list (or null if empty) | L120–132 |

---

### 5.1 ProfileHero

**Source**: [ProfileSections.jsx L3–14](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/ProfileSections.jsx#L3-L14)

#### Props

| Prop | Type | Required | Purpose |
|---|---|---|---|
| `profile` | `object` | Yes | Profile object with `profile_pic`, `personalInfo`, and `location` |
| `children` | `ReactNode` | No | Optional action slot — UserProfile passes the "Update Profile" button here; FriendProfile passes nothing |

#### Data Bindings

| UI Element | Data Source | Example Value |
|---|---|---|
| Avatar image | `profile.profile_pic` | External image URL |
| User name | `profile.personalInfo?.name` | `"Kandukoori Anudeep"` |
| Meta line | `profile.personalInfo?.age`, `profile.personalInfo?.gender`, `profile.location?.city` | `"27 yrs • Male • Hyderabad"` |

#### Rendered DOM

```
<div class="profile-hero-card">
  <div class="profile-hero-card::before" />        ← CSS decorative radial gradient
  <img class="hero-pic" />                          ← 190×190px circular avatar
  <h2>User Name</h2>                               ← Serif heading
  <div class="hero-meta">27 yrs • Male • City</div> ← Uppercase meta line
  {children}                                         ← Optional edit button slot
</div>
```

#### Children Slot Pattern

```mermaid
graph LR
    subgraph UserProfile
        UP_Hero["ProfileHero(profile)"]
        EditBtn["<button class='edit-btn'><br/>Update Profile</button>"]
        UP_Hero -->|"children"| EditBtn
    end

    subgraph FriendProfile
        FP_Hero["ProfileHero(profile)"]
        NoChildren["(no children)"]
        FP_Hero -->|"children"| NoChildren
    end
```

---

### 5.2 ProfileGallery

**Source**: [ProfileSections.jsx L16–28](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/ProfileSections.jsx#L16-L28)

#### Props

| Prop | Type | Required | Purpose |
|---|---|---|---|
| `gallery` | `string[]` | Yes | Array of image URLs |

#### Guard Clause

```jsx
if (!gallery || gallery.length === 0) return null;
```

Returns `null` (renders nothing) if the gallery is empty or undefined.

#### Rendered DOM

```
<div class="profile-card">
  <h3>Gallery</h3>
  <div class="gallery-grid">                 ← 2-column CSS Grid
    <img class="gallery-img" alt="Gallery 1" />
    <img class="gallery-img" alt="Gallery 2" />
    ...
  </div>
</div>
```

#### Gallery Grid Styles

| Property | Value | Purpose |
|---|---|---|
| `grid-template-columns` | `repeat(2, 1fr)` | Fixed 2-column layout |
| `gap` | `12px` | Image spacing |
| Image `aspect-ratio` | `1` | Forces square images |
| Image hover | `scale(1.05)` + `accent-gold` border + `shadow-premium` | Zoom + highlight effect |

---

### 5.3 ProfileAbout

**Source**: [ProfileSections.jsx L30–37](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/ProfileSections.jsx#L30-L37)

#### Props

| Prop | Type | Required | Purpose |
|---|---|---|---|
| `about` | `string` | Yes | Bio/about text |

#### Rendered DOM

```
<div class="profile-card">
  <h3>About Me</h3>
  <p class="about-text">"Looking to connect with like-minded souls..."</p>
</div>
```

The text is **wrapped in literal quotation marks** in the JSX: `"{about}"` — producing `"Looking to connect..."` with typographic quotes.

---

### 5.4 ProfilePersonalInfo

**Source**: [ProfileSections.jsx L39–57](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/ProfileSections.jsx#L39-L57)

#### Props

| Prop | Type | Required | Purpose |
|---|---|---|---|
| `personalInfo` | `object` | Yes | Object with `name`, `dob`, `age`, `gender` |

#### Label-Value Rows

| Label | Accessor | Example Value |
|---|---|---|
| Name | `personalInfo?.name` | `"Kandukoori Anudeep"` |
| Date of Birth | `personalInfo?.dob` | `"1998-08-24"` |
| Age | `personalInfo?.age` | `"27 years"` (appended in JSX) |
| Gender | `personalInfo?.gender` | `"Male"` |

> **Note**: This section is **only rendered in UserProfile**, not in FriendProfile.

---

### 5.5 ProfileOccupation

**Source**: [ProfileSections.jsx L60–72](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/ProfileSections.jsx#L60-L72)

#### Props

| Prop | Type | Required | Purpose |
|---|---|---|---|
| `occupation` | `object` | Yes | Object with `jobTitle`, `company` |

#### Label-Value Rows

| Label | Accessor | Example Value |
|---|---|---|
| Job Title | `occupation?.jobTitle` | `"Software Engineer Intern"` |
| Company | `occupation?.company` | `"Tech Solutions"` |

---

### 5.6 ProfileLocation

**Source**: [ProfileSections.jsx L75–91](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/ProfileSections.jsx#L75-L91)

#### Props

| Prop | Type | Required | Purpose |
|---|---|---|---|
| `location` | `object` | Yes | Object with `city`, `state`, `country` |

#### Label-Value Rows

| Label | Accessor | Example Value |
|---|---|---|
| City | `location?.city` | `"Hyderabad"` |
| State | `location?.state` | `"Telangana"` |
| Country | `location?.country` | `"India"` |

> **Note**: This section is **only rendered in UserProfile**, not in FriendProfile.

---

### 5.7 ProfileLifestyle

**Source**: [ProfileSections.jsx L93–117](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/ProfileSections.jsx#L93-L117)

#### Props

| Prop | Type | Required | Purpose |
|---|---|---|---|
| `lifestyle` | `object` | Yes | Object with `smoking`, `drinking`, `drugs`, `diet`, `exercise`, `pets` |

#### Label-Value Rows

| Label | Accessor | Example Value |
|---|---|---|
| Smoking | `lifestyle?.smoking` | `"No"` |
| Drinking | `lifestyle?.drinking` | `"Socially"` |
| Drugs | `lifestyle?.drugs` | `"No"` |
| Diet | `lifestyle?.diet` | `"Non-Vegetarian"` |
| Exercise | `lifestyle?.exercise` | `"Active"` |
| Pets | `lifestyle?.pets` | `"Dogs"` |

---

### 5.8 ProfileInterests

**Source**: [ProfileSections.jsx L120–132](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/ProfileSections.jsx#L120-L132)

#### Props

| Prop | Type | Required | Purpose |
|---|---|---|---|
| `interests` | `string[]` | Yes | Array of interest tag strings |

#### Guard Clause

```jsx
if (!interests || interests.length === 0) return null;
```

Returns `null` if interests array is empty or undefined.

#### Rendered DOM

```
<div class="profile-card">
  <h3>Interests</h3>
  <div class="interests-pills">
    <span class="interest-pill">Coding</span>
    <span class="interest-pill">Coffee</span>
    <span class="interest-pill">Hiking</span>
    ...
  </div>
</div>
```

---

## 6. Composition Differences: UserProfile vs FriendProfile

### Section Comparison Table

| Section Component | UserProfile | FriendProfile | Difference Reason |
|---|---|---|---|
| `ProfileHero` | ✅ **with `children`** (edit button) | ✅ **without `children`** | Friend profile is read-only |
| `ProfileGallery` | ✅ | ✅ | Same in both |
| `ProfileAbout` | ✅ | ✅ | Same in both |
| `ProfilePersonalInfo` | ✅ | ❌ **Omitted** | Privacy — DOB/age/gender not exposed for friends |
| `ProfileOccupation` | ✅ | ✅ | Same in both |
| `ProfileLocation` | ✅ | ❌ **Omitted** | Privacy — full address not exposed for friends |
| `ProfileLifestyle` | ✅ | ✅ | Same in both |
| `ProfileInterests` | ✅ | ✅ | Same in both |

### Composition Diagram

```mermaid
graph TD
    subgraph UserProfile_Page["UserProfile (8 sections)"]
        UP_Hero["ProfileHero + edit button"]
        UP_Gallery["ProfileGallery"]
        UP_About["ProfileAbout"]
        UP_Personal["ProfilePersonalInfo"]
        UP_Occupation["ProfileOccupation"]
        UP_Location["ProfileLocation"]
        UP_Lifestyle["ProfileLifestyle"]
        UP_Interests["ProfileInterests"]
    end

    subgraph FriendProfile_Page["FriendProfile (6 sections)"]
        FP_Hero["ProfileHero (no children)"]
        FP_Gallery["ProfileGallery"]
        FP_About["ProfileAbout"]
        FP_Occupation["ProfileOccupation"]
        FP_Lifestyle["ProfileLifestyle"]
        FP_Interests["ProfileInterests"]
    end

    subgraph Shared["ProfileSections.jsx (shared library)"]
        S_Hero["ProfileHero"]
        S_Gallery["ProfileGallery"]
        S_About["ProfileAbout"]
        S_Personal["ProfilePersonalInfo"]
        S_Occupation["ProfileOccupation"]
        S_Location["ProfileLocation"]
        S_Lifestyle["ProfileLifestyle"]
        S_Interests["ProfileInterests"]
    end

    UP_Hero --> S_Hero
    UP_Gallery --> S_Gallery
    UP_About --> S_About
    UP_Personal --> S_Personal
    UP_Occupation --> S_Occupation
    UP_Location --> S_Location
    UP_Lifestyle --> S_Lifestyle
    UP_Interests --> S_Interests

    FP_Hero --> S_Hero
    FP_Gallery --> S_Gallery
    FP_About --> S_About
    FP_Occupation --> S_Occupation
    FP_Lifestyle --> S_Lifestyle
    FP_Interests --> S_Interests
```

### Other Differences

| Aspect | UserProfile | FriendProfile |
|---|---|---|
| **Route** | `/profile` | `/friend/:id` |
| **Data source** | `profile` prop (single object) | `friends` prop (array) → `find()` by URL param |
| **Back link** | `← Home` → `/` | `← Friends` → `/friends` |
| **Page heading** | `"My Relationship Profile"` | `"Friend's Profile"` |
| **Not-found state** | N/A (profile always exists) | Renders "Profile Not Found" with back link |
| **Edit capability** | "Update Profile" button in hero | None |

---

## 7. Profile Data Model

### Complete Profile Object Shape

**Source**: [App.jsx L13–44](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/App.jsx#L13-L44) (user profile state)

```javascript
{
    personalInfo: {
        name: "Kandukoori Anudeep",     // string
        dob: "1998-08-24",              // string (ISO date)
        age: 27,                         // number
        gender: "Male"                   // string
    },
    profile_pic: "https://...",          // string (URL)
    gallery: [                           // string[] (URLs)
        "https://...",
        "https://..."
    ],
    about: "Looking to connect...",      // string
    occupation: {
        jobTitle: "Software Engineer Intern",  // string
        company: "Tech Solutions"              // string
    },
    location: {
        city: "Hyderabad",              // string
        state: "Telangana",             // string
        country: "India"                // string
    },
    lifestyle: {
        smoking: "No",                  // string
        drinking: "Socially",           // string
        drugs: "No",                    // string
        diet: "Non-Vegetarian",         // string
        exercise: "Active",             // string
        pets: "Dogs"                    // string
    },
    interests: ["Coding", "Coffee", "Hiking", "Photography", "Gaming"]  // string[]
}
```

### Property-to-Section Mapping

| Profile Property | Section Component | Accessor Used |
|---|---|---|
| `profile_pic` | `ProfileHero` | `profile.profile_pic` |
| `personalInfo.name` | `ProfileHero`, `ProfilePersonalInfo` | `profile.personalInfo?.name` |
| `personalInfo.age` | `ProfileHero`, `ProfilePersonalInfo` | `profile.personalInfo?.age` |
| `personalInfo.gender` | `ProfileHero`, `ProfilePersonalInfo` | `profile.personalInfo?.gender` |
| `personalInfo.dob` | `ProfilePersonalInfo` | `personalInfo?.dob` |
| `location.city` | `ProfileHero`, `ProfileLocation` | `profile.location?.city` |
| `location.state` | `ProfileLocation` | `location?.state` |
| `location.country` | `ProfileLocation` | `location?.country` |
| `gallery` | `ProfileGallery` | `profile.gallery` |
| `about` | `ProfileAbout` | `profile.about` |
| `occupation.jobTitle` | `ProfileOccupation` | `occupation?.jobTitle` |
| `occupation.company` | `ProfileOccupation` | `occupation?.company` |
| `lifestyle.*` | `ProfileLifestyle` | `lifestyle?.smoking`, etc. |
| `interests` | `ProfileInterests` | `profile.interests` |

---

## 8. Navigation Flows

### UserProfile Navigation

```mermaid
graph LR
    Home["/ (Dashboard)"] -->|"My Profile btn/link"| UserProfile["/profile"]
    UserProfile -->|"← Home"| Home
    UserProfile -->|"Update Profile btn"| EditProfile["/edit-profile"]
    EditProfile -->|"Save / Cancel"| UserProfile
```

### FriendProfile Navigation

```mermaid
graph LR
    Friends["/friends"] -->|"View Profile btn"| FriendProfile["/friend/:id"]
    Dashboard["/ (Dashboard)"] -->|"Featured card click"| FriendProfile
    Chat["/friend/chat/:id"] -->|"Click avatar/name"| FriendProfile
    FriendProfile -->|"← Friends"| Friends
```

### Incoming Navigation Sources

| Target | Source | Element | Navigation Method |
|---|---|---|---|
| `/profile` | Home page | "My Profile" button + nav link | `useNavigate()` + `<Link>` |
| `/profile` | Header | "Profile" nav link | `<Link>` |
| `/profile` | Edit Profile | Save/Cancel | `useNavigate()` |
| `/friend/:id` | Friends list | "View Profile" button | `useNavigate()` |
| `/friend/:id` | Dashboard | Featured card button | `useNavigate()` |
| `/friend/:id` | Dashboard | Suggested "View" button | `useNavigate()` |
| `/friend/:id` | Chat page | Friend avatar/name click | `<Link>` |

---

## 9. CSS Architecture & Style Reference

### File Location

All profile styles live in [index.css L951–1165](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L951-L1165) (215 lines).

### Profile Layout Grid (L951–969)

| Class | Key Properties |
|---|---|
| `.profile-layout` | `display: grid; grid-template-columns: 320px 1fr; gap: var(--spacing-md); align-items: start` |
| `.profile-column-left` | `display: flex; flex-direction: column` |
| `.profile-column-right` | `display: flex; flex-direction: column` |

### Hero Card (L971–1051)

| Class | Key Properties |
|---|---|
| `.profile-hero-card` | `background: var(--secondary-burgundy); color: var(--text-light); border-radius: var(--radius-lg); box-shadow: var(--shadow-premium); border: 1px solid rgba(214,168,92,0.25); overflow: hidden; position: relative` |
| `.profile-hero-card::before` | Decorative radial gradient circle: `300×300px, rgba(214,168,92,0.15)`, positioned top-right |
| `.profile-hero-card .hero-pic` | `190×190px; border-radius: var(--radius-full); border: 5px solid var(--accent-gold); z-index: 1` |
| `.hero-pic:hover` | `transform: scale(1.03)` |
| `.profile-hero-card h2` | `font-family: var(--font-serif); font-size: 1.8rem; color: var(--text-light); z-index: 1` |
| `.profile-hero-card .hero-meta` | `color: var(--accent-gold); font-weight: 600; text-transform: uppercase; letter-spacing: 1.2px; z-index: 1` |
| `.profile-hero-card .edit-btn` | `background: var(--accent-gold); color: var(--secondary-burgundy); border-radius: var(--radius-full); padding: 10px 22px; box-shadow: 0 4px 10px rgba(0,0,0,0.15); z-index: 1` |
| `.edit-btn:hover` | `background: var(--accent-gold-hover); color: var(--text-light); translateY(-2px)` |

### Profile Card (Shared Wrapper) (L1053–1087)

| Class | Key Properties |
|---|---|
| `.profile-card` | `background: var(--bg-card); border-radius: var(--radius-lg); padding: var(--spacing-md); box-shadow: var(--shadow-soft); border: 1px solid var(--border-light); margin-bottom: var(--spacing-md)` |
| `.profile-card:hover` | `box-shadow: var(--shadow-premium); translateY(-2px)` |
| `.profile-card h3` | `font-family: var(--font-serif); font-size: 1.3rem; color: var(--secondary-burgundy); border-bottom: 2px solid var(--border-light); position: relative` |
| `.profile-card h3::after` | Decorative underline: `40×2px, var(--accent-gold), absolute bottom-left` |

### About Text (L1089–1096)

| Class | Key Properties |
|---|---|
| `.about-text` | `font-family: var(--font-sans); font-size: 1.05rem; color: var(--text-secondary); line-height: 1.7; font-style: italic` |

### Gallery Grid (L1098–1119)

| Class | Key Properties |
|---|---|
| `.gallery-grid` | `display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px` |
| `.gallery-img` | `width: 100%; aspect-ratio: 1; border-radius: var(--radius-sm); border: 2px solid var(--border-light); box-shadow: var(--shadow-soft)` |
| `.gallery-img:hover` | `scale(1.05); border-color: var(--accent-gold); box-shadow: var(--shadow-premium)` |

### Info Grid (Label-Value Layout) (L1121–1140)

| Class | Key Properties |
|---|---|
| `.info-grid` | `display: grid; grid-template-columns: 140px 1fr; gap: var(--spacing-xs) var(--spacing-sm)` |
| `.info-label` | `font-family: var(--font-sans); font-weight: 600; color: var(--text-secondary); font-size: 0.95rem` |
| `.info-value` | `font-family: var(--font-sans); color: var(--text-primary); font-weight: 500; font-size: 0.95rem` |

### Interest Pills (L1142–1165)

| Class | Key Properties |
|---|---|
| `.interests-pills` | `display: flex; flex-wrap: wrap; gap: 8px` |
| `.interest-pill` | `background: var(--primary-rose-light); color: var(--primary-rose); font-weight: 600; font-size: 0.85rem; padding: 6px 14px; border-radius: var(--radius-full); border: 1px solid rgba(200,92,111,0.1)` |
| `.interest-pill:hover` | `background: var(--primary-rose); color: var(--text-light); translateY(-1px)` |

---

## 10. Responsive Behavior

### Breakpoint: `768px`

**Source**: [index.css L1797–1800](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L1797-L1800)

```css
@media (max-width: 768px) {
    .profile-layout {
        grid-template-columns: 1fr;
        gap: var(--spacing-sm);
    }
}
```

| Viewport | Layout | Behavior |
|---|---|---|
| **Desktop (> 768px)** | `320px 1fr` two-column grid | Hero + gallery on left, info cards on right |
| **Mobile (≤ 768px)** | `1fr` single column | All sections stack vertically, gap shrinks to 16px |

### Hero Avatar Responsive Size

**Source**: [index.css L1807–1810](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/index.css#L1807-L1810)

```css
@media (max-width: 768px) {
    .profile-hero-card .hero-pic {
        width: 160px;
        height: 160px;
    }
}
```

| Viewport | Avatar Size |
|---|---|
| Desktop | 190×190px |
| Mobile | 160×160px |

---

## 11. Theme Skin Variations

The hero card and profile cards are heavily themed. Each skin applies distinct visual overrides.

### Hero Card Per-Theme

| Theme | Background | Heading Color | Meta Color | Edit Button | Decorative `::before` |
|---|---|---|---|---|---|
| **Traditional** | White `#FFFFFF` | `var(--secondary-burgundy)` | `var(--primary-rose)` | `var(--secondary-burgundy)` bg, white text | Hidden (`display: none`) |
| **Professional** | White `#FFFFFF` | `var(--text-primary)` (near-black) | `var(--primary-rose)` (navy) | `var(--primary-rose)` bg, white text | Hidden (`display: none`) |
| **Modern** | Gradient: `linear-gradient(135deg, rgba(59,130,246,0.20), rgba(139,92,246,0.15), rgba(236,72,153,0.12))` | `#F0F0FF` (lavender) | Gradient text via `background-clip` | Gradient `linear-gradient(135deg, #3B82F6, #EC4899)` | Hidden (`display: none`) |
| **Base (fallback)** | `var(--secondary-burgundy)` (dark) | `var(--text-light)` (white) | `var(--accent-gold)` | `var(--accent-gold)` bg | Visible (gold radial gradient) |

### Profile Card Per-Theme

| Theme | Background | Border | Shadow | h3 Color | h3 Underline |
|---|---|---|---|---|---|
| **Traditional** | White | `1.5px solid var(--border-light)` | `var(--shadow-premium)` | `var(--secondary-burgundy)` | `var(--accent-gold)`, 3px thick, rounded |
| **Professional** | White | `1px solid #E2E8F0` | `var(--shadow-premium)` | `var(--text-primary)` | Standard |
| **Modern** | `rgba(15,23,42,0.65)` + `backdrop-filter: blur(16px)` | `1px solid rgba(59,130,246,0.12)` | Blue-glow shadow | `#E2E8F0` (light gray) | Standard |

### Interest Pill Per-Theme

| Theme | Background | Color | Hover Background |
|---|---|---|---|
| **Traditional** | `var(--primary-rose-light)` | `var(--secondary-burgundy)` | `var(--accent-gold)` (gold) |
| **Professional** | `#F1F5F9` | `var(--text-primary)` | `var(--accent-gold)` (gold) |
| **Modern** | `rgba(59,130,246,0.1)` | `#3B82F6` (blue) | `linear-gradient(135deg, #3B82F6, #EC4899)` (gradient) |

### Hero Avatar Per-Theme

| Theme | Border Color | Shadow |
|---|---|---|
| **Traditional** | `var(--accent-gold)` | `var(--shadow-soft)` |
| **Professional** | `#E2E8F0` | `var(--shadow-soft)` |
| **Modern** | `rgba(59,130,246,0.3)` | Blue neon glow: `0 0 16px rgba(59,130,246,0.15), 0 0 32px rgba(236,72,153,0.08)` |
