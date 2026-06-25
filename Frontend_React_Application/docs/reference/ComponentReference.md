# Component Reference API

This reference catalog provides a detailed technical breakdown of every React component in the **Meet** application.

---

## 1. Core Orchestrator & Layout Shells

### `App`

- **Source Code**: [App.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/App.jsx)
- **Description**: The top-level root component. It boots up the `ThemeProvider`, manages the authenticated user's state, declares the static `friends` list array, and configures the React Router navigation table.
- **Props**: None
- **State Hooks**:
  | Variable Name | Hook Type | Initial Value | Purpose |
  |---|---|---|---|
  | `profile` | `useState` | User mock metadata object | Global user profile state that propagates values down to forms and displays |
- **Composition**:
  - `<ThemeProvider>`
  - `<BrowserRouter>`
  - `<Routes>`
  - `<Route element={<Layout />}>` (Renders: `<Home>`, `<UserProfile>`, `<UpdateProfile>`, `<FriendsList>`, `<FriendProfile>`, and `<ChatPage>`)

---

### `Layout`

- **Source Code**: [Layout.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Layout.jsx)
- **Description**: The core layout wrapper routing component. Mounts a persistent header at the top and nests sub-routes in a central scrollable `<main>` frame.
- **Props**: None
- **State Hooks**: None (Stateless)
- **Composition**:
  - `<Header>`
  - `<Outlet />` (React Router view slot)

---

### `Header`

- **Source Code**: [Header.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/Header.jsx)
- **Description**: Sticky top navigation bar. Renders brand logo anchors, a desktop link list, a runtime theme switcher, and an interactive slide-down menu for smaller mobile screens.
- **Props**: None
- **State Hooks**:
  | Variable Name | Hook Type | Initial Value | Purpose |
  |---|---|---|---|
  | `mobileMenuOpen` | `useState` | `false` | Controls the visibility transition of the mobile slide-down navigation panel |
- **Ref Hooks**:
  | Ref Name | Element Binding | Target Purpose |
  |---|---|---|
  | `menuRef` | `nav.header-nav-mobile` | Detect clicks outside the mobile menu to trigger auto-close |
  | `toggleRef` | `button.header-mobile-toggle` | Excludes toggle clicks from outside click listeners to prevent toggling collisions |
- **Consumed Hooks**:
  - `useLocation()` (`react-router-dom`): Evaluates `location.pathname` to calculate active nav route highlights and trigger menu closures.
  - `useEffect()` (`react`):
    - *Effect 1*: Sets `mobileMenuOpen(false)` whenever the active route updates.
    - *Effect 2*: Listens to `mousedown` globally to collapse the mobile menu on outside clicks.
    - *Effect 3*: Listens to `keydown` globally to collapse the menu when pressing `Escape`.
- **Composition**:
  - `<Link to="/">` wrapping `<MeetLogo>`
  - `<ThemeSwitcher>`

---

### `ThemeSwitcher`

- **Source Code**: [ThemeSwitcher.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/layout/ThemeSwitcher.jsx)
- **Description**: Theme dropdown control in the Header. Permits selecting Modern, Professional, and Traditional visual styles, rendering preview color dots for each option.
- **Props**: None
- **State Hooks**:
  | Variable Name | Hook Type | Initial Value | Purpose |
  |---|---|---|---|
  | `open` | `useState` | `false` | Manages the dropdown selection panel dropdown visibility state |
- **Ref Hooks**:
  | Ref Name | Element Binding | Target Purpose |
  |---|---|---|
  | `panelRef` | `div.theme-panel` | Detect clicks outside the picker panel to close the dropdown |
  | `triggerRef` | `button.theme-trigger` | Excludes toggle clicks from outside click detectors |
- **Consumed Hooks**:
  - `useTheme()` (`ThemeContext`): Retrieves active `theme` string, memoized `setTheme` trigger, and the master `themes` definitions dictionary.
  - `useEffect()` (`react`):
    - *Effect 1*: Attaches global `mousedown` listener to collapse the dropdown on outside click.
    - *Effect 2*: Attaches global `keydown` listener to collapse the dropdown when pressing `Escape`.
- **Composition**:
  - Iterates over `THEME_KEYS` to list selectable option buttons, rendering preview dots.

---

### `Navbar` *(Legacy)*

- **Source Code**: [Navbar.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/Navbar.jsx)
- **Description**: Legacy menu bar containing horizontal routes. Superseded by the responsive layout header.
- **Props**: None
- **State Hooks**: None (Stateless)
- **Composition**:
  - Renders raw React Router `<Link>` components to `/`, `/profile`, `/friends`, and `/friend/chat/1`.

