
import { useCallback, useEffect, useMemo, useState } from "react";
import API from "../services/api";
import "./Skills.css";

function Skills({ onBack }) {
  const [skills, setSkills] = useState([]);
  const [skillName, setSkillName] = useState("");
  const [level, setLevel] = useState("Beginner");
  const [experience, setExperience] = useState("0");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("access_token")}`,
  });

  const loadSkills = useCallback(async () => {
    try {
      setError("");

      const response = await API.get("/api/skills/", {
        headers: getHeaders(),
      });

      setSkills(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load skills.");
    } finally {
      setInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSkills();
  }, [loadSkills]);

  useEffect(() => {
    if (!message && !error) return;

    const timer = setTimeout(() => {
      setMessage("");
      setError("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [message, error]);

  const resetForm = () => {
    setSkillName("");
    setLevel("Beginner");
    setExperience("0");
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!skillName.trim()) {
      setError("Please enter a skill name.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    const data = {
      skill_name: skillName.trim(),
      proficiency_level: level,
      years_of_experience: Number(experience),
    };

    try {
      if (editingId !== null) {
        await API.put(`/api/skills/${editingId}`, data, {
          headers: getHeaders(),
        });

        setMessage("Skill updated successfully!");
      } else {
        await API.post("/api/skills/", data, {
          headers: getHeaders(),
        });

        setMessage("Skill added successfully!");
      }

      resetForm();
      await loadSkills();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to save skill.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (skill) => {
    setSkillName(skill.skill_name || "");
    setLevel(skill.proficiency_level || "Beginner");
    setExperience(String(skill.years_of_experience ?? 0));
    setEditingId(skill.id);
    setMessage("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete immediately without a confirmation popup.
  const handleDelete = async (id) => {
    setDeletingId(id);
    setMessage("");
    setError("");

    try {
      await API.delete(`/api/skills/${id}`, {
        headers: getHeaders(),
      });

      setSkills((previousSkills) =>
        previousSkills.filter((skill) => skill.id !== id)
      );

      if (editingId === id) {
        resetForm();
      }

      setMessage("Skill deleted successfully!");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to delete skill.");
    } finally {
      setDeletingId(null);
    }
  };

  const getLevelPercentage = (value) => {
    switch (value?.toLowerCase()) {
      case "advanced":
        return 90;
      case "intermediate":
        return 60;
      default:
        return 30;
    }
  };

  const getLevelClass = (value) =>
    value?.toLowerCase() || "beginner";

  const analytics = useMemo(() => {
    const advanced = skills.filter(
      (skill) => skill.proficiency_level === "Advanced"
    ).length;

    const intermediate = skills.filter(
      (skill) => skill.proficiency_level === "Intermediate"
    ).length;

    const beginner = skills.filter(
      (skill) => skill.proficiency_level === "Beginner"
    ).length;

    const experienceTotal = skills.reduce(
      (total, skill) =>
        total + Number(skill.years_of_experience || 0),
      0
    );

    const average = skills.length
      ? Math.round(
          skills.reduce(
            (total, skill) =>
              total + getLevelPercentage(skill.proficiency_level),
            0
          ) / skills.length
        )
      : 0;

    return {
      advanced,
      intermediate,
      beginner,
      experienceTotal,
      average,
    };
  }, [skills]);

  const proficiencyItems = [
    {
      name: "Advanced",
      count: analytics.advanced,
      color: "advanced",
    },
    {
      name: "Intermediate",
      count: analytics.intermediate,
      color: "intermediate",
    },
    {
      name: "Beginner",
      count: analytics.beginner,
      color: "beginner",
    },
  ];

  return (
    <div className="skills-page">
      <header className="skills-topbar">
        <div className="skills-brand">
          <div className="skills-brand-icon">S</div>

          <div>
            <h2>
              SkillProof<span>AI</span>
            </h2>
            <p>CANDIDATE WORKSPACE</p>
          </div>
        </div>

        <div className="skills-topbar-right">
          <div className="skills-system-status">
            <span className="skills-live-dot" />
            SYSTEM ONLINE
          </div>

          <button className="skills-back-button" onClick={onBack}>
            <span>←</span> Dashboard
          </button>
        </div>
      </header>

      <main className="skills-content">
        <section className="skills-heading">
          <div>
            <div className="skills-kicker">
              <span className="skills-live-dot" />
              DEVELOPER SKILL MANAGEMENT
            </div>

            <h1>
              Technical <span>Expertise.</span>
            </h1>

            <p>
              Build your professional identity. Track your capabilities,
              experience, and technical growth.
            </p>
          </div>

          <div className="skills-heading-decoration">
            <span>01</span>
            <div />
            <span>SKILLS MODULE</span>
          </div>
        </section>

        {(message || error) && (
          <div className="skills-toast-container">
            <div
              className={`skills-toast ${
                error ? "toast-error" : "toast-success"
              }`}
              role={error ? "alert" : "status"}
            >
              <div className="skills-toast-icon">
                {error ? "!" : "✓"}
              </div>

              <div className="skills-toast-content">
                <strong>
                  {error ? "Operation Failed" : "Success"}
                </strong>
                <p>{error || message}</p>
              </div>

              <button
                className="skills-toast-close"
                onClick={() => {
                  setMessage("");
                  setError("");
                }}
                aria-label="Close notification"
              >
                ×
              </button>

              <div className="skills-toast-progress" />
            </div>
          </div>
        )}

        <section className="skills-stats">
          <article className="skills-stat-card">
            <div className="skills-stat-icon green">⌘</div>
            <div>
              <span>TOTAL SKILLS</span>
              <strong>{skills.length}</strong>
              <small>Registered capabilities</small>
            </div>
            <span className="skills-stat-index">01</span>
          </article>

          <article className="skills-stat-card">
            <div className="skills-stat-icon blue">↗</div>
            <div>
              <span>ADVANCED SKILLS</span>
              <strong>{analytics.advanced}</strong>
              <small>High proficiency</small>
            </div>
            <span className="skills-stat-index">02</span>
          </article>

          <article className="skills-stat-card">
            <div className="skills-stat-icon purple">◈</div>
            <div>
              <span>AVERAGE PROFICIENCY</span>
              <strong>{analytics.average}%</strong>
              <small>Across registered skills</small>
            </div>
            <span className="skills-stat-index">03</span>
          </article>

          <article className="skills-stat-card">
            <div className="skills-stat-icon orange">◷</div>
            <div>
              <span>TOTAL EXPERIENCE</span>
              <strong>{analytics.experienceTotal}</strong>
              <small>Combined years</small>
            </div>
            <span className="skills-stat-index">04</span>
          </article>
        </section>

        <div className="skills-workspace">
          <section className="skills-form-panel">
            <div className="skills-section-heading">
              <div className="skills-section-icon">＋</div>
              <div>
                <span>SKILL CONFIGURATION</span>
                <h2>
                  {editingId !== null ? "Update Skill" : "Add New Skill"}
                </h2>
                <p>
                  {editingId !== null
                    ? "Update your technical expertise details."
                    : "Register a new technology or capability."}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="skills-form">
              <label className="skills-field">
                <span>SKILL NAME</span>
                <input
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                  placeholder="e.g. Python, Django, React"
                  maxLength={100}
                  required
                />
              </label>

              <label className="skills-field">
                <span>PROFICIENCY LEVEL</span>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </label>

              <label className="skills-field">
                <span>EXPERIENCE (YEARS)</span>
                <input
                  type="number"
                  min="0"
                  max="50"
                  step="0.5"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  required
                />
              </label>

              <div className="skills-form-actions">
                <button
                  className="skills-submit-button"
                  type="submit"
                  disabled={loading}
                >
                  {loading
                    ? "Saving..."
                    : editingId !== null
                      ? "Save Changes →"
                      : "Add Skill →"}
                </button>

                {editingId !== null && (
                  <button
                    className="skills-cancel-button"
                    type="button"
                    onClick={resetForm}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="skills-form-note">
              <span>i</span>
              Your skill information is securely linked to your candidate
              account.
            </div>
          </section>

          <section className="skills-level-panel">
            <div className="skills-section-heading">
              <div className="skills-section-icon blue">◉</div>
              <div>
                <span>EXPERTISE ANALYTICS</span>
                <h2>Proficiency Breakdown</h2>
                <p>Distribution of your registered skills.</p>
              </div>
            </div>

            {proficiencyItems.map((item) => {
              const percentage = skills.length
                ? Math.round((item.count / skills.length) * 100)
                : 0;

              return (
                <div className="skills-level-row" key={item.name}>
                  <div className="skills-level-label">
                    <span>
                      <i className={item.color} />
                      {item.name}
                    </span>
                    <strong>{item.count}</strong>
                  </div>

                  <div className="skills-level-track">
                    <div
                      className={item.color}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <small>{percentage}% of your skills</small>
                </div>
              );
            })}

            <div className="skills-level-footer">
              <span className="skills-live-dot" />
              Analytics update automatically when your skills change.
            </div>
          </section>
        </div>

        <section className="skills-collection">
          <div className="skills-collection-heading">
            <div>
              <span className="skills-kicker">
                YOUR TECHNICAL EXPERTISE
              </span>
              <h2>
                Skills <span>Collection.</span>
              </h2>
              <p>
                Manage and review your registered technical capabilities.
              </p>
            </div>

            <div className="skills-total-badge">
              <span>{skills.length}</span> REGISTERED
            </div>
          </div>

          {initialLoading ? (
            <div className="skills-loading">
              <div className="skills-spinner" />
              Loading your skills...
            </div>
          ) : skills.length === 0 ? (
            <div className="skills-empty">
              <div className="skills-empty-icon">⌘</div>
              <h3>No skills registered yet</h3>
              <p>
                Your technical portfolio starts here. Add your first skill
                using the configuration panel above.
              </p>
            </div>
          ) : (
            <div className="skills-card-grid">
              {skills.map((skill, index) => {
                const percentage = getLevelPercentage(
                  skill.proficiency_level
                );

                return (
                  <article
                    className="skills-card"
                    key={skill.id}
                    style={{ animationDelay: `${index * 60}ms` }}
                  >
                    <div className="skills-card-top">
                      <div className="skills-letter">
                        {skill.skill_name?.charAt(0)?.toUpperCase() || "S"}
                      </div>

                      <span
                        className={`skills-level-badge ${getLevelClass(
                          skill.proficiency_level
                        )}`}
                      >
                        {skill.proficiency_level}
                      </span>
                    </div>

                    <div className="skills-card-body">
                      <h3>{skill.skill_name}</h3>
                      <p>
                        <span>◷</span>
                        {skill.years_of_experience ?? 0} years experience
                      </p>
                    </div>

                    <div className="skills-card-progress">
                      <div className="skills-card-progress-label">
                        <span>Proficiency indicator</span>
                        <strong>{percentage}%</strong>
                      </div>

                      <div className="skills-card-track">
                        <div
                          className={getLevelClass(skill.proficiency_level)}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>

                    <div className="skills-card-actions">
                      <button
                        onClick={() => handleEdit(skill)}
                        disabled={deletingId === skill.id}
                      >
                        ✎ Edit
                      </button>

                      <button
                        className="skills-delete-button"
                        onClick={() => handleDelete(skill.id)}
                        disabled={deletingId === skill.id}
                      >
                        {deletingId === skill.id ? "Deleting..." : "× Delete"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <footer className="skills-footer">
        <span>
          SKILLPROOF AI <span>/</span> SKILL MANAGEMENT
        </span>
        <span>Build. Verify. Grow.</span>
      </footer>
    </div>
  );
}

export default Skills;
