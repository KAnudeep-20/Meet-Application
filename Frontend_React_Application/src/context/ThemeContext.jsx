import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

/**
 * Theme definitions — each skin overrides the full set of CSS custom properties.
 * The keys here map directly to CSS variable names (prefixed with '--').
 */
const THEMES = {
  modern: {
    name: "Modern",
    description: "Neon gradients & glassmorphism",
    icon: "🎨",

    // Backgrounds
    "bg-warm-ivory": "#050816",
    "bg-card": "rgba(15, 23, 42, 0.75)",

    // Primary (Blue)
    "primary-rose": "#3B82F6",
    "primary-rose-light": "rgba(59, 130, 246, 0.12)",
    "primary-rose-hover": "#2563EB",

    // Secondary (Pink)
    "secondary-burgundy": "#F0F0FF",
    "secondary-burgundy-light": "rgba(236, 72, 153, 0.08)",
    "secondary-burgundy-hover": "#E0E0FF",

    // Accent (Purple)
    "accent-gold": "#EC4899",
    "accent-gold-light": "rgba(139, 92, 246, 0.10)",
    "accent-gold-hover": "#DB2777",

    // Text
    "text-primary": "#E2E8F0",
    "text-secondary": "#94A3B8",
    "text-light": "#FFFFFF",

    // Borders — soft neon
    "border-light": "rgba(59, 130, 246, 0.15)",

    // Shadows — neon glows
    "shadow-soft": "0 4px 20px rgba(59, 130, 246, 0.08), 0 2px 8px rgba(0, 0, 0, 0.3)",
    "shadow-premium": "0 8px 32px rgba(59, 130, 246, 0.12), 0 4px 16px rgba(0, 0, 0, 0.35)",
    "shadow-hover": "0 12px 48px rgba(59, 130, 246, 0.18), 0 8px 24px rgba(0, 0, 0, 0.4)",

    // Radius
    "radius-lg": "20px",
    "radius-md": "16px",
    "radius-sm": "10px",
    "radius-full": "9999px",

    // Typography — sans-serif only for modern feel
    "font-serif": "'Outfit', 'Inter', -apple-system, sans-serif",
    "font-sans": "'Outfit', 'Inter', -apple-system, sans-serif",

    // Logo — blue-pink gradient preserved
    "logo-left": "#3B82F6",
    "logo-right": "#EC4899",
    "logo-blend": "#8B5CF6",

    // Header — dark glass
    "header-bg": "rgba(5, 8, 22, 0.88)",
    "header-border": "rgba(59, 130, 246, 0.10)",
    "header-shadow": "0 1px 30px rgba(59, 130, 246, 0.08), 0 1px 4px rgba(0, 0, 0, 0.3)",
  },

  professional: {
    name: "Professional",
    description: "Clean, corporate & trustworthy",
    icon: "💼",

    // Backgrounds
    "bg-warm-ivory": "#F8FAFC",
    "bg-card": "#FFFFFF",

    // Primary (Navy)
    "primary-rose": "#1E3A8A",
    "primary-rose-light": "rgba(30, 58, 138, 0.06)",
    "primary-rose-hover": "#172554",

    // Secondary (Slate)
    "secondary-burgundy": "#475569",
    "secondary-burgundy-light": "rgba(71, 85, 105, 0.06)",
    "secondary-burgundy-hover": "#334155",

    // Accent (Soft Gold)
    "accent-gold": "#C5A059",
    "accent-gold-light": "rgba(197, 160, 89, 0.08)",
    "accent-gold-hover": "#B08B46",

    // Text
    "text-primary": "#0F172A",
    "text-secondary": "#475569",
    "text-light": "#FFFFFF",

    // Borders
    "border-light": "#E2E8F0",

    // Shadows (Clean & Structured)
    "shadow-soft": "0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.02)",
    "shadow-premium": "0 4px 6px -1px rgba(15, 23, 42, 0.06), 0 2px 4px -2px rgba(15, 23, 42, 0.06), 0 0 0 1px rgba(15, 23, 42, 0.04)",
    "shadow-hover": "0 10px 15px -3px rgba(15, 23, 42, 0.08), 0 4px 6px -4px rgba(15, 23, 42, 0.08), 0 0 0 1px rgba(15, 23, 42, 0.05)",

    // Radius (Precise structure)
    "radius-lg": "12px",
    "radius-md": "10px",
    "radius-sm": "8px",
    "radius-full": "9999px",

    // Typography
    "font-serif": "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    "font-sans": "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",

    // Logo (Navy + Slate with Gold blend)
    "logo-left": "#1E3A8A",
    "logo-right": "#64748B",
    "logo-blend": "#C5A059",

    // Header (Subtle white blur)
    "header-bg": "rgba(255, 255, 255, 0.94)",
    "header-border": "rgba(226, 232, 240, 0.8)",
    "header-shadow": "0 1px 4px -1px rgba(15, 23, 42, 0.06)",
  },

  traditional: {
    name: "Traditional",
    description: "Warm, elegant & timeless",
    icon: "🏛️",

    // Backgrounds
    "bg-warm-ivory": "#FDFBF8",
    "bg-card": "#FFFFFF",

    // Primary
    "primary-rose": "#C85C6F",
    "primary-rose-light": "#FBF0F2",
    "primary-rose-hover": "#B54F61",

    // Secondary
    "secondary-burgundy": "#5C1D24",
    "secondary-burgundy-light": "#F5EAEB",
    "secondary-burgundy-hover": "#4C171D",

    // Accent
    "accent-gold": "#D6A85C",
    "accent-gold-light": "#FAF5E8",
    "accent-gold-hover": "#BC934E",

    // Text
    "text-primary": "#332B2B",
    "text-secondary": "#7A6C6C",
    "text-light": "#FFFFFF",

    // Borders
    "border-light": "#F3ECE2",

    // Shadows
    "shadow-soft": "0 10px 30px rgba(92, 29, 36, 0.04), 0 2px 10px rgba(92, 29, 36, 0.02)",
    "shadow-premium": "0 20px 45px rgba(92, 29, 36, 0.08), 0 4px 15px rgba(92, 29, 36, 0.03)",
    "shadow-hover": "0 30px 60px rgba(92, 29, 36, 0.12), 0 8px 25px rgba(92, 29, 36, 0.05)",

    // Radius
    "radius-lg": "24px",
    "radius-md": "20px",
    "radius-sm": "12px",
    "radius-full": "9999px",

    // Typography
    "font-serif": "'Playfair Display', Georgia, serif",
    "font-sans": "'Outfit', 'Inter', -apple-system, sans-serif",

    // Logo
    "logo-left": "#5C1D24",
    "logo-right": "#D6A85C",
    "logo-blend": "#C85C6F",

    // Header
    "header-bg": "rgba(255, 255, 255, 0.88)",
    "header-border": "rgba(243, 236, 226, 0.8)",
    "header-shadow": "0 1px 24px rgba(92, 29, 36, 0.06), 0 1px 4px rgba(92, 29, 36, 0.03)",
  },
};

