import UserProfile from "./components/UserProfile.jsx";
import UpdateProfile from "./components/UpdateProfile.jsx";
import FriendsList from "./components/FriendsList.jsx";
import Home from "./components/Home.jsx";
import ChatPage from "./components/ChatPage.jsx";
import MessagesPage from "./components/MessagesPage.jsx";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import FriendProfile from "./components/FriendProfile.jsx";
import Layout from "./components/layout/Layout.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PublicRoute from "./components/PublicRoute.jsx";
import LoginPage from "./components/LoginPage.jsx";
import SignupPage from "./components/SignupPage.jsx";
import OnboardingPage from "./components/OnboardingPage.jsx";
import AuthLayout from "./components/layout/AuthLayout.jsx";
import CommunitiesDashboard from "./components/CommunitiesDashboard.jsx";
import CommunityPage from "./components/CommunityPage.jsx";
import NotificationsPage from "./components/NotificationsPage.jsx";

function AppContent() {
    const { currentUser: profile, setCurrentUser: setProfile, friends } = useAuth();

    return (
        <Routes>
            {/* Public Guest-Only Routes */}
            <Route element={<PublicRoute />}>
                <Route element={<AuthLayout />}>
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/signup" element={<SignupPage />} />
                </Route>
            </Route>

            {/* Onboarding Route (Authenticated but not Onboarded) */}
            <Route element={<ProtectedRoute requireOnboarded={false} />}>
                <Route path="/onboarding" element={<OnboardingPage />} />
            </Route>

            {/* Protected Routes (Authenticated & Onboarded) */}
            <Route element={<ProtectedRoute requireOnboarded={true} />}>
                <Route element={<Layout />}>
                    <Route path="/" element={<Home profile={profile} friends={friends} />} />
                    <Route path="/profile" element={<UserProfile profile={profile} setProfile={setProfile} />} />
                    <Route path="/edit-profile" element={<UpdateProfile profile={profile} setProfile={setProfile} />} />
                    <Route path="/friends" element={<FriendsList friends={friends} />} />
                    <Route path="/friend/:id" element={<FriendProfile friends={friends} />} />
                    <Route path="/friend/chat/:id" element={<ChatPage friends={friends} />} />
                    <Route path="/messages" element={<MessagesPage />} />
                    <Route path="/communities" element={<CommunitiesDashboard />} />
                    <Route path="/communities/:communityId" element={<CommunityPage />} />
                    <Route path="/notifications" element={<NotificationsPage />} />
                </Route>
            </Route>
        </Routes>
    );
}

export default function App() {
    return (
        <ThemeProvider defaultTheme="modern">
            <AuthProvider>
                <BrowserRouter>
                    <AppContent />
                </BrowserRouter>
            </AuthProvider>
        </ThemeProvider>
    );
}