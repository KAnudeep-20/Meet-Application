import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import "./DevAccountSwitcher.css";

export default function DevAccountSwitcher() {
  const { currentUser, accounts, login } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const panelRef = useRef(null);

  // Close panel on clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!currentUser) return null; // Only show when logged in

  const handleSwitchAccount = (email, password) => {
    const success = login(email, password);
    if (success) {
      setIsOpen(false);
      // Navigate to home to reset active views/friends routes cleanly
      navigate("/");
    }
  };

  const handleResetDatabase = () => {
    if (window.confirm("Are you sure you want to reset all mock profiles and chat history to original defaults?")) {
      localStorage.clear();
      window.location.href = "/";
    }
  };

  return (
    <div className="dev-switcher-container" ref={panelRef}>
      {/* Floating Toggle Button */}
      <button
        type="button"
        className={`dev-switcher-toggle ${isOpen ? "active" : ""}`}
        onClick={() => setIsOpen(!isOpen)}
        title="Developer Testing Sandbox"
        aria-label="Developer panel"
      >
        🛠️
      </button>

      {/* Slide-out Control Panel */}
      {isOpen && (
        <div className="dev-switcher-panel">
          <div className="dev-panel-header">
            <h4>Developer Testing Panel</h4>
            <span className="dev-panel-subtitle">Instant Session Switching</span>
          </div>

          <div className="dev-active-session">
            <span className="dev-active-label">Active Session:</span>
            <div className="dev-active-profile">
              <img src={currentUser.profile_pic} alt="" className="dev-active-avatar" />
              <div className="dev-active-details">
                <span className="dev-active-name">{currentUser.personalInfo.name}</span>
                <span className="dev-active-email">{currentUser.email}</span>
              </div>
            </div>
          </div>

          <div className="dev-accounts-list">
            <span className="dev-list-title">Switch Account:</span>
            {accounts.map((acc) => {
              const isActive = acc.accountInfo.id === currentUser.id;
              return (
                <button
                  key={acc.accountInfo.id}
                  type="button"
                  className={`dev-account-row ${isActive ? "active" : ""}`}
                  disabled={isActive}
                  onClick={() => handleSwitchAccount(acc.accountInfo.email, acc.accountInfo.password)}
                >
                  <img src={acc.profileInfo.profile_pic} alt="" className="dev-row-avatar" />
                  <div className="dev-row-info">
                    <span className="dev-row-name">{acc.profileInfo.personalInfo.name}</span>
                    <span className="dev-row-sub">{acc.profileInfo.occupation.jobTitle}</span>
                  </div>
                  {isActive ? (
                    <span className="dev-active-badge">Active</span>
                  ) : (
                    <span className="dev-switch-action">Switch</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="dev-panel-footer">
            <button
              type="button"
              className="dev-reset-btn"
              onClick={handleResetDatabase}
            >
              🔄 Reset Sandbox Database
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
