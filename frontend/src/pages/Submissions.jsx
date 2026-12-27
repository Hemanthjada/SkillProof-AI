
import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import "./Submissions.css";

function Submissions({ onBack }) {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    const loadSubmissions = async () => {
      const token = localStorage.getItem("access_token");

      try {
        setError("");

        const response = await API.get("/api/submissions/", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setSubmissions(
          Array.isArray(response.data) ? response.data : []
        );
      } catch (err) {
        const detail = err.response?.data?.detail;
        setError(
          typeof detail === "string"
            ? detail
            : "Unable to load submissions."
        );
      } finally {
        setLoading(false);
      }
    };

    loadSubmissions();
  }, []);

  const getStatusClass = (status) => {
    const value = (status || "pending").toLowerCase();

    if (value.includes("pass") || value.includes("success")) {
      return "submission-success";
    }

    if (value.includes("fail") || value.includes("error")) {
      return "submission-failed";
    }

    return "submission-pending";
  };

  const averageScore = submissions.length
    ? Math.round(
        submissions.reduce(
          (total, item) => total + (Number(item.score) || 0),
          0
        ) / submissions.length
      )
    : 0;

  const successfulCount = submissions.filter(
    (item) => getStatusClass(item.status) === "submission-success"
  ).length;

  const failedCount = submissions.filter(
    (item) => getStatusClass(item.status) === "submission-failed"
  ).length;

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((submission) => {
      const matchesSearch =
        String(submission.id).includes(search) ||
        String(submission.challenge_id).includes(search);

      const statusClass = getStatusClass(submission.status);

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Successful" &&
          statusClass === "submission-success") ||
        (statusFilter === "Failed" &&
          statusClass === "submission-failed") ||
        (statusFilter === "Pending" &&
          statusClass === "submission-pending");

      return matchesSearch && matchesStatus;
    });
  }, [submissions, search, statusFilter]);

  return (
    <div className="submissions-page">
      <header className="submissions-topbar">
        <div className="submissions-brand">
          <div className="submissions-brand-icon">S</div>
          <div>
            <h2>SkillProof<span>AI</span></h2>
            <p>CANDIDATE WORKSPACE</p>
          </div>
        </div>

        <button className="submissions-back-button" onClick={onBack}>
          ← Back to Dashboard
        </button>
      </header>

      <main className="submissions-content">
        <section className="submissions-heading">
          <div>
            <span className="submissions-kicker">
              <span className="submissions-live-dot" />
              PERFORMANCE MONITOR
            </span>

            <h1>My Submissions<span>.</span></h1>

            <p>
              Track your coding attempts, analyze your results, and review
              AI-generated feedback to improve your skills.
            </p>
          </div>

          <div className="submissions-system-status">
            <span className="submissions-live-dot" />
            ACTIVITY TRACKING
          </div>
        </section>

        <section className="submissions-hero">
          <div className="submissions-hero-content">
            <span className="submissions-hero-tag">
              <span>◈</span> YOUR DEVELOPER JOURNEY
            </span>

            <h2>
              Every Attempt.
              <br />
              <span>Every Improvement.</span>
            </h2>

            <p>
              Your submissions tell the story of your progress. Review
              previous solutions and use AI feedback to make your next
              attempt even better.
            </p>

            <div className="submissions-hero-points">
              <span><i>✓</i> Score tracking</span>
              <span><i>✓</i> Code history</span>
              <span><i>✓</i> AI insights</span>
            </div>
          </div>

          <div className="submissions-hero-visual">
            <div className="submission-terminal">
              <div className="submission-terminal-header">
                <div className="submission-terminal-dots">
                  <i />
                  <i />
                  <i />
                </div>
                <span>performance.log</span>
                <span className="submission-terminal-live">● LIVE</span>
              </div>

              <div className="submission-terminal-body">
                <p><span>$</span> skillproof --performance</p>
                <div className="terminal-result">
                  <span>ASSESSMENT STATUS</span>
                  <strong>TRACKING ACTIVE</strong>
                </div>
                <div className="terminal-result">
                  <span>AI FEEDBACK</span>
                  <strong>AVAILABLE</strong>
                </div>
                <div className="terminal-progress">
                  <div />
                </div>
                <small>Analyzing your coding journey...</small>
              </div>
            </div>
          </div>
        </section>

        <section className="submissions-stats">
          <article className="submission-stat-card">
            <div className="submission-stat-icon green">▤</div>
            <div>
              <span>TOTAL SUBMISSIONS</span>
              <strong>{submissions.length}</strong>
              <small>Recorded attempts</small>
            </div>
          </article>

          <article className="submission-stat-card">
            <div className="submission-stat-icon blue">◎</div>
            <div>
              <span>AVERAGE SCORE</span>
              <strong>{averageScore}<small>/100</small></strong>
              <small>Across all attempts</small>
            </div>
          </article>

          <article className="submission-stat-card">
            <div className="submission-stat-icon success">✓</div>
            <div>
              <span>SUCCESSFUL</span>
              <strong>{successfulCount}</strong>
              <small>Successful attempts</small>
            </div>
          </article>

          <article className="submission-stat-card">
            <div className="submission-stat-icon danger">!</div>
            <div>
              <span>NEEDS IMPROVEMENT</span>
              <strong>{failedCount}</strong>
              <small>Failed attempts</small>
            </div>
          </article>
        </section>

        <section className="submission-history">
          <div className="submission-history-heading">
            <div>
              <span className="submissions-kicker">YOUR ACTIVITY</span>
              <h2>Submission History<span>.</span></h2>
              <p>Explore your previous coding attempts and their results.</p>
            </div>

            <span className="submission-record-count">
              {filteredSubmissions.length} RECORDS
            </span>
          </div>

          <div className="submission-toolbar">
            <div className="submission-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search by submission or challenge ID..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </div>

            <div className="submission-filters">
              {["All", "Successful", "Failed", "Pending"].map((item) => (
                <button
                  key={item}
                  className={statusFilter === item ? "active" : ""}
                  onClick={() => setStatusFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {loading && (
            <div className="submissions-loading">
              <div className="submissions-spinner" />
              Loading your submission history...
            </div>
          )}

          {error && (
            <div className="submissions-error">
              <span>!</span>
              {error}
            </div>
          )}

          {!loading && !error && submissions.length === 0 && (
            <div className="submissions-empty">
              <div>▤</div>
              <h3>No submissions yet</h3>
              <p>
                Solve your first coding challenge to see your results here.
              </p>
            </div>
          )}

          {!loading &&
            !error &&
            submissions.length > 0 &&
            filteredSubmissions.length === 0 && (
              <div className="submissions-empty">
                <div>⌕</div>
                <h3>No matching submissions</h3>
                <p>Try another search term or select a different status.</p>
                <button
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("All");
                  }}
                >
                  Clear Filters
                </button>
              </div>
            )}

          {!loading && !error && filteredSubmissions.length > 0 && (
            <div className="submission-list">
              {filteredSubmissions.map((submission, index) => {
                const score = Math.max(
                  0,
                  Math.min(100, Number(submission.score) || 0)
                );

                const isExpanded = expandedId === submission.id;

                return (
                  <article
                    className="submission-card"
                    key={submission.id}
                    style={{ animationDelay: `${index * 70}ms` }}
                  >
                    <div className="submission-card-header">
                      <div className="submission-title-group">
                        <span className="submission-id">
                          SUBMISSION #{submission.id}
                        </span>
                        <h3>Challenge #{submission.challenge_id}</h3>
                      </div>

                      <span
                        className={`submission-status ${getStatusClass(
                          submission.status
                        )}`}
                      >
                        <i />
                        {submission.status || "Pending"}
                      </span>
                    </div>

                    <div className="submission-metrics">
                      <div className="submission-score">
                        <span>SCORE</span>
                        <strong>
                          {submission.score ?? 0}
                          <small>/100</small>
                        </strong>
                      </div>

                      <div className="submission-status-detail">
                        <span>SUBMISSION STATUS</span>
                        <strong>{submission.status || "Pending"}</strong>
                      </div>
                    </div>

                    <div
                      className="submission-score-track"
                      role="progressbar"
                      aria-valuenow={score}
                      aria-valuemin="0"
                      aria-valuemax="100"
                      aria-label="Submission score"
                    >
                      <div
                        className="submission-score-fill"
                        style={{ width: `${score}%` }}
                      />
                    </div>

                    <button
                      className="submission-details-toggle"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : submission.id)
                      }
                      aria-expanded={isExpanded}
                    >
                      <span>
                        {isExpanded
                          ? "Hide Submission Details"
                          : "View Code & AI Feedback"}
                      </span>
                      <span>{isExpanded ? "↑" : "↓"}</span>
                    </button>

                    {isExpanded && (
                      <div className="submission-details">
                        <div className="submission-code-section">
                          <div className="submission-detail-heading">
                            <span className="submission-detail-icon">⌨</span>
                            <div>
                              <h4>Submitted Code</h4>
                              <p>Your saved solution</p>
                            </div>
                          </div>

                          <pre>
                            <code>
                              {submission.submitted_code ||
                                "No code available."}
                            </code>
                          </pre>
                        </div>

                        <div className="submission-feedback-section">
                          <div className="submission-detail-heading">
                            <span className="submission-detail-icon ai">✦</span>
                            <div>
                              <h4>AI-Powered Feedback</h4>
                              <p>Review your assessment feedback</p>
                            </div>
                          </div>

                          <div className="submission-feedback">
                            <div className="submission-ai-badge">
                              ✦ AI ANALYSIS
                            </div>
                            <p>
                              {submission.feedback ||
                                "No AI feedback available for this submission."}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <footer className="submissions-footer">
        <span>SKILLPROOF AI <i>/</i> PERFORMANCE TRACKER</span>
        <span>Learn. Improve. Prove.</span>
      </footer>
    </div>
  );
}

export default Submissions;
