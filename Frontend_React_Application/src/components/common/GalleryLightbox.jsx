import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import "./GalleryLightbox.css";

export default function GalleryLightbox({ images = [], startIndex = 0, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(startIndex);
  const [touchStartX, setTouchStartX] = useState(0);

  const handleNext = () => {
    if (images.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrev = () => {
    if (images.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  // Keyboard navigation handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowRight") {
        if (images.length > 1) {
          setCurrentIndex((prev) => (prev + 1) % images.length);
        }
      } else if (e.key === "ArrowLeft") {
        if (images.length > 1) {
          setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
        }
      } else if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [images.length, onClose]); // depend on currentIndex to ensure up-to-date scope

  // Touch handlers for swipe support
  const handleTouchStart = (e) => {
    setTouchStartX(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    const touchEndX = e.changedTouches[0].clientX;
    const diffX = touchStartX - touchEndX;

    // Swipe threshold of 50px
    if (diffX > 50) {
      handleNext(); // swipe left -> next
    } else if (diffX < -50) {
      handlePrev(); // swipe right -> prev
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target.classList.contains("gl-overlay") || e.target.classList.contains("gl-content-wrapper")) {
      onClose();
    }
  };

  if (!images || images.length === 0) return null;

  const currentImage = images[currentIndex];

  const lightboxContent = (
    <div className="gl-overlay" onClick={handleOverlayClick} id="gallery-lightbox">
      {/* Top Bar with Counter and Close */}
      <div className="gl-top-bar">
        <span className="gl-counter">
          {currentIndex + 1} / {images.length}
        </span>
        <button className="gl-close-btn" onClick={onClose} aria-label="Close lightbox">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Main Content Wrapper */}
      <div className="gl-content-wrapper">
        {/* Previous Button */}
        {images.length > 1 && (
          <button className="gl-nav-btn gl-prev-btn" onClick={handlePrev} aria-label="Previous image">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        )}

        {/* Active Image */}
        <div 
          className="gl-image-container"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <img 
            src={currentImage} 
            alt={`Fullscreen view ${currentIndex + 1}`} 
            className="gl-main-image" 
          />
        </div>

        {/* Next Button */}
        {images.length > 1 && (
          <button className="gl-nav-btn gl-next-btn" onClick={handleNext} aria-label="Next image">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );

  return createPortal(lightboxContent, document.body);
}

