
import { useEffect, useMemo, useState, useCallback } from "react";
import API from "../services/api";
import "./AdminDashboard.css";

const initialChallenge = {
  title: "",
  description: "",
  difficulty: "Easy",
  programming_language: "Python",
  input_format: "",
  output_format: "",
  sample_input: "",
  sample_output: "",
};

const initialTestCase = {
  challenge_id: "",
  input_data: "",
  expected_output: "",
  is_sample: false,
};

function AdminDashboard({ onLogout, onViewSubmissions }) {
  const [challenges, setChallenges] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  const [loading, setLoading] = useState(false);
  const [loadingChallenges, setLoadingChallenges] = useState(false);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState("overview");

  const [challenge, setChallenge] = useState(initialChallenge);
  const [testCase, setTestCase] = useState(initialTestCase);

  const token = localStorage.getItem("access_token");
  const headers = { Authorization: `Bearer ${token}` };

  const loadChallenges = useCallback(async () => {
    try {
      setLoadingChallenges(true);

      const response = await API.get("/api/challenges/", { headers });
      setChallenges(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load coding challenges."
      );
    } finally {
      setLoadingChallenges(false);
    }
  }, [token]);

  const loadSubmissions = useCallback(async () => {
    try {
      setLoadingAnalytics(true);

      const response = await API.get("/api/submissions/admin/all", {
        headers,
      });

      setSubmissions(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setSubmissions([]);
      setError(
        err.response?.data?.detail ||
          "Unable to load candidate analytics. Check admin permissions."
      );
    } finally {
      setLoadingAnalytics(false);
    }
  }, [token]);

  const refreshDashboard = async () => {
    setError("");
    await Promise.all([loadChallenges(), loadSubmissions()]);
  };

  useEffect(() => {
    refreshDashboard();
    // Initial dashboard load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = useMemo(() => {
    const easy = challenges.filter(
      (item) => item.difficulty?.toLowerCase() === "easy"
    ).length;

    const medium = challenges.filter(
      (item) => item.difficulty?.toLowerCase() === "medium"
    ).length;

    const hard = challenges.filter(
      (item) => item.difficulty?.toLowerCase() === "hard"
    ).length;

    const scores = submissions
      .map((item) => Number(item.score))
      .filter((score) => Number.isFinite(score));

    const averageScore = scores.length
      ? scores.reduce((sum, score) => sum + score, 0) / scores.length
      : 0;

    const isSuccessful = (item) => {
      const status = String(item.status || "").toLowerCase();
      return (
        status.includes("pass") ||
        status.includes("success") ||
        status.includes("completed")
      );
    };

    const successful = submissions.filter(isSuccessful).length;
    const failed = submissions.length - successful;

    const successRate = submissions.length
      ? (successful / submissions.length) * 100
      : 0;

    return {
      totalChallenges: challenges.length,
      easy,
      medium,
      hard,
      totalSubmissions: submissions.length,
      averageScore,
      successful,
      failed,
      successRate,
    };
  }, [challenges, submissions]);

  const activityData = useMemo(() => {
    const days = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - i);

      const count = submissions.filter((item) => {
        if (!item.submitted_at) return false;

        const submittedDate = new Date(item.submitted_at);
        if (Number.isNaN(submittedDate.getTime())) return false;

        return submittedDate.toDateString() === date.toDateString();
      }).length;

      days.push({
        label: date.toLocaleDateString("en-US", { weekday: "short" }),
        count,
      });
    }

    return days;
  }, [submissions]);

  const maxActivity = Math.max(
    1,
    ...activityData.map((item) => item.count)
  );

  const recentSubmissions = useMemo(() => {
    return [...submissions]
      .sort((a, b) => {
        return (
          new Date(b.submitted_at || 0).getTime() -
          new Date(a.submitted_at || 0).getTime()
        );
      })
      .slice(0, 6);
  }, [submissions]);

  const handleChallengeChange = (e) => {
    const { name, value } = e.target;

    setChallenge((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreateChallenge = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await API.post("/api/challenges/", challenge, { headers });

      setMessage("Coding challenge created successfully!");
      setChallenge(initialChallenge);

      await loadChallenges();
      setActiveSection("challenges");
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to create coding challenge."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTestCase = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await API.post(
        "/api/test-cases/",
        {
          ...testCase,
          challenge_id: Number(testCase.challenge_id),
        },
        { headers }
      );

      setMessage("Test case added successfully!");
      setTestCase(initialTestCase);
      setActiveSection("challenges");
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to add test case."
      );
    } finally {
      setLoading(false);
    }
  };

  const showSection = (section) => {
    setActiveSection(section);
    setMessage("");
    setError("");
  };

  const getStatusClass = (status) => {
    const value = String(status || "").toLowerCase();

    if (
      value.includes("pass") ||
      value.includes("success") ||
      value.includes("completed")
    ) {
      return "status-success";
    }

    if (
      value.includes("fail") ||
      value.includes("error") ||
      value.includes("rejected")
    ) {
      return "status-failed";
    }

    return "status-pending";
  };

  const getChallengeTitle = (id) => {
    const found = challenges.find(
      (item) => Number(item.id) === Number(id)
    );

    return found?.title || `Challenge #${id}`;
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">S</div>
          <div>
            <h2>SkillProof<span>AI</span></h2>
            <p>ADMIN CONTROL CENTER</p>
          </div>
        </div>

        <div className="admin-sidebar-label">WORKSPACE</div>

        <nav className="admin-nav">
          <button
            className={`admin-nav-item ${activeSection === "overview" ? "active" : ""}`}
            onClick={() => showSection("overview")}
          >
            <span className="nav-symbol">◈</span>
            Overview
          </button>

          <button
            className={`admin-nav-item ${activeSection === "create" ? "active" : ""}`}
            onClick={() => showSection("create")}
          >
            <span className="nav-symbol">＋</span>
            Create Challenge
          </button>

          <button
            className={`admin-nav-item ${activeSection === "testcases" ? "active" : ""}`}
            onClick={() => showSection("testcases")}
          >
            <span className="nav-symbol">⌘</span>
            Test Cases
          </button>

          <button
            className={`admin-nav-item ${activeSection === "challenges" ? "active" : ""}`}
            onClick={() => showSection("challenges")}
          >
            <span className="nav-symbol">▤</span>
            All Challenges
            <span className="nav-count">{challenges.length}</span>
          </button>

          <button
            className="admin-nav-item"
            onClick={onViewSubmissions}
          >
            <span className="nav-symbol">▣</span>
            Candidate Submissions
            <span className="nav-count">{submissions.length}</span>
          </button>
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-security-card">
            <div className="security-card-top">
              <span className="security-dot" />
              SYSTEM STATUS
            </div>
            <h4>Analytics connected</h4>
            <p>Live platform information from your backend.</p>
          </div>

          
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <div className="admin-breadcrumb">
              SKILLPROOF AI <span>/</span> ADMIN
            </div>
            <p className="admin-topbar-subtitle">
              Analytics and assessment management
            </p>
          </div>

          <div className="admin-topbar-right">
            <div className="admin-live-status">
              <span className="security-dot" />
              Workspace active
            </div>
            <div className="admin-avatar">A</div>
          </div>
        </header>

        <div className="admin-content">
          {message && (
            <div className="admin-alert success-alert">
              <span>✓</span> {message}
              <button onClick={() => setMessage("")}>×</button>
            </div>
          )}

          {error && (
            <div className="admin-alert error-alert">
              <span>!</span> {error}
              <button onClick={() => setError("")}>×</button>
            </div>
          )}

          {activeSection === "overview" && (
            <section className="admin-section">
              <div className="admin-welcome">
                <div className="admin-welcome-content">
                  <div className="admin-eyebrow">
                    <span className="security-dot" />
                    ADMINISTRATOR ANALYTICS
                  </div>

                  <h1>Platform <span>Insights.</span></h1>

                  <p>
                    Monitor coding challenges, candidate performance,
                    submission activity, and assessment results in real time.
                  </p>

                  <div className="admin-welcome-actions">
                    <button
                      className="admin-primary-button"
                      onClick={() => showSection("create")}
                    >
                      + Create Challenge
                    </button>

                    <button
                      className="admin-outline-button"
                      onClick={onViewSubmissions}
                    >
                      Review Submissions ↗
                    </button>
                  </div>
                </div>

                <div className="admin-visual">
                  <div className="admin-visual-ring ring-one" />
                  <div className="admin-visual-ring ring-two" />
                  <div className="admin-visual-core">
                    <span>AI</span>
                    <small>ANALYTICS</small>
                  </div>
                  <div className="visual-tag visual-tag-one">DATA</div>
                  <div className="visual-tag visual-tag-two">LIVE</div>
                </div>
              </div>

              <div className="admin-section-heading">
                <div>
                  <span className="admin-section-kicker">PLATFORM OVERVIEW</span>
                  <h2>Performance analytics</h2>
                  <p>Calculated from your actual challenge and submission records.</p>
                </div>

                <button
                  className="admin-refresh-button"
                  onClick={refreshDashboard}
                  disabled={loadingChallenges || loadingAnalytics}
                >
                  <span className={loadingChallenges || loadingAnalytics ? "refresh-spin" : ""}>↻</span>
                  {loadingChallenges || loadingAnalytics ? "Refreshing..." : "Refresh data"}
                </button>
              </div>

              <div className="admin-stat-grid">
                <div className="admin-stat-card stat-total">
                  <div className="admin-stat-top">
                    <span>Total Challenges</span>
                    <span className="admin-stat-icon">▤</span>
                  </div>
                  <h3>{stats.totalChallenges}</h3>
                  <p>Available in your library</p>
                  <div className="admin-stat-line" />
                </div>

                <div className="admin-stat-card stat-easy">
                  <div className="admin-stat-top">
                    <span>Total Submissions</span>
                    <span className="admin-stat-icon">▣</span>
                  </div>
                  <h3>{stats.totalSubmissions}</h3>
                  <p>Candidate attempts recorded</p>
                  <div className="admin-stat-line" />
                </div>

                <div className="admin-stat-card stat-medium">
                  <div className="admin-stat-top">
                    <span>Average Score</span>
                    <span className="admin-stat-icon">◎</span>
                  </div>
                  <h3>{stats.averageScore.toFixed(1)}<small>/100</small></h3>
                  <p>Across scored submissions</p>
                  <div className="admin-stat-line" />
                </div>

                <div className="admin-stat-card stat-hard">
                  <div className="admin-stat-top">
                    <span>Success Rate</span>
                    <span className="admin-stat-icon">↗</span>
                  </div>
                  <h3>{stats.successRate.toFixed(1)}<small>%</small></h3>
                  <p>{stats.successful} successful submissions</p>
                  <div className="admin-stat-line" />
                </div>
              </div>

              <div className="admin-analytics-grid">
                <div className="admin-panel activity-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <h3>Submission activity</h3>
                      <p>Submissions over the last seven days</p>
                    </div>
                    <span className="panel-icon">⌁</span>
                  </div>

                  {loadingAnalytics ? (
                    <div className="analytics-empty">Loading activity...</div>
                  ) : (
                    <>
                      <div className="activity-chart">
                        {activityData.map((day) => (
                          <div className="activity-column" key={day.label}>
                            <div className="activity-bar-area">
                              <div
                                className="activity-bar"
                                style={{
                                  height: `${day.count ? Math.max(5, (day.count / maxActivity) * 100) : 2}%`,
                                }}
                                title={`${day.count} submissions`}
                              />
                            </div>
                            <span>{day.label}</span>
                            <small>{day.count}</small>
                          </div>
                        ))}
                      </div>
                      <div className="chart-legend">
                        <span className="legend-dot" />
                        Daily submissions
                      </div>
                    </>
                  )}
                </div>

                <div className="admin-panel performance-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <h3>Candidate performance</h3>
                      <p>Submission result breakdown</p>
                    </div>
                    <span className="panel-icon">◉</span>
                  </div>

                  <div className="performance-total">
                    <strong>{stats.totalSubmissions}</strong>
                    <span>Total attempts</span>
                  </div>

                  <div className="performance-track">
                    <div
                      className="performance-success"
                      style={{
                        width: `${stats.totalSubmissions ? (stats.successful / stats.totalSubmissions) * 100 : 0}%`,
                      }}
                    />
                    <div
                      className="performance-failed"
                      style={{
                        width: `${stats.totalSubmissions ? (stats.failed / stats.totalSubmissions) * 100 : 0}%`,
                      }}
                    />
                  </div>

                  <div className="performance-legend">
                    <div>
                      <span className="legend-dot success-dot" />
                      <span>Successful</span>
                      <strong>{stats.successful}</strong>
                    </div>
                    <div>
                      <span className="legend-dot failed-dot" />
                      <span>Other / Failed</span>
                      <strong>{stats.failed}</strong>
                    </div>
                  </div>

                  <div className="performance-rate">
                    <span>Success rate</span>
                    <strong>{stats.successRate.toFixed(1)}%</strong>
                  </div>
                </div>
              </div>

              <div className="admin-overview-grid">
                <div className="admin-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <h3>Challenge distribution</h3>
                      <p>Difficulty breakdown</p>
                    </div>
                    <span className="panel-icon">◫</span>
                  </div>

                  <div className="difficulty-list">
                    {[
                      { label: "Easy", value: stats.easy, color: "easy" },
                      { label: "Medium", value: stats.medium, color: "medium" },
                      { label: "Hard", value: stats.hard, color: "hard" },
                    ].map((item) => {
                      const percentage = stats.totalChallenges
                        ? (item.value / stats.totalChallenges) * 100
                        : 0;

                      return (
                        <div className="difficulty-item" key={item.label}>
                          <div className="difficulty-info">
                            <span>{item.label}</span>
                            <strong>{item.value}</strong>
                          </div>
                          <div className="difficulty-track">
                            <div
                              className={`difficulty-fill ${item.color}`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="admin-panel quick-actions-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <h3>Quick actions</h3>
                      <p>Manage your assessment platform</p>
                    </div>
                    <span className="panel-icon">⌘</span>
                  </div>

                  <button
                    className="admin-action-row"
                    onClick={() => showSection("create")}
                  >
                    <span className="action-icon">＋</span>
                    <span>
                      <strong>Create challenge</strong>
                      <small>Add a new coding assessment</small>
                    </span>
                    <span className="action-arrow">→</span>
                  </button>

                  <button
                    className="admin-action-row"
                    onClick={() => showSection("testcases")}
                  >
                    <span className="action-icon">⌘</span>
                    <span>
                      <strong>Add test case</strong>
                      <small>Configure expected outputs</small>
                    </span>
                    <span className="action-arrow">→</span>
                  </button>

                  <button
                    className="admin-action-row"
                    onClick={onViewSubmissions}
                  >
                    <span className="action-icon">▣</span>
                    <span>
                      <strong>Review submissions</strong>
                      <small>Open candidate submissions</small>
                    </span>
                    <span className="action-arrow">→</span>
                  </button>
                </div>
              </div>

              <div className="admin-panel recent-challenges-panel">
                <div className="admin-panel-heading">
                  <div>
                    <h3>Recent candidate submissions</h3>
                    <p>Latest attempts recorded by the platform</p>
                  </div>
                  <button className="admin-text-button" onClick={onViewSubmissions}>
                    View all →
                  </button>
                </div>

                {loadingAnalytics ? (
                  <div className="analytics-empty">Loading submissions...</div>
                ) : recentSubmissions.length === 0 ? (
                  <div className="admin-empty">
                    <span>▣</span>
                    <h4>No submissions yet</h4>
                    <p>Candidate activity will appear here when submissions are recorded.</p>
                  </div>
                ) : (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Submission</th>
                          <th>Candidate ID</th>
                          <th>Challenge</th>
                          <th>Score</th>
                          <th>Status</th>
                          <th>Submitted</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentSubmissions.map((item) => (
                          <tr key={item.id}>
                            <td className="challenge-name-cell">
                              <span className="table-challenge-icon">⌘</span>
                              #{item.id}
                            </td>
                            <td>{item.user_id ?? "—"}</td>
                            <td>{getChallengeTitle(item.challenge_id)}</td>
                            <td>{Number.isFinite(Number(item.score)) ? `${item.score}/100` : "—"}</td>
                            <td>
                              <span className={`submission-status ${getStatusClass(item.status)}`}>
                                {item.status || "Unknown"}
                              </span>
                            </td>
                            <td>
                              {item.submitted_at
                                ? new Date(item.submitted_at).toLocaleString()
                                : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}

          {activeSection === "create" && (
            <section className="admin-section">
              <div className="admin-page-heading">
                <span className="admin-section-kicker">ASSESSMENT BUILDER</span>
                <h1>Create coding challenge<span>.</span></h1>
                <p>Design a new programming problem for candidates to solve.</p>
              </div>

              <form className="admin-form-panel" onSubmit={handleCreateChallenge}>
                <div className="form-panel-heading">
                  <span className="form-heading-icon">＋</span>
                  <div>
                    <h3>Challenge information</h3>
                    <p>Enter the problem details and sample data.</p>
                  </div>
                </div>

                <div className="admin-form-grid">
                  <div className="admin-field full-field">
                    <label>Challenge title *</label>
                    <input name="title" value={challenge.title} onChange={handleChallengeChange} placeholder="Example: Reverse a String" required />
                  </div>

                  <div className="admin-field full-field">
                    <label>Problem description *</label>
                    <textarea name="description" value={challenge.description} onChange={handleChallengeChange} placeholder="Explain the coding problem and requirements..." rows={5} required />
                  </div>

                  <div className="admin-field">
                    <label>Difficulty level</label>
                    <select name="difficulty" value={challenge.difficulty} onChange={handleChallengeChange}>
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>

                  <div className="admin-field">
                    <label>Programming language</label>
                    <select name="programming_language" value={challenge.programming_language} onChange={handleChallengeChange}>
                      <option value="Python">Python</option>
                      <option value="Java">Java</option>
                      <option value="C">C</option>
                      <option value="C++">C++</option>
                    </select>
                  </div>

                  <div className="admin-field">
                    <label>Input format</label>
                    <textarea name="input_format" value={challenge.input_format} onChange={handleChallengeChange} placeholder="Describe the input format..." rows={3} />
                  </div>

                  <div className="admin-field">
                    <label>Output format</label>
                    <textarea name="output_format" value={challenge.output_format} onChange={handleChallengeChange} placeholder="Describe the expected output..." rows={3} />
                  </div>

                  <div className="admin-field">
                    <label>Sample input</label>
                    <textarea name="sample_input" value={challenge.sample_input} onChange={handleChallengeChange} placeholder="hello" rows={3} />
                  </div>

                  <div className="admin-field">
                    <label>Sample output</label>
                    <textarea name="sample_output" value={challenge.sample_output} onChange={handleChallengeChange} placeholder="olleh" rows={3} />
                  </div>
                </div>

                <div className="admin-form-footer">
                  <span>* Required fields</span>
                  <button className="admin-primary-button" type="submit" disabled={loading}>
                    {loading ? "Creating..." : "Create Challenge →"}
                  </button>
                </div>
              </form>
            </section>
          )}

          {activeSection === "testcases" && (
            <section className="admin-section">
              <div className="admin-page-heading">
                <span className="admin-section-kicker">TEST CONFIGURATION</span>
                <h1>Add test cases<span>.</span></h1>
                <p>Define input and expected output to evaluate candidate code.</p>
              </div>

              <form className="admin-form-panel" onSubmit={handleCreateTestCase}>
                <div className="form-panel-heading">
                  <span className="form-heading-icon">⌘</span>
                  <div>
                    <h3>Test case configuration</h3>
                    <p>Select a challenge and define its expected result.</p>
                  </div>
                </div>

                <div className="admin-form-grid">
                  <div className="admin-field full-field">
                    <label>Select coding challenge *</label>
                    <select
                      value={testCase.challenge_id}
                      onChange={(e) => setTestCase((previous) => ({ ...previous, challenge_id: e.target.value }))}
                      required
                    >
                      <option value="">Select a challenge</option>
                      {challenges.map((item) => (
                        <option key={item.id} value={item.id}>{item.title} (ID: {item.id})</option>
                      ))}
                    </select>
                  </div>

                  <div className="admin-field">
                    <label>Test input *</label>
                    <textarea value={testCase.input_data} onChange={(e) => setTestCase((previous) => ({ ...previous, input_data: e.target.value }))} placeholder="Example: hello" rows={5} required />
                  </div>

                  <div className="admin-field">
                    <label>Expected output *</label>
                    <textarea value={testCase.expected_output} onChange={(e) => setTestCase((previous) => ({ ...previous, expected_output: e.target.value }))} placeholder="Example: olleh" rows={5} required />
                  </div>

                  <div className="admin-field full-field">
                    <label className="admin-checkbox-field">
                      <input type="checkbox" checked={testCase.is_sample} onChange={(e) => setTestCase((previous) => ({ ...previous, is_sample: e.target.checked }))} />
                      <span>
                        <strong>Show as sample test case</strong>
                        <small>Mark this test case as a sample for candidates.</small>
                      </span>
                    </label>
                  </div>
                </div>

                <div className="admin-form-footer">
                  <span>* Required fields</span>
                  <button className="admin-primary-button" type="submit" disabled={loading}>
                    {loading ? "Saving..." : "Add Test Case →"}
                  </button>
                </div>
              </form>
            </section>
          )}

          {activeSection === "challenges" && (
            <section className="admin-section">
              <div className="admin-page-heading">
                <span className="admin-section-kicker">ASSESSMENT LIBRARY</span>
                <h1>All challenges<span>.</span></h1>
                <p>Browse the coding challenges in your platform.</p>
              </div>

              <div className="challenge-library-toolbar">
                <div><strong>{challenges.length} challenges</strong><span> in your library</span></div>
                <div className="library-toolbar-actions">
                  <button className="admin-refresh-button" onClick={loadChallenges} disabled={loadingChallenges}>↻ Refresh</button>
                  <button className="admin-primary-button" onClick={() => showSection("create")}>+ New Challenge</button>
                </div>
              </div>

              {loadingChallenges ? (
                <div className="admin-empty"><div className="admin-loader" /><p>Loading challenges...</p></div>
              ) : challenges.length === 0 ? (
                <div className="admin-empty">
                  <span>▤</span>
                  <h4>No challenges found</h4>
                  <p>Create a challenge to populate your library.</p>
                </div>
              ) : (
                <div className="admin-challenge-grid">
                  {challenges.map((item) => (
                    <article className="admin-challenge-card" key={item.id}>
                      <div className="challenge-card-top">
                        <span className="challenge-card-icon">⌘</span>
                        <span className={`difficulty-badge ${item.difficulty?.toLowerCase()}`}>{item.difficulty}</span>
                      </div>
                      <span className="challenge-id">CHALLENGE #{item.id}</span>
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                      <div className="challenge-card-footer">
                        <span>⌨ {item.programming_language}</span>
                        <span className="challenge-card-status"><span className="security-dot" /> Available</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>

        <footer className="admin-footer">
          <span>SKILLPROOF AI <span className="footer-separator">/</span> ADMIN</span>
          <span>Practical skill verification platform</span>
        </footer>
      </main>
    </div>
  );
}

export default AdminDashboard;
