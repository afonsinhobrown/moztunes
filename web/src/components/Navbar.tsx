import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="navbar">
      <Link to="/" className="navbar-logo">
        <span className="logo-icon">♪</span>
        MozTunes
      </Link>
      <nav className="navbar-links">
        <Link to="/" className="nav-link">Início</Link>
        {user?.role === "artist" && (
          <Link to="/artista/painel" className="nav-link">Meu Painel</Link>
        )}
      </nav>
      <div className="navbar-actions">
        {user ? (
          <div className="user-menu">
            <div className="user-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-role">{user.role === "artist" ? "🎤 Artista" : "🎧 Fã"}</span>
            </div>
            <button id="logout-btn" className="logout-btn" onClick={handleLogout}>
              Sair
            </button>
          </div>
        ) : (
          <div className="auth-actions">
            <Link to="/entrar" id="nav-login" className="nav-btn-outline">Entrar</Link>
            <Link to="/registo" id="nav-register" className="nav-btn-fill">Registar</Link>
          </div>
        )}
      </div>
    </header>
  );
}
