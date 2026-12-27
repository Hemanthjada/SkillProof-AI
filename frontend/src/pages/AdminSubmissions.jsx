
import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import "./AdminSubmissions.css";

function AdminSubmissions({ onBack }) {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const token = localStorage.getItem("access_token");

  const loadSubmissions = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await API.get("/api/submissions/admin/all", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSubmissions(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to load candidate submissions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubmissions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getStatus = (status) => {
    const normalized = String(status || "").toLowerCase();

    if (
      normalized.includes("pass") ||
      normalized.includes("success") ||
      normalized.includes("completed")
    ) {
      return "passed";
    }

    if (
      normalized.includes("fail") ||
      normalized.includes("error") ||
      normalized.includes("rejected")
    ) {
      return "failed";
    }

    return "pending";
  };

  const stats = useMemo(() => {
    const passed = submissions.filter(
      (item) => getStatus(item.status) === "passed"
    ).length;

    const failed = submissions.filter(
      (item) => getStatus(item.status) === "failed"
    ).length;

    const averageScore = submissions.length
      ? Math.round(
          submissions.reduce(
            (total, item) => total + (Number(item.score) || 0),
            0
          ) / submissions.length
        )
      : 0;

    return {
      total: submissions.length,
      passed,
      failed,
      averageScore,
    };
  }, [submissions]);

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((submission) => {
      const search = searchTerm.toLowerCase().trim();

      const matchesSearch =
        !search ||
        String(submission.id).toLowerCase().includes(search) ||
        String(submission.user_id).toLowerCase().includes(search) ||
        String(submission.challenge_id).toLowerCase().includes(search) ||
        String(submission.programming_language || "")
          .toLowerCase()
          .includes(search);

      const matchesStatus =
        statusFilter === "all" ||
        getStatus(submission.status) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [submissions, searchTerm, statusFilter]);

  const toggleDetails = (submission) => {
    setSelectedSubmission(
      selectedSubmission?.id === submission.id ? null : submission
    );
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? "Not available"
      : parsedDate.toLocaleString();
  };

  return (
    <div className="admin-submissions-shell">
      <header className="submissions-topbar">
        <div className="submissions-brand">
          <div className="submissions-brand-icon">S</div>
          <div>
            <h2>SkillProof<span>AI</span></h2>
            <p>ADMIN / SUBMISSIONS</p>
          </div>
        </div>

        <div className="submissions-topbar-right">
          <div className="submissions-live-status">
            <span className="submission-status-dot" />
            Admin workspace
          </div>
          <div className="submissions-avatar">A</div>
        </div>
      </header>

      <main className="admin-submissions-content">
        <div className="submissions-breadcrumb">
          SKILLPROOF AI <span>/</span> ADMIN <span>/</span> SUBMISSIONS
        </div>

        <section className="submissions-hero">
          <div className="submissions-hero-content">
            <span className="submissions-eyebrow">
              <span className="submission-status-dot" />
              ASSESSMENT MONITORING
            </span>

            <h1>Candidate Submissions<span>.</span></h1>

            <p>
              Monitor candidate coding assessments, inspect submitted code,
              and review AI-generated evaluation feedback.
            </p>

            <div className="submissions-hero-actions">
              <button className="submissions-back-button" onClick={onBack}>
                ← Back to Dashboard
              </button>

              <button
                className="submissions-refresh-button"
                onClick={loadSubmissions}
                disabled={loading}
              >
                <span className={loading ? "submission-spin" : ""}>↻</span>
                {loading ? "Refreshing..." : "Refresh Data"}
              </button>
            </div>
          </div>

          <div className="submissions-hero-visual">
            <div className="submission-visual-ring ring-a" />
            <div className="submission-visual-ring ring-b" />
            <div className="submission-visual-center">
              <span>AI</span>
              <small>REVIEW</small>
            </div>
            <div className="submission-visual-label">CODE / VERIFY</div>
          </div>
        </section>

        {error && (
          <div className="submissions-error">
            <span>!</span>
            {error}
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        <section className="submissions-section-heading">
          <div>
            <span className="submissions-section-kicker">
              PLATFORM ANALYTICS
            </span>
            <h2>Submission overview</h2>
            <p>Live statistics from candidate assessment records.</p>
          </div>
        </section>

        <section className="submissions-stats-grid">
          <div className="submission-stat-card total-stat">
            <div className="submission-stat-heading">
              <span>Total submissions</span>
              <span className="submission-stat-icon">▤</span>
            </div>
            <h3>{stats.total}</h3>
            <p>All candidate attempts</p>
            <div className="submission-stat-line" />
          </div>

          <div className="submission-stat-card passed-stat">
            <div className="submission-stat-heading">
              <span>Passed</span>
              <span className="submission-stat-icon">✓</span>
            </div>
            <h3>{stats.passed}</h3>
            <p>Successful statuses</p>
            <div className="submission-stat-line" />
          </div>

          <div className="submission-stat-card failed-stat">
            <div className="submission-stat-heading">
              <span>Failed</span>
              <span className="submission-stat-icon">×</span>
            </div>
            <h3>{stats.failed}</h3>
            <p>Failed statuses</p>
            <div className="submission-stat-line" />
          </div>

          <div className="submission-stat-card score-stat">
            <div className="submission-stat-heading">
              <span>Average score</span>
              <span className="submission-stat-icon">◈</span>
            </div>
            <h3>{stats.averageScore}<small>/100</small></h3>
            <p>Average candidate score</p>
            <div className="submission-stat-line" />
          </div>
        </section>

        <section className="submissions-list-panel">
          <div className="submissions-list-heading">
            <div>
              <span className="submissions-section-kicker">
                ASSESSMENT RECORDS
              </span>
              <h2>All candidate submissions</h2>
              <p>
                Review individual attempts and their evaluation details.
              </p>
            </div>

            <span className="submission-record-count">
              {filteredSubmissions.length} RECORDS
            </span>
          </div>

          <div className="submissions-toolbar">
            <div className="submission-search">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search submission, candidate, challenge or language..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button onClick={() => setSearchTerm("")}>×</button>
              )}
            </div>

            <select
              className="submission-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="passed">Passed</option>
              <option value="failed">Failed</option>
              <option value="pending">Other / Pending</option>
            </select>
          </div>

          {loading ? (
            <div className="submissions-empty-state">
              <div className="submission-loader" />
              <h3>Loading submissions</h3>
              <p>Retrieving candidate assessment records...</p>
            </div>
          ) : filteredSubmissions.length === 0 ? (
            <div className="submissions-empty-state">
              <span className="submission-empty-icon">▤</span>
              <h3>
                {submissions.length === 0
                  ? "No submissions found"
                  : "No matching submissions"}
              </h3>
              <p>
                {submissions.length === 0
                  ? "Candidate submissions will appear here once available."
                  : "Try changing your search term or status filter."}
              </p>

              {(searchTerm || statusFilter !== "all") && (
                <button
                  className="submission-clear-button"
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("all");
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="submissions-table-wrapper">
              <table className="submissions-table">
                <thead>
                  <tr>
                    <th>Submission</th>
                    <th>Candidate</th>
                    <th>Challenge</th>
                    <th>Language</th>
                    <th>Status</th>
                    <th>Score</th>
                    <th>Submitted at</th>
                    <th>Details</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredSubmissions.map((submission) => {
                    const status = getStatus(submission.status);
                    const isSelected =
                      selectedSubmission?.id === submission.id;

                    return (
                      <tr
                        key={submission.id}
                        className={isSelected ? "selected-submission-row" : ""}
                      >
                        <td>
                          <span className="submission-id">
                            #{submission.id}
                          </span>
                        </td>

                        <td>
                          <span className="candidate-id">
                            <span className="candidate-mini-avatar">C</span>
                            #{submission.user_id}
                          </span>
                        </td>

                        <td>#{submission.challenge_id}</td>

                        <td>
                          <span className="submission-language">
                            {submission.programming_language || "N/A"}
                          </span>
                        </td>

                        <td>
                          <span className={`submission-status-badge ${status}`}>
                            <span />
                            {submission.status || "Unknown"}
                          </span>
                        </td>

                        <td>
                          <strong className="submission-score">
                            {submission.score ?? 0}
                            <small>/100</small>
                          </strong>
                        </td>

                        <td className="submission-date">
                          {formatDate(submission.submitted_at)}
                        </td>

                        <td>
                          <button
                            className={`submission-details-button ${isSelected ? "selected" : ""}`}
                            onClick={() => toggleDetails(submission)}
                          >
                            {isSelected ? "Hide" : "Inspect"}
                            <span>{isSelected ? "↑" : "→"}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selectedSubmission && (
          <section className="submission-detail-panel">
            <div className="submission-detail-heading">
              <div>
                <span className="submissions-section-kicker">
                  SUBMISSION INSPECTOR
                </span>
                <h2>Submission #{selectedSubmission.id}</h2>
                <p>
                  Candidate #{selectedSubmission.user_id}
                  {" · "}
                  Challenge #{selectedSubmission.challenge_id}
                </p>
              </div>

              <button
                className="submission-close-button"
                onClick={() => setSelectedSubmission(null)}
              >
                ×
              </button>
            </div>

            <div className="submission-detail-meta">
              <div>
                <span>PROGRAMMING LANGUAGE</span>
                <strong>
                  {selectedSubmission.programming_language || "N/A"}
                </strong>
              </div>

              <div>
                <span>STATUS</span>
                <strong>{selectedSubmission.status || "Unknown"}</strong>
              </div>

              <div>
                <span>SCORE</span>
                <strong>{selectedSubmission.score ?? 0}/100</strong>
              </div>

              <div>
                <span>SUBMITTED AT</span>
                <strong>{formatDate(selectedSubmission.submitted_at)}</strong>
              </div>
            </div>

            <div className="submission-detail-grid">
              <div className="submission-code-panel">
                <div className="submission-code-heading">
                  <div>
                    <span className="code-heading-dot" />
                    <h3>Submitted source code</h3>
                  </div>
                  <span>CODE VIEW</span>
                </div>

                <pre>
                  <code>
                    {selectedSubmission.submitted_code ||
                      "No submitted code available."}
                  </code>
                </pre>
              </div>

              <div className="submission-feedback-panel">
                <div className="submission-code-heading">
                  <div>
                    <span className="feedback-heading-dot" />
                    <h3>Gemini AI feedback</h3>
                  </div>
                  <span>AI EVALUATION</span>
                </div>

                <pre>
                  {selectedSubmission.feedback ||
                    "No feedback available."}
                </pre>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="admin-submissions-footer">
        <span>SKILLPROOF AI <span>/</span> ADMIN CONSOLE</span>
        <span>Candidate assessment monitoring</span>
      </footer>
    </div>
  );
}

export default AdminSubmissions;
