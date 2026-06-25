import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import {
    ProfileHero,
    ProfileGallery,
    ProfileAbout,
    ProfilePersonalInfo,
    ProfileOccupation,
    ProfileLocation,
    ProfileLifestyle,
    ProfileInterests
} from "./ProfileSections";

export default function UserProfile({ profile, setProfile }) {
    const nav = useNavigate();

    const handleProfilePicChange = (newPic) => {
        setProfile({ ...profile, profile_pic: newPic });
    };

    const handleGalleryChange = (newGallery) => {
        setProfile({ ...profile, gallery: newGallery });
    };

    return (
        <div>
            <Link to="/" className="back">← Home</Link>
            <h1>My Relationship Profile</h1>
            
            <div className="profile-layout">
                {/* Left Column: Hero & Gallery */}
                <div className="profile-column-left">
                    <ProfileHero profile={profile} onProfilePicChange={handleProfilePicChange}>
                        <button className="edit-btn" onClick={() => nav("/edit-profile")}>Update Profile</button>
                    </ProfileHero>

                    <ProfileGallery gallery={profile.gallery} onGalleryChange={handleGalleryChange} />
                </div>

                {/* Right Column: Information Cards */}
                <div className="profile-column-right">
                    <ProfileAbout about={profile.about} />

                    <ProfilePersonalInfo personalInfo={profile.personalInfo} />

                    <ProfileOccupation occupation={profile.occupation} />

                    <ProfileLocation location={profile.location} />

                    <ProfileLifestyle lifestyle={profile.lifestyle} />

                    <ProfileInterests interests={profile.interests} />
                </div>
            </div>
        </div>
    );
}