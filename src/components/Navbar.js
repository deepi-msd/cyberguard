import { useState } from "react";
import { useLang } from "../App";
import { LANGUAGES, t } from "../i18n";

export default function Navbar({ page, navigate, user, onLogout }) {
  const [langOpen, setLangOpen] = useState(false);
  const { lang, setLang } = useLang();
  const currentLang = LANGUAGES.find(l => l.code === lang) || LANGUAGES[0];

  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000,
      background: "rgba(3, 7, 18, 0.9)",
      backdropFilter: "blur(20px)",
      borderBottom: "1px solid var(--border)",
      padding: "0 32px",
      height: "64px",
      display: "flex", alignItems: "center", justifyContent: "space-between",
    }}>
      {/* Logo */}
      <div onClick={() => navigate("dashboard")} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          width: 34, height: 34, border: "2px solid var(--accent-blue)",
          borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 0 12px rgba(0,136,255,0.4)",
        }}>
          <span style={{ fontSize: "1.1rem" }}>🛡</span>
        </div>
        <span style={{ fontFamily: "var(--font-display)", fontSize: "0.9rem", fontWeight: 700, color: "var(--accent-blue)", letterSpacing: "0.1em" }}>
          CYBERGUARD
        </span>
      </div>

      {/* Nav links */}
      <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
        {[
          { id: "dashboard", label: "⬛ " + t(lang, "dashboard") },
          { id: "education", label: "📚 " + t(lang, "education") },
        ].map(link => (
          <button key={link.id} className={`nav-link ${page === link.id ? "active" : ""}`} onClick={() => navigate(link.id)}>
            {link.label}
          </button>
        ))}
      </div>

      {/* Right: Language + User */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>

        {/* Language Switcher */}
        <div style={{ position: "relative" }}>
          <button
            onClick={() => setLangOpen(o => !o)}
            style={{
              padding: "7px 12px", borderRadius: 6, border: "1px solid var(--border)",
              background: "var(--bg-secondary)", cursor: "pointer", display: "flex",
              alignItems: "center", gap: 6, fontSize: "0.75rem",
              fontFamily: "var(--font-display)", color: "var(--text-secondary)",
              letterSpacing: "0.04em",
            }}
          >
            <span>{currentLang.flag}</span>
            <span>{currentLang.label}</span>
            <span style={{ fontSize: "0.6rem", opacity: 0.6 }}>{langOpen ? "▲" : "▼"}</span>
          </button>
          {langOpen && (
            <div style={{
              position: "absolute", top: "calc(100% + 8px)", right: 0,
              background: "var(--bg-card)", border: "1px solid var(--border)",
              borderRadius: 8, minWidth: 160, zIndex: 2000,
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
              overflow: "hidden",
            }}>
              {LANGUAGES.map(l => (
                <button
                  key={l.code}
                  onClick={() => { setLang(l.code); setLangOpen(false); }}
                  style={{
                    width: "100%", padding: "10px 16px", border: "none", cursor: "pointer",
                    display: "flex", alignItems: "center", gap: 10,
                    background: l.code === lang ? "rgba(0,136,255,0.1)" : "transparent",
                    color: l.code === lang ? "var(--accent-blue)" : "var(--text-secondary)",
                    fontSize: "0.82rem", fontFamily: "var(--font-display)",
                    textAlign: "left", borderLeft: l.code === lang ? "2px solid var(--accent-blue)" : "2px solid transparent",
                  }}
                >
                  <span>{l.flag}</span>
                  <span>{l.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* User */}
        {user && (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              width: 34, height: 34, borderRadius: "50%",
              background: "linear-gradient(135deg, var(--accent-blue2), var(--accent-cyan))",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "0.85rem", fontWeight: 700, color: "#fff",
              fontFamily: "var(--font-display)",
            }}>
              {user.name?.[0]?.toUpperCase() || "U"}
            </div>
            <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}>
              {user.name || user.email}
            </span>
          </div>
        )}
        <button className="btn-outline" style={{ padding: "7px 16px", fontSize: "0.65rem" }} onClick={onLogout}>
          {t(lang, "logout")}
        </button>
      </div>
    </nav>
  );
}
