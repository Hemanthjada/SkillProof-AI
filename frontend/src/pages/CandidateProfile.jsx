
import { useEffect, useState } from "react";
import API from "../services/api";
import "./CandidateProfile.css";

const initialProfile = {
  phone: "",
  location: "",
  headline: "",
  bio: "",
  github_url: "",
  linkedin_url: "",
  portfolio_url: "",
};

function CandidateProfile({ onBack }) {
  const [profile, setProfile] = useState(initialProfile);
  const [profileExists, setProfileExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("access_token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await API.get("/api/profiles/me", { headers });

        setProfile({
          ...initialProfile,
          ...response.data,
        });

        setProfileExists(true);
      } catch (err) {
        if (err.response?.status !== 404) {
          setError(
            err.response?.data?.detail || "Unable to load your profile."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      let response;

      if (profileExists) {
        response = await API.put("/api/profiles/me", profile, { headers });
        setMessage("Your profile was updated successfully!");
      } else {
        response = await API.post("/api/profiles/", profile, { headers });
        setProfileExists(true);
        setMessage("Your profile was created successfully!");
      }

      setProfile((previous) => ({
        ...previous,
        ...response.data,
      }));
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to save your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const profileFields = [
    {
      name: "phone",
      label: "Phone Number",
      placeholder: "Enter your phone number",
      icon: "☎",
      type: "tel",
    },
    {
      name: "location",
      label: "Location",
      placeholder: "City, State",
      icon: "⌖",
      type: "text",
    },
    {
      name: "headline",
      label: "Professional Headline",
      placeholder: "Python Full Stack Developer",
      icon: "✦",
      type: "text",
    },
  ];

  const linkFields = [
    {
      name: "github_url",
      label: "GitHub",
      placeholder: "https://github.com/username",
      icon: "⌘",
    },
    {
      name: "linkedin_url",
      label: "LinkedIn",
      placeholder: "https://linkedin.com/in/username",
      icon: "in",
    },
    {
      name: "portfolio_url",
      label: "Portfolio",
      placeholder: "https://yourportfolio.com",
      icon: "↗",
    },
  ];

  const completedFields = [
    profile.phone,
    profile.location,
    profile.headline,
    profile.bio,
    profile.github_url,
    profile.linkedin_url,
    profile.portfolio_url,
  ].filter((value) => String(value || "").trim()).length;

  const completion = Math.round((completedFields / 7) * 100);

  const getInitials = () => {
    const name = profile.headline?.trim();

    if (!name) return "SP";

    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  if (loading) {
    return (
      <div className="candidate-profile-loading">
        <div className="candidate-profile-spinner" />
        <p>Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="candidate-profile-page">
      <header className="candidate-profile-topbar">
        <div className="candidate-profile-brand">
          <div className="candidate-profile-brand-icon">S</div>
          <div>
            <h2>SkillProof<span>AI</span></h2>
            <p>CANDIDATE WORKSPACE</p>
          </div>
        </div>

        <button className="candidate-profile-back" onClick={onBack}>
          ← Back to Dashboard
        </button>
      </header>

      <main className="candidate-profile-content">
        <div className="candidate-profile-heading">
          <div>
            <span className="candidate-profile-kicker">
              <span className="candidate-profile-live-dot" />
              PERSONAL WORKSPACE
            </span>

            <h1>My Profile<span>.</span></h1>

            <p>
              Build your professional identity and showcase your developer
              journey.
            </p>
          </div>

          <div className="candidate-profile-heading-status">
            <span className="candidate-profile-live-dot" />
            {profileExists ? "Profile active" : "New profile"}
          </div>
        </div>

        {error && (
          <div className="candidate-profile-alert error">
            <span>!</span>
            {error}
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        {message && (
          <div className="candidate-profile-alert success">
            <span>✓</span>
            {message}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        <div className="candidate-profile-layout">
          <aside className="candidate-profile-sidebar">
            <div className="candidate-profile-card">
              <div className="candidate-profile-card-glow" />

              <div className="candidate-profile-avatar">
                {getInitials()}
                <span className="candidate-profile-avatar-status" />
              </div>

              <span className="candidate-profile-card-label">
                CANDIDATE PROFILE
              </span>

              <h2>{profile.headline || "Your Professional Identity"}</h2>

              <p className="candidate-profile-location">
                <span>⌖</span>
                {profile.location || "Add your location"}
              </p>

              <div className="candidate-profile-card-divider" />

              <div className="candidate-profile-completion">
                <div>
                  <span>Profile completion</span>
                  <strong>{completion}%</strong>
                </div>

                <div className="candidate-profile-progress">
                  <div style={{ width: `${completion}%` }} />
                </div>

                <small>
                  {completedFields} of 7 profile fields completed
                </small>
              </div>
            </div>

            <div className="candidate-profile-tip-card">
              <div className="candidate-profile-tip-icon">✦</div>
              <h3>Build your identity</h3>
              <p>
                A complete profile helps showcase your professional background
                and gives others a better understanding of your work.
              </p>
            </div>

            <div className="candidate-profile-checklist">
              <h3>PROFILE CHECKLIST</h3>

              {[
                ["Personal details", profile.phone && profile.location],
                ["Professional headline", profile.headline],
                ["About me", profile.bio],
                ["GitHub profile", profile.github_url],
                ["LinkedIn profile", profile.linkedin_url],
                ["Portfolio website", profile.portfolio_url],
              ].map(([label, value]) => (
                <div className="candidate-profile-check-item" key={label}>
                  <span className={value ? "completed" : ""}>
                    {value ? "✓" : "○"}
                  </span>
                  {label}
                </div>
              ))}
            </div>
          </aside>

          <form
            className="candidate-profile-form"
            onSubmit={handleSubmit}
          >
            <section className="candidate-profile-form-section">
              <div className="candidate-profile-section-heading">
                <div className="candidate-profile-section-icon">◈</div>
                <div>
                  <span>SECTION 01</span>
                  <h2>Personal information</h2>
                  <p>Tell us about yourself and your professional identity.</p>
                </div>
              </div>

              <div className="candidate-profile-fields">
                {profileFields.map((field) => (
                  <label
                    className="candidate-profile-field"
                    key={field.name}
                  >
                    <span className="candidate-profile-field-label">
                      <span>{field.icon}</span>
                      {field.label}
                    </span>

                    <input
                      type={field.type}
                      name={field.name}
                      value={profile[field.name] || ""}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                    />
                  </label>
                ))}

                <label className="candidate-profile-field full">
                  <span className="candidate-profile-field-label">
                    <span>✎</span>
                    About Me
                  </span>

                  <textarea
                    name="bio"
                    value={profile.bio || ""}
                    onChange={handleChange}
                    placeholder="Write about your experience, technical interests, projects, and career goals..."
                    rows={6}
                  />

                  <small>
                    Introduce yourself and describe what you are working toward.
                  </small>
                </label>
              </div>
            </section>

            <div className="candidate-profile-form-divider" />

            <section className="candidate-profile-form-section">
              <div className="candidate-profile-section-heading">
                <div className="candidate-profile-section-icon blue">↗</div>
                <div>
                  <span>SECTION 02</span>
                  <h2>Professional links</h2>
                  <p>Connect your developer profiles and online presence.</p>
                </div>
              </div>

              <div className="candidate-profile-fields">
                {linkFields.map((field) => (
                  <label
                    className="candidate-profile-field full"
                    key={field.name}
                  >
                    <span className="candidate-profile-field-label">
                      <span>{field.icon}</span>
                      {field.label}
                    </span>

                    <input
                      type="url"
                      name={field.name}
                      value={profile[field.name] || ""}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                    />
                  </label>
                ))}
              </div>
            </section>

            <div className="candidate-profile-form-footer">
              <div>
                <span className="candidate-profile-save-dot" />
                Your information is saved to your account.
              </div>

              <button
                className="candidate-profile-save-button"
                type="submit"
                disabled={saving}
              >
                {saving
                  ? "Saving profile..."
                  : profileExists
                    ? "Save Changes →"
                    : "Create Profile →"}
              </button>
            </div>
          </form>
        </div>
      </main>

      <footer className="candidate-profile-footer">
        <span>SKILLPROOF AI <span>/</span> CANDIDATE</span>
        <span>Build. Verify. Grow.</span>
      </footer>
    </div>
  );
}

export default CandidateProfile;
