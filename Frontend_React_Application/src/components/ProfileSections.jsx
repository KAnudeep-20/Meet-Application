import { useState } from "react";
import ProfilePicManager from "./common/ProfilePicManager.jsx";
import GalleryManager from "./common/GalleryManager.jsx";
import GalleryLightbox from "./common/GalleryLightbox.jsx";

export function ProfileHero({ profile, children, onProfilePicChange }) {
    const avatarSrc = profile.profile_pic || "https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-vector-illustration_561158-3383.jpg";
    return (
        <div className="profile-hero-card">
            {onProfilePicChange ? (
                <ProfilePicManager
                    value={profile.profile_pic}
                    onChange={onProfilePicChange}
                    size="large"
                />
            ) : (
                <img className="hero-pic" src={avatarSrc} alt="profile" />
            )}
            <h2>{profile.personalInfo?.name}</h2>
            <div className="hero-meta">
                {profile.personalInfo?.age} yrs • {profile.personalInfo?.gender} • {profile.location?.city}
            </div>
            {children}
        </div>
    );
}

export function ProfileGallery({ gallery, onGalleryChange }) {
    const [lightboxIndex, setLightboxIndex] = useState(null);

    if (onGalleryChange) {
        return (
            <div className="profile-card">
                <h3>Gallery</h3>
                <GalleryManager value={gallery} onChange={onGalleryChange} />
            </div>
        );
    }

    if (!gallery || gallery.length === 0) return null;
    return (
        <div className="profile-card">
            <h3>Gallery</h3>
            <div className="gallery-grid">
                {gallery.map((img, idx) => (
                    <img 
                        key={idx} 
                        className="gallery-img" 
                        src={img} 
                        alt={`Gallery ${idx + 1}`} 
                        onClick={() => setLightboxIndex(idx)}
                        style={{ cursor: "pointer" }}
                    />
                ))}
            </div>

            {lightboxIndex !== null && (
                <GalleryLightbox 
                    images={gallery} 
                    startIndex={lightboxIndex} 
                    onClose={() => setLightboxIndex(null)} 
                />
            )}
        </div>
    );
}

export function ProfileAbout({ about }) {
    return (
        <div className="profile-card">
            <h3>About Me</h3>
            <p className="about-text">"{about}"</p>
        </div>
    );
}

export function ProfilePersonalInfo({ personalInfo }) {
    return (
        <div className="profile-card">
            <h3>Personal Information</h3>
            <div className="info-grid">
                <div className="info-label">Name</div>
                <div className="info-value">{personalInfo?.name}</div>

                <div className="info-label">Date of Birth</div>
                <div className="info-value">{personalInfo?.dob}</div>

                <div className="info-label">Age</div>
                <div className="info-value">{personalInfo?.age} years</div>

                <div className="info-label">Gender</div>
                <div className="info-value">{personalInfo?.gender}</div>
            </div>
        </div>
    );
}

export function ProfileOccupation({ occupation }) {
    return (
        <div className="profile-card">
            <h3>Occupation</h3>
            <div className="info-grid">
                <div className="info-label">Job Title</div>
                <div className="info-value">{occupation?.jobTitle}</div>

                <div className="info-label">Company</div>
                <div className="info-value">{occupation?.company}</div>
            </div>
        </div>
    );
}

export function ProfileLocation({ location }) {
    return (
        <div className="profile-card">
            <h3>Location</h3>
            <div className="info-grid">
                <div className="info-label">City</div>
                <div className="info-value">{location?.city}</div>

                <div className="info-label">State</div>
                <div className="info-value">{location?.state}</div>

                <div className="info-label">Country</div>
                <div className="info-value">{location?.country}</div>
            </div>
        </div>
    );
}

export function ProfileLifestyle({ lifestyle }) {
    return (
        <div className="profile-card">
            <h3>Lifestyle</h3>
            <div className="info-grid">
                <div className="info-label">Smoking</div>
                <div className="info-value">{lifestyle?.smoking}</div>

                <div className="info-label">Drinking</div>
                <div className="info-value">{lifestyle?.drinking}</div>

                <div className="info-label">Drugs</div>
                <div className="info-value">{lifestyle?.drugs}</div>

                <div className="info-label">Diet</div>
                <div className="info-value">{lifestyle?.diet}</div>

                <div className="info-label">Exercise</div>
                <div className="info-value">{lifestyle?.exercise}</div>

                <div className="info-label">Pets</div>
                <div className="info-value">{lifestyle?.pets}</div>
            </div>
        </div>
    );
}

export function ProfileInterests({ interests }) {
    if (!interests || interests.length === 0) return null;
    return (
        <div className="profile-card">
            <h3>Interests</h3>
            <div className="interests-pills">
                {interests.map((interest, idx) => (
                    <span key={idx} className="interest-pill">{interest}</span>
                ))}
            </div>
        </div>
    );
}
