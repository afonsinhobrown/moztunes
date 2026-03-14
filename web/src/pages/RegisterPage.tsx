import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"fan" | "artist">("fan");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      await register(name, email, password, role);
      navigate("/");
    } catch (err: any) {
      setError(err?.response?.data?.error || "Erro ao registar. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-logo">MozTunes</Link>
        <h1 className="auth-title">Criar conta</h1>
        <p className="auth-sub">Junta-te à plataforma da música moçambicana.</p>
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="field">
            <span>Nome completo</span>
            <input
              id="reg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="O teu nome"
              required
              minLength={2}
            />
          </div>
          <div className="field">
            <span>Email</span>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemplo@email.com"
              required
              autoComplete="email"
            />
          </div>
          <div className="field">
            <span>Password</span>
            <div className="input-wrapper">
              <input
                id="reg-password"
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                required
                minLength={6}
                autoComplete="new-password"
              />
              <button type="button" className="toggle-pass" onClick={() => setShowPass(v => !v)}>
                {showPass ? "🙈" : "👁️"}
              </button>
            </div>
          </div>
          <div className="field">
            <span>Tipo de conta</span>
            <div className="role-selector">
              <button
                type="button"
                id="role-fan"
                className={`role-btn ${role === "fan" ? "active" : ""}`}
                onClick={() => setRole("fan")}
              >
                🎧 Fã
              </button>
              <button
                type="button"
                id="role-artist"
                className={`role-btn ${role === "artist" ? "active" : ""}`}
                onClick={() => setRole("artist")}
              >
                🎤 Artista
              </button>
            </div>
          </div>
          {error && <p className="auth-error">{error}</p>}
          <button id="reg-submit" className="auth-btn" type="submit" disabled={isLoading}>
            {isLoading ? "A criar conta..." : "Criar conta"}
          </button>
        </form>
        <p className="auth-switch">
          Já tens conta?{" "}
          <Link to="/entrar" className="auth-link">Entrar</Link>
        </p>
      </div>
    </div>
  );
}
