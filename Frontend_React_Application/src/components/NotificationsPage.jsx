import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./Communities.css";

export default function NotificationsPage() {
  const { notifications, fetchNotifications, markNotificationAsRead, markAllNotificationsAsRead } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("meet_auth_token");
    if (token) {
      fetchNotifications(token);
    }
  }, []);

  const handleNotificationClick = async (notif) => {
    // Mark as read in DB/state
    if (!notif.read) {
      await markNotificationAsRead(notif._id);
    }

    // Redirect to community page
    if (notif.communityId) {
      navigate(`/communities/${notif.communityId._id || notif.communityId}`);
    }
  };

  const defaultAvatar = "https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-vector-illustration_561158-3383.jpg";

  // Render type-specific notification icons/colors
  const getNotificationIcon = (type) => {
    switch (type) {
      case "added_to_community": return "👥";
      case "removed_from_community": return "🚪";
      case "new_post": return "📝";
      case "new_reply": return "💬";
      default: return "🔔";
    }
  };

  return (
    <div className="notifications-page" id="notifications-page-view">
      <div className="notifications-header">
        <h1 className="communities-title">Notifications</h1>
        {notifications && notifications.some(n => !n.read) && (
          <button 
            onClick={markAllNotificationsAsRead} 
            className="comm-btn-secondary"
            id="btn-mark-all-read"
          >
            Mark All as Read
          </button>
        )}
      </div>

      {!notifications || notifications.length === 0 ? (
        <div className="notifications-empty" id="notifications-empty-state">
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🔔</div>
          <h3>Your notification inbox is empty</h3>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginTop: "0.5rem" }}>
            When connections invite you to communities or post updates, they will appear here.
          </p>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.map((notif) => (
            <div 
              key={notif._id} 
              className={`notification-item ${!notif.read ? "unread" : ""}`}
              onClick={() => handleNotificationClick(notif)}
            >
              <img 
                className="notification-avatar" 
                src={notif.senderId?.profile_pic || defaultAvatar} 
                alt={notif.senderId?.personalInfo?.name || "Sender"} 
              />
              <div className="notification-content-wrapper">
                <div className="notification-text">
                  <span style={{ marginRight: "0.5rem" }}>
                    {getNotificationIcon(notif.type)}
                  </span>
                  {notif.content}
                </div>
                <div className="notification-time">
                  {new Date(notif.createdAt).toLocaleString()}
                </div>
              </div>
              {!notif.read && <div className="notification-unread-dot" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
