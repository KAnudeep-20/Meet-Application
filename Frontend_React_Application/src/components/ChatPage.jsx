import { useParams, Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function ChatPage({ friends }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const friend = friends.find((fr) => String(fr.id) === String(id));

    const { currentUser, chatHistory, sendMessage } = useAuth();

    const [msg, setMsg] = useState("");
    const chatEndRef = useRef(null);

    // Filter and format messages for the current conversation between user (id: 0) and friend
    const activeMessages = (chatHistory || [])
        .filter(
            (m) =>
                (String(m.senderId) === String(currentUser?.id) && String(m.recipientId) === String(friend?.id)) ||
                (String(m.senderId) === String(friend?.id) && String(m.recipientId) === String(currentUser?.id))
        )
        .map((m) => ({
            id: m.id,
            sender: String(m.senderId) === String(currentUser?.id) ? "user" : "friend",
            text: m.text,
            timestamp: new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }));

    // Dynamic icebreakers based on the friend's interests and occupation
    const getIcebreakers = () => {
        if (!friend) return [];
        const firstName = friend.personalInfo?.name.split(" ")[0];
        const primaryInterest = friend.interests && friend.interests.length > 0 ? friend.interests[0] : "exploring";
        const job = friend.occupation?.jobTitle || "career";

        return [
            `Hey ${firstName}! I noticed you're a ${job}. What's the most exciting project you're working on? 💼`,
            `Hi ${firstName}! I see you're into ${primaryInterest}. How did you get started with that? 🌟`,
            `Hello! What's your absolute favorite spot in ${friend.location?.city || "town"} to relax? ☕`
        ];
    };

    const icebreakers = getIcebreakers();

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // Auto scroll when messages list changes
    useEffect(() => {
        scrollToBottom();
    }, [chatHistory]);

    const handleSendMessage = (textToSend) => {
        const text = textToSend || msg;
        if (text.trim() === "") return;

        sendMessage(currentUser?.id, friend.id, text);
        if (!textToSend) setMsg("");
    };

    const handleIcebreakerClick = (icebreakerText) => {
        handleSendMessage(icebreakerText);
    };

    if (!friend) {
        return (
            <div className="chat-container" style={{ padding: "40px", textAlign: "center" }}>
                <h2>Friend not found</h2>
                <Link to="/friends" className="back">Back to Connections</Link>
            </div>
        );
    }

    return (
        <div className="chat-container">
            {/* Improved Header */}
            <div className="chat-header">
                <Link to="/friends" className="chat-back-btn" aria-label="Back to connections">
                    <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="19" y1="12" x2="5" y2="12"></line>
                        <polyline points="12 19 5 12 12 5"></polyline>
                    </svg>
                </Link>

                <div className="chat-recipient-info" onClick={() => navigate(`/friend/${friend.id}`)}>
                    <div className="chat-avatar-wrapper">
                        <img src={friend.profile_pic} className="chat-avatar" alt={friend.personalInfo?.name} />
                        <span className="status-dot online"></span>
                    </div>
                    <div className="chat-meta">
                        <h3>{friend.personalInfo?.name}</h3>
                        <span className="chat-status">Active now</span>
                    </div>
                </div>

                <div className="chat-actions">
                    <button className="chat-action-icon" title="Voice Call" disabled aria-label="Voice call">
                        <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                        </svg>
                    </button>
                    <button className="chat-action-icon" title="Video Call" disabled aria-label="Video call">
                        <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="23 7 16 12 23 17 23 7"></polygon>
                            <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
                        </svg>
                    </button>
                </div>
            </div>

            {/* Messages Area / Empty state */}
            <div className="chat-messages">
                {activeMessages.length === 0 ? (
                    <div className="chat-empty-state">
                        <div className="empty-avatar-ring">
                            <img src={friend.profile_pic} className="empty-avatar" alt="recipient" />
                            <span className="pulse-ring"></span>
                        </div>
                        <h4>Start your story with {friend.personalInfo?.name.split(" ")[0]}</h4>
                        <p>Say hello or tap one of the icebreakers below to begin your conversation!</p>
                        
                        <div className="icebreakers-grid">
                            {icebreakers.map((text, idx) => (
                                <button key={idx} className="icebreaker-pill" onClick={() => handleIcebreakerClick(text)}>
                                    {text}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    activeMessages.map((message, idx) => (
                        <div key={message.id || idx} className={`chat-message-group ${message.sender}`}>
                            {message.sender === "friend" && (
                                <img src={friend.profile_pic} className="bubble-avatar" alt="avatar" />
                            )}
                            <div className="chat-message-content">
                                <div className="chat-message-bubble">
                                    <p style={{ margin: 0 }}>{message.text}</p>
                                </div>
                                <span className="chat-message-time">{message.timestamp}</span>
                            </div>
                        </div>
                    ))
                )}
                <div ref={chatEndRef} />
            </div>



            {/* Input area */}
            <div className="chat-input-area">
                <button className="chat-attachment-btn" title="Add attachments" disabled aria-label="Add attachments">
                    <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                </button>
                
                <input
                    type="text"
                    placeholder="Type a message..."
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") handleSendMessage();
                    }}
                    className="chat-text-input"
                />

                <button 
                    className="chat-send-btn" 
                    onClick={() => handleSendMessage()} 
                    disabled={msg.trim() === ""}
                    aria-label="Send message"
                >
                    <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13"></line>
                        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                    </svg>
                </button>
            </div>
        </div>
    );
}