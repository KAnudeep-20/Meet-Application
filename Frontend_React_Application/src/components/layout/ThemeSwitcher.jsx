import React, { useState, useRef, useEffect } from "react";
import { useTheme, THEME_KEYS, getThemeMeta } from "../../context/ThemeContext.jsx";
import "./ThemeSwitcher.css";

/**
 * ThemeSwitcher — dropdown component that lets users switch between skins.
 * Renders as a compact button in the header that opens a floating panel.
 */
export default function ThemeSwitcher() {
  const { theme, setTheme, themes } = useTheme();
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  const triggerRef = useRef(null);

  const currentMeta = getThemeMeta(theme);

  // Close on outside click
  useEffect(() => {
    function handleClick(e) {
      if (
        open &&
        panelRef.current &&
        !panelRef.current.contains(e.target) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    function handleEsc(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, []);

  return (
    <div className="theme-switcher" id="theme-switcher">
      {/* Trigger button */}
      <button
        className="theme-trigger"
        id="theme-trigger"
        ref={triggerRef}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Current theme: ${currentMeta.name}. Click to change.`}
        aria-expanded={open}
        aria-haspopup="true"
        title="Switch Theme"
      >
        <span className="theme-trigger-icon">{currentMeta.icon}</span>
        <span className="theme-trigger-label">{currentMeta.name}</span>
        <span className={`theme-trigger-chevron ${open ? "open" : ""}`}>
          ▾
        </span>
      </button>

      {/* Dropdown panel */}
      <div
        className={`theme-panel ${open ? "open" : ""}`}
        ref={panelRef}
        role="listbox"
        aria-label="Select theme"
      >
        <div className="theme-panel-header">
          <span className="theme-panel-title">Choose Skin</span>
        </div>
        <div className="theme-panel-options">
          {THEME_KEYS.map((key) => {
            const meta = getThemeMeta(key);
            const isActive = key === theme;
            return (
              <button
                key={key}
                className={`theme-option ${isActive ? "active" : ""}`}
                id={`theme-option-${key}`}
                role="option"
                aria-selected={isActive}
                onClick={() => {
                  setTheme(key);
                  setOpen(false);
                }}
              >
                <span className="theme-option-icon">{meta.icon}</span>
                <div className="theme-option-info">
                  <span className="theme-option-name">{meta.name}</span>
                  <span className="theme-option-desc">{meta.description}</span>
                </div>
                <div className="theme-option-previews" title="Theme color palette">
                  <span className="theme-preview-dot dot-bg" style={{ backgroundColor: themes[key]["bg-warm-ivory"] }} />
                  <span className="theme-preview-dot dot-primary" style={{ backgroundColor: themes[key]["primary-rose"] }} />
                  <span className="theme-preview-dot dot-accent" style={{ backgroundColor: themes[key]["accent-gold"] }} />
                </div>
                {isActive && <span className="theme-option-check">✓</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
