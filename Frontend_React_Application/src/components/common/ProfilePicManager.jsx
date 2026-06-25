import { useState, useRef } from "react";
import "./ProfilePicManager.css";

const DEFAULT_AVATAR = "https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-vector-illustration_561158-3383.jpg";

export default function ProfilePicManager({ value, onChange, size = "large" }) {
  const [mode, setMode] = useState("view"); // "view" | "urlInput" | "uploading"
  const [urlInput, setUrlInput] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const fileInputRef = useRef(null);

  const currentSrc = value || DEFAULT_AVATAR;
  const hasPhoto = !!value;

  const handleFileSelect = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setMode("uploading");
    const reader = new FileReader();
    reader.onload = (e) => {
      onChange(e.target.result);
      setMode("view");
      setPreviewError(false);
    };
    reader.onerror = () => {
      setMode("view");
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleUrlSubmit = (e) => {
    e.preventDefault();
    if (urlInput.trim()) {
      onChange(urlInput.trim());
      setUrlInput("");
      setMode("view");
      setPreviewError(false);
    }
  };

  const handleRemove = () => {
    onChange("");
    setPreviewError(false);
  };

  const handleImageError = () => {
    if (value) {
      setPreviewError(true);
    }
  };

  return (
    <div className={`ppm-container ppm-${size}`} id="profile-pic-manager">
      {/* Avatar Display */}
      <div
        className={`ppm-avatar-wrapper ${dragOver ? "ppm-drag-over" : ""}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <img
          className="ppm-avatar"
          src={previewError ? DEFAULT_AVATAR : currentSrc}
          alt="Profile"
          onError={handleImageError}
        />

        {/* Overlay shown on hover in view mode */}
        {mode === "view" && (
          <div className="ppm-overlay">
            <button
              type="button"
              className="ppm-overlay-btn"
              onClick={() => fileInputRef.current?.click()}
              title={hasPhoto ? "Replace photo" : "Upload photo"}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                <circle cx="12" cy="13" r="4"/>
              </svg>
            </button>
          </div>
        )}

        {/* Uploading spinner */}
        {mode === "uploading" && (
          <div className="ppm-overlay ppm-overlay-loading">
            <div className="ppm-spinner" />
          </div>
        )}

        {/* Drag overlay */}
        {dragOver && (
          <div className="ppm-overlay ppm-overlay-drag">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            <span>Drop image</span>
          </div>
        )}

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileInputChange}
          className="ppm-file-input"
          tabIndex={-1}
        />
      </div>

      {/* Status Badge */}
      {!hasPhoto && mode === "view" && (
        <div className="ppm-no-photo-badge">No photo set</div>
      )}
      {previewError && hasPhoto && mode === "view" && (
        <div className="ppm-error-badge">Image failed to load</div>
      )}

      {/* Action Buttons (view mode) */}
      {mode === "view" && (
        <div className="ppm-actions">
          <button
            type="button"
            className="ppm-btn ppm-btn-primary"
            onClick={() => fileInputRef.current?.click()}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            {hasPhoto ? "Replace" : "Upload"}
          </button>

          <button
            type="button"
            className="ppm-btn ppm-btn-secondary"
            onClick={() => { setMode("urlInput"); setUrlInput(value || ""); }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
            </svg>
            URL
          </button>

          {hasPhoto && (
            <button
              type="button"
              className="ppm-btn ppm-btn-danger"
              onClick={handleRemove}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              </svg>
              Remove
            </button>
          )}
        </div>
      )}

      {/* URL Input Mode */}
      {mode === "urlInput" && (
        <form className="ppm-url-form" onSubmit={handleUrlSubmit}>
          <input
            className="ppm-url-input"
            type="url"
            placeholder="https://example.com/photo.jpg"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            autoFocus
          />
          <div className="ppm-url-actions">
            <button type="submit" className="ppm-btn ppm-btn-primary" disabled={!urlInput.trim()}>
              Apply
            </button>
            <button type="button" className="ppm-btn ppm-btn-secondary" onClick={() => setMode("view")}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
