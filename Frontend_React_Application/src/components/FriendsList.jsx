import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

export default function FriendsList({ friends }) {
    const nav = useNavigate();

    return (
        <div className="connections-container">
            <Link to="/" className="back">← Home</Link>
            <h1>My Connections</h1>
            
            <div className="connections-grid">
                {friends.map((fr) => (
                    <div className="connection-card" key={fr.id}>
                        <div className="connection-pic-wrapper">
                            <img className="connection-pic" src={fr.profile_pic} alt={fr.personalInfo?.name} />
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
                            {fr.about && fr.about.length > 90 ? `"${fr.about.substring(0, 90)}..."` : `"${fr.about}"`}
                        </p>
                        
                        <div className="connection-actions">
                            <button className="view-profile-btn" onClick={() => nav(`/friend/${fr.id}`)}>
                                View Profile
                            </button>
                            <button className="chat-btn" onClick={() => nav(`/friend/chat/${fr.id}`)}>
                                Chat
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}