---

## 2. Page-Level View Components

### `Home`

- **Source Code**: [Home.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/Home.jsx)
- **Description**: The primary discovery landing page dashboard. Splits into a left-side profile overview sidebar card and a right-side discovery dashboard area (featured profiles grid and suggested matches vertical list).
- **Props**:
  | Prop Name | Type | Required? | Source | Purpose |
  |---|---|---|---|---|
  | `profile` | `Object` | Yes | `App.jsx` state | Renders name, avatar, and locations in the sidebar summary card |
  | `friends` | `Array` | Yes | `App.jsx` const | List of mock profiles partitioned into featured and suggested segments |
- **State Hooks**: None (Stateless)
- **Consumed Hooks**:
  - `useNavigate()` (`react-router-dom`): Handles transitions when clicking "My Profile", "View Profile", or "Chat" buttons.
- **Composition**:
  - Renders featured connection grids and suggested match rows inline.

---

### `UserProfile`

- **Source Code**: [UserProfile.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/UserProfile.jsx)
- **Description**: Core page that presents the active user's own profile segments (lifestyle choices, location details, interests tag cloud, and photo attachments).
- **Props**:
  | Prop Name | Type | Required? | Source | Purpose |
  |---|---|---|---|---|
  | `profile` | `Object` | Yes | `App.jsx` state | Contains all user personal information to render profile sections |
  | `setProfile` | `Function`| No | `App.jsx` setter | Passed down for editing support |
- **State Hooks**: None (Stateless)
- **Consumed Hooks**:
  - `useNavigate()` (`react-router-dom`): Handles navigation to `/edit-profile` on "Update Profile" button click.
- **Composition**:
  - `<ProfileHero>` (Injects the "Update Profile" button into its child slot)
  - `<ProfileGallery>`
  - `<ProfileAbout>`
  - `<ProfilePersonalInfo>`
  - `<ProfileOccupation>`
  - `<ProfileLocation>`
  - `<ProfileLifestyle>`
  - `<ProfileInterests>`

---

### `FriendProfile`

- **Source Code**: [FriendProfile.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/FriendProfile.jsx)
- **Description**: Displays a selected connection's detailed profile in read-only mode, fetching details by extracting the route ID and filtering the connection list.
- **Props**:
  | Prop Name | Type | Required? | Source | Purpose |
  |---|---|---|---|---|
  | `friends` | `Array` | Yes | `App.jsx` const | Connection data source used to query details |
- **State Hooks**: None (Stateless)
- **Consumed Hooks**:
  - `useParams()` (`react-router-dom`): Extracts the ID from the route path segment `/friend/:id`.
- **Composition**:
  - `<ProfileHero>` (Renders without children, omitting the update button)
  - `<ProfileGallery>`
  - `<ProfileAbout>`
  - `<ProfileOccupation>`
  - `<ProfileLifestyle>`
  - `<ProfileInterests>`
  *(PersonalInfo and Location panels are omitted for privacy)*

---

### `UpdateProfile`

- **Source Code**: [UpdateProfile.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/UpdateProfile.jsx)
- **Description**: Controlled multi-section form that edits user details, location coordinates, lifestyle parameters, interests tag list, and photo gallery.
- **Props**:
  | Prop Name | Type | Required? | Source | Purpose |
  |---|---|---|---|---|
  | `profile` | `Object` | Yes | `App.jsx` state | Populates default values for fields using `defaultValue` |
  | `setProfile` | `Function`| Yes | `App.jsx` setter | Invoked to submit form changes and update state |
- **State Hooks**:
  | Variable Name | Hook Type | Initial Value | Purpose |
  |---|---|---|---|
  | `interests` | `useState` | `profile.interests` | Array state managing the user's interest tags |
  | `gallery` | `useState` | `profile.gallery` | Array state managing user photo URLs |
  | `interestInput`| `useState` | `""` | Binds text typed in the "Add Interest" field |
  | `galleryInput` | `useState` | `""` | Binds URL text typed in the "Add Photo" field |
- **Consumed Hooks**:
  - `useNavigate()` (`react-router-dom`): Redirects the user to `/profile` after saving form changes.
- **Composition**:
  - Renders input sections, custom option tags, and a submission button bar inline.

---

### `FriendsList`

- **Source Code**: [FriendsList.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/FriendsList.jsx)
- **Description**: Renders a connection catalog directory showing connections' names, ages, profiles, locations, and descriptions.
- **Props**:
  | Prop Name | Type | Required? | Source | Purpose |
  |---|---|---|---|---|
  | `friends` | `Array` | Yes | `App.jsx` const | Loop source containing connection profiles |
