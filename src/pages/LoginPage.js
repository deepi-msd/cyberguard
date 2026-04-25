import { useState } from "react";
import { useLang } from "../App";

export default function LoginPage({ navigate, onLogin }) {
  const { lang } = useLang();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) { setError("Please fill in all fields."); return; }
    setLoading(true);
    setError("");
    // Simulate auth
    setTimeout(() => {
      setLoading(false);
      onLogin({ name: email.split("@")[0], email, lang });
      // Persist language preference to backend
      fetch("http://localhost:5000/user/language", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, lang })
      }).catch(() => {});
    }, 1200);
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      padding: 24, position: "relative",
    }}>
      {/* Back glow */}
      <div style={{
        position: "fixed", width: 500, height: 500, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(0,136,255,0.07) 0%, transparent 70%)",
        top: "50%", left: "50%", transform: "translate(-50%,-50%)",
        pointerEvents: "none",
      }} />

      <div style={{ width: "100%", maxWidth: 440, animation: "fadeInUp 0.5s ease" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{
            width: 60, height: 60, border: "2px solid var(--accent-blue)",
            borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 16px", fontSize: "1.8rem",
            boxShadow: "0 0 30px rgba(0,136,255,0.3)", animation: "pulse-glow 2s infinite",
          }}>🛡</div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", fontWeight: 700, color: "var(--accent-blue)", letterSpacing: "0.1em" }}>
            CYBERGUARD
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginTop: 4, fontFamily: "var(--font-mono)" }}>
            Threat Intelligence Platform
          </p>
        </div>

        <div className="cyber-card" style={{ padding: 40 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1rem", marginBottom: 8, letterSpacing: "0.08em" }}>
            SECURE LOGIN
          </h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.82rem", marginBottom: 28, fontFamily: "var(--font-mono)" }}>
            Enter your credentials to access the platform
          </p>

          {error && (
            <div style={{
              background: "rgba(255,51,85,0.1)", border: "1px solid rgba(255,51,85,0.3)",
              borderRadius: 4, padding: "10px 14px", marginBottom: 20,
              color: "var(--accent-red)", fontSize: "0.82rem", fontFamily: "var(--font-mono)",
            }}>⚠ {error}</div>
          )}

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", fontSize: "0.7rem", fontFamily: "var(--font-display)", color: "var(--text-secondary)", marginBottom: 8, letterSpacing: "0.1em" }}>
                EMAIL ADDRESS
              </label>
              <input
                className="cyber-input"
                type="email"
                placeholder="analyst@cyberguard.io"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
            <div style={{ marginBottom: 28 }}>
              <label style={{ display: "block", fontSize: "0.7rem", fontFamily: "var(--font-display)", color: "var(--text-secondary)", marginBottom: 8, letterSpacing: "0.1em" }}>
                PASSWORD
              </label>
              <input
                className="cyber-input"
                type="password"
                placeholder="••••••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{ width: "100%", padding: 14, fontSize: "0.78rem" }}
              disabled={loading}
            >
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                  <span style={{
                    width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)",
                    borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite",
                    display: "inline-block",
                  }} />
                  AUTHENTICATING...
                </span>
              ) : "🔐 ACCESS PLATFORM"}
            </button>
          </form>

          <div style={{ marginTop: 24, textAlign: "center", fontSize: "0.82rem", color: "var(--text-muted)" }}>
            No account?{" "}
            <button
              onClick={() => navigate("signup")}
              style={{ background: "none", border: "none", color: "var(--accent-blue)", cursor: "pointer", fontSize: "0.82rem", fontFamily: "var(--font-body)" }}
            >
              Create one now
            </button>
          </div>

          <div style={{ marginTop: 12, textAlign: "center" }}>
            <button
              onClick={() => navigate("home")}
              style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: "0.78rem", fontFamily: "var(--font-mono)" }}
            >
              ← Back to home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
