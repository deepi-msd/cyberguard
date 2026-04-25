import { useState, useEffect } from "react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { useLang } from "../App";
import { t } from "../i18n";

const BASE_URL = "http://localhost:5000";

const lineData = [
  { time: "00:00", phishing: 12, malware: 4, smishing: 7 },
  { time: "04:00", phishing: 8, malware: 6, smishing: 3 },
  { time: "08:00", phishing: 24, malware: 9, smishing: 14 },
  { time: "12:00", phishing: 41, malware: 13, smishing: 22 },
  { time: "16:00", phishing: 35, malware: 18, smishing: 19 },
  { time: "20:00", phishing: 28, malware: 11, smishing: 16 },
  { time: "Now", phishing: 19, malware: 8, smishing: 11 },
];

const barData = [
  { day: "Mon", blocked: 87, safe: 412 },
  { day: "Tue", blocked: 113, safe: 389 },
  { day: "Wed", blocked: 94, safe: 502 },
  { day: "Thu", blocked: 128, safe: 478 },
  { day: "Fri", blocked: 156, safe: 431 },
  { day: "Sat", blocked: 62, safe: 218 },
  { day: "Sun", blocked: 44, safe: 197 },
];

const pieData = [
  { name: "Email Phishing", value: 42 },
  { name: "URL Threats", value: 28 },
  { name: "SMS Smishing", value: 18 },
  { name: "Malware", value: 12 },
];
const PIE_COLORS = ["#0088ff", "#00d4ff", "#00ffcc", "#ff3355"];

