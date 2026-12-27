
import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import "./Challenges.css";

function Challenges({ onBack, onSolveChallenge }) {
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("All");

  useEffect(() => {
    const loadChallenges = async () => {
      const token = localStorage.getItem("access_token");

      try {
        setError("");

        const response = await API.get("/api/challenges/", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setChallenges(
          Array.isArray(response.data) ? response.data : []
        );
      } catch (err) {
        const detail = err.response?.data?.detail;
        setError(
          typeof detail === "string"
            ? detail
            : "Unable to load coding challenges."
        );
      } finally {
        setLoading(false);
      }
    };

    loadChallenges();
  }, []);

  const difficultyClass = (value) =>
    (value || "beginner").toLowerCase();

  const filteredChallenges = useMemo(() => {
    return challenges.filter((challenge) => {
      const matchesSearch =
        challenge.title?.toLowerCase().includes(search.toLowerCase()) ||
        challenge.description?.toLowerCase().includes(search.toLowerCase()) ||
        challenge.programming_language?.toLowerCase().includes(search.toLowerCase());

      const matchesDifficulty =
        difficulty === "All" ||
        challenge.difficulty?.toLowerCase() === difficulty.toLowerCase();

      return matchesSearch && matchesDifficulty;
    });
  }, [challenges, search, difficulty]);

  const easyCount = challenges.filter(
    (item) => item.difficulty?.toLowerCase() === "easy"
  ).length;

  const mediumCount = challenges.filter(
    (item) => item.difficulty?.toLowerCase() === "medium"
  ).length;

  const hardCount = challenges.filter(
    (item) => item.difficulty?.toLowerCase() === "hard"
  ).length;

  return (
    <div className="challenges-page">
      <header className="challenges-topbar">
        <div className="challenges-brand">
          <div className="challenges-brand-icon">S</div>
          <div>
            <h2>SkillProof<span>AI</span></h2>
            <p>CANDIDATE WORKSPACE</p>
          </div>
        </div>

        <button className="challenges-back-button" onClick={onBack}>
          ← Back to Dashboard
        </button>
      </header>

      <main className="challenges-content">
        <section className="challenges-heading">
          <div>
            <span className="challenges-kicker">
              <span className="challenges-live-dot" />
              DEVELOPER ASSESSMENT ARENA
            </span>

            <h1>Coding Challenges<span>.</span></h1>

            <p>
              Sharpen your programming skills, solve real problems, and
              demonstrate what you can build.
            </p>
          </div>

          <div className="challenges-heading-status">
            <span className="challenges-live-dot" />
            CHALLENGE SYSTEM ONLINE
          </div>
        </section>

        <section className="challenges-hero">
          <div className="challenges-hero-content">
            <span className="challenges-hero-tag">
              <span>⌘</span> SKILLPROOF CODING ARENA
            </span>

            <h2>
              Think. Code.
              <br />
              <span>Prove Your Skills.</span>
            </h2>

            <p>
              Take on practical programming problems, submit your solutions,
              and receive AI-powered feedback to improve your coding ability.
            </p>

            <div className="challenges-hero-points">
              <span><i>✓</i> Practical coding tasks</span>
              <span><i>✓</i> Automated test cases</span>
              <span><i>✓</i> AI-powered feedback</span>
            </div>
          </div>

          <div className="challenges-hero-visual">
            <div className="challenge-code-window">
              <div className="challenge-code-header">
                <div className="challenge-window-dots">
                  <i />
                  <i />
                  <i />
                </div>
                <span>solution.py</span>
                <span className="challenge-code-status">● READY</span>
              </div>

              <div className="challenge-code-body">
                <div><span>01</span> <b>def</b> <strong>solve</strong><em>():</em></div>
                <div><span>02</span> &nbsp;&nbsp; <b>text</b> = <i>"hello"</i></div>
                <div><span>03</span> &nbsp;&nbsp; <b>return</b> text[::-1]</div>
                <div><span>04</span> </div>
                <div className="challenge-code-output">
                  <span>OUTPUT</span>
                  <strong>olleh ✓</strong>
                </div>
              </div>
            </div>

            <div className="challenge-orbit orbit-one" />
            <div className="challenge-orbit orbit-two" />
          </div>
        </section>

        <section className="challenges-stats">
          <article className="challenges-stat-card">
            <div className="challenges-stat-icon green">⌘</div>
            <div>
              <span>AVAILABLE CHALLENGES</span>
              <strong>{challenges.length}</strong>
              <small>Total coding problems</small>
            </div>
          </article>

          <article className="challenges-stat-card">
            <div className="challenges-stat-icon easy">✓</div>
            <div>
              <span>EASY</span>
              <strong>{easyCount}</strong>
              <small>Beginner friendly</small>
            </div>
          </article>

          <article className="challenges-stat-card">
            <div className="challenges-stat-icon medium">◈</div>
            <div>
              <span>MEDIUM</span>
              <strong>{mediumCount}</strong>
              <small>Intermediate level</small>
            </div>
          </article>

          <article className="challenges-stat-card">
            <div className="challenges-stat-icon hard">⚡</div>
            <div>
              <span>HARD</span>
              <strong>{hardCount}</strong>
              <small>Advanced problems</small>
            </div>
          </article>
        </section>

        <section className="challenges-explorer">
          <div className="challenges-explorer-heading">
            <div>
              <span className="challenges-kicker">ASSESSMENT LIBRARY</span>
              <h2>Explore Challenges<span>.</span></h2>
              <p>Select a problem and start proving your skills.</p>
            </div>

            <div className="challenges-total">
              {filteredChallenges.length} RESULTS
            </div>
          </div>

          <div className="challenges-toolbar">
            <div className="challenges-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search challenges, topics, languages..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button onClick={() => setSearch("")} aria-label="Clear search">
                  ×
                </button>
              )}
            </div>

            <div className="challenges-filters">
              {["All", "Easy", "Medium", "Hard"].map((item) => (
                <button
                  key={item}
                  className={difficulty === item ? "active" : ""}
                  onClick={() => setDifficulty(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {loading && (
            <div className="challenges-loading">
              <div className="challenges-spinner" />
              Loading coding challenges...
            </div>
          )}

          {error && (
            <div className="challenges-error">
              <span>!</span>
              {error}
            </div>
          )}

          {!loading && !error && filteredChallenges.length === 0 && (
            <div className="challenges-empty">
              <div>⌘</div>
              <h3>
                {challenges.length === 0
                  ? "No challenges available"
                  : "No matching challenges"}
              </h3>
              <p>
                {challenges.length === 0
                  ? "New coding problems will appear here when they are published."
                  : "Try another search term or change the difficulty filter."}
              </p>

              {(search || difficulty !== "All") && (
                <button
                  onClick={() => {
                    setSearch("");
                    setDifficulty("All");
                  }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}

          {!loading && !error && filteredChallenges.length > 0 && (
            <div className="challenges-grid">
              {filteredChallenges.map((challenge, index) => (
                <article
                  className="challenge-item"
                  key={challenge.id}
                  style={{ animationDelay: `${index * 75}ms` }}
                >
                  <div className="challenge-item-top">
                    <span className="challenge-id">
                      CHALLENGE #{challenge.id}
                    </span>

                    <span
                      className={`challenge-difficulty ${difficultyClass(
                        challenge.difficulty
                      )}`}
                    >
                      {challenge.difficulty || "Not specified"}
                    </span>
                  </div>

                  <div className="challenge-item-symbol">⌘</div>

                  <h3>{challenge.title}</h3>

                  <p className="challenge-item-description">
                    {challenge.description}
                  </p>

                  <div className="challenge-item-meta">
                    <span>
                      <i>⌨</i>
                      {challenge.programming_language || "Programming"}
                    </span>

                    <span>
                      <i>✦</i>
                      Practical task
                    </span>
                  </div>

                  <button
                    className="challenge-solve-button"
                    onClick={() => {
                      if (typeof onSolveChallenge === "function") {
                        onSolveChallenge(challenge);
                      }
                    }}
                  >
                    Solve Challenge <span>→</span>
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="challenges-footer">
        <span>SKILLPROOF AI <span>/</span> CODING ARENA</span>
        <span>Think. Code. Prove.</span>
      </footer>
    </div>
  );
}

export default Challenges;
