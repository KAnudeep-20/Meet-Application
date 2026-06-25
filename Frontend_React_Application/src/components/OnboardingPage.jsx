import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import ThemeSwitcher from "./layout/ThemeSwitcher.jsx";
import ProfilePicManager from "./common/ProfilePicManager.jsx";
import GalleryManager from "./common/GalleryManager.jsx";
import "./Auth.css";

export default function OnboardingPage() {
  const { currentUser, completeOnboarding, logout } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  // Profile forms states initialized with existing currentUser values (to support resuming)
  const [name, setName] = useState(currentUser?.personalInfo?.name || "");
  const [dob, setDob] = useState(currentUser?.personalInfo?.dob || "");
  const [age, setAge] = useState(currentUser?.personalInfo?.age || "");
  const [gender, setGender] = useState(currentUser?.personalInfo?.gender || "Male");
  const [profilePic, setProfilePic] = useState(currentUser?.profile_pic || "");

  const [city, setCity] = useState(currentUser?.location?.city || "");
  const [stateName, setStateName] = useState(currentUser?.location?.state || "");
  const [country, setCountry] = useState(currentUser?.location?.country || "");
  const [jobTitle, setJobTitle] = useState(currentUser?.occupation?.jobTitle || "");
  const [company, setCompany] = useState(currentUser?.occupation?.company || "");

  const [about, setAbout] = useState(currentUser?.about || "");
  const [smoking, setSmoking] = useState(currentUser?.lifestyle?.smoking || "No");
  const [drinking, setDrinking] = useState(currentUser?.lifestyle?.drinking || "No");
  const [drugs, setDrugs] = useState(currentUser?.lifestyle?.drugs || "No");
  const [diet, setDiet] = useState(currentUser?.lifestyle?.diet || "Vegetarian");
  const [exercise, setExercise] = useState(currentUser?.lifestyle?.exercise || "");
  const [pets, setPets] = useState(currentUser?.lifestyle?.pets || "");

  const [interests, setInterests] = useState(currentUser?.interests || []);
  const [interestInput, setInterestInput] = useState("");
  const [gallery, setGallery] = useState(currentUser?.gallery || []);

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

  const handleNext = () => {
    // Validate each step
    if (step === 1) {
      if (!name.trim()) {
        alert("Please enter your name.");
        return;
      }
      if (!dob) {
        alert("Please select your date of birth.");
        return;
      }
      if (!age || Number(age) <= 0) {
        alert("Please enter a valid age.");
        return;
      }
    }
    if (step === 2) {
      if (!city.trim() || !stateName.trim() || !country.trim()) {
        alert("Please fill out your city, state, and country.");
        return;
      }
      if (!jobTitle.trim() || !company.trim()) {
        alert("Please enter your job title and company.");
        return;
      }
    }
    if (step === 3) {
      if (!about.trim()) {
        alert("Please tell us a bit about yourself.");
        return;
      }
      if (!exercise.trim()) {
        alert("Please describe your exercise habits.");
        return;
      }
      if (!pets.trim()) {
        alert("Please detail your pets or write 'None'.");
        return;
      }
    }

    if (step < 4) setStep(step + 1);
  };

  const handlePrev = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalProfile = {
      personalInfo: {
        name,
        dob,
        age: Number(age) || 0,
        gender
      },
      profile_pic: profilePic.trim() || "https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-vector-illustration_561158-3383.jpg",
      gallery: gallery,
      about,
      occupation: {
        jobTitle,
        company
      },
      location: {
        city,
        state: stateName,
        country
      },
      lifestyle: {
        smoking,
        drinking,
        drugs,
        diet,
        exercise,
        pets
      },
      interests
    };

    const success = await completeOnboarding(finalProfile);
    if (success) {
      navigate("/");
    }
  };

  return (
    <div className="onboarding-container" id="onboarding-page">
      <div style={{ position: "absolute", top: "1.5rem", right: "1.5rem", display: "flex", gap: "1rem", zIndex: 10 }}>
        <button
          className="auth-btn-secondary"
          onClick={logout}
          style={{ width: "auto", margin: 0, padding: "0.5rem 1rem", fontSize: "0.85rem" }}
        >
          Logout
        </button>
        <ThemeSwitcher />
      </div>

      <div className="onboarding-card">
        <div className="onboarding-header">
          <h1 className="auth-title" style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>Profile Setup</h1>
          <p className="auth-subtitle" style={{ marginBottom: "1.5rem" }}>Let's customize your profile so you can begin matching.</p>
          
          <div className="onboarding-steps">
            <div className={`step-indicator ${step >= 1 ? (step > 1 ? "completed" : "active") : ""}`}>1</div>
            <div className={`step-indicator ${step >= 2 ? (step > 2 ? "completed" : "active") : ""}`}>2</div>
            <div className={`step-indicator ${step >= 3 ? (step > 3 ? "completed" : "active") : ""}`}>3</div>
            <div className={`step-indicator ${step >= 4 ? (step > 4 ? "completed" : "active") : ""}`}>4</div>
          </div>
        </div>

        <form onSubmit={step === 4 ? handleSubmit : (e) => e.preventDefault()}>
          {/* STEP 1: Personal Info */}
          {step === 1 && (
            <div className="onboarding-step-content">
              <h2 className="onboarding-step-title">Step 1: Personal Information</h2>
              <div className="auth-form-group">
                <label className="auth-label">Full Name</label>
                <input
                  className="auth-input"
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="auth-form-group">
                <label className="auth-label">Profile Picture</label>
                <ProfilePicManager
                  value={profilePic}
                  onChange={setProfilePic}
                  size="small"
                />
              </div>

              <div style={{ display: "flex", gap: "1rem" }}>
                <div className="auth-form-group" style={{ flex: 1 }}>
                  <label className="auth-label">Date of Birth</label>
                  <input
                    className="auth-input"
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    required
                  />
                </div>

                <div className="auth-form-group" style={{ flex: 1 }}>
                  <label className="auth-label">Age</label>
                  <input
                    className="auth-input"
                    type="number"
                    placeholder="Age"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="auth-form-group">
                <label className="auth-label">Gender</label>
                <select className="auth-input" value={gender} onChange={(e) => setGender(e.target.value)}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          )}

          {/* STEP 2: Location & Work */}
          {step === 2 && (
            <div className="onboarding-step-content">
              <h2 className="onboarding-step-title">Step 2: Location & Occupation</h2>
              
              <div style={{ display: "flex", gap: "1rem" }}>
                <div className="auth-form-group" style={{ flex: 1 }}>
                  <label className="auth-label">City</label>
                  <input
                    className="auth-input"
                    type="text"
                    placeholder="e.g. Hyderabad"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                </div>

                <div className="auth-form-group" style={{ flex: 1 }}>
                  <label className="auth-label">State</label>
                  <input
                    className="auth-input"
                    type="text"
                    placeholder="e.g. Telangana"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="auth-form-group">
                <label className="auth-label">Country</label>
                <input
                  className="auth-input"
                  type="text"
                  placeholder="e.g. India"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: "flex", gap: "1rem" }}>
                <div className="auth-form-group" style={{ flex: 1 }}>
                  <label className="auth-label">Job Title</label>
                  <input
                    className="auth-input"
                    type="text"
                    placeholder="e.g. Designer"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="auth-form-group" style={{ flex: 1 }}>
                  <label className="auth-label">Company</label>
                  <input
                    className="auth-input"
                    type="text"
                    placeholder="e.g. Tech Corp"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Lifestyle & Bio */}
          {step === 3 && (
            <div className="onboarding-step-content">
              <h2 className="onboarding-step-title">Step 3: Lifestyle & Biography</h2>
              
              <div className="auth-form-group">
                <label className="auth-label">About Me (Bio)</label>
                <textarea
                  className="auth-input"
                  style={{ minHeight: "80px", resize: "vertical" }}
                  placeholder="Tell others what you are looking for..."
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: "flex", gap: "1rem" }}>
                <div className="auth-form-group" style={{ flex: 1 }}>
                  <label className="auth-label">Smoking</label>
                  <select className="auth-input" value={smoking} onChange={(e) => setSmoking(e.target.value)}>
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="Socially">Socially</option>
                  </select>
                </div>

                <div className="auth-form-group" style={{ flex: 1 }}>
                  <label className="auth-label">Drinking</label>
                  <select className="auth-input" value={drinking} onChange={(e) => setDrinking(e.target.value)}>
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="Socially">Socially</option>
                  </select>
                </div>

                <div className="auth-form-group" style={{ flex: 1 }}>
                  <label className="auth-label">Drugs</label>
                  <select className="auth-input" value={drugs} onChange={(e) => setDrugs(e.target.value)}>
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
              </div>

              <div className="auth-form-group">
                <label className="auth-label">Diet</label>
                <select className="auth-input" value={diet} onChange={(e) => setDiet(e.target.value)}>
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                  <option value="Vegan">Vegan</option>
                  <option value="Halal">Halal</option>
                  <option value="Kosher">Kosher</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div style={{ display: "flex", gap: "1rem" }}>
                <div className="auth-form-group" style={{ flex: 1 }}>
                  <label className="auth-label">Exercise Habits</label>
                  <input
                    className="auth-input"
                    type="text"
                    placeholder="e.g. Daily runs, Gym, None"
                    value={exercise}
                    onChange={(e) => setExercise(e.target.value)}
                    required
                  />
                </div>

                <div className="auth-form-group" style={{ flex: 1 }}>
                  <label className="auth-label">Pets Detail</label>
                  <input
                    className="auth-input"
                    type="text"
                    placeholder="e.g. Dogs, None, Cats"
                    value={pets}
                    onChange={(e) => setPets(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Interests & Gallery */}
          {step === 4 && (
            <div className="onboarding-step-content">
              <h2 className="onboarding-step-title">Step 4: Interests & Gallery</h2>
              
              <div className="auth-form-group">
                <label className="auth-label">Interests (Choose your passions)</label>
                <div className="interest-tag-container">
                  {interests.map((interest, idx) => (
                    <span key={idx} className="interest-tag">
                      {interest}
                      <button type="button" onClick={() => handleRemoveInterest(interest)}>&times;</button>
                    </span>
                  ))}
                  {interests.length === 0 && <span style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>No interests added yet.</span>}
                </div>
                
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <input
                    className="auth-input"
                    type="text"
                    placeholder="Add an interest (e.g. Photography)"
                    value={interestInput}
                    onChange={(e) => setInterestInput(e.target.value)}
                  />
                  <button
                    type="button"
                    className="auth-btn-secondary"
                    style={{ width: "auto", margin: 0, padding: "0 1.5rem" }}
                    onClick={handleAddInterest}
                  >
                    Add
                  </button>
                </div>
              </div>

              <div className="auth-form-group" style={{ marginTop: "2rem" }}>
                <label className="auth-label">Gallery Photos</label>
                <GalleryManager value={gallery} onChange={setGallery} />
              </div>
            </div>
          )}

          {/* Wizard Controls */}
          <div className="onboarding-navigation">
            {step > 1 ? (
              <button type="button" className="onboarding-nav-prev" onClick={handlePrev}>
                Back
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                key="btn-next"
                type="button"
                className="onboarding-nav-next"
                onClick={handleNext}
              >
                Next
              </button>
            ) : (
              <button
                key="btn-submit"
                type="submit"
                className="onboarding-nav-next"
                id="btn-complete-onboarding"
              >
                Complete Profile
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