export default function Dashboard({ navigate, user }) {
  const { lang } = useLang();
  const [activeTab, setActiveTab] = useState("email");
  const [inputs, setInputs] = useState({ email: "", sms: "", url: "", file: null });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Dynamic alerts — fetched from backend in selected language, fallback to i18n strings
  const [ALERTS, setAlerts] = useState([
    { id: 1, type: "CRITICAL", msg: t(lang, "alert_critical"), time: `2 ${t(lang, "min_ago")}`, icon: "🔴" },
    { id: 2, type: "HIGH",     msg: t(lang, "alert_high"),     time: `11 ${t(lang, "min_ago")}`, icon: "🟠" },
    { id: 3, type: "MEDIUM",   msg: t(lang, "alert_medium"),   time: `34 ${t(lang, "min_ago")}`, icon: "🟡" },
    { id: 4, type: "LOW",      msg: t(lang, "alert_low"),      time: `1 ${t(lang, "hr_ago")}`,   icon: "🔵" },
  ]);

  // Re-fetch alerts whenever language changes
  useEffect(() => {
    fetch(`${BASE_URL}/alerts?lang=${lang}`)
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data?.alerts) setAlerts(data.alerts); })
      .catch(() => {
        // Backend unavailable — update alerts from i18n strings locally
        setAlerts([
          { id: 1, type: "CRITICAL", msg: t(lang, "alert_critical"), time: `2 ${t(lang, "min_ago")}`, icon: "🔴" },
          { id: 2, type: "HIGH",     msg: t(lang, "alert_high"),     time: `11 ${t(lang, "min_ago")}`, icon: "🟠" },
          { id: 3, type: "MEDIUM",   msg: t(lang, "alert_medium"),   time: `34 ${t(lang, "min_ago")}`, icon: "🟡" },
          { id: 4, type: "LOW",      msg: t(lang, "alert_low"),      time: `1 ${t(lang, "hr_ago")}`,   icon: "🔵" },
        ]);
      });
  }, [lang]);

  const updateInput = (k, v) => setInputs(p => ({ ...p, [k]: v }));

  const sendRequest = async (endpoint, options) => {
    try {
      const res = await fetch(`${BASE_URL}${endpoint}`, options);
      if (!res.ok) throw new Error(await res.text() || "Server error");
      return await res.json();
    } catch (e) { throw e; }
  };

  const scan = async () => {
    setLoading(true); setResult(null);
    try {
      let data;
      if (activeTab === "email") {
        if (!inputs.email) { alert(t(lang, "enter_email_content")); setLoading(false); return; }
        data = await sendRequest("/predict-email", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: inputs.email }) });
        setResult({ type: "Email", ...data });
      } else if (activeTab === "sms") {
        if (!inputs.sms) { alert(t(lang, "enter_sms_content")); setLoading(false); return; }
        data = await sendRequest("/predict-sms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sms: inputs.sms }) });
        setResult({ type: "SMS", ...data });
      } else if (activeTab === "url") {
        if (!inputs.url) { alert(t(lang, "enter_url")); setLoading(false); return; }
        data = await sendRequest("/predict-url", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: inputs.url }) });
        setResult({ type: "URL", ...data });
      } else if (activeTab === "file") {
        if (!inputs.file) { alert(t(lang, "upload_file")); setLoading(false); return; }
        const fd = new FormData(); fd.append("file", inputs.file);
        data = await sendRequest("/predict-file", { method: "POST", body: fd });
        setResult({ type: "File", ...data });
      }
    } catch (e) { alert("Error: " + e.message); }
    setLoading(false);
  };

  const isSafe = result?.prediction?.toLowerCase().includes("safe") || result?.prediction?.toLowerCase().includes("ham") || result?.prediction?.toLowerCase().includes("legitimate");

  const TABS = [
    { id: "email", label: "📧 Email", placeholder: t(lang, "paste_email"), isTextarea: true, key: "email" },
    { id: "sms", label: "📱 SMS", placeholder: t(lang, "paste_sms"), isTextarea: true, key: "sms" },
    { id: "url", label: "🌐 URL", placeholder: "https://example.com", isTextarea: false, key: "url" },
    { id: "file", label: "📁 File", placeholder: null, isTextarea: false, key: "file", isFile: true },
  ];

  const activeTabData = TABS.find(t_ => t_.id === activeTab);

  return (
    <div style={{ paddingTop: 64, minHeight: "100vh" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "32px 24px" }}>

        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", fontWeight: 700, marginBottom: 4 }}>
            {t(lang, "dashboard_title")}
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontFamily: "var(--font-mono)" }}>
            {t(lang, "dashboard_subtitle")}
          </p>
        </div>

        {/* KPI Row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
          {[
            { label: t(lang, "threats_blocked"), value: "684", icon: "🛡", color: "var(--accent-blue)", change: "+12%" },
            { label: t(lang, "phishing_attempts"), value: "241", icon: "🎣", color: "var(--accent-red)", change: "+8%" },
            { label: t(lang, "malware_detected"), value: "63", icon: "🦠", color: "var(--accent-orange)", change: "-3%" },
            { label: t(lang, "safe_scans"), value: "2,847", icon: "✅", color: "var(--accent-green)", change: "+5%" },
          ].map((kpi, i) => (
            <div className="cyber-card" key={i} style={{ padding: "20px 24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontFamily: "var(--font-display)", letterSpacing: "0.05em", marginBottom: 8 }}>
                    {kpi.label.toUpperCase()}
                  </div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", fontWeight: 900, color: kpi.color }}>
                    {kpi.value}
                  </div>
                </div>
                <div style={{ fontSize: "1.6rem" }}>{kpi.icon}</div>
              </div>
              <div style={{ marginTop: 10, fontSize: "0.72rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                <span style={{ color: kpi.change.startsWith("+") ? "var(--accent-green)" : "var(--accent-red)" }}>{kpi.change}</span> {t(lang, "vs_yesterday")}
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 28 }}>
          <div className="cyber-card">
            <div style={{ marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "0.78rem", color: "var(--text-secondary)", letterSpacing: "0.08em" }}>
                {t(lang, "threat_activity")}
              </h3>
              <div className="badge badge-danger" style={{ fontSize: "0.62rem" }}>
                <span style={{ animation: "blink 1.5s infinite" }}>●</span> LIVE
              </div>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,136,255,0.1)" />
                <XAxis dataKey="time" tick={{ fill: "#7ba7c9", fontSize: 11, fontFamily: "Share Tech Mono" }} />
                <YAxis tick={{ fill: "#7ba7c9", fontSize: 11, fontFamily: "Share Tech Mono" }} />
                <Tooltip contentStyle={{ background: "#0d1f3c", border: "1px solid #1a3a5c", borderRadius: 6, fontFamily: "Share Tech Mono", fontSize: 12 }} />
                <Legend />
                <Line type="monotone" dataKey="phishing" stroke="#0088ff" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="malware" stroke="#ff3355" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="smishing" stroke="#00ffcc" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="cyber-card">
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "0.78rem", color: "var(--text-secondary)", letterSpacing: "0.08em", marginBottom: 20 }}>
              {t(lang, "threat_distribution")}
            </h3>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "#0d1f3c", border: "1px solid #1a3a5c", borderRadius: 6, fontFamily: "Share Tech Mono", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 12 }}>
              {pieData.map((d, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.72rem", color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, background: PIE_COLORS[i], display: "inline-block" }} />
                  {d.name} — {d.value}%
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bar chart */}
        <div className="cyber-card" style={{ marginBottom: 28 }}>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: "0.78rem", color: "var(--text-secondary)", letterSpacing: "0.08em", marginBottom: 20 }}>
            {t(lang, "weekly_scan")}
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,136,255,0.1)" />
              <XAxis dataKey="day" tick={{ fill: "#7ba7c9", fontSize: 11, fontFamily: "Share Tech Mono" }} />
              <YAxis tick={{ fill: "#7ba7c9", fontSize: 11, fontFamily: "Share Tech Mono" }} />
              <Tooltip contentStyle={{ background: "#0d1f3c", border: "1px solid #1a3a5c", borderRadius: 6, fontFamily: "Share Tech Mono", fontSize: 12 }} />
              <Legend />
              <Bar dataKey="blocked" fill="#ff3355" radius={[3, 3, 0, 0]} />
              <Bar dataKey="safe" fill="#0088ff" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Scan tool + alerts */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 28 }}>
          {/* Scan tool */}
          <div className="cyber-card">
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "0.85rem", letterSpacing: "0.08em", marginBottom: 20 }}>
              {t(lang, "threat_scanner")}
            </h3>
            <div style={{ display: "flex", gap: 4, marginBottom: 18, flexWrap: "wrap" }}>
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id); setResult(null); }}
                  style={{
                    padding: "7px 14px", borderRadius: 4, border: "none", cursor: "pointer",
                    fontSize: "0.72rem", fontFamily: "var(--font-display)", letterSpacing: "0.05em",
                    background: activeTab === tab.id ? "linear-gradient(135deg, var(--accent-blue2), var(--accent-blue))" : "var(--bg-secondary)",
                    color: activeTab === tab.id ? "#fff" : "var(--text-secondary)",
                    transition: "all 0.2s",
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTabData?.isFile ? (
              <div style={{ marginBottom: 16 }}>
                <input type="file" onChange={e => updateInput("file", e.target.files[0])}
                  style={{ color: "var(--text-secondary)", fontFamily: "var(--font-mono)", fontSize: "0.85rem", width: "100%" }} />
              </div>
            ) : activeTabData?.isTextarea ? (
              <textarea className="cyber-input" style={{ marginBottom: 16, height: 120 }}
                placeholder={activeTabData.placeholder}
                value={inputs[activeTabData.key]}
                onChange={e => updateInput(activeTabData.key, e.target.value)} />
            ) : (
              <input className="cyber-input" style={{ marginBottom: 16 }}
                placeholder={activeTabData?.placeholder}
                value={inputs[activeTabData?.key] || ""}
                onChange={e => updateInput(activeTabData.key, e.target.value)} />
            )}

            <button className="btn-primary" style={{ width: "100%", padding: 12 }} onClick={scan} disabled={loading}>
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                  <span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block" }} />
                  {t(lang, "analyzing")}
                </span>
              ) : t(lang, "run_scan")}
            </button>

            {result && (
              <div style={{
                marginTop: 16, padding: 16, borderRadius: 6,
                border: `1px solid ${isSafe ? "rgba(0,255,136,0.3)" : "rgba(255,51,85,0.3)"}`,
                background: isSafe ? "rgba(0,255,136,0.05)" : "rgba(255,51,85,0.05)",
                animation: "fadeInUp 0.4s ease",
              }}>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: 8 }}>
                  {result.type} {t(lang, "scan_result")}
                </div>
                <div style={{ fontSize: "1.1rem", fontFamily: "var(--font-display)", fontWeight: 700, color: isSafe ? "var(--accent-green)" : "var(--accent-red)", marginBottom: 4 }}>
                  {isSafe ? t(lang, "safe") : t(lang, "threat_detected")}
                </div>
                <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}>
                  {t(lang, "prediction")}: {result.prediction}
                </div>
                {result.confidence && (
                  <div style={{ marginTop: 10 }}>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginBottom: 4, fontFamily: "var(--font-mono)" }}>
                      {t(lang, "confidence")}: {(result.confidence * 100).toFixed(1)}%
                    </div>
                    <div style={{ height: 6, background: "var(--border)", borderRadius: 3 }}>
                      <div style={{
                        height: "100%", borderRadius: 3,
                        width: `${(result.confidence * 100).toFixed(1)}%`,
                        background: isSafe ? "var(--accent-green)" : "var(--accent-red)",
                        transition: "width 0.8s ease",
                      }} />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Live Alerts */}
          <div className="cyber-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "0.85rem", letterSpacing: "0.08em" }}>
                {t(lang, "live_alerts")}
              </h3>
              <div className="badge badge-danger" style={{ fontSize: "0.62rem" }}>
                <span style={{ animation: "blink 1.5s infinite" }}>●</span> {ALERTS.length} {t(lang, "active")}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {ALERTS.map(a => (
                <div key={a.id} style={{
                  padding: "12px 14px", borderRadius: 6,
                  background: "rgba(0,136,255,0.04)", border: "1px solid var(--border)",
                  borderLeft: `3px solid ${a.type === "CRITICAL" ? "var(--accent-red)" : a.type === "HIGH" ? "var(--accent-orange)" : a.type === "MEDIUM" ? "#ffd700" : "var(--accent-blue)"}`,
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{
                      fontFamily: "var(--font-display)", fontSize: "0.65rem", letterSpacing: "0.08em",
                      color: a.type === "CRITICAL" ? "var(--accent-red)" : a.type === "HIGH" ? "var(--accent-orange)" : a.type === "MEDIUM" ? "#ffd700" : "var(--accent-blue)",
                    }}>
                      {a.icon} {a.type}
                    </span>
                    <span style={{ fontSize: "0.68rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{a.time}</span>
                  </div>
                  <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>{a.msg}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Education CTA */}
        <div style={{
          background: "linear-gradient(135deg, rgba(0,136,255,0.1), rgba(0,212,255,0.05))",
          border: "1px solid var(--border-glow)", borderRadius: 8,
          padding: "24px 32px", display: "flex", alignItems: "center", justifyContent: "space-between",
          flexWrap: "wrap", gap: 16,
        }}>
          <div>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1rem", marginBottom: 6, letterSpacing: "0.05em" }}>
              {t(lang, "boost_knowledge")}
            </h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
              {t(lang, "boost_desc")}
            </p>
          </div>
          <button className="btn-primary" onClick={() => navigate("education")}>
            {t(lang, "start_learning")}
          </button>
        </div>

      </div>
    </div>
  );
}
