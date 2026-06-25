# Google OAuth Configuration Guide

This guide details the step-by-step process of creating a Google Cloud Project and generating a valid OAuth 2.0 Web Client ID to enable real Google authentication in the Connection Application.

---

## Google Cloud Console Configuration Steps

### Step 1: Create a Google Cloud Project
1. Open the [Google Cloud Console](https://console.cloud.google.com/).
2. Click the project dropdown in the top navigation bar and select **New Project**.
3. Name your project (e.g., `Connection-App`) and click **Create**.

### Step 2: Configure the OAuth Consent Screen
1. In the left sidebar, navigate to **APIs & Services** > **OAuth consent screen**.
2. Select **External** User Type (allows any valid Google account to log in) and click **Create**.
3. Fill in the **App information**:
   - App name: `Connection App`
   - User support email: Select your email
   - Developer contact information: Enter your email
4. Click **Save and Continue** through the Scopes step (the default scopes `.../auth/userinfo.profile` and `.../auth/userinfo.email` are sufficient).
5. On the **Test users** screen, click **Add Users** and enter the email addresses of the Google accounts you intend to use for testing.
6. Click **Save and Continue** and review the summary.

### Step 3: Create OAuth Client ID Credentials
1. In the left sidebar, navigate to **APIs & Services** > **Credentials**.
2. Click **+ Create Credentials** at the top and select **OAuth client ID**.
3. Set the **Application type** to **Web application**.
4. Set the **Name** (e.g., `Connection App Web Client`).
5. Under **Authorized JavaScript origins**, click **+ Add URI** and enter:
   - `http://localhost:5173` (Standard Vite local URL)
   - `http://localhost:5000` (Optional, backend port)
6. Under **Authorized redirect URIs**, you do not need to configure anything if using the Google Identity Services popup callback. If you decide to add one, you can specify:
   - `http://localhost:5173`
7. Click **Create**.
8. Copy the **Client ID** displayed in the popup.

---

## Environment Configuration

Once you have copied your Google Client ID, configure it in both backend and frontend applications:

### 1. Backend Configuration
In [connection-app-backend/.env](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/connection-app-backend/.env), set:
```env
GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID_HERE.apps.googleusercontent.com
```

### 2. Frontend Configuration
In [Frontend_React_Application/.env](file:///c:/Users/anudeep/Documents/SUPER_APPS_INTERNSHIP/Frontend_React_Application/.env), set:
```env
VITE_GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID_HERE.apps.googleusercontent.com
```
