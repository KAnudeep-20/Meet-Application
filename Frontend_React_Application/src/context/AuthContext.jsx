import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { io } from "socket.io-client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [friends, setFriends] = useState([]);
  const [chatHistory, setChatHistory] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [socket, setSocket] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);

  // Initialize socket when authenticated
  useEffect(() => {
    if (isAuthenticated && currentUser) {
      console.log("Connecting socket for user:", currentUser.id);
      const newSocket = io("http://localhost:5000");
      setSocket(newSocket);

      newSocket.emit("user-auth", currentUser.id);
      newSocket.emit("user-online", currentUser.id);

      newSocket.on("new-notification", (notification) => {
        setNotifications(prev => {
          if (prev.some(n => String(n._id || n.id) === String(notification._id || notification.id))) return prev;
          return [notification, ...prev];
        });
      });

      newSocket.on("new-message", (message) => {
        setChatHistory(prev => {
          if (prev.some(m => m.id === message._id || m.id === message.id)) return prev;
          return [...prev, {
            id: message._id || message.id,
            senderId: message.senderId,
            recipientId: currentUser.id,
            text: message.text,
            timestamp: message.createdAt
          }];
        });
        // Update conversations list with the new incoming message
        setConversations(prev => {
          const convId = message.conversationId;
          const updated = prev.map(c => {
            if (String(c._id) === String(convId)) {
              return { ...c, lastMessage: message, updatedAt: message.createdAt || new Date().toISOString() };
            }
            return c;
          });
          return updated.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        });
      });

      return () => {
        newSocket.disconnect();
      };
    } else {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    }
  }, [isAuthenticated, currentUser]);

  const fetchFriends = async (token, currentUserId) => {
    try {
      const res = await fetch("http://localhost:5000/api/users", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.data) {
        const mappedUsers = data.data.map(u => ({
          id: u._id,
          email: u.email,
          ...u
        }));
        
        // Populate accounts for sandbox quick login
        setAccounts(data.data.map(u => ({
          accountInfo: { id: u._id, email: u.email, password: "password123" },
          profileInfo: { id: u._id, email: u.email, ...u }
        })));
        
        // Populate friends list (excluding current user)
        if (currentUserId) {
          setFriends(mappedUsers.filter(u => u.id !== currentUserId));
        } else {
          setFriends(mappedUsers);
        }
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
    }
  };

  const fetchChatHistory = async (userId, token) => {
    try {
      const res = await fetch(`http://localhost:5000/api/chats/user/${userId}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.data) {
        // Store raw conversations for the Messages page (sorted by most recent)
        const sortedConvs = [...data.data].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        setConversations(sortedConvs);

        const allMsgs = [];
        for (const conv of data.data) {
          const msgRes = await fetch(`http://localhost:5000/api/chats/${conv._id}/messages`, {
            headers: { "Authorization": `Bearer ${token}` }
          });
          const msgData = await msgRes.json();
          if (msgData.success && msgData.data) {
            allMsgs.push(...msgData.data.map(m => {
              const sId = String(m.senderId._id || m.senderId);
              const otherParticipant = conv.participants.find(p => String(p._id || p) !== sId);
              const rId = otherParticipant ? String(otherParticipant._id || otherParticipant) : sId;
              return {
                id: m._id,
                senderId: sId,
                recipientId: rId,
                text: m.text,
                timestamp: m.createdAt
              };
            }));
          }
        }
        setChatHistory(allMsgs);
      }
    } catch (err) {
      console.error("Error fetching chat history:", err);
    }
  };

  const fetchNotifications = async (token) => {
    try {
      const res = await fetch("http://localhost:5000/api/notifications", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.data) {
        setNotifications(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  };

  const markNotificationAsRead = async (notificationId) => {
    try {
      const token = localStorage.getItem("meet_auth_token");
      const res = await fetch(`http://localhost:5000/api/notifications/${notificationId}/read`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(prev => prev.map(n => n._id === notificationId ? { ...n, read: true } : n));
      }
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      const token = localStorage.getItem("meet_auth_token");
      const res = await fetch("http://localhost:5000/api/notifications/read-all", {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      }
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);
    }
  };

  // Check auth status on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("meet_auth_token");
      if (token) {
        try {
          const res = await fetch("http://localhost:5000/api/auth/me", {
            headers: { "Authorization": `Bearer ${token}` }
          });
          const data = await res.json();
          if (data.success && data.data) {
            const user = data.data;
            const flatUser = {
              id: user._id,
              email: user.email,
              ...user
            };
            setCurrentUser(flatUser);
            setIsAuthenticated(true);
            setIsOnboarded(user.profileCompleted);
            await fetchFriends(token, user._id);
            await fetchChatHistory(user._id, token);
            await fetchNotifications(token);
          } else {
            localStorage.removeItem("meet_auth_token");
          }
        } catch (err) {
          console.error("Failed to initialize auth:", err);
        }
      }
      setAuthLoading(false);
    };
    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem("meet_auth_token", data.accessToken);
        const user = data.user;
        const flatUser = { id: user._id, email: user.email, ...user };
        setCurrentUser(flatUser);
        setIsAuthenticated(true);
        setIsOnboarded(user.profileCompleted);
        await fetchFriends(data.accessToken, user._id);
        await fetchChatHistory(user._id, data.accessToken);
        await fetchNotifications(data.accessToken);
        return true;
      }
    } catch (err) {
      console.error("Login request failed:", err);
    }
    return false;
  };

  const signup = async (name, email, password) => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem("meet_auth_token", data.accessToken);
        const user = data.user;
        const flatUser = { id: user._id, email: user.email, ...user };
        setCurrentUser(flatUser);
        setIsAuthenticated(true);
        setIsOnboarded(false);
        await fetchFriends(data.accessToken, user._id);
        return true;
      }
    } catch (err) {
      console.error("Signup request failed:", err);
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem("meet_auth_token");
    setIsAuthenticated(false);
    setIsOnboarded(false);
    setCurrentUser(null);
    setChatHistory([]);
    setFriends([]);
    setNotifications([]);
    if (socket) {
      socket.disconnect();
    }
  };

  const completeOnboarding = async (profileData) => {
    try {
      const token = localStorage.getItem("meet_auth_token");
      const res = await fetch("http://localhost:5000/api/users/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(profileData)
      });
      const data = await res.json();
      if (data.success) {
        const user = data.data;
        const flatUser = { id: user._id, email: user.email, ...user };
        setCurrentUser(flatUser);
        setIsOnboarded(true);
        await fetchFriends(token, user._id);
        return true;
      }
    } catch (err) {
      console.error("Failed to complete onboarding:", err);
    }
    return false;
  };

  const updateProfile = async (profileData) => {
    try {
      const token = localStorage.getItem("meet_auth_token");
      const res = await fetch(`http://localhost:5000/api/users/${currentUser.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(profileData)
      });
      const data = await res.json();
      if (data.success) {
        const user = data.data;
        const flatUser = { id: user._id, email: user.email, ...user };
        setCurrentUser(flatUser);
      }
    } catch (err) {
      console.error("Failed to update profile:", err);
    }
  };

  const loginWithGoogle = async (idToken) => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: idToken })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem("meet_auth_token", data.accessToken);
        const user = data.user;
        const flatUser = { id: user._id, email: user.email, ...user };
        setCurrentUser(flatUser);
        setIsAuthenticated(true);
        setIsOnboarded(user.profileCompleted);
        await fetchFriends(data.accessToken, user._id);
        await fetchChatHistory(user._id, data.accessToken);
        await fetchNotifications(data.accessToken);
        return { success: true, profileCompleted: user.profileCompleted };
      } else {
        throw new Error(data.message || "Google verification failed");
      }
    } catch (err) {
      console.error("Google authentication failed:", err);
      throw err;
    }
  };

  const sendMessage = async (senderId, recipientId, text) => {
    try {
      const token = localStorage.getItem("meet_auth_token");
      
      // Get/create conversation
      const convRes = await fetch("http://localhost:5000/api/chats/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ receiverId: recipientId })
      });
      const convData = await convRes.json();
      if (!convData.success) throw new Error("Conversation initialization failed");
      const conversationId = convData.data._id;

      // Send message via HTTP API
      const msgRes = await fetch("http://localhost:5000/api/chats/send-message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ conversationId, text })
      });
      const msgData = await msgRes.json();

      if (msgData.success && msgData.data) {
        const newMsg = {
          id: msgData.data._id,
          senderId: senderId,
          recipientId: recipientId,
          text: text,
          timestamp: msgData.data.createdAt
        };

        setChatHistory(prev => [...prev, newMsg]);

        // Update conversations list for the sender side
        setConversations(prev => {
          const exists = prev.some(c => String(c._id) === String(conversationId));
          let updated;
          if (exists) {
            updated = prev.map(c => {
              if (String(c._id) === String(conversationId)) {
                return { ...c, lastMessage: msgData.data, updatedAt: msgData.data.createdAt || new Date().toISOString() };
              }
              return c;
            });
          } else {
            // New conversation — add it
            updated = [...prev, { _id: conversationId, participants: convData.data.participants || [], lastMessage: msgData.data, updatedAt: msgData.data.createdAt || new Date().toISOString(), createdAt: convData.data.createdAt }];
          }
          return updated.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        });

        // Emit via socket for real-time delivery
        if (socket) {
          socket.emit("send-message", {
            conversationId,
            receiverId: recipientId,
            message: msgData.data
          });
        }
      }
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  if (authLoading) {
    return <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", background: "var(--bg-dark)", color: "white" }}>Loading live session...</div>;
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isOnboarded,
        currentUser,
        accounts,
        friends,
        chatHistory,
        conversations,
        notifications,
        login,
        logout,
        signup,
        completeOnboarding,
        updateProfile,
        loginWithGoogle,
        sendMessage,
        setChatHistory,
        setCurrentUser,
        fetchNotifications,
        markNotificationAsRead,
        markAllNotificationsAsRead
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
