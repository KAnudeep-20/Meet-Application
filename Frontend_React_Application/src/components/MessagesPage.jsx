import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function MessagesPage() {
    const navigate = useNavigate();
    const { currentUser, conversations, friends } = useAuth();

    // Helper: find friend data from participants
    const getOtherParticipant = (conv) => {
        if (!conv.participants || !currentUser) return null;
        const other = conv.participants.find(
            (p) => String(p._id || p) !== String(currentUser.id)
        );
        if (!other) return null;
        // If participants were populated (object with personalInfo), use directly
        if (other.personalInfo) return other;
        // Otherwise, look up from friends list
        const friendId = String(other._id || other);
        return friends.find((f) => String(f.id || f._id) === friendId) || null;
    };

    // Helper: format timestamp for display
    const formatTime = (timestamp) => {
        if (!timestamp) return "";
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return "Just now";
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays === 1) return "Yesterday";
        if (diffDays < 7) return date.toLocaleDateString([], { weekday: "short" });
        return date.toLocaleDateString([], { month: "short", day: "numeric" });
    };

    // Helper: get last message text (handles populated or raw object)
    const getLastMessageText = (lastMsg) => {
        if (!lastMsg) return "No messages yet";
        return lastMsg.text || "";
    };

    // Helper: get last message timestamp
    const getLastMessageTime = (lastMsg, conv) => {
        if (!lastMsg) return conv.updatedAt || conv.createdAt;
        return lastMsg.createdAt || lastMsg.updatedAt || conv.updatedAt;
    };

    // Helper: check if the last message was sent by the current user
    const isSentByMe = (lastMsg) => {
        if (!lastMsg) return false;
        const senderId = String(lastMsg.senderId?._id || lastMsg.senderId || "");
        return senderId === String(currentUser?.id);
    };

    // Empty state
    if (!conversations || conversations.length === 0) {
        return (
            <div className="messages-page">
                <div className="messages-header-bar">
                    <h1>Messages</h1>
                </div>
                <div className="messages-empty-state">
                    <div className="messages-empty-icon">
                        <svg viewBox="0 0 64 64" width="72" height="72" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="6" y="12" width="52" height="40" rx="8" />
                            <polyline points="6 20 32 38 58 20" />
                        </svg>
                    </div>
                    <h3>No conversations yet</h3>
                    <p>Start a conversation by visiting your connections and sending a message!</p>
                    <button className="messages-cta-btn" onClick={() => navigate("/friends")}>
                        Browse Connections
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="messages-page">
            <div className="messages-header-bar">
                <h1>Messages</h1>
                <span className="messages-count">{conversations.length} conversation{conversations.length !== 1 ? "s" : ""}</span>
            </div>

            <div className="messages-list">
                {conversations.map((conv) => {
                    const other = getOtherParticipant(conv);
                    if (!other) return null;

                    const name = other.personalInfo?.name || other.name || "Unknown";
                    const avatar = other.profile_pic || "https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-vector-illustration_561158-3383.jpg";
                    const friendId = String(other._id || other.id);
                    const lastMsg = conv.lastMessage;
                    const lastText = getLastMessageText(lastMsg);
                    const lastTime = formatTime(getLastMessageTime(lastMsg, conv));
                    const sentByMe = isSentByMe(lastMsg);
                    const isRead = lastMsg?.read || sentByMe;

                    return (
                        <div
                            key={conv._id}
                            className={`messages-item ${!isRead ? "unread" : ""}`}
                            onClick={() => navigate(`/friend/chat/${friendId}`)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => { if (e.key === "Enter") navigate(`/friend/chat/${friendId}`); }}
                        >
                            <div className="messages-item-avatar-wrap">
                                <img
                                    src={avatar}
                                    alt={name}
                                    className="messages-item-avatar"
                                />
                                {!isRead && <span className="messages-unread-dot" />}
                            </div>

                            <div className="messages-item-body">
                                <div className="messages-item-top">
                                    <h4 className="messages-item-name">{name}</h4>
                                    <span className={`messages-item-time ${!isRead ? "unread" : ""}`}>{lastTime}</span>
                                </div>
                                <div className="messages-item-bottom">
                                    <p className={`messages-item-preview ${!isRead ? "unread" : ""}`}>
                                        {sentByMe && <span className="messages-you-prefix">You: </span>}
                                        {lastText.length > 60 ? `${lastText.substring(0, 60)}…` : lastText}
                                    </p>
                                </div>
                            </div>

                            <div className="messages-item-chevron">
                                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="9 18 15 12 9 6" />
                                </svg>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
