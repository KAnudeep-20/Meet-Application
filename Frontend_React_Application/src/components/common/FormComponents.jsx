import { useState } from "react";
import "../Auth.css";

/**
 * InputField component for text, email, password inputs with validation error states
 * and toggleable password visibility.
 */
export function InputField({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  required = false,
  error,
  disabled = false,
  id
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword && showPassword ? "text" : type;

  return (
    <div className={`auth-form-group ${error ? "has-error" : ""}`}>
      {label && (
        <label className="auth-label" htmlFor={id || name}>
          {label} {required && <span className="required-star">*</span>}
        </label>
      )}
      <div className="input-wrapper" style={{ position: "relative" }}>
        <input
          id={id || name}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={`auth-input ${error ? "input-error" : ""}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="password-toggle-btn"
            aria-label={showPassword ? "Hide password" : "Show password"}
            style={{
              position: "absolute",
              right: "0.85rem",
              top: "50%",
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              color: "var(--text-secondary)",
              cursor: "pointer",
              fontSize: "1.1rem",
              padding: "4px",
              display: "flex",
              alignItems: "center"
            }}
          >
            {showPassword ? "👁️" : "🙈"}
          </button>
        )}
      </div>
      {error && <span className="auth-error-text" id={`${name}-error`}>{error}</span>}
    </div>
  );
}

/**
 * Button component with a built-in spinner loader.
 */
export function Button({
  children,
  type = "button",
  onClick,
  disabled = false,
  loading = false,
  id
}) {
  return (
    <button
      id={id}
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`auth-btn-primary ${loading ? "btn-loading" : ""}`}
    >
      {loading ? (
        <span className="btn-spinner-layout" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
          <span className="btn-spinner" style={{ animation: "spin 1s linear infinite" }}>🔄</span>
          Processing...
        </span>
      ) : (
        children
      )}
    </button>
  );
}

/**
 * CheckboxField component with custom checkbox tick styles.
 */
export function CheckboxField({
  label,
  name,
  checked,
  onChange,
  required = false,
  error,
  id
}) {
  return (
    <div className={`auth-form-group ${error ? "has-error" : ""}`}>
      <label className="checkbox-label" style={{ display: "flex", alignItems: "flex-start", gap: "0.6rem", cursor: "pointer", fontSize: "0.9rem", color: "var(--text-secondary)", userSelect: "none" }}>
        <input
          id={id || name}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          required={required}
          style={{ marginTop: "3px" }}
        />
        <span className="checkbox-text-wrap">
          {label} {required && <span className="required-star">*</span>}
        </span>
      </label>
      {error && <span className="auth-error-text" style={{ display: "block", marginTop: "0.25rem" }} id={`${name}-error`}>{error}</span>}
    </div>
  );
}

/**
 * GoogleSignInButton component with official Google branding SVGs.
 */
export function GoogleSignInButton({ onClick, disabled = false, loading = false, id, text = "Continue with Google" }) {
  return (
    <button
      id={id}
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className={`google-sign-in-btn ${loading ? "btn-loading" : ""}`}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "0.75rem",
        width: "100%",
        padding: "0.7rem 1rem",
        fontSize: "0.95rem",
        fontWeight: "600",
        borderRadius: "var(--radius-sm)",
        border: "1px solid var(--border-light)",
        cursor: "pointer",
        transition: "all 0.2s",
        fontFamily: "var(--font-sans)",
        position: "relative",
        background: "transparent",
        color: "var(--text-primary)"
      }}
    >
      {loading ? (
        <span className="btn-spinner" style={{ animation: "spin 1s linear infinite" }}>🔄</span>
      ) : (
        <svg viewBox="0 0 24 24" width="20" height="20" className="google-icon" style={{ flexShrink: 0 }}>
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.69c-.29 1.5-.1.14-.1.14-.26 1.4-1.11 2.58-2.3 3.38v2.8h3.71c2.17-2 3.44-4.94 3.44-8.17z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.71-2.8c-1.03.69-2.35 1.11-4.22 1.11-3.24 0-5.98-2.19-6.96-5.13H1.14v2.9C3.12 20.26 7.21 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.04 14.27c-.25-.75-.39-1.56-.39-2.4s.14-1.65.39-2.4V6.57H1.14C.41 8.03 0 9.7 0 11.87s.41 3.84 1.14 5.3v-2.9h3.9z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.93 1.19 15.22 0 12 0 7.21 0 3.12 3.74 1.14 7.67l3.9 2.9C6.02 6.94 8.76 4.75 12 4.75z"
          />
        </svg>
      )}
      <span className="google-btn-text">{text}</span>
    </button>
  );
}
