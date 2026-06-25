import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import ProfilePicManager from "./common/ProfilePicManager.jsx";
import GalleryManager from "./common/GalleryManager.jsx";

export default function UpdateProfile(props) {
    const nav = useNavigate();
    const { profile } = props;

    // Local state for profile picture
    const [profilePic, setProfilePic] = useState(profile.profile_pic || "");

    // Local state for list inputs
    const [interests, setInterests] = useState(profile.interests || []);
    const [gallery, setGallery] = useState(profile.gallery || []);
    const [interestInput, setInterestInput] = useState("");

    // Array manipulation
    const handleAddInterest = (e) => {
        e.preventDefault();
        if (interestInput.trim() !== "" && !interests.includes(interestInput.trim())) {
            setInterests([...interests, interestInput.trim()]);
            setInterestInput("");
        }
    };

    const handleRemoveInterest = (interestToRemove) => {
        setInterests(interests.filter((i) => i !== interestToRemove));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        props.setProfile({
            personalInfo: {
                name: e.target.name.value,
                dob: e.target.dob.value,
                age: Number(e.target.age.value) || 0,
                gender: e.target.gender.value
            },
            profile_pic: profilePic,
            gallery: gallery,
            about: e.target.about.value,
            occupation: {
                jobTitle: e.target.jobTitle.value,
                company: e.target.company.value
            },
            location: {
                city: e.target.city.value,
                state: e.target.state.value,
                country: e.target.country.value
            },
            lifestyle: {
                smoking: e.target.smoking.value,
                drinking: e.target.drinking.value,
                drugs: e.target.drugs.value,
                diet: e.target.diet.value,
                exercise: e.target.exercise.value,
                pets: e.target.pets.value
            },
            interests: interests
        });
        nav("/profile");
    };

    return (
        <div>
            <Link to="/profile" className="back">← Cancel</Link>
            <h1>Edit Relationship Profile</h1>

            <form onSubmit={handleSubmit}>
                <div className="edit-profile-layout">
                    {/* Section 1: Personal Information */}
                    <div className="profile-card">
                        <h3>Personal Information</h3>
                        <div className="form-grid">
                            <div className="input-field-wrapper">
                                <label>Full Name</label>
                                <input
                                    name="name"
                                    type="text"
                                    placeholder="Full Name"
                                    defaultValue={profile.personalInfo?.name}
                                    required
                                />
                            </div>

                            <div className="input-field-wrapper">
                                <label>Profile Picture</label>
                                <ProfilePicManager
                                    value={profilePic}
                                    onChange={setProfilePic}
                                    size="small"
                                />
                            </div>

                            <div className="input-field-wrapper">
                                <label>Date of Birth</label>
                                <input
                                    name="dob"
                                    type="date"
                                    defaultValue={profile.personalInfo?.dob}
                                    required
                                />
                            </div>

                            <div className="input-field-wrapper">
                                <label>Age</label>
                                <input
                                    name="age"
                                    type="number"
                                    placeholder="Age"
                                    defaultValue={profile.personalInfo?.age}
                                    required
                                />
                            </div>

                            <div className="input-field-wrapper">
                                <label>Gender</label>
                                <select name="gender" defaultValue={profile.personalInfo?.gender || "Male"}>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Section 2: About */}
                    <div className="profile-card">
                        <h3>About Me</h3>
                        <div className="input-field-wrapper">
                            <label>Description</label>
                            <textarea
                                name="about"
                                placeholder="Describe yourself, what you are looking for..."
                                defaultValue={profile.about}
                                required
                            />
                        </div>
                    </div>

                    {/* Section 3: Occupation */}
                    <div className="profile-card">
                        <h3>Occupation</h3>
                        <div className="form-grid">
                            <div className="input-field-wrapper">
                                <label>Job Title</label>
                                <input
                                    name="jobTitle"
                                    type="text"
                                    placeholder="Job Title"
                                    defaultValue={profile.occupation?.jobTitle}
                                    required
                                />
                            </div>

                            <div className="input-field-wrapper">
                                <label>Company</label>
                                <input
                                    name="company"
                                    type="text"
                                    placeholder="Company Name"
                                    defaultValue={profile.occupation?.company}
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section 4: Location */}
                    <div className="profile-card">
                        <h3>Location</h3>
                        <div className="form-grid">
                            <div className="input-field-wrapper">
                                <label>City</label>
                                <input
                                    name="city"
                                    type="text"
                                    placeholder="City"
                                    defaultValue={profile.location?.city}
                                    required
                                />
                            </div>

                            <div className="input-field-wrapper">
                                <label>State</label>
                                <input
                                    name="state"
                                    type="text"
                                    placeholder="State"
                                    defaultValue={profile.location?.state}
                                    required
                                />
                            </div>

                            <div className="input-field-wrapper">
                                <label>Country</label>
                                <input
                                    name="country"
                                    type="text"
                                    placeholder="Country"
                                    defaultValue={profile.location?.country}
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section 5: Lifestyle */}
                    <div className="profile-card">
                        <h3>Lifestyle Choices</h3>
                        <div className="form-grid">
                            <div className="input-field-wrapper">
                                <label>Smoking</label>
                                <select name="smoking" defaultValue={profile.lifestyle?.smoking || "No"}>
                                    <option value="No">No</option>
                                    <option value="Yes">Yes</option>
                                    <option value="Socially">Socially</option>
                                </select>
                            </div>

                            <div className="input-field-wrapper">
                                <label>Drinking</label>
                                <select name="drinking" defaultValue={profile.lifestyle?.drinking || "No"}>
                                    <option value="No">No</option>
                                    <option value="Yes">Yes</option>
                                    <option value="Socially">Socially</option>
                                </select>
                            </div>

                            <div className="input-field-wrapper">
                                <label>Drugs</label>
                                <select name="drugs" defaultValue={profile.lifestyle?.drugs || "No"}>
                                    <option value="No">No</option>
                                    <option value="Yes">Yes</option>
                                </select>
                            </div>

                            <div className="input-field-wrapper">
                                <label>Diet</label>
                                <select name="diet" defaultValue={profile.lifestyle?.diet || "Vegetarian"}>
                                    <option value="Vegetarian">Vegetarian</option>
                                    <option value="Non-Vegetarian">Non-Vegetarian</option>
                                    <option value="Vegan">Vegan</option>
                                    <option value="Halal">Halal</option>
                                    <option value="Kosher">Kosher</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div className="input-field-wrapper">
                                <label>Exercise</label>
                                <input
                                    name="exercise"
                                    type="text"
                                    placeholder="Exercise habits (e.g. Active, Gym)"
                                    defaultValue={profile.lifestyle?.exercise}
                                    required
                                />
                            </div>

                            <div className="input-field-wrapper">
                                <label>Pets</label>
                                <input
                                    name="pets"
                                    type="text"
                                    placeholder="Pets detail (e.g. Dogs, None)"
                                    defaultValue={profile.lifestyle?.pets}
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section 6: Interests */}
                    <div className="profile-card">
                        <h3>Interests</h3>
                        <div className="edit-list-items">
                            {interests.map((interest, index) => (
                                <span key={index} className="edit-interest-pill">
                                    {interest}
                                    <button
                                        type="button"
                                        className="delete-pill-btn"
                                        onClick={() => handleRemoveInterest(interest)}
                                    >
                                        &times;
                                    </button>
                                </span>
                            ))}
                        </div>

                        <div className="add-input-group">
                            <input
                                type="text"
                                placeholder="Add new interest (e.g. Hiking)"
                                value={interestInput}
                                onChange={(e) => setInterestInput(e.target.value)}
                            />
                            <button type="button" className="add-btn" onClick={handleAddInterest}>
                                Add
                            </button>
                        </div>
                    </div>

                    {/* Section 7: Gallery */}
                    <div className="profile-card">
                        <h3>Gallery Photos</h3>
                        <GalleryManager value={gallery} onChange={setGallery} />
                    </div>
                </div>

                {/* Final save submit bar */}
                <div className="submit-bar">
                    <button id="b1" type="submit">
                        Save Profile
                    </button>
                </div>
            </form>
        </div>
    );
}