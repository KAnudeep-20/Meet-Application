import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./Communities.css";

export default function CommunityPage() {
  const { communityId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPostContent, setNewPostContent] = useState("");
  const [replyContents, setReplyContents] = useState({}); // { postId: replyText }
  const [activeMemberMenuId, setActiveMemberMenuId] = useState(null);
  const [userRole, setUserRole] = useState("Member"); // Current user's role in this community

  const fetchCommunityDetails = async () => {
    try {
      const token = localStorage.getItem("meet_auth_token");
      
      // Fetch community details
      const commRes = await fetch(`http://localhost:5000/api/communities/${communityId}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const commData = await commRes.json();
      
      if (commData.success) {
        setCommunity(commData.data);
        
        // Find current user's role
        const myMemberObj = commData.data.members.find(
          m => String(m.memberId._id || m.memberId) === String(currentUser.id)
        );
        if (myMemberObj) {
          setUserRole(myMemberObj.role);
        }

        // Fetch posts
        const postsRes = await fetch(`http://localhost:5000/api/communities/${communityId}/posts`, {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const postsData = await postsRes.json();
        if (postsData.success) {
          setPosts(postsData.data);
        }
      } else {
        alert(commData.message || "Failed to load community details");
        navigate("/communities");
      }
    } catch (err) {
      console.error("Error loading community details:", err);
      navigate("/communities");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommunityDetails();

    // Listen for real-time posts & replies updates via Socket.io
    const token = localStorage.getItem("meet_auth_token");
    // Connect socket and listen
    const socket = useAuth.socket; // wait, let's read the socket from authContext
  }, [communityId]);

  // Set up socket listeners
  const { socket } = useAuth();
  useEffect(() => {
    if (socket) {
      const handleNewPost = ({ communityId: updatedCommId, post }) => {
        if (String(updatedCommId) === String(communityId)) {
          setPosts(prev => {
            if (prev.some(p => p._id === post._id)) return prev;
            return [post, ...prev];
          });
        }
      };

      const handleNewReply = ({ communityId: updatedCommId, postId, reply }) => {
        if (String(updatedCommId) === String(communityId)) {
          setPosts(prev => prev.map(post => {
            if (post._id === postId) {
              const replies = post.replies || [];
              if (replies.some(r => r._id === reply._id)) return post;
              return { ...post, replies: [...replies, reply] };
            }
            return post;
          }));
        }
      };

      const handleRemoved = ({ communityId: removedCommId }) => {
        if (String(removedCommId) === String(communityId)) {
          alert("You have been removed from this community by an admin.");
          navigate("/communities");
        }
      };

      socket.on("new-community-post", handleNewPost);
      socket.on("new-community-reply", handleNewReply);
      socket.on("removed-from-community-feed", handleRemoved);

      return () => {
        socket.off("new-community-post", handleNewPost);
        socket.off("new-community-reply", handleNewReply);
        socket.off("removed-from-community-feed", handleRemoved);
      };
    }
  }, [socket, communityId, navigate]);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    try {
      const token = localStorage.getItem("meet_auth_token");
      const res = await fetch(`http://localhost:5000/api/communities/${communityId}/posts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ content: newPostContent.trim() })
      });
      const data = await res.json();
      if (data.success) {
        setNewPostContent("");
        // Socket broadcast handles live feed updates, but we append directly too for latency compensation
        setPosts(prev => {
          if (prev.some(p => p._id === data.data._id)) return prev;
          return [data.data, ...prev];
        });
      }
    } catch (err) {
      console.error("Failed to post:", err);
    }
  };

  const handleCreateReply = async (e, postId) => {
    e.preventDefault();
    const replyText = replyContents[postId] || "";
    if (!replyText.trim()) return;

    try {
      const token = localStorage.getItem("meet_auth_token");
      const res = await fetch(`http://localhost:5000/api/communities/${communityId}/posts/${postId}/replies`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ content: replyText.trim() })
      });
      const data = await res.json();
      if (data.success) {
        setReplyContents(prev => ({ ...prev, [postId]: "" }));
        setPosts(prev => prev.map(post => {
          if (post._id === postId) {
            const replies = post.replies || [];
            if (replies.some(r => r._id === data.data._id)) return post;
            return { ...post, replies: [...replies, data.data] };
          }
          return post;
        }));
      }
    } catch (err) {
      console.error("Failed to reply:", err);
    }
  };

  const handleExitCommunity = async () => {
    if (!window.confirm("Are you sure you want to leave this community?")) return;

    // Check sole admin validation client-side
    if (userRole === "Admin") {
      const adminCount = community.members.filter(m => m.role === "Admin").length;
      if (adminCount === 1 && community.members.length > 1) {
        alert("You are the sole Admin of this community. Please make another member Admin before leaving.");
        return;
      }
    }

    try {
      const token = localStorage.getItem("meet_auth_token");
      const res = await fetch(`http://localhost:5000/api/communities/${communityId}/leave`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        navigate("/communities");
      } else {
        alert(data.message || "Failed to leave community");
      }
    } catch (err) {
      console.error("Error leaving community:", err);
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!window.confirm("Are you sure you want to remove this member from the community?")) return;

    try {
      const token = localStorage.getItem("meet_auth_token");
      const res = await fetch(`http://localhost:5000/api/communities/${communityId}/members/${memberId}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setActiveMemberMenuId(null);
        fetchCommunityDetails();
      } else {
        alert(data.message || "Failed to remove member");
      }
    } catch (err) {
      console.error("Error removing member:", err);
    }
  };

  const handleMemberClickAction = (action, memberId) => {
    setActiveMemberMenuId(null);
    if (action === "profile") {
      if (String(memberId) === String(currentUser.id)) {
        navigate("/profile");
      } else {
        navigate(`/friend/${memberId}`);
      }
    } else if (action === "chat") {
      if (String(memberId) === String(currentUser.id)) {
        alert("You cannot chat with yourself.");
      } else {
        navigate(`/friend/chat/${memberId}`);
      }
    }
  };

  if (loading || !community) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh", color: "var(--text-primary)" }}>
        <h3>Loading community details...</h3>
      </div>
    );
  }

  const defaultGroupPic = "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=150&auto=format&fit=crop&q=60";
  const defaultAvatar = "https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-vector-illustration_561158-3383.jpg";

  // Filter admins for admin display list
  const adminMembers = community.members.filter(m => m.role === "Admin");

  return (
    <div className="community-page" id="community-page-view">
      {/* LEFT COLUMN: Sidebar info & exit */}
      <aside className="community-sidebar">
        <div className="community-sidebar-details">
          <img 
            className="community-sidebar-img" 
            src={community.profilePicture || defaultGroupPic} 
            alt={community.name}
            onError={(e) => { e.target.src = defaultGroupPic; }}
          />
          <h2 className="community-sidebar-name">{community.name}</h2>
          <p className="community-sidebar-desc">{community.description || "No description provided."}</p>
        </div>

        <div className="community-sidebar-section">
          <div className="community-sidebar-section-title">
            <span>Role</span>
            <span className={`member-role-badge ${userRole.toLowerCase()}`}>{userRole}</span>
          </div>
        </div>

        <div className="community-sidebar-section">
          <h4 className="community-sidebar-section-title">Admins ({adminMembers.length})</h4>
          <div className="admin-list-container">
            {adminMembers.map((admin) => (
              <div key={admin.memberId?._id} className="admin-list-item">
                <img 
                  className="admin-avatar" 
                  src={admin.memberId?.profile_pic || defaultAvatar} 
                  alt={admin.memberId?.personalInfo?.name} 
                />
                <span className="admin-name">{admin.memberId?.personalInfo?.name || "Administrator"}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="community-sidebar-section" style={{ borderTop: "1px dashed var(--border-light)", paddingTop: "1rem" }}>
          <button 
            onClick={handleExitCommunity} 
            className="comm-btn-danger" 
            style={{ width: "100%" }}
            id="btn-leave-community"
          >
            Leave Community
          </button>
        </div>
      </aside>

      {/* CENTER COLUMN: Feed Posts & Announcements */}
      <section className="community-feed">
        <div className="create-post-box">
          <form onSubmit={handleCreatePost}>
            <textarea
              className="create-post-textarea"
              placeholder="Post an update, question, or announcement to the community..."
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              required
            />
            <div className="create-post-actions">
              <button 
                type="submit" 
                className="comm-btn-primary"
                id="btn-submit-community-post"
              >
                Post Update
              </button>
            </div>
          </form>
        </div>

        {posts.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-secondary)", background: "var(--bg-card)", borderRadius: "var(--radius-lg)", border: "1px solid var(--border-light)" }}>
            <h4>No updates in this feed yet.</h4>
            <p style={{ fontSize: "0.9rem" }}>Be the first to share something with the group!</p>
          </div>
        ) : (
          posts.map((post) => (
            <div key={post._id} className="feed-post-card">
              <div className="post-header">
                <img 
                  className="post-author-avatar" 
                  src={post.authorId?.profile_pic || defaultAvatar} 
                  alt={post.authorId?.personalInfo?.name} 
                />
                <div className="post-author-info">
                  <span className="post-author-name">{post.authorId?.personalInfo?.name || "Community Member"}</span>
                  <span className="post-time">{new Date(post.createdAt).toLocaleString()}</span>
                </div>
              </div>

              <div className="post-content">
                {post.content}
              </div>

              {/* Nested Replies Section */}
              <div className="post-replies-wrapper">
                <div className="replies-list">
                  {post.replies && post.replies.map((reply) => (
                    <div key={reply._id} className="reply-item">
                      <img 
                        className="reply-author-avatar" 
                        src={reply.authorId?.profile_pic || defaultAvatar} 
                        alt={reply.authorId?.personalInfo?.name} 
                      />
                      <div className="reply-content-wrapper">
                        <div className="reply-author-meta">
                          <span className="reply-author-name">{reply.authorId?.personalInfo?.name || "Member"}</span>
                          <span className="reply-time">{new Date(reply.createdAt).toLocaleTimeString()}</span>
                        </div>
                        <div className="reply-text">
                          {reply.content}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Reply Form */}
                <form onSubmit={(e) => handleCreateReply(e, post._id)} className="reply-input-box">
                  <input
                    type="text"
                    className="reply-input"
                    placeholder="Write a reply..."
                    value={replyContents[post._id] || ""}
                    onChange={(e) => setReplyContents(prev => ({ ...prev, [post._id]: e.target.value }))}
                    required
                  />
                  <button type="submit" className="reply-btn-submit">Reply</button>
                </form>
              </div>
            </div>
          ))
        )}
      </section>

      {/* RIGHT COLUMN: Sidebar members directory */}
      <aside className="members-sidebar">
        <h3 className="members-sidebar-title">Members ({community.members?.length || 0})</h3>
        <div className="member-grid">
          {community.members && community.members.map((m) => {
            const memberUser = m.memberId;
            if (!memberUser) return null;
            const isMe = String(memberUser._id) === String(currentUser.id);
            const isTargetAdmin = m.role === "Admin";
            
            return (
              <div 
                key={memberUser._id} 
                className="member-item"
                onClick={() => setActiveMemberMenuId(activeMemberMenuId === memberUser._id ? null : memberUser._id)}
              >
                <img 
                  className="member-item-avatar" 
                  src={memberUser.profile_pic || defaultAvatar} 
                  alt={memberUser.personalInfo?.name} 
                />
                <span className="member-item-name">
                  {memberUser.personalInfo?.name || memberUser.email} {isMe && "(You)"}
                </span>
                <span className={`member-role-badge ${m.role.toLowerCase()}`}>{m.role}</span>

                {/* Action dropdown absolute menu */}
                {activeMemberMenuId === memberUser._id && (
                  <>
                    <div 
                      style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 90 }} 
                      onClick={(e) => { e.stopPropagation(); setActiveMemberMenuId(null); }} 
                    />
                    <div className="member-action-menu" onClick={(e) => e.stopPropagation()}>
                      <button 
                        onClick={() => handleMemberClickAction("profile", memberUser._id)} 
                        className="member-action-btn"
                      >
                        View Profile
                      </button>
                      {!isMe && (
                        <button 
                          onClick={() => handleMemberClickAction("chat", memberUser._id)} 
                          className="member-action-btn"
                        >
                          Send Chat Message
                        </button>
                      )}
                      {userRole === "Admin" && !isMe && (
                        <button 
                          onClick={() => handleRemoveMember(memberUser._id)} 
                          className="member-action-btn delete"
                        >
                          Remove Member
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
