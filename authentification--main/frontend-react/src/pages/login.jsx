import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

function Login() {
  const location = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    if (location.state?.registered) {
      setMessageType("success");
      setMessage("Compte créé avec succès. Vous pouvez maintenant vous connecter.");
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    try {
      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
          username,
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setMessageType("error");
        setMessage(data.message || "Erreur de connexion");
        return;
      }

      setMessageType("success");
      setMessage(data.message || "Connexion réussie");

      navigate("/home");
    } catch (error) {
      setMessageType("error");
      setMessage("Erreur réseau");
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-grid"></div>
      <div className="bg-orb orb-1"></div>
      <div className="bg-orb orb-2"></div>
      <div className="bg-orb orb-3"></div>

      <div className="auth-card">
        <div className="auth-badge">Secure Session</div>
        <h1 className="auth-title">Connexion</h1>
        <p className="auth-subtitle">Connecte-toi à ton espace</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <input
            className="auth-input"
            type="text"
            placeholder="Nom d'utilisateur"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <div className="password-wrap">
            <input
              className="auth-input password-input"
              type={showPassword ? "text" : "password"}
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >

            </button>
          </div>

          <button className="auth-button" type="submit">
            Se connecter
          </button>
        </form>

        {message && (
          <div className={`auth-message ${messageType}`}>
            {message}
          </div>
        )}

        <p className="auth-footer">
          Pas encore de compte ? <Link to="/signup">S'inscrire</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;