- **State Hooks**: None (Stateless)
- **Consumed Hooks**:
  - `useNavigate()` (`react-router-dom`): Navigates users to `/friend/:id` or `/friend/chat/:id`.
- **Composition**:
  - Renders a list of `.connection-card` containers inline.

---

### `ChatPage`

- **Source Code**: [ChatPage.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/ChatPage.jsx)
- **Description**: Page containing active chat logs, dynamic interest-based talking prompts, and automated mock responses from the connection.
- **Props**:
  | Prop Name | Type | Required? | Source | Purpose |
  |---|---|---|---|---|
  | `friends` | `Array` | Yes | `App.jsx` const | List used to find connection metadata matching the route ID |
- **State Hooks**:
  | Variable Name | Hook Type | Initial Value | Purpose |
  |---|---|---|---|
  | `msg` | `useState` | `""` | Holds active text typed into the text input area |
  | `messages` | `useState` | `[]` | Array of message objects: `{ sender, text, timestamp }` |
- **Ref Hooks**:
  | Ref Name | Element Binding | Target Purpose |
  |---|---|---|
  | `chatEndRef` | Empty baseline `div` | Target anchor used to auto-scroll the message window when sending messages |
- **Consumed Hooks**:
  - `useParams()` (`react-router-dom`): Extracts the friend ID from the URL path segment `/friend/chat/:id`.
  - `useNavigate()` (`react-router-dom`): Handles transition redirects back to the friend's profile page.
  - `useEffect()` (`react`): Triggers `scrollToBottom()` on changes to `messages`.
- **Composition**:
  - Renders message feeds, icebreaker prompts, and input footer fields.

---

## 3. Reusable Profile Section Components

The following shared sub-components are exported from [ProfileSections.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/components/ProfileSections.jsx).

### `ProfileHero`

- **Description**: Rendered as the left column header block containing avatars, full names, locations, and age indicators.
- **Props**:
  | Prop Name | Type | Required? | Purpose |
  |---|---|---|---|
  | `profile` | `Object` | Yes | Data object wrapping `profile_pic`, `personalInfo`, and `location` |
  | `children` | `ReactNode` | No | Child slot for adding action buttons (e.g. "Update Profile") |
- **Implementation**:
  ```jsx
  export function ProfileHero({ profile, children }) {
      return (
          <div className="profile-hero-card">
              <img className="hero-pic" src={profile.profile_pic} alt="profile" />
              <h2>{profile.personalInfo?.name}</h2>
              <div className="hero-meta">
                  {profile.personalInfo?.age} yrs • {profile.personalInfo?.gender} • {profile.location?.city}
              </div>
              {children}
          </div>
      );
  }
  ```

---

### `ProfileGallery`

- **Description**: Renders photo arrays in a two-column layout grid.
- **Props**:
  | Prop Name | Type | Required? | Purpose |
  |---|---|---|---|
  | `gallery` | `Array` | Yes | List of image URL strings to render |
- **Implementation**:
  ```jsx
  export function ProfileGallery({ gallery }) {
      if (!gallery || gallery.length === 0) return null;
      return (
          <div className="profile-card">
              <h3>Gallery</h3>
              <div className="gallery-grid">
                  {gallery.map((img, idx) => (
                      <img key={idx} className="gallery-img" src={img} alt={`Gallery ${idx + 1}`} />
                  ))}
              </div>
          </div>
      );
  }
  ```

---

### `ProfileAbout`

- **Description**: Section card presenting biography descriptions surrounded by double quotation marks.
- **Props**:
  | Prop Name | Type | Required? | Purpose |
  |---|---|---|---|
  | `about` | `String` | Yes | Biography text content |
- **Implementation**:
  ```jsx
  export function ProfileAbout({ about }) {
      return (
          <div className="profile-card">
              <h3>About Me</h3>
              <p className="about-text">"{about}"</p>
          </div>
      );
  }
  ```

---

### `ProfilePersonalInfo`

- **Description**: Structured key-value table mapping basic metadata values.
- **Props**:
  | Prop Name | Type | Required? | Purpose |
  |---|---|---|---|
  | `personalInfo` | `Object` | Yes | Data object wrapping name, birth dates, ages, and gender values |
- **Implementation**:
  ```jsx
  export function ProfilePersonalInfo({ personalInfo }) {
      return (
          <div className="profile-card">
              <h3>Personal Information</h3>
              <div className="info-grid">
                  <div className="info-label">Name</div>
                  <div className="info-value">{personalInfo?.name}</div>
                  <div className="info-label">Date of Birth</div>
                  <div className="info-value">{personalInfo?.dob}</div>
                  <div className="info-label">Age</div>
                  <div className="info-value">{personalInfo?.age} years</div>
                  <div className="info-label">Gender</div>
                  <div className="info-value">{personalInfo?.gender}</div>
              </div>
          </div>
      );
  }
  ```

