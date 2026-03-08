import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Home() {
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/me", {
          method: "GET",
          credentials: "include"
        });

        const data = await response.json();
        console.log("ME response:", data);

        if (!response.ok) {
          navigate("/login");
          return;
        }

        setUser(data.user);
      } catch (error) {
        console.error("ME error:", error);
        setMessage("Erreur réseau");
      }
    };

    fetchUser();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/logout", {
        method: "POST",
        credentials: "include"
      });

      const data = await response.json();
      console.log("LOGOUT response:", data);

      navigate("/login");
    } catch (error) {
      console.error("LOGOUT error:", error);
      setMessage("Erreur réseau");
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-grid"></div>
      <div className="bg-orb orb-1"></div>
      <div className="bg-orb orb-2"></div>
      <div className="bg-orb orb-3"></div>

      <div className="home-card">
        <div className="auth-badge">Session Active</div>
        <h1 className="home-title">Bienvenue</h1>
        <p className="home-text">
          Ton espace personnel est actif , heureux de t'avoir parmis nous ;)
        </p>

        {user && (
          <div className="user-chip">
            <span className="user-dot"></span>
            <span>{user.username}</span>
          </div>
        )}

        {message && <div className="auth-message error">{message}</div>}

        <div className="home-actions">
          <button className="auth-button" onClick={handleLogout}>
            Déconnexion
          </button>
        </div>
      </div>
    </div>
  );
}

export default Home;