/** List of available theme keys */
export const THEME_KEYS = Object.keys(THEMES);

/** Get theme metadata (name, description, icon) */
export const getThemeMeta = (key) => ({
  key,
  name: THEMES[key].name,
  description: THEMES[key].description,
  icon: THEMES[key].icon,
});

/** Context */
const ThemeContext = createContext(undefined);

/**
 * ThemeProvider — wraps the app and manages the active theme.
 * Applies CSS custom properties to document.documentElement on change.
 */
export function ThemeProvider({ children, defaultTheme = "traditional" }) {
  const [theme, setThemeState] = useState(() => {
    // Restore from localStorage if available
    try {
      const saved = localStorage.getItem("meet-theme");
      if (saved && THEMES[saved]) return saved;
    } catch {
      // localStorage unavailable — fall through
    }
    return defaultTheme;
  });

  // Apply CSS variables whenever the theme changes
  useEffect(() => {
    const tokens = THEMES[theme];
    if (!tokens) return;

    const root = document.documentElement;
    for (const [key, value] of Object.entries(tokens)) {
      // Skip metadata keys
      if (key === "name" || key === "description" || key === "icon") continue;
      root.style.setProperty(`--${key}`, value);
    }

    // Set a data-attribute for any CSS selectors that need it
    root.setAttribute("data-theme", theme);

    // Persist choice
    try {
      localStorage.setItem("meet-theme", theme);
    } catch {
      // Silently ignore if localStorage is unavailable
    }
  }, [theme]);

  const setTheme = useCallback((newTheme) => {
    if (THEMES[newTheme]) {
      setThemeState(newTheme);
    }
  }, []);

  const value = { theme, setTheme, themes: THEMES };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * useTheme — hook to access the current theme and setTheme function.
 * Must be used within a <ThemeProvider>.
 */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a <ThemeProvider>");
  }
  return context;
}

export default ThemeContext;
