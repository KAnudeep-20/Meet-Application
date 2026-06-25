import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { InputField, CheckboxField, Button, GoogleSignInButton } from "./common/FormComponents.jsx";
import "./Auth.css";

export default function LoginPage() {
  const { login, loginWithGoogle, accounts } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Form Fields State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  // Error States
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loading, setLoading] = useState(false);

  // Google Auth States
  const [googleAuthLoading, setGoogleAuthLoading] = useState(false);
  const [authSuccessMessage, setAuthSuccessMessage] = useState("");
  const [authErrorMessage, setAuthErrorMessage] = useState("");

  const from = location.state?.from?.pathname || "/";

  const isGoogleConfigured = import.meta.env.VITE_GOOGLE_CLIENT_ID && 
    import.meta.env.VITE_GOOGLE_CLIENT_ID !== "dummy-google-client-id" && 
    import.meta.env.VITE_GOOGLE_CLIENT_ID !== "dummy-client-id-placeholder";

  // Initialize Google Identity Services
  useEffect(() => {
    if (!isGoogleConfigured) return;

    const handleCredentialResponse = async (response) => {
      setGoogleAuthLoading(true);
      setAuthSuccessMessage("");
      setAuthErrorMessage("");

      try {
        const result = await loginWithGoogle(response.credential);
        setGoogleAuthLoading(false);
        setAuthSuccessMessage("Signed in successfully via Google!");
        
        setTimeout(() => {
          if (result && result.profileCompleted) {
            navigate(from, { replace: true });
          } else {
            navigate("/onboarding");
          }
        }, 1000);
      } catch (err) {
        setGoogleAuthLoading(false);
        setAuthErrorMessage("Google Authentication verification failed on the backend.");
      }
    };

    const initGoogleGSI = () => {
      if (window.google && window.google.accounts) {
        window.google.accounts.id.initialize({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
          callback: handleCredentialResponse
        });

        window.google.accounts.id.renderButton(
          document.getElementById("btn-google-auth-container"),
          { 
            theme: "outline", 
            size: "large", 
            width: "100%",
            text: "continue_with",
            shape: "rectangular"
          }
        );
      }
    };

    // Poll for google script loading
    if (window.google && window.google.accounts) {
      initGoogleGSI();
    } else {
      const interval = setInterval(() => {
        if (window.google && window.google.accounts) {
          initGoogleGSI();
          clearInterval(interval);
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, [loginWithGoogle, navigate, from, isGoogleConfigured]);

  const validateForm = () => {
    let isValid = true;

    // Email validation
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

    // Password validation
    if (!password) {
      setPasswordError("Password is required.");
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError("Password must be at least 6 characters.");
      isValid = false;
    } else {
      setPasswordError("");
    }

    return isValid;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setAuthSuccessMessage("");
    setAuthErrorMessage("");
    setTimeout(async () => {
      const success = await login(email, password);
      setLoading(false);
      if (success) {
        navigate(from, { replace: true });
      } else {
        setAuthErrorMessage("Invalid email or password. Please try again.");
      }
    }, 1000);
  };

  const handleQuickSignIn = (email, password) => {
    setEmail(email);
    setPassword(password);
    setEmailError("");
    setPasswordError("");
    setAuthSuccessMessage("");
    setAuthErrorMessage("");
    
    setLoading(true);
    setTimeout(async () => {
      const success = await login(email, password);
      setLoading(false);
      if (success) {
        navigate(from, { replace: true });
      } else {
        setAuthErrorMessage("Invalid email or password. Please try again.");
      }
    }, 850);
  };

  return (
    <div className="auth-card" id="login-card">
      <h2 className="auth-title">Welcome Back</h2>
      <p className="auth-subtitle">
        Enter your details to access your matches and chats.
      </p>

      {/* Auth visual banners */}
      {authSuccessMessage && (
        <div className="auth-alert-banner success" id="google-auth-success">
          <span className="auth-alert-icon">✅</span>
          <span>{authSuccessMessage}</span>
        </div>
      )}

      {authErrorMessage && (
        <div className="auth-alert-banner error" id="google-auth-error">
          <span className="auth-alert-icon">⚠️</span>
          <span>{authErrorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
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
          disabled={loading || googleAuthLoading}
        />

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
          disabled={loading || googleAuthLoading}
        />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <CheckboxField
            id="remember-me-checkbox"
            label="Remember me"
            name="rememberMe"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            disabled={loading || googleAuthLoading}
          />
          <a
            href="#forgot"
            onClick={(e) => {
              e.preventDefault();
              alert("Password Reset: A token would be dispatched to your email address!");
            }}
            className="auth-link"
            style={{ fontSize: "0.85rem", textDecoration: "none" }}
          >
            Forgot Password?
          </a>
        </div>

        <Button id="btn-login-submit" type="submit" loading={loading} disabled={googleAuthLoading}>
          Sign In
        </Button>

        <div className="auth-divider">Or Continue With</div>

        <div className="auth-social-row" style={{ minHeight: "44px", display: "flex", alignItems: "center", justifyContent: "center", width: "100%" }}>
          {isGoogleConfigured ? (
            <div id="btn-google-auth-container" style={{ width: "100%" }}></div>
          ) : (
            <div style={{ width: "100%" }}>
              <GoogleSignInButton
                id="btn-google-auth"
                onClick={() => {
                  setAuthErrorMessage("Google Client ID is not configured. Please configure your client ID as described in docs/integration/GoogleOAuthConfiguration.md.");
                }}
                disabled={loading || googleAuthLoading}
                loading={googleAuthLoading}
                text="Google"
              />
              <div style={{ fontSize: "0.75rem", color: "var(--warning-orange)", marginTop: "0.5rem", textAlign: "center", fontWeight: "600" }}>
                ⚠️ Running in GSI Fallback Mode (Dummy Client ID detected)
              </div>
            </div>
          )}
        </div>
      </form>

      <div className="dev-sandbox-section">
        <h4 className="dev-sandbox-title">🛠️ Developer Sandbox Logins</h4>
        <div className="dev-sandbox-grid">
          {accounts && accounts.slice(0, 6).map((acc) => (
            <button
              key={acc.accountInfo.id}
              type="button"
              className="dev-sandbox-btn"
              onClick={() => handleQuickSignIn(acc.accountInfo.email, acc.accountInfo.password)}
              disabled={loading || googleAuthLoading}
              id={`btn-sandbox-${acc.profileInfo.personalInfo.name.toLowerCase().split(" ")[0]}`}
            >
              <img src={acc.profileInfo.profile_pic} alt="" className="dev-sandbox-avatar" />
              <div className="dev-sandbox-info">
                <span className="dev-sandbox-name">{acc.profileInfo.personalInfo.name.split(" ")[0]}</span>
                <span className="dev-sandbox-role">{acc.profileInfo.occupation.jobTitle}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="auth-footer">
        New to Meet?{" "}
        <a
          href="/signup"
          onClick={(e) => {
            e.preventDefault();
            navigate("/signup");
          }}
          className="auth-link"
          id="link-goto-signup"
        >
          Register New Account
        </a>
      </div>
    </div>
  );
}