---

### `ProfileOccupation`

- **Description**: Key-value layout displaying job positions and company names.
- **Props**:
  | Prop Name | Type | Required? | Purpose |
  |---|---|---|---|
  | `occupation` | `Object` | Yes | Data object wrapping `jobTitle` and `company` strings |
- **Implementation**:
  ```jsx
  export function ProfileOccupation({ occupation }) {
      return (
          <div className="profile-card">
              <h3>Occupation</h3>
              <div className="info-grid">
                  <div className="info-label">Job Title</div>
                  <div className="info-value">{occupation?.jobTitle}</div>
                  <div className="info-label">Company</div>
                  <div className="info-value">{occupation?.company}</div>
              </div>
          </div>
      );
  }
  ```

---

### `ProfileLocation`

- **Description**: Key-value table mapping city, state, and country coordinates.
- **Props**:
  | Prop Name | Type | Required? | Purpose |
  |---|---|---|---|
  | `location` | `Object` | Yes | Data object wrapping city, state, and country strings |
- **Implementation**:
  ```jsx
  export function ProfileLocation({ location }) {
      return (
          <div className="profile-card">
              <h3>Location</h3>
              <div className="info-grid">
                  <div className="info-label">City</div>
                  <div className="info-value">{location?.city}</div>
                  <div className="info-label">State</div>
                  <div className="info-value">{location?.state}</div>
                  <div className="info-label">Country</div>
                  <div className="info-value">{location?.country}</div>
              </div>
          </div>
      );
  }
  ```

---

### `ProfileLifestyle`

- **Description**: Key-value table listing lifestyle preferences.
- **Props**:
  | Prop Name | Type | Required? | Purpose |
  |---|---|---|---|
  | `lifestyle` | `Object` | Yes | Lifestyle preferences object |
- **Implementation**:
  ```jsx
  export function ProfileLifestyle({ lifestyle }) {
      return (
          <div className="profile-card">
              <h3>Lifestyle</h3>
              <div className="info-grid">
                  <div className="info-label">Smoking</div>
                  <div className="info-value">{lifestyle?.smoking}</div>
                  <div className="info-label">Drinking</div>
                  <div className="info-value">{lifestyle?.drinking}</div>
                  <div className="info-label">Drugs</div>
                  <div className="info-value">{lifestyle?.drugs}</div>
                  <div className="info-label">Diet</div>
                  <div className="info-value">{lifestyle?.diet}</div>
                  <div className="info-label">Exercise</div>
                  <div className="info-value">{lifestyle?.exercise}</div>
                  <div className="info-label">Pets</div>
                  <div className="info-value">{lifestyle?.pets}</div>
              </div>
          </div>
      );
  }
  ```

---

### `ProfileInterests`

- **Description**: Section card that maps interest lists to horizontal pill elements.
- **Props**:
  | Prop Name | Type | Required? | Purpose |
  |---|---|---|---|
  | `interests` | `Array` | Yes | List of interest strings |
- **Implementation**:
  ```jsx
  export function ProfileInterests({ interests }) {
      if (!interests || interests.length === 0) return null;
      return (
          <div className="profile-card">
              <h3>Interests</h3>
              <div className="interests-pills">
                  {interests.map((interest, idx) => (
                      <span key={idx} className="interest-pill">{interest}</span>
                  ))}
              </div>
          </div>
      );
  }
  ```

---

## 4. Brand & Visual Vector Assets

### `MeetLogo`

- **Source Code**: [MeetLogo.jsx](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/src/assets/MeetLogo.jsx)
- **Description**: Brand logo SVG vector element. It renders intersecting rings using SVG masks to color the overlap intersection based on theme variables (`--logo-left`, `--logo-right`, `--logo-blend`).
- **Props**:
  | Prop Name | Type | Required? | Default Value | Purpose |
  |---|---|---|---|---|
  | `size` | `Number` | No | `40` | Sizing control (in pixels) for the SVG |
  | `className`| `String` | No | `""` | Custom stylesheet class wrapper |
- **State Hooks**: None (Stateless)
- **Design Configuration**:
  - *Left Ring Coordinate*: `cx="48" cy="36" r="22"`
  - *Right Ring Coordinate*: `cx="72" cy="36" r="22"`
  - *Overlap Clip Path*: Intersecting coordinates cropped using `clipPath`
  - *Stroke Width*: `8` (pixels)
