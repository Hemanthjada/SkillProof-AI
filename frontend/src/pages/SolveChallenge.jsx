
import { useState } from "react";
import API from "../services/api";
import "../ChallengeEditor.css";

function SolveChallenge({ challenge, onBack }) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const getHeaders = () => {
    const token = localStorage.getItem("access_token");
    return {
      Authorization: `Bearer ${token}`,
    };
  };

  if (!challenge) {
    return (
      <div className="editor-page">
        <div className="editor-empty">
          <div className="editor-empty-icon">⌘</div>
          <h2>No challenge selected</h2>
          <p>Select a coding challenge before opening the editor.</p>
          <button className="editor-button" onClick={onBack}>
            Back to Challenges
          </button>
        </div>
      </div>
    );
  }

  const handleCodeChange = (value) => {
    setCode(value);
    setRunResult(null);
    setResult(null);
    setError("");
  };

  const handleRun = async () => {
    if (!code.trim()) {
      setError("Please write your code first.");
      return;
    }

    setRunning(true);
    setError("");
    setRunResult(null);

    try {
      const response = await API.post(
        "/api/submissions/run",
        {
          challenge_id: challenge.id,
          submitted_code: code,
          programming_language:
            challenge.programming_language || "Python",
        },
        {
          headers: getHeaders(),
        }
      );

      setRunResult(response.data);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Code execution failed. Please try again."
      );
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!code.trim()) {
      setError("Please write your code first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await API.post(
        "/api/submissions/",
        {
          challenge_id: challenge.id,
          submitted_code: code,
          programming_language:
            challenge.programming_language || "Python",
        },
        {
          headers: getHeaders(),
        }
      );

      setResult(response.data);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Code submission failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const feedbackText =
    typeof result?.feedback === "string"
      ? result.feedback
      : result?.feedback
      ? JSON.stringify(result.feedback, null, 2)
      : "No AI feedback was returned for this submission.";

  return (
    <main className="editor-page">
      <header className="editor-header">
        <div className="editor-brand">
          <div className="editor-brand-icon">S</div>
          <div>
            <h2>
              SkillProof<span>-AI</span>
            </h2>
            <small>DEVELOPER WORKSPACE</small>
          </div>
        </div>

        <div className="editor-header-right">
          <span className="editor-online">
            <i></i> SYSTEM ONLINE
          </span>
          <button
            className="editor-back-button"
            onClick={onBack}
          >
            ← Challenges
          </button>
        </div>
      </header>

      <div className="editor-breadcrumb">
        <span>Workspace</span>
        <span>/</span>
        <span>Challenges</span>
        <span>/</span>
        <strong>{challenge.title}</strong>
      </div>

      <section className="editor-heading">
        <div>
          <div className="editor-eyebrow">
            PRACTICAL SKILL ASSESSMENT
          </div>
          <h1>{challenge.title}</h1>
          <p>
            Analyze the problem, write your solution, and prove your skills.
          </p>
        </div>

        <div className="editor-challenge-meta">
          <span className="editor-tag">
            {challenge.difficulty || "Challenge"}
          </span>
          <span className="editor-tag editor-tag-blue">
            {challenge.programming_language || "Python"}
          </span>
        </div>
      </section>

      <section className="editor-workspace">
        <aside className="problem-panel">
          <div className="panel-heading">
            <span className="panel-heading-icon">▤</span>
            Problem Details
          </div>

          <div className="problem-content">
            <div className="problem-label">
              PROBLEM STATEMENT
            </div>
            <p>{challenge.description}</p>

            {challenge.input_format && (
              <>
                <div className="problem-divider"></div>
                <div className="problem-label">INPUT FORMAT</div>
                <p>{challenge.input_format}</p>
              </>
            )}

            {challenge.output_format && (
              <>
                <div className="problem-divider"></div>
                <div className="problem-label">OUTPUT FORMAT</div>
                <p>{challenge.output_format}</p>
              </>
            )}

            {challenge.sample_input && (
              <>
                <div className="problem-divider"></div>
                <div className="problem-label">SAMPLE INPUT</div>
                <pre>{challenge.sample_input}</pre>
              </>
            )}

            {challenge.sample_output && (
              <>
                <div className="problem-divider"></div>
                <div className="problem-label">SAMPLE OUTPUT</div>
                <pre>{challenge.sample_output}</pre>
              </>
            )}

            <div className="problem-divider"></div>

            <div className="problem-tip">
              <span>◈</span>
              <div>
                <strong>Developer tip</strong>
                <p>
                  Understand the requirements first. Think about edge cases
                  before submitting your solution.
                </p>
              </div>
            </div>
          </div>
        </aside>

        <section className="code-panel">
          <div className="code-toolbar">
            <div className="code-tab">
              <span className="python-icon">Py</span>
              solution.py
              <span className="code-unsaved"></span>
            </div>

            <div className="code-toolbar-status">
              <span><i></i> Editor Ready</span>
              <span>UTF-8</span>
            </div>
          </div>

          {/* RUN AND SUBMIT BUTTONS AT THE TOP */}
          <div className="editor-actions">
            <div className="editor-submit-info">
              <span className="editor-submit-dot"></span>
              {running
                ? "Running test cases..."
                : runResult
                ? `${runResult.passed}/${runResult.total} test cases passed`
                : "Ready to run"}
            </div>

            <button
              type="button"
              className="editor-run-button"
              onClick={handleRun}
              disabled={running || loading || !code.trim()}
            >
              {running ? "Running..." : "▶ Run Code"}
            </button>

            <button
              type="button"
              className="editor-submit-button"
              onClick={handleSubmit}
              disabled={loading || running || !code.trim()}
            >
              {loading ? (
                <>
                  <span className="button-spinner"></span>
                  Evaluating...
                </>
              ) : (
                <>
                  Submit Solution <span>→</span>
                </>
              )}
            </button>
          </div>

          <div className="code-editor">
            <div className="line-numbers" aria-hidden="true">
              {Array.from(
                { length: Math.max(15, code.split("\n").length) },
                (_, index) => (
                  <span key={index}>{index + 1}</span>
                )
              )}
            </div>

            <textarea
              value={code}
              onChange={(e) => handleCodeChange(e.target.value)}
              placeholder={`# Write your ${
                challenge.programming_language || "Python"
              } solution here

# Understand the problem
# Build your solution
# Run your code before submitting
`}
              spellCheck="false"
              aria-label="Code editor"
            />
          </div>

          <div className="code-footer">
            <span>
              ● {challenge.programming_language || "Python"}
            </span>
            <span>{code.length} characters</span>
          </div>

          {runResult && (
            <section className="run-results">
              <div className="run-results-heading">
                <div>
                  <div className="editor-eyebrow">
                    CODE EXECUTION
                  </div>
                  <h3>Test Case Results</h3>
                </div>

                <strong
                  className={
                    runResult.passed === runResult.total
                      ? "run-success"
                      : "run-failure"
                  }
                >
                  {runResult.passed}/{runResult.total} Passed
                </strong>
              </div>

              <div className="run-progress">
                <div
                  className="run-progress-fill"
                  style={{
                    width: `${
                      runResult.total
                        ? (runResult.passed / runResult.total) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

              <div className="run-test-list">
                {runResult.test_results?.map((test) => (
                  <div
                    className="run-test-item"
                    key={test.test_case}
                  >
                    <div className="run-test-title">
                      <span
                        className={
                          test.passed
                            ? "run-test-icon passed"
                            : "run-test-icon failed"
                        }
                      >
                        {test.passed ? "✓" : "✕"}
                      </span>

                      <strong>
                        Test Case {test.test_case}
                      </strong>

                      <span
                        className={
                          test.passed
                            ? "run-test-status passed"
                            : "run-test-status failed"
                        }
                      >
                        {test.status}
                      </span>
                    </div>

                    {!test.passed && (
                      <div className="run-test-details">
                        <p>
                          <strong>Expected:</strong>{" "}
                          {test.expected_output || "(empty)"}
                        </p>
                        <p>
                          <strong>Your output:</strong>{" "}
                          {test.actual_output || "(empty)"}
                        </p>
                        {test.message && <p>{test.message}</p>}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <p className="run-summary">
                {runResult.feedback}
              </p>
            </section>
          )}
        </section>
      </section>

      {error && (
        <div className="editor-error">
          <strong>Error</strong>
          <p>{error}</p>
        </div>
      )}

      {result && (
        <section className="result-panel">
          <div className="result-heading">
            <div>
              <div className="editor-eyebrow">
                ASSESSMENT COMPLETE
              </div>
              <h2>Submission Results</h2>
              <p>
                Your solution has been processed by the assessment engine.
              </p>
            </div>
            <span className="result-status">
              {result.status || "Submitted"}
            </span>
          </div>

          <div className="result-stats">
            <div className="result-stat">
              <span>SUBMISSION ID</span>
              <strong>#{result.id ?? "—"}</strong>
            </div>

            <div className="result-stat">
              <span>ASSESSMENT STATUS</span>
              <strong>{result.status || "—"}</strong>
            </div>

            <div className="result-stat">
              <span>SKILL SCORE</span>
              <strong>
                {result.score ?? "—"}<small>/100</small>
              </strong>
            </div>
          </div>

          <div className="ai-feedback-panel">
            <div className="ai-feedback-heading">
              <div className="ai-icon">✦</div>
              <div>
                <span>AI-POWERED ANALYSIS</span>
                <h3>Gemini AI Feedback</h3>
              </div>
            </div>

            <pre className="ai-feedback-content">
              {feedbackText}
            </pre>
          </div>
        </section>
      )}
    </main>
  );
}

export default SolveChallenge;
