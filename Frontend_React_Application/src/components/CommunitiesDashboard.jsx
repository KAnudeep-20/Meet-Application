import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./Communities.css";

export default function CommunitiesDashboard() {
  const { friends } = useAuth();
  const navigate = useNavigate();
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Modal form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [profilePicture, setProfilePicture] = useState("");
  const [invitedMembers, setInvitedMembers] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const fetchCommunities = async () => {
    try {
      const token = localStorage.getItem("meet_auth_token");
      const res = await fetch("http://localhost:5000/api/communities", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.data) {
        setCommunities(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch communities:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommunities();
  }, []);

  const handleToggleInvite = (friendId) => {
    setInvitedMembers(prev =>
      prev.includes(friendId)
        ? prev.filter(id => id !== friendId)
        : [...prev, friendId]
    );
  };

  const handleCreateCommunity = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    try {
      const token = localStorage.getItem("meet_auth_token");
      const res = await fetch("http://localhost:5000/api/communities", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          profilePicture: profilePicture.trim(),
          invitedMemberIds: invitedMembers
        })
      });

      const data = await res.json();
      if (data.success) {
        setShowCreateModal(false);
        // Clear form
        setName("");
        setDescription("");
        setProfilePicture("");
        setInvitedMembers([]);
        // Refresh list
        fetchCommunities();
      } else {
        alert(data.message || "Failed to create community");
      }
    } catch (err) {
      console.error("Failed to create community:", err);
      alert("Error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh", color: "var(--text-primary)" }}>
        <h3>Loading communities...</h3>
      </div>
    );
  }

  const defaultGroupPic = "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=150&auto=format&fit=crop&q=60";

  return (
    <div className="communities-dashboard" id="communities-dashboard-view">
      <div className="communities-header">
        <h1 className="communities-title">Communities</h1>
        <button 
          onClick={() => setShowCreateModal(true)} 
          className="comm-btn-primary"
          id="btn-open-create-community"
        >
          <span>+</span> Create Community
        </button>
      </div>

      {communities.length === 0 ? (
        <div className="communities-empty-state" id="communities-empty-state">
          <div className="communities-empty-icon">👥</div>
          <h3>You are not part of any communities yet</h3>
          <p>Create your own group, invite your connections, and share announcements or engage in nested discussions!</p>
          <button 
            onClick={() => setShowCreateModal(true)} 
            className="comm-btn-primary"
            style={{ margin: "0 auto" }}
          >
            Create Your First Community
          </button>
        </div>
      ) : (
        <div className="communities-grid">
          {communities.map((community) => (
            <div 
              key={community._id} 
              className="community-card"
              onClick={() => navigate(`/communities/${community._id}`)}
            >
              <div className="community-card-top">
                <img 
                  className="community-card-img" 
                  src={community.profilePicture || defaultGroupPic} 
                  alt={community.name}
                  onError={(e) => { e.target.src = defaultGroupPic; }}
                />
                <div className="community-card-info">
                  <h4 className="community-card-name">{community.name}</h4>
                  <p className="community-card-desc">{community.description || "No description provided."}</p>
                </div>
              </div>
              <div className="community-card-meta">
                <div className="community-card-members">
                  <span>👥</span> {community.members?.length || 0} members
                </div>
                <div>
                  Active {new Date(community.updatedAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE COMMUNITY MODAL */}
      {showCreateModal && (
        <div className="comm-modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="comm-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="comm-modal-header">
              <h3 className="comm-modal-title">Create New Community</h3>
              <button onClick={() => setShowCreateModal(false)} className="comm-modal-close">&times;</button>
            </div>
            <form onSubmit={handleCreateCommunity}>
              <div className="comm-modal-body">
                <div className="auth-form-group" style={{ marginBottom: "1rem" }}>
                  <label className="auth-label">Community Name</label>
                  <input
                    type="text"
                    className="auth-input"
                    placeholder="Enter community name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="auth-form-group" style={{ marginBottom: "1rem" }}>
                  <label className="auth-label">Description</label>
                  <textarea
                    className="auth-input"
                    style={{ minHeight: "80px", resize: "vertical" }}
                    placeholder="Describe what this community is about..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="auth-form-group" style={{ marginBottom: "1rem" }}>
                  <label className="auth-label">Community Image URL (Optional)</label>
                  <input
                    type="url"
                    className="auth-input"
                    placeholder="https://example.com/image.png"
                    value={profilePicture}
                    onChange={(e) => setProfilePicture(e.target.value)}
                  />
                </div>

                <div className="auth-form-group">
                  <label className="auth-label">Invite Connections</label>
                  {friends.length === 0 ? (
                    <div style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginTop: "0.5rem" }}>
                      No active connections to invite.
                    </div>
                  ) : (
                    <div className="invite-connections-list">
                      {friends.map((friend) => (
                        <div 
                          key={friend.id} 
                          className="invite-connection-item"
                          onClick={() => handleToggleInvite(friend.id)}
                        >
                          <input
                            type="checkbox"
                            className="invite-checkbox"
                            checked={invitedMembers.includes(friend.id)}
                            onChange={() => {}} // handled by click wrapper
                          />
                          <img 
                            className="invite-avatar" 
                            src={friend.profile_pic || "https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-vector-illustration_561158-3383.jpg"} 
                            alt={friend.personalInfo?.name} 
                          />
                          <span className="invite-name">{friend.personalInfo?.name || friend.email}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="comm-modal-footer">
                <button 
                  type="button" 
                  onClick={() => setShowCreateModal(false)} 
                  className="comm-btn-secondary"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="comm-btn-primary"
                  disabled={submitting}
                  id="btn-submit-create-community"
                >
                  {submitting ? "Creating..." : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
