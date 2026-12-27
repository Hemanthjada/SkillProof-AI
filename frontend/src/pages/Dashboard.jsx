
import { useCallback, useEffect, useMemo, useState } from "react";
import API from "../services/api";
import "./Dashboard.css";

function Dashboard({
  onLogout,
  onViewChallenges,
  onViewSubmissions,
  onViewSkills,
  onViewProfile,
}) {
  const [user, setUser] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = useCallback(async (showLoader = true) => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      onLogout();
      return;
    }

    if (showLoader) setLoading(true);
    setError("");

    const config = {
      headers: { Authorization: `Bearer ${token}` },
    };

    const results = await Promise.allSettled([
      API.get("/api/users/me", config),
      API.get("/api/submissions/", config),
      API.get("/api/challenges/", config),
    ]);

    const [userResult, submissionResult, challengeResult] = results;

    if (userResult.status === "fulfilled") {
      setUser(userResult.value.data);
    } else {
      if (userResult.reason?.response?.status === 401) {
        localStorage.removeItem("access_token");
        onLogout();
        return;
      }
      setError("Unable to load your account details.");
    }

    if (submissionResult.status === "fulfilled") {
      const data = submissionResult.value.data;
      setSubmissions(Array.isArray(data) ? data : []);
    } else {
      setSubmissions([]);
      setError((previous) =>
        previous || "Unable to load your submission analytics."
      );
    }

    if (challengeResult.status === "fulfilled") {
      const data = challengeResult.value.data;
      setChallenges(Array.isArray(data) ? data : []);
    } else {
      setChallenges([]);
    }

    setLoading(false);
    setRefreshing(false);
  }, [onLogout]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardData(false);
  };

  const firstName = user?.full_name?.split(" ")[0] || "Candidate";

  const sortedSubmissions = useMemo(() => {
    return [...submissions].sort(
      (a, b) =>
        new Date(b.submitted_at || 0).getTime() -
        new Date(a.submitted_at || 0).getTime()
    );
  }, [submissions]);

  const successfulSubmissions = useMemo(() => {
    return submissions.filter((submission) => {
      const status = String(submission.status || "").toLowerCase();

      return (
        status.includes("pass") ||
        status.includes("success") ||
        status.includes("completed") ||
        status.includes("accepted")
      );
    });
  }, [submissions]);

  const averageScore = useMemo(() => {
    const scores = submissions
      .map((item) => Number(item.score))
      .filter(Number.isFinite);

    if (!scores.length) return 0;

    return Math.round(
      scores.reduce((total, score) => total + score, 0) / scores.length
    );
  }, [submissions]);

  const successRate = submissions.length
    ? Math.round(
        (successfulSubmissions.length / submissions.length) * 100
      )
    : 0;

  const challengeMap = useMemo(() => {
    return new Map(
      challenges.map((challenge) => [challenge.id, challenge.title])
    );
  }, [challenges]);

  const activityData = useMemo(() => {
    const days = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - i);

      const count = submissions.filter((submission) => {
        if (!submission.submitted_at) return false;

        const submittedDate = new Date(submission.submitted_at);

        return (
          submittedDate.getFullYear() === date.getFullYear() &&
          submittedDate.getMonth() === date.getMonth() &&
          submittedDate.getDate() === date.getDate()
        );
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
    ...activityData.map((day) => day.count)
  );

  const formatDate = (value) => {
    if (!value) return "Date unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Date unavailable";

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    const value = String(status || "").toLowerCase();

    if (
      value.includes("pass") ||
      value.includes("success") ||
      value.includes("accepted") ||
      value.includes("completed")
    ) {
      return "candidate-status-success";
    }

    if (value.includes("fail") || value.includes("error")) {
      return "candidate-status-failed";
    }

    return "candidate-status-pending";
  };

  const dashboardCards = [
    {
      icon: "◉",
      title: "My Profile",
      description: "Build and manage your professional profile.",
      action: onViewProfile,
      button: "Manage Profile",
      className: "profile-card",
    },
    {
      icon: "⌘",
      title: "My Skills",
      description: "Add and organize your technical skills.",
      action: onViewSkills,
      button: "Manage Skills",
      className: "skills-card",
    },
    {
      icon: "</>",
      title: "Coding Challenges",
      description: "Solve practical coding problems and improve.",
      action: onViewChallenges,
      button: "Explore Challenges",
      className: "challenges-card",
    },
    {
      icon: "▤",
      title: "My Submissions",
      description: "Track scores, results, and AI-generated feedback.",
      action: onViewSubmissions,
      button: "View Submissions",
      className: "submissions-card",
    },
  ];

  if (loading) {
    return (
      <div className="candidate-loading">
        <div className="candidate-loader"></div>
        <p>Preparing your SkillProof-AI workspace...</p>
      </div>
    );
  }

  return (
    <div className="candidate-layout">
      <aside className="candidate-sidebar">
        <div className="candidate-brand">
          <div className="candidate-brand-icon">S</div>
          <div>
            <h2>SkillProof<span>-AI</span></h2>
            <small>SKILL VERIFICATION</small>
          </div>
        </div>

        <div className="candidate-nav-label">WORKSPACE</div>

        <nav className="candidate-nav">
          <button className="candidate-nav-item active">
            <span>▦</span> Dashboard
          </button>

          <button className="candidate-nav-item" onClick={onViewProfile}>
            <span>◉</span> My Profile
          </button>

          <button className="candidate-nav-item" onClick={onViewSkills}>
            <span>⌘</span> My Skills
          </button>

          <button className="candidate-nav-item" onClick={onViewChallenges}>
            <span>⌨</span> Coding Challenges
          </button>

          <button className="candidate-nav-item" onClick={onViewSubmissions}>
            <span>▤</span> My Submissions
          </button>
        </nav>

        <div className="candidate-sidebar-bottom">
          <div className="candidate-online">
            <span className="candidate-online-dot"></span>
            Workspace operational
          </div>

          <div className="candidate-sidebar-tip">
            <span>✦</span>
            <strong>Keep learning!</strong>
            <p>Every challenge brings you closer to your goals.</p>
          </div>

          <button className="candidate-logout" onClick={onLogout}>
            <span>↪</span> Sign Out
          </button>
        </div>
      </aside>

      <main className="candidate-main">
        <header className="candidate-topbar">
          <div>
            <p className="candidate-breadcrumb">WORKSPACE / OVERVIEW</p>
            <h1>Candidate Dashboard</h1>
          </div>

          <div className="candidate-top-actions">
            <button
              className="candidate-refresh"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              ↻ {refreshing ? "Refreshing..." : "Refresh"}
            </button>

            <button
              className="candidate-top-logout"
              onClick={onLogout}
            >
              ↪ Logout
            </button>

            <div className="candidate-user">
              <div className="candidate-avatar">
                {firstName.charAt(0).toUpperCase()}
              </div>
              <div className="candidate-user-details">
                <strong>{user?.full_name || "Candidate"}</strong>
                <small>Candidate Account</small>
              </div>
            </div>
          </div>
        </header>

        <section className="candidate-welcome">
          <div className="candidate-welcome-content">
            <span className="candidate-welcome-label">
              <span className="candidate-online-dot"></span>
              YOUR LEARNING COMMAND CENTER
            </span>

            <h2>Welcome back, {firstName}!</h2>

            <p>
              Turn your knowledge into proof. Practice coding, verify your
              skills, and build your professional future.
            </p>

            <button
              onClick={onViewChallenges}
              className="candidate-primary-button"
            >
              Start a Challenge <span>→</span>
            </button>
          </div>

          <div className="candidate-welcome-visual" aria-hidden="true">
            <div className="candidate-orbit orbit-one"></div>
            <div className="candidate-orbit orbit-two"></div>
            <div className="candidate-visual-core">&lt;/&gt;</div>
            <span className="candidate-visual-caption">SKILL.PROOF</span>
          </div>
        </section>

        {error && (
          <div className="candidate-error">
            <span>!</span>
            {error}
            <button onClick={handleRefresh}>Retry</button>
          </div>
        )}

        <section className="candidate-section">
          <div className="candidate-section-heading">
            <div>
              <span className="candidate-eyebrow">PERFORMANCE OVERVIEW</span>
              <h2>Your Statistics</h2>
              <p>Your real coding activity and performance.</p>
            </div>
            <span className="candidate-live-label">LIVE DATA</span>
          </div>

          <div className="candidate-stats-grid">
            <article className="candidate-stat-card">
              <div className="candidate-stat-top">
                <span>Total Submissions</span>
                <div className="candidate-stat-icon blue-icon">▤</div>
              </div>
              <h3>{submissions.length}</h3>
              <p>All coding attempts</p>
            </article>

            <article className="candidate-stat-card">
              <div className="candidate-stat-top">
                <span>Average Score</span>
                <div className="candidate-stat-icon green-icon">◈</div>
              </div>
              <h3>{averageScore}%</h3>
              <p>Across your submissions</p>
            </article>

            <article className="candidate-stat-card">
              <div className="candidate-stat-top">
                <span>Successful Attempts</span>
                <div className="candidate-stat-icon purple-icon">✓</div>
              </div>
              <h3>{successfulSubmissions.length}</h3>
              <p>Successful submissions</p>
            </article>

            <article className="candidate-stat-card">
              <div className="candidate-stat-top">
                <span>Success Rate</span>
                <div className="candidate-stat-icon orange-icon">◎</div>
              </div>
              <h3>{successRate}%</h3>
              <p>Successful / total attempts</p>
            </article>
          </div>
        </section>

        <section className="candidate-analysis-grid">
          <div className="candidate-panel">
            <div className="candidate-panel-heading">
              <div>
                <span className="candidate-eyebrow">LAST 7 DAYS</span>
                <h2>Submission Activity</h2>
              </div>
              <span className="candidate-panel-symbol">⌁</span>
            </div>

            <div className="candidate-activity-total">
              {activityData.reduce((sum, day) => sum + day.count, 0)}
              <span> submissions in the last 7 days</span>
            </div>

            <div className="candidate-activity-chart">
              {activityData.map((day, index) => (
                <div
                  className="candidate-activity-column"
                  key={`${day.label}-${index}`}
                >
                  <div className="candidate-activity-bar-area">
                    <div
                      className="candidate-activity-bar"
                      style={{
                        height: `${Math.max(
                          day.count ? 10 : 3,
                          (day.count / maxActivity) * 100
                        )}%`,
                      }}
                      title={`${day.count} submissions`}
                    ></div>
                  </div>
                  <span>{day.label}</span>
                  <small>{day.count}</small>
                </div>
              ))}
            </div>
          </div>

          <div className="candidate-panel">
            <div className="candidate-panel-heading">
              <div>
                <span className="candidate-eyebrow">YOUR JOURNEY</span>
                <h2>Learning Overview</h2>
              </div>
              <span className="candidate-panel-symbol">◈</span>
            </div>

            <div className="candidate-overview-item">
              <div className="candidate-overview-label">
                <span>Available Challenges</span>
                <strong>{challenges.length}</strong>
              </div>
              <div className="candidate-overview-track">
                <div
                  className="candidate-overview-fill blue-fill"
                  style={{
                    width: `${Math.min(challenges.length * 5, 100)}%`,
                  }}
                ></div>
              </div>
            </div>

            <div className="candidate-overview-item">
              <div className="candidate-overview-label">
                <span>Successful Attempts</span>
                <strong>
                  {successfulSubmissions.length} / {submissions.length}
                </strong>
              </div>
              <div className="candidate-overview-track">
                <div
                  className="candidate-overview-fill green-fill"
                  style={{ width: `${successRate}%` }}
                ></div>
              </div>
            </div>

            <div className="candidate-overview-note">
              <span>✦</span>
              <p>
                Keep practicing consistently to improve your coding
                performance.
              </p>
            </div>
          </div>
        </section>

        <section className="candidate-tools-section">
          <div className="candidate-section-heading">
            <div>
              <span className="candidate-eyebrow">YOUR WORKSPACE</span>
              <h2>Explore Your Tools</h2>
              <p>Everything you need to demonstrate your abilities.</p>
            </div>
          </div>

          <div className="candidate-tools-grid">
            {dashboardCards.map((card) => (
              <article
                className={`candidate-tool-card ${card.className}`}
                key={card.title}
              >
                <div className="candidate-tool-icon">{card.icon}</div>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
                <button onClick={card.action}>
                  {card.button} <span>→</span>
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="candidate-panel candidate-recent-panel">
          <div className="candidate-panel-heading">
            <div>
              <span className="candidate-eyebrow">YOUR LATEST WORK</span>
              <h2>Recent Submissions</h2>
            </div>

            <button
              className="candidate-view-all"
              onClick={onViewSubmissions}
            >
              View All <span>→</span>
            </button>
          </div>

          {sortedSubmissions.length === 0 ? (
            <div className="candidate-empty">
              <div className="candidate-empty-icon">&lt;/&gt;</div>
              <h3>No submissions yet</h3>
              <p>
                Your coding activity will appear here after your first
                challenge submission.
              </p>
              <button
                className="candidate-primary-button"
                onClick={onViewChallenges}
              >
                Start a Challenge <span>→</span>
              </button>
            </div>
          ) : (
            <div className="candidate-table-wrap">
              <table className="candidate-table">
                <thead>
                  <tr>
                    <th>SUBMISSION</th>
                    <th>CHALLENGE</th>
                    <th>SCORE</th>
                    <th>STATUS</th>
                    <th>SUBMITTED</th>
                  </tr>
                </thead>

                <tbody>
                  {sortedSubmissions.slice(0, 6).map((submission) => (
                    <tr key={submission.id}>
                      <td>
                        <span className="candidate-submission-id">
                          #{submission.id}
                        </span>
                      </td>
                      <td>
                        {challengeMap.get(submission.challenge_id) ||
                          `Challenge #${submission.challenge_id}`}
                      </td>
                      <td>
                        <strong className="candidate-score">
                          {submission.score !== null &&
                          submission.score !== undefined &&
                          submission.score !== ""
                            ? `${submission.score}%`
                            : "—"}
                        </strong>
                      </td>
                      <td>
                        <span
                          className={`candidate-status ${getStatusClass(
                            submission.status
                          )}`}
                        >
                          {submission.status || "Unknown"}
                        </span>
                      </td>
                      <td className="candidate-date">
                        {formatDate(submission.submitted_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="candidate-footer">
          <span>SkillProof-AI</span>
          <span>Practical skills. Verified performance.</span>
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
