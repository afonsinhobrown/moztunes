import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err: any) {
      setError(err?.response?.data?.error || "Erro ao entrar. Verifique os dados.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-logo">MozTunes</Link>
        <h1 className="auth-title">Entrar na conta</h1>
        <p className="auth-sub">Acede à tua música moçambicana favorita.</p>
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="field">
            <span>Email</span>
            <input
              id="login-email"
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
                id="login-password"
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
              <button type="button" className="toggle-pass" onClick={() => setShowPass(v => !v)}>
                {showPass ? "🙈" : "👁️"}
              </button>
            </div>
          </div>
          {error && <p className="auth-error">{error}</p>}
          <button id="login-submit" className="auth-btn" type="submit" disabled={isLoading}>
            {isLoading ? "A entrar..." : "Entrar"}
          </button>
        </form>
        <p className="auth-switch">
          Ainda não tens conta?{" "}
          <Link to="/registo" className="auth-link">Registar</Link>
        </p>
      </div>
    </div>
  );
}
