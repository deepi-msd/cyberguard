import { useState, useEffect } from "react";

const FEATURES = [
  { icon: "🔍", title: "Email Phishing Detection", desc: "AI-powered analysis of email content to detect phishing attempts with 98.7% accuracy." },
  { icon: "📱", title: "SMS Threat Analysis", desc: "Real-time scanning of SMS messages to identify smishing attacks and malicious links." },
  { icon: "🌐", title: "URL Safety Check", desc: "Deep URL inspection using ML models to detect malicious, spoofed, or compromised links." },
  { icon: "🦠", title: "Malware Detection", desc: "File scanning powered by behavior analysis to detect ransomware, trojans, and zero-days." },
];

const STATS = [
  { value: "99.2%", label: "Detection Rate" },
  { value: "2M+", label: "Threats Blocked" },
  { value: "<0.1s", label: "Scan Time" },
  { value: "24/7", label: "Active Monitoring" },
];

export default function HomePage({ navigate }) {
  const [typed, setTyped] = useState("");
  const fullText = "AI-Powered Cybersecurity Intelligence";

  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      if (i <= fullText.length) {
        setTyped(fullText.slice(0, i));
        i++;
      } else {
        clearInterval(timer);
      }
    }, 55);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ minHeight: "100vh", overflowX: "hidden" }}>
      {/* Top navbar */}
      <header style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: "rgba(3, 7, 18, 0.85)", backdropFilter: "blur(20px)",
        borderBottom: "1px solid var(--border)",
        padding: "0 48px", height: 64,
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 34, height: 34, border: "2px solid var(--accent-blue)",
            borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 0 12px rgba(0,136,255,0.4)",
          }}>🛡</div>
          <span style={{ fontFamily: "var(--font-display)", fontSize: "0.9rem", fontWeight: 700, color: "var(--accent-blue)", letterSpacing: "0.1em" }}>
            CYBERGUARD
          </span>
        </div>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <button className="nav-link" onClick={() => navigate("login")}>Login</button>
          <button className="btn-primary" style={{ padding: "9px 22px" }} onClick={() => navigate("signup")}>
            Get Started
          </button>
        </div>
      </header>

      {/* Hero */}
      <section style={{
        minHeight: "100vh", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", textAlign: "center",
        padding: "120px 48px 80px",
        position: "relative",
      }}>
        {/* Glow orbs */}
        <div style={{
          position: "absolute", width: 600, height: 600, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(0,136,255,0.08) 0%, transparent 70%)",
          top: "50%", left: "50%", transform: "translate(-50%,-50%)",
          pointerEvents: "none",
        }} />

        <div className="badge badge-info" style={{ marginBottom: 24, animation: "fadeInUp 0.6s ease" }}>
          <span style={{ animation: "blink 1.5s infinite" }}>●</span>
          LIVE THREAT MONITORING ACTIVE
        </div>

        <h1 style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(2rem, 5vw, 3.8rem)",
          fontWeight: 900,
          lineHeight: 1.15,
          marginBottom: 24,
          animation: "fadeInUp 0.6s 0.2s both ease",
        }}>
          <span style={{
            background: "linear-gradient(135deg, var(--accent-blue), var(--accent-cyan))",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>
            {typed}
          </span>
          <span style={{ color: "var(--accent-blue)", animation: "blink 1s infinite" }}>|</span>
        </h1>

        <p style={{
          fontSize: "1.1rem", color: "var(--text-secondary)", maxWidth: 600,
          lineHeight: 1.7, marginBottom: 40,
          animation: "fadeInUp 0.6s 0.4s both ease",
        }}>
          Protect your organization from phishing, malware, and emerging cyber threats
          using advanced machine learning models trained on millions of real-world attacks.
        </p>

        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center", animation: "fadeInUp 0.6s 0.6s both ease" }}>
          <button className="btn-primary" style={{ padding: "14px 36px", fontSize: "0.8rem" }} onClick={() => navigate("signup")}>
            🚀 START FREE TRIAL
          </button>
          <button className="btn-outline" style={{ padding: "14px 36px", fontSize: "0.8rem" }} onClick={() => navigate("login")}>
            VIEW DASHBOARD
          </button>
        </div>

        {/* Stats */}
        <div style={{
          display: "flex", gap: 48, marginTop: 80, flexWrap: "wrap", justifyContent: "center",
          animation: "fadeInUp 0.6s 0.8s both ease",
        }}>
          {STATS.map((s, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{
                fontFamily: "var(--font-display)", fontSize: "2rem",
                fontWeight: 900, color: "var(--accent-blue)",
                textShadow: "0 0 20px rgba(0,212,255,0.5)",
              }}>{s.value}</div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginTop: 4 }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: "80px 48px", maxWidth: 1200, margin: "0 auto" }}>
        <h2 style={{
          fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 700,
          textAlign: "center", marginBottom: 12,
          background: "linear-gradient(135deg, var(--text-primary), var(--accent-blue))",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        }}>THREAT DETECTION MODULES</h2>
        <p style={{ textAlign: "center", color: "var(--text-muted)", marginBottom: 48, fontSize: "0.9rem" }}>
          Multi-vector protection powered by ensemble ML models
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 24 }}>
          {FEATURES.map((f, i) => (
            <div className="cyber-card" key={i} style={{ animationDelay: `${i * 0.1}s` }}>
              <div style={{ fontSize: "2rem", marginBottom: 16 }}>{f.icon}</div>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "0.85rem", color: "var(--accent-blue)", marginBottom: 10, letterSpacing: "0.05em" }}>
                {f.title}
              </h3>
              <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{
        padding: "80px 48px", textAlign: "center",
        background: "linear-gradient(180deg, transparent, rgba(0,136,255,0.05), transparent)",
      }}>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", fontWeight: 700, marginBottom: 16 }}>
          Ready to Secure Your Infrastructure?
        </h2>
        <p style={{ color: "var(--text-secondary)", marginBottom: 36, fontSize: "0.95rem" }}>
          Join thousands of organizations already protected by CyberGuard AI
        </p>
        <button className="btn-primary" style={{ padding: "16px 48px", fontSize: "0.85rem" }} onClick={() => navigate("signup")}>
          CREATE FREE ACCOUNT
        </button>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: "1px solid var(--border)", padding: "24px 48px",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        flexWrap: "wrap", gap: 12,
      }}>
        <span style={{ fontFamily: "var(--font-display)", fontSize: "0.75rem", color: "var(--text-muted)" }}>
          © 2025 CYBERGUARD AI — ALL RIGHTS RESERVED
        </span>
        <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
          Powered by Machine Learning • Real-time Threat Intelligence
        </span>
      </footer>
    </div>
  );
}
