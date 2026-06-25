import { useParams, Link } from "react-router-dom";
import {
    ProfileHero,
    ProfileGallery,
    ProfileAbout,
    ProfileOccupation,
    ProfileLifestyle,
    ProfileInterests
} from "./ProfileSections";

export default function FriendProfile({ friends }) {
    const { id } = useParams();
    const friend = friends.find(
        (fr) => String(fr.id) === String(id)
    );

    if (!friend) {
        return (
            <div>
                <Link to="/friends" className="back">← Friends</Link>
                <h1>Profile Not Found</h1>
            </div>
        );
    }

    return (
        <div>
            <Link to="/friends" className="back">← Friends</Link>
            <h1>Friend's Profile</h1>
            
            <div className="profile-layout">
                {/* Left Column: Hero & Gallery */}
                <div className="profile-column-left">
                    <ProfileHero profile={friend} />
                    <ProfileGallery gallery={friend.gallery} />
                </div>

                {/* Right Column: Information Cards */}
                <div className="profile-column-right">
                    <ProfileAbout about={friend.about} />
                    <ProfileOccupation occupation={friend.occupation} />
                    <ProfileLifestyle lifestyle={friend.lifestyle} />
                    <ProfileInterests interests={friend.interests} />
                </div>
            </div>
        </div>
    );
}