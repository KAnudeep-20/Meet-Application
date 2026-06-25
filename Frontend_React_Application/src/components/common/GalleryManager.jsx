import { useState, useRef } from "react";
import GalleryLightbox from "./GalleryLightbox.jsx";
import "./GalleryManager.css";

export default function GalleryManager({ value = [], onChange }) {
  const [mode, setMode] = useState("view"); // "view" | "urlInput" | "uploading"
  const [urlInput, setUrlInput] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const fileInputRef = useRef(null);

  const images = value || [];

  const handleFiles = (files) => {
    if (!files || files.length === 0) return;
    
    // Check if files are indeed images
    const validFiles = Array.from(files).filter(file => file.type.startsWith("image/"));
    if (validFiles.length === 0) return;

    setMode("uploading");

    const readPromises = validFiles.map(file => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
    });

    Promise.all(readPromises).then((results) => {
      const newImages = results.filter(Boolean);
      if (newImages.length > 0) {
        onChange([...images, ...newImages]);
      }
      setMode("view");
    });
  };

  const handleFileInputChange = (e) => {
    handleFiles(e.target.files);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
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
      onChange([...images, urlInput.trim()]);
      setUrlInput("");
      setMode("view");
    }
  };

  const handleRemove = (indexToRemove) => {
    const updated = images.filter((_, idx) => idx !== indexToRemove);
    onChange(updated);
  };

  return (
    <div 
      className={`gm-container ${dragOver ? "gm-drag-over" : ""}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      id="gallery-manager"
    >
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={handleFileInputChange}
        className="gm-file-input"
        tabIndex={-1}
      />

      {/* Uploading overlay */}
      {mode === "uploading" && (
        <div className="gm-loading-overlay">
          <div className="gm-spinner" />
          <span>Processing images...</span>
        </div>
      )}

      {/* Drag & Drop Overlay */}
      {dragOver && (
        <div className="gm-drag-overlay">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
          <span>Drop to add to Gallery</span>
        </div>
      )}

      {/* Empty State */}
      {images.length === 0 && mode === "view" && (
        <div className="gm-empty-state">
          <div className="gm-empty-icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
          </div>
          <h4>Your gallery is empty</h4>
          <p>Drag and drop image files here, or choose an option below to add photos.</p>
          <div className="gm-empty-actions">
            <button 
              type="button" 
              className="gm-btn gm-btn-primary"
              onClick={() => fileInputRef.current?.click()}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
              Upload Photos
            </button>
            <button 
              type="button" 
              className="gm-btn gm-btn-secondary"
              onClick={() => setMode("urlInput")}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
              </svg>
              Add via URL
            </button>
          </div>
        </div>
      )}

      {/* Grid of Images */}
      {images.length > 0 && mode === "view" && (
        <div className="gm-grid-wrapper">
          <div className="gm-grid">
            {images.map((url, idx) => (
              <div key={idx} className="gm-grid-item">
                <img 
                  src={url} 
                  alt={`Gallery item ${idx + 1}`} 
                  className="gm-grid-img" 
                  onClick={() => setLightboxIndex(idx)}
                  style={{ cursor: "pointer" }}
                />
                <div className="gm-item-overlay">
                  <button
                    type="button"
                    className="gm-delete-btn"
                    onClick={() => handleRemove(idx)}
                    title="Remove image"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                  </button>
                </div>
              </div>
            ))}
            
            {/* Add Card inside grid */}
            <div className="gm-grid-item gm-add-item-card">
              <div className="gm-add-card-content">
                <div className="gm-add-plus">+</div>
                <span className="gm-add-text">Add Photo</span>
              </div>
              <div className="gm-add-item-overlay">
                <button
                  type="button"
                  className="gm-add-overlay-btn"
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload from device"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="17 8 12 3 7 8"/>
                    <line x1="12" y1="3" x2="12" y2="15"/>
                  </svg>
                  <span>Upload</span>
                </button>
                <button
                  type="button"
                  className="gm-add-overlay-btn"
                  onClick={() => setMode("urlInput")}
                  title="Add web image URL"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                  </svg>
                  <span>URL</span>
                </button>
              </div>
            </div>
          </div>
          
          <div className="gm-grid-footer">
            <span className="gm-photo-count">{images.length} {images.length === 1 ? 'photo' : 'photos'}</span>
            <span className="gm-hint">Drag images onto this area to upload them directly</span>
          </div>
        </div>
      )}

      {/* URL Input Form */}
      {mode === "urlInput" && (
        <div className="gm-url-form-container">
          <h4>Add Photo via URL</h4>
          <form className="gm-url-form" onSubmit={handleUrlSubmit}>
            <input
              className="gm-url-input"
              type="url"
              placeholder="https://example.com/photo.jpg"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              autoFocus
              required
            />
            <div className="gm-url-actions">
              <button type="submit" className="gm-btn gm-btn-primary">
                Add Image
              </button>
              <button 
                type="button" 
                className="gm-btn gm-btn-secondary" 
                onClick={() => { setMode("view"); setUrlInput(""); }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Fullscreen Lightbox Overlay */}
      {lightboxIndex !== null && (
        <GalleryLightbox
          images={images}
          startIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </div>
  );
}
