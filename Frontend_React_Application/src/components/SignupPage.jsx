import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { InputField, CheckboxField, Button } from "./common/FormComponents.jsx";
import "./Auth.css";

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  // Form Fields State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Error States
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [agreeTermsError, setAgreeTermsError] = useState("");
  const [loading, setLoading] = useState(false);

  // Form Validation Logic
  const validateForm = () => {
    let isValid = true;

    // Name Validation
    if (!name.trim()) {
      setNameError("Full name is required.");
      isValid = false;
    } else if (name.trim().length < 2) {
      setNameError("Name must be at least 2 characters.");
      isValid = false;
    } else {
      setNameError("");
    }

    // Email Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setEmailError("Email is required.");
      isValid = false;
    } else if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address.");
      isValid = false;
    } else {
      setEmailError("");
    }

    // Password Validation
    if (!password) {
      setPasswordError("Password is required.");
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError("Password must be at least 6 characters.");
      isValid = false;
    } else {
      setPasswordError("");
    }

    // Confirm Password Validation
    if (!confirmPassword) {
      setConfirmPasswordError("Please confirm your password.");
      isValid = false;
    } else if (confirmPassword !== password) {
      setConfirmPasswordError("Passwords do not match.");
      isValid = false;
    } else {
      setConfirmPasswordError("");
    }

    // Terms Validation
    if (!agreeTerms) {
      setAgreeTermsError("You must agree to the Terms and Conditions to proceed.");
      isValid = false;
    } else {
      setAgreeTermsError("");
    }

    return isValid;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setTimeout(() => {
      signup(name, email, password);
      setLoading(false);
      navigate("/onboarding");
    }, 1000);
  };

  return (
    <div className="auth-card" id="signup-card">
      <h2 className="auth-title">Create Account</h2>
      <p className="auth-subtitle">
        Join Meet and discover a community of like-minded souls.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="auth-form-grid">
          <InputField
            id="name-input"
            label="Full Name"
            name="name"
            type="text"
            placeholder="John Doe"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (nameError) setNameError("");
            }}
            error={nameError}
            required
            disabled={loading}
          />

          <InputField
            id="email-input"
            label="Email Address"
            name="email"
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError("");
            }}
            error={emailError}
            required
            disabled={loading}
          />
        </div>

        <div className="auth-form-grid">
          <InputField
            id="password-input"
            label="Password"
            name="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (passwordError) setPasswordError("");
            }}
            error={passwordError}
            required
            disabled={loading}
          />

          <InputField
            id="confirm-password-input"
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (confirmPasswordError) setConfirmPasswordError("");
            }}
            error={confirmPasswordError}
            required
            disabled={loading}
          />
        </div>

        <div style={{ marginTop: "0.5rem", marginBottom: "1rem" }}>
          <CheckboxField
            id="terms-checkbox"
            label={
              <span>
                I agree to the{" "}
                <a
                  href="#terms"
                  onClick={(e) => {
                    e.preventDefault();
                    alert("Terms & Conditions: Meet uses cookie and local session memory to preserve mock profiles.");
                  }}
                  className="auth-link"
                  style={{ textDecoration: "none" }}
                >
                  Terms & Conditions
                </a>{" "}
                and Privacy Policy
              </span>
            }
            name="agreeTerms"
            checked={agreeTerms}
            onChange={(e) => {
              setAgreeTerms(e.target.checked);
              if (agreeTermsError) setAgreeTermsError("");
            }}
            error={agreeTermsError}
            required
            disabled={loading}
          />
        </div>

        <Button id="btn-signup-submit" type="submit" loading={loading}>
          Register Account
        </Button>
      </form>

      <div className="auth-footer">
        Already have an account?{" "}
        <a
          href="/login"
          onClick={(e) => {
            e.preventDefault();
            navigate("/login");
          }}
          className="auth-link"
          id="link-goto-login"
        >
          Sign In
        </a>
      </div>
    </div>
  );
}
