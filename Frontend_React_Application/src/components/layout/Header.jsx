import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import MeetLogo from "../../assets/MeetLogo.jsx";
import ThemeSwitcher from "./ThemeSwitcher.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import "./Header.css";

const NAV_ITEMS = [
  { label: "Home", path: "/", icon: "🏠" },
  { label: "Profile", path: "/profile", icon: "👤" },
  { label: "Connections", path: "/friends", icon: "💖" },
  { label: "Messages", path: "/messages", icon: "💬" },
  { label: "Communities", path: "/communities", icon: "👥" },
  { label: "Notifications", path: "/notifications", icon: "🔔" }
];

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const menuRef = useRef(null);
  const toggleRef = useRef(null);
  const { logout, notifications } = useAuth();

  const unreadNotificationsCount = notifications ? notifications.filter(n => !n.read).length : 0;

  // Close mobile menu on route change
  useEffect(() => {
    if (mobileMenuOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMobileMenuOpen(false);
    }
  }, [location.pathname, mobileMenuOpen]);

  // Close mobile menu on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (
        mobileMenuOpen &&
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        toggleRef.current &&
        !toggleRef.current.contains(e.target)
      ) {
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [mobileMenuOpen]);

  // Close mobile menu on Escape key
  useEffect(() => {
    function handleEscape(e) {
      if (e.key === "Escape") setMobileMenuOpen(false);
    }
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <header className="app-header" id="app-header">
      <div className="header-inner">
        {/* Left: Logo + Brand */}
        <Link to="/" className="header-brand" id="header-brand">
          <MeetLogo size={38} />
          <span className="header-brand-text">Meet</span>
        </Link>

        {/* Right: Desktop navigation */}
        <nav className="header-nav-desktop" id="header-nav-desktop" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isNotifications = item.label === "Notifications";
            const showBadge = isNotifications && unreadNotificationsCount > 0;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`header-nav-link ${isActive(item.path) ? "active" : ""}`}
                id={`nav-${item.label.toLowerCase()}`}
                style={{ position: "relative" }}
              >
                <span className="nav-link-icon">{item.icon}</span>
                <span className="nav-link-label">{item.label}</span>
                {showBadge && (
                  <span className="nav-badge" style={{
                    position: "absolute",
                    top: "-2px",
                    right: "-2px",
                    background: "var(--accent-gold)",
                    color: "white",
                    borderRadius: "50%",
                    padding: "2px 6px",
                    fontSize: "0.65rem",
                    fontWeight: "bold",
                    lineHeight: "1",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "2px solid var(--bg-card)"
                  }}>
                    {unreadNotificationsCount}
                  </span>
                )}
              </Link>
            );
          })}
          <button
            onClick={logout}
            className="header-nav-link logout-btn"
            id="nav-logout"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              font: "inherit",
            }}
          >
            <span className="nav-link-icon">🚪</span>
            <span className="nav-link-label">Logout</span>
          </button>
        </nav>

        {/* Theme Switcher */}
        <ThemeSwitcher />

        {/* Mobile hamburger toggle */}
        <button
          className={`header-mobile-toggle ${mobileMenuOpen ? "open" : ""}`}
          id="header-mobile-toggle"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          ref={toggleRef}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
        >
          <span className="hamburger-bar" />
          <span className="hamburger-bar" />
          <span className="hamburger-bar" />
        </button>
      </div>

      {/* Mobile slide-down menu */}
      <nav
        className={`header-nav-mobile ${mobileMenuOpen ? "open" : ""}`}
        id="header-nav-mobile"
        ref={menuRef}
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.map((item) => {
          const isNotifications = item.label === "Notifications";
          const showBadge = isNotifications && unreadNotificationsCount > 0;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`header-mobile-link ${isActive(item.path) ? "active" : ""}`}
              id={`mobile-nav-${item.label.toLowerCase()}`}
              style={{ position: "relative" }}
            >
              <span className="mobile-link-icon">{item.icon}</span>
              <span className="mobile-link-label">{item.label}</span>
              {showBadge && (
                <span className="nav-badge-mobile" style={{
                  position: "absolute",
                  top: "12px",
                  left: "32px",
                  background: "var(--accent-gold)",
                  color: "white",
                  borderRadius: "50%",
                  padding: "2px 6px",
                  fontSize: "0.65rem",
                  fontWeight: "bold",
                  lineHeight: "1",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}>
                  {unreadNotificationsCount}
                </span>
              )}
              {isActive(item.path) && <span className="mobile-active-dot" />}
            </Link>
          );
        })}
        <button
          onClick={logout}
          className="header-mobile-link mobile-logout-btn"
          id="mobile-nav-logout"
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            width: "100%",
            textAlign: "left",
            font: "inherit",
            borderTop: "1px dashed var(--border-light)",
            marginTop: "4px",
            borderRadius: "0"
          }}
        >
          <span className="mobile-link-icon">🚪</span>
          <span className="mobile-link-label">Logout</span>
        </button>
      </nav>

      {/* Backdrop overlay for mobile menu */}
      {mobileMenuOpen && (
        <div
          className="header-mobile-backdrop"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </header>
  );
}

