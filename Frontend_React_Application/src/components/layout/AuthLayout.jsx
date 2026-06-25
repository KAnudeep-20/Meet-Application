import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import MeetLogo from "../../assets/MeetLogo.jsx";
import ThemeSwitcher from "./ThemeSwitcher.jsx";
import "../Auth.css";

const SLOGANS = [
  "Find deep and meaningful connections.",
  "Real people. Real conversations. Real chemistry.",
  "Discover like-minded souls around you.",
  "Begin your story with a simple connection."
];

export default function AuthLayout() {
  const [sloganIdx, setSloganIdx] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setSloganIdx((prev) => (prev + 1) % SLOGANS.length);
        setFade(true);
      }, 400);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="auth-layout-container" id="auth-layout">
      {/* Floating theme toggle */}
      <div className="auth-layout-theme-toggle">
        <ThemeSwitcher />
      </div>

      {/* Left panel (Desktop Only) */}
      <div className="auth-layout-left">
        <div className="auth-layout-left-content">
          <div className="auth-layout-brand">
            <MeetLogo size={56} />
            <span className="auth-layout-brand-text">Meet</span>
          </div>
          <div className={`auth-layout-slogan ${fade ? "fade-in" : "fade-out"}`}>
            <h2>{SLOGANS[sloganIdx]}</h2>
            <p>Join a community of millions finding love, friendship, and everything in between.</p>
          </div>
        </div>
      </div>

      {/* Right panel (Forms) */}
      <div className="auth-layout-right">
        <div className="auth-layout-form-container">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
