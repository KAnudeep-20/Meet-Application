import { Link, useNavigate } from "react-router-dom";

export default function Home({ profile, friends }) {
    const nav = useNavigate();

    // Use first two friends as featured profiles, the rest as suggested matches
    const featuredFriends = friends.slice(0, 2);
    const suggestedFriends = friends.slice(2);

    const userAvatar = profile.profile_pic || "https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-vector-illustration_561158-3383.jpg";

    return (
        <div className="connections-container">
            <h1>Discovery Dashboard</h1>
            
            <div className="dashboard-layout">
                {/* Left Column: User Profile Summary & Navigation */}
                <div className="dashboard-column">
                    <div className="dashboard-user-card">
                        <img className="profile-pic" src={userAvatar} alt="profile" />
                        <h3 className="name">{profile.personalInfo?.name}</h3>
                        <div className="location">
                            {profile.location?.city}, {profile.location?.state}
                        </div>
                        <button className="view-profile-btn" onClick={() => nav("/profile")}>
                            My Profile
                        </button>
                    </div>

                    <div className="dashboard-nav-card">
                        <h4>Quick Navigation</h4>
                        <div className="dashboard-nav-links">
                            <Link to="/" className="dashboard-nav-link">✨ Discovery Home</Link>
                            <Link to="/profile" className="dashboard-nav-link">👤 My Profile</Link>
                            <Link to="/friends" className="dashboard-nav-link">💖 Connections</Link>
                            <Link to="/messages" className="dashboard-nav-link">💬 Messages</Link>
                        </div>
                    </div>
                </div>

                {/* Right Column: Discover connections */}
                <div className="dashboard-column">
                    {/* Featured Connections */}
                    <h2 className="discovery-section-title">Featured Connections</h2>
                    <div className="featured-grid">
                        {featuredFriends.map((friend) => (
                            <div className="featured-card" key={friend.id}>
                                <span className="featured-badge">Featured</span>
                                <img className="pic" src={friend.profile_pic} alt={friend.personalInfo?.name} />
                                <h4 className="name">{friend.personalInfo?.name}</h4>
                                <div className="occupation">{friend.occupation?.jobTitle}</div>
                                <button className="action-btn" onClick={() => nav(`/friend/${friend.id}`)}>
                                    View Profile
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Suggested Connections */}
                    <h2 className="discovery-section-title">Suggested Matches</h2>
                    <div className="suggestions-list">
                        {suggestedFriends.map((friend) => (
                            <div className="suggestion-item" key={friend.id}>
                                <img className="pic" src={friend.profile_pic} alt={friend.personalInfo?.name} />
                                <div className="suggestion-details">
                                    <h4 className="name">{friend.personalInfo?.name}</h4>
                                    <div className="meta">
                                        {friend.personalInfo?.age} yrs • {friend.location?.city}, {friend.location?.state}
                                    </div>
                                </div>
                                <div className="suggestion-actions">
                                    <button className="view-btn" onClick={() => nav(`/friend/${friend.id}`)}>
                                        View
                                    </button>
                                    <button className="chat-btn" onClick={() => nav(`/friend/chat/${friend.id}`)}>
                                        Chat
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}