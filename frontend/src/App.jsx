
import { useEffect, useState } from "react";
import "./App.css";
import API from "./services/api";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CandidateProfile from "./pages/CandidateProfile";
import Skills from "./pages/Skills";
import Challenges from "./pages/Challenges";
import SolveChallenge from "./pages/SolveChallenge";
import Submissions from "./pages/Submissions";

import AdminDashboard from "./pages/AdminDashboard";
import AdminSubmissions from "./pages/AdminSubmissions";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authPage, setAuthPage] = useState("login");
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  const [role, setRole] = useState("");
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [selectedChallenge, setSelectedChallenge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Check the saved login token when the application starts.
  useEffect(() => {
    let isMounted = true;

    const checkAuthentication = async () => {
      const token = localStorage.getItem("access_token");

      if (!token) {
        if (isMounted) {
          setIsLoggedIn(false);
          setRole("");
          setLoading(false);
        }
        return;
      }

      try {
        const response = await API.get("/api/users/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (isMounted) {
          setRole(response.data.role);
          setIsLoggedIn(true);
          setError("");
        }
      } catch (err) {
        localStorage.removeItem("access_token");

        if (isMounted) {
          setIsLoggedIn(false);
          setRole("");
          setError(
            err.response?.data?.detail ||
              "Session expired. Please log in again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    checkAuthentication();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");

      const response = await API.get("/api/users/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setRole(response.data.role);
      setIsLoggedIn(true);
      setCurrentPage("dashboard");
    } catch (err) {
      localStorage.removeItem("access_token");
      setIsLoggedIn(false);
      setRole("");
      setError(
        err.response?.data?.detail ||
          "Unable to load your account. Please log in again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    setIsLoggedIn(false);
    setRole("");
    setCurrentPage("dashboard");
    setSelectedChallenge(null);
    setLoading(false);
    setAuthPage("login");
    setError("");
  };

  const handleRegistrationSuccess = (email) => {
    setRegisteredEmail(email);
    setRegistrationSuccess(true);
  };

  const handleRegistrationOk = () => {
    setRegistrationSuccess(false);
    setAuthPage("login");
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>Loading SkillProof-AI...</p>
      </div>
    );
  }

  if (!isLoggedIn) {
    if (registrationSuccess) {
      return (
        <div className="registration-success-screen">
          <div className="registration-success-card">
            <div className="registration-success-icon">✓</div>
            <h2>Account Created!</h2>
            <p>Your DEBUGG account has been registered successfully.</p>
            <p className="registered-email">{registeredEmail}</p>

            <button onClick={handleRegistrationOk}>
              OK
            </button>
          </div>
        </div>
      );
    }

    if (authPage === "register") {
      return (
        <Register
          onRegistrationSuccess={handleRegistrationSuccess}
          onBackToLogin={() => setAuthPage("login")}
        />
      );
    }

    return (
      <>
        {error && <p className="error-message">{error}</p>}

        <Login
          onLogin={handleLogin}
          onRegister={() => {
            setError("");
            setAuthPage("register");
          }}
          initialEmail={registeredEmail}
        />
      </>
    );
  }

  if (role !== "admin" && role !== "candidate") {
    return (
      <div className="loading-screen">
        <h2>Unable to identify your account role.</h2>
        <button onClick={handleLogout}>Logout</button>
      </div>
    );
  }

  const goBack = () => setCurrentPage("dashboard");

  if (role === "admin") {
    switch (currentPage) {
      case "admin-submissions":
        return <AdminSubmissions onBack={goBack} />;

      default:
        return (
          <AdminDashboard
            onLogout={handleLogout}
            onViewSubmissions={() =>
              setCurrentPage("admin-submissions")
            }
          />
        );
    }
  }

  switch (currentPage) {
    case "profile":
      return <CandidateProfile onBack={goBack} />;

    case "skills":
      return <Skills onBack={goBack} />;

    case "challenges":
      return (
        <Challenges
          onBack={goBack}
          onSolveChallenge={(challenge) => {
            setSelectedChallenge(challenge);
            setCurrentPage("solve");
          }}
        />
      );

    case "solve":
      return (
        <SolveChallenge
          challenge={selectedChallenge}
          onBack={() => setCurrentPage("challenges")}
        />
      );

    case "submissions":
      return <Submissions onBack={goBack} />;

    default:
      return (
        <Dashboard
          onLogout={handleLogout}
          onViewProfile={() => setCurrentPage("profile")}
          onViewSkills={() => setCurrentPage("skills")}
          onViewChallenges={() => setCurrentPage("challenges")}
          onViewSubmissions={() => setCurrentPage("submissions")}
        />
      );
  }
}

export default App;
