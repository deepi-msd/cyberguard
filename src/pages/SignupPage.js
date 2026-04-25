import { useState } from "react";
import { useLang } from "../App";

const PLANS = [
  { id: "analyst", label: "Security Analyst", icon: "🔍" },
  { id: "admin", label: "Admin / Manager", icon: "🏢" },
  { id: "researcher", label: "Threat Researcher", icon: "🧪" },
];

export default function SignupPage({ navigate, onLogin }) {
  const { lang } = useLang();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "analyst" });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const update = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSignup = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      fetch('http://localhost:5000/user/language', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: form.email || form.name, lang }) }).catch(() => {});
      onLogin({ name: form.name, email: form.email, role: form.role });
    }, 1500);
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      padding: 24, position: "relative",
    }}>
      <div style={{
        position: "fixed", width: 500, height: 500, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(0,255,204,0.05) 0%, transparent 70%)",
        top: "50%", left: "50%", transform: "translate(-50%,-50%)",
        pointerEvents: "none",
      }} />

      <div style={{ width: "100%", maxWidth: 480, animation: "fadeInUp 0.5s ease" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{
            width: 60, height: 60, border: "2px solid var(--accent-cyan)",
            borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 16px", fontSize: "1.8rem",
            boxShadow: "0 0 30px rgba(0,255,204,0.2)",
          }}>🛡</div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", fontWeight: 700, color: "var(--accent-blue)", letterSpacing: "0.1em" }}>
            CREATE ACCOUNT
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginTop: 4, fontFamily: "var(--font-mono)" }}>
            Join the CyberGuard AI platform
          </p>
        </div>

        {/* Progress */}
        <div style={{ display: "flex", gap: 8, marginBottom: 28 }}>
          {[1, 2].map(s => (
            <div key={s} style={{
              flex: 1, height: 3, borderRadius: 2,
              background: s <= step ? "linear-gradient(90deg, var(--accent-blue2), var(--accent-blue))" : "var(--border)",
              transition: "background 0.4s",
            }} />
          ))}
        </div>

        <div className="cyber-card" style={{ padding: 40 }}>
          {step === 1 && (
            <>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "0.9rem", marginBottom: 24, letterSpacing: "0.08em", color: "var(--text-secondary)" }}>
                STEP 1 — ACCOUNT DETAILS
              </h2>
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: "block", fontSize: "0.7rem", fontFamily: "var(--font-display)", color: "var(--text-secondary)", marginBottom: 8, letterSpacing: "0.1em" }}>FULL NAME</label>
                <input className="cyber-input" placeholder="Jane Smith" value={form.name} onChange={e => update("name", e.target.value)} />
              </div>
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: "block", fontSize: "0.7rem", fontFamily: "var(--font-display)", color: "var(--text-secondary)", marginBottom: 8, letterSpacing: "0.1em" }}>EMAIL ADDRESS</label>
                <input className="cyber-input" type="email" placeholder="jane@company.io" value={form.email} onChange={e => update("email", e.target.value)} />
              </div>
              <div style={{ marginBottom: 28 }}>
                <label style={{ display: "block", fontSize: "0.7rem", fontFamily: "var(--font-display)", color: "var(--text-secondary)", marginBottom: 8, letterSpacing: "0.1em" }}>PASSWORD</label>
                <input className="cyber-input" type="password" placeholder="Min 8 characters" value={form.password} onChange={e => update("password", e.target.value)} />
              </div>
              <button className="btn-primary" style={{ width: "100%", padding: 14, fontSize: "0.78rem" }}
                onClick={() => form.name && form.email && form.password ? setStep(2) : null}>
                CONTINUE →
              </button>
            </>
          )}

          {step === 2 && (
            <form onSubmit={handleSignup}>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "0.9rem", marginBottom: 24, letterSpacing: "0.08em", color: "var(--text-secondary)" }}>
                STEP 2 — SELECT YOUR ROLE
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 28 }}>
                {PLANS.map(p => (
                  <div
                    key={p.id}
                    onClick={() => update("role", p.id)}
                    style={{
                      border: `1px solid ${form.role === p.id ? "var(--accent-blue)" : "var(--border)"}`,
                      background: form.role === p.id ? "rgba(0,136,255,0.1)" : "transparent",
                      borderRadius: 8, padding: "14px 18px", cursor: "pointer",
                      display: "flex", alignItems: "center", gap: 14, transition: "all 0.2s",
                      boxShadow: form.role === p.id ? "0 0 15px rgba(0,136,255,0.2)" : "none",
                    }}
                  >
                    <span style={{ fontSize: "1.5rem" }}>{p.icon}</span>
                    <div>
                      <div style={{ fontFamily: "var(--font-display)", fontSize: "0.78rem", letterSpacing: "0.05em", color: form.role === p.id ? "var(--accent-blue)" : "var(--text-primary)" }}>
                        {p.label}
                      </div>
                    </div>
                    {form.role === p.id && <span style={{ marginLeft: "auto", color: "var(--accent-blue)", fontSize: "1rem" }}>✓</span>}
                  </div>
                ))}
              </div>
              <button type="submit" className="btn-primary" style={{ width: "100%", padding: 14, fontSize: "0.78rem" }} disabled={loading}>
                {loading ? (
                  <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                    <span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block" }} />
                    CREATING ACCOUNT...
                  </span>
                ) : "🚀 LAUNCH DASHBOARD"}
              </button>
              <button type="button" onClick={() => setStep(1)} style={{ width: "100%", marginTop: 10, background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: "0.8rem", fontFamily: "var(--font-mono)", padding: 8 }}>
                ← Back
              </button>
            </form>
          )}

          <div style={{ marginTop: 20, textAlign: "center", fontSize: "0.82rem", color: "var(--text-muted)" }}>
            Already have an account?{" "}
            <button onClick={() => navigate("login")} style={{ background: "none", border: "none", color: "var(--accent-blue)", cursor: "pointer", fontSize: "0.82rem", fontFamily: "var(--font-body)" }}>
              Log in
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
