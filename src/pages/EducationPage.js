import { useState } from "react";
import { useLang } from "../App";
import { t } from "../i18n";
import PhishingGame from "../components/PhishingGame";
import CyberWatchGame from "../components/CyberWatchGame";

const COURSES = [
  {
    id: 1, icon: "🎣", title: "Phishing Detection Mastery",
    desc: "Learn to identify and neutralize phishing emails using AI-assisted pattern recognition.",
    level: "Beginner", duration: "25 min", xp: 150, badge: "🥇 Phish Hunter",
    lessons: [
      { title: "What is Phishing?", content: "Phishing is a cyberattack technique where attackers impersonate trusted entities to steal sensitive information like passwords and credit card numbers. Attackers craft emails that appear to come from banks, tech companies, or colleagues.", tip: "Always verify the sender's actual email address — not just the display name." },
      { title: "Anatomy of a Phishing Email", content: "A phishing email typically contains: (1) A sense of urgency, (2) Suspicious sender domain, (3) Generic greetings like 'Dear Customer', (4) Requests for sensitive data, (5) Malicious links or attachments.", tip: "Hover over links before clicking — check if the URL matches the claimed sender." },
      { title: "Spear Phishing vs Mass Phishing", content: "Mass phishing targets thousands of random victims with generic messages. Spear phishing is highly targeted, using personal details scraped from social media to craft convincing messages aimed at specific individuals.", tip: "Executives and finance teams are primary targets. Train them first." },
      { title: "Real-World Examples", content: "Notable phishing campaigns include the 2016 DNC hack (spear phishing via Google Docs), the 2020 Twitter hack (social engineering + phishing), and countless banking credential theft operations.", tip: "When in doubt, pick up the phone and verify requests directly." },
    ],
  },
  {
    id: 2, icon: "🌐", title: "Malicious URL Analysis",
    desc: "Understand URL obfuscation techniques and how ML models detect dangerous links.",
    level: "Intermediate", duration: "30 min", xp: 200, badge: "🔗 URL Guardian",
    lessons: [
      { title: "URL Structure Basics", content: "A URL consists of: Protocol (https://), Domain (google.com), Path (/search), Parameters (?q=query). Attackers manipulate each of these components to deceive users.", tip: "Always check the domain — it's the most important part of a URL." },
      { title: "Typosquatting & Lookalikes", content: "Attackers register domains like 'g00gle.com', 'paypa1.com', or 'amazon-support.net' to deceive users. These domains are nearly identical to legitimate ones but redirect to malicious sites.", tip: "Use a password manager — it only autofills on the exact legitimate domain." },
      { title: "URL Shorteners & Redirects", content: "Shortened URLs (bit.ly, tinyurl) hide the true destination. Attackers use redirect chains to evade security filters. Always preview shortened URLs before clicking.", tip: "Use URL expander tools or add '+' to bit.ly links to preview them." },
      { title: "How Our AI Scans URLs", content: "CyberGuard AI analyzes 30+ URL features including: domain age, HTTPS presence, special character count, IP-based URLs, suspicious keywords (login, verify, secure), and blacklist lookups.", tip: "URLs with IP addresses instead of domain names are almost always malicious." },
    ],
  },
  {
    id: 3, icon: "🦠", title: "Malware & Ransomware Defense",
    desc: "Deep dive into malware behavior, ransomware prevention, and incident response.",
    level: "Advanced", duration: "40 min", xp: 300, badge: "🛡 Malware Expert",
    lessons: [
      { title: "Types of Malware", content: "Key malware types: Virus (self-replicating, attaches to files), Worm (spreads across networks), Trojan (disguised as legitimate software), Ransomware (encrypts files, demands payment), Spyware (monitors user activity), Rootkit (hides deep in OS).", tip: "Keep your OS and software updated — patches close the holes malware exploits." },
      { title: "Ransomware Attack Chain", content: "Typical ransomware lifecycle: (1) Initial access via phishing, (2) Lateral movement across network, (3) Data exfiltration, (4) Encryption of files, (5) Ransom demand. The average recovery cost exceeds $4M.", tip: "Maintain offline, encrypted backups — the only guaranteed ransomware defense." },
      { title: "File Analysis Techniques", content: "CyberGuard AI analyzes files using: static analysis (file structure, strings, entropy), dynamic analysis (sandbox behavior), and signature matching. Entropy analysis detects encrypted/packed payloads.", tip: "Never open unsolicited file attachments, even from known contacts whose accounts may be compromised." },
      { title: "Incident Response Steps", content: "If malware is detected: (1) Isolate the infected system immediately, (2) Preserve logs and evidence, (3) Identify patient zero and attack vector, (4) Remediate and patch, (5) Restore from clean backups, (6) Post-incident review.", tip: "Speed matters — every minute of delayed isolation allows further spread." },
    ],
  },
  {
    id: 4, icon: "📱", title: "SMS Smishing & Social Engineering",
    desc: "Recognize SMS-based attacks and social engineering manipulation tactics.",
    level: "Beginner", duration: "20 min", xp: 120, badge: "📵 Smish Shield",
    lessons: [
      { title: "What is Smishing?", content: "Smishing (SMS phishing) uses text messages to trick victims into revealing credentials, clicking malicious links, or downloading malware. Attackers often impersonate banks, delivery companies, or government agencies.", tip: "Your bank will never ask for your PIN or full password via SMS." },
      { title: "Common Smishing Tactics", content: "Common lures include: 'Your package is delayed — click here', 'Unusual activity on your account', 'You've won a prize', 'Verify your identity immediately'. These create urgency to override rational thinking.", tip: "Go directly to the official website/app instead of clicking SMS links." },
      { title: "Social Engineering Psychology", content: "Attackers exploit psychological principles: Authority (impersonating officials), Urgency (time pressure), Fear (account suspension), Greed (prize offers), and Trust (familiar company names). Understanding these helps you pause and verify.", tip: "Strong emotions are a red flag — hackers design attacks to make you act fast without thinking." },
      { title: "Protecting Your Organization", content: "Best practices: Implement SMS filtering, train employees with simulated smishing tests, use multi-factor authentication, maintain an incident reporting channel, and regularly update security policies.", tip: "Security awareness training reduces successful phishing/smishing by over 70%." },
    ],
  },
];

const TIPS = [
  { icon: "🔑", title: "Use Strong, Unique Passwords", desc: "Use a password manager. Never reuse passwords across sites." },
  { icon: "📲", title: "Enable Multi-Factor Authentication", desc: "MFA blocks 99.9% of automated credential-stuffing attacks." },
  { icon: "🔄", title: "Keep Software Updated", desc: "Most breaches exploit known vulnerabilities with available patches." },
  { icon: "🌐", title: "Use a VPN on Public WiFi", desc: "Public networks are prime targets for man-in-the-middle attacks." },
  { icon: "💾", title: "Backup Your Data Regularly", desc: "The 3-2-1 rule: 3 copies, 2 different media, 1 offsite." },
  { icon: "🕵", title: "Monitor Your Digital Footprint", desc: "Check haveibeenpwned.com regularly for credential exposures." },
];

const LEVEL_COLORS = { Beginner: "var(--accent-green)", Intermediate: "var(--accent-orange)", Advanced: "var(--accent-red)" };

export default function EducationPage({ navigate }) {
  const { lang } = useLang();
  const [activeCourse, setActiveCourse] = useState(null);
  const [activeLesson, setActiveLesson] = useState(0);
  const [completed, setCompleted] = useState({});
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [quizCorrect, setQuizCorrect] = useState(null);
  const [tab, setTab] = useState("courses");

  const completedCount = Object.values(completed).filter(Boolean).length;
  const totalXP = COURSES.filter(c => completed[c.id]).reduce((s, c) => s + c.xp, 0);

  const startCourse = (c) => { setActiveCourse(c); setActiveLesson(0); setQuizAnswered(false); setQuizCorrect(null); };

  const finishCourse = () => {
    setCompleted(p => ({ ...p, [activeCourse.id]: true }));
    setActiveCourse(null);
  };

  if (activeCourse) {
    const lesson = activeCourse.lessons[activeLesson];
    const isLast = activeLesson === activeCourse.lessons.length - 1;

    return (
      <div style={{ paddingTop: 80, minHeight: "100vh" }}>
        <div style={{ maxWidth: 860, margin: "0 auto", padding: "32px 24px" }}>
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 32 }}>
            <button onClick={() => setActiveCourse(null)} className="btn-outline" style={{ padding: "8px 16px", fontSize: "0.7rem" }}>
              {t(lang, "previous").replace("← ", "")}
            </button>
            <div>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", fontWeight: 700 }}>
                {activeCourse.icon} {activeCourse.title}
              </h2>
              <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", fontFamily: "var(--font-mono)" }}>
                {t(lang, "round")} {activeLesson + 1} {t(lang, "of")} {activeCourse.lessons.length}
              </p>
            </div>
          </div>

          {/* Progress bar */}
          <div style={{ height: 4, background: "var(--border)", borderRadius: 2, marginBottom: 32 }}>
            <div style={{
              height: "100%", borderRadius: 2,
              width: `${((activeLesson + 1) / activeCourse.lessons.length) * 100}%`,
              background: "linear-gradient(90deg, var(--accent-blue2), var(--accent-blue))",
              transition: "width 0.4s ease",
            }} />
          </div>

          {/* Lesson card */}
          <div className="cyber-card" style={{ padding: 40, marginBottom: 20, animation: "fadeInUp 0.4s ease" }}>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1rem", color: "var(--accent-blue)", marginBottom: 20, letterSpacing: "0.05em" }}>
              {lesson.title}
            </h3>
            <p style={{ fontSize: "0.95rem", color: "var(--text-secondary)", lineHeight: 1.8, marginBottom: 24 }}>
              {lesson.content}
            </p>
            <div style={{
              background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.2)",
              borderRadius: 6, padding: "14px 18px", display: "flex", gap: 12, alignItems: "flex-start",
            }}>
              <span style={{ fontSize: "1.2rem" }}>💡</span>
              <div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "0.68rem", color: "var(--accent-blue)", marginBottom: 4, letterSpacing: "0.1em" }}>
                  {t(lang, "pro_tip")}
                </div>
                <p style={{ fontSize: "0.85rem", color: "var(--text-primary)", lineHeight: 1.6 }}>{lesson.tip}</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div style={{ display: "flex", gap: 12, justifyContent: "space-between" }}>
            <button
              className="btn-outline"
              style={{ opacity: activeLesson === 0 ? 0.3 : 1 }}
              onClick={() => activeLesson > 0 && setActiveLesson(p => p - 1)}
            >
              {t(lang, "previous")}
            </button>
            {isLast ? (
              <button className="btn-primary" style={{ padding: "12px 32px" }} onClick={finishCourse}>
                {t(lang, "complete_course")} — +{activeCourse.xp} XP
              </button>
            ) : (
              <button className="btn-primary" onClick={() => setActiveLesson(p => p + 1)}>
                {t(lang, "next_lesson")}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: 80, minHeight: "100vh" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32, flexWrap: "wrap", gap: 16 }}>
          <div>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", fontWeight: 700, marginBottom: 4 }}>
              {t(lang, "education_title")}
            </h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontFamily: "var(--font-mono)" }}>
              {t(lang, "education_subtitle")}
            </p>
          </div>
          {/* XP tracker */}
          <div className="cyber-card" style={{ padding: "16px 24px", display: "flex", gap: 24, alignItems: "center" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 900, color: "var(--accent-blue)" }}>{totalXP}</div>
              <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", fontFamily: "var(--font-display)", letterSpacing: "0.08em" }}>{t(lang, "total_xp")}</div>
            </div>
            <div style={{ width: 1, height: 40, background: "var(--border)" }} />
            <div style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 900, color: "var(--accent-cyan)" }}>{completedCount}/{COURSES.length}</div>
              <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", fontFamily: "var(--font-display)", letterSpacing: "0.08em" }}>{t(lang, "completed")}</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 28 }}>
          {[{ id: "courses", label_key: "courses" }, { id: "tips", label_key: "quick_tips" }, { id: "badges", label_key: "my_badges" }, { id: "game", label_key: "phishing_game_title" }, { id: "cyberwatch", label_key: "cyberwatch_title" }].map(tab_ => (
            <button
              key={tab_.id}
              onClick={() => setTab(tab_.id)}
              style={{
                padding: "9px 20px", borderRadius: 4, border: "none", cursor: "pointer",
                fontSize: "0.78rem", fontFamily: "var(--font-display)", letterSpacing: "0.05em",
                background: tab === tab_.id ? "linear-gradient(135deg, var(--accent-blue2), var(--accent-blue))" : "var(--bg-card)",
                color: tab === tab_.id ? "#fff" : "var(--text-secondary)",
                transition: "all 0.2s",
              }}
            >
              {t(lang, tab_.label_key)}
            </button>
          ))}
        </div>

        {/* Courses tab */}
        {tab === "courses" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
            {COURSES.map((course, i) => (
              <div
                className="cyber-card"
                key={course.id}
                style={{
                  cursor: "pointer",
                  borderColor: completed[course.id] ? "rgba(0,255,136,0.3)" : "var(--border)",
                  animationDelay: `${i * 0.1}s`,
                  position: "relative",
                }}
              >
                {completed[course.id] && (
                  <div style={{
                    position: "absolute", top: 16, right: 16,
                    background: "rgba(0,255,136,0.1)", border: "1px solid rgba(0,255,136,0.3)",
                    borderRadius: 12, padding: "2px 10px", fontSize: "0.65rem",
                    fontFamily: "var(--font-display)", color: "var(--accent-green)",
                  }}>{t(lang, "completed")}</div>
                )}
                <div style={{ fontSize: "2.5rem", marginBottom: 14 }}>{course.icon}</div>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "0.85rem", color: "var(--text-primary)", letterSpacing: "0.04em", marginBottom: 10 }}>
                  {course.title}
                </h3>
                <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 18 }}>
                  {course.desc}
                </p>
                <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
                  <span className="badge" style={{ background: `rgba(${LEVEL_COLORS[course.level] === "var(--accent-green)" ? "0,255,136" : LEVEL_COLORS[course.level] === "var(--accent-orange)" ? "255,140,0" : "255,51,85"},0.1)`, color: LEVEL_COLORS[course.level], border: `1px solid ${LEVEL_COLORS[course.level]}40`, fontSize: "0.62rem" }}>
                    {course.level}
                  </span>
                  <span className="badge badge-info" style={{ fontSize: "0.62rem" }}>⏱ {course.duration}</span>
                  <span className="badge" style={{ background: "rgba(0,212,255,0.1)", color: "var(--accent-blue)", border: "1px solid rgba(0,212,255,0.3)", fontSize: "0.62rem" }}>+{course.xp} XP</span>
                </div>
                <div style={{ marginBottom: 16, padding: "8px 12px", background: "rgba(0,136,255,0.05)", borderRadius: 4, fontSize: "0.75rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                  Earn: {course.badge}
                </div>
                <button
                  className={completed[course.id] ? "btn-outline" : "btn-primary"}
                  style={{ width: "100%", padding: 10, fontSize: "0.72rem" }}
                  onClick={() => startCourse(course)}
                >
                  {completed[course.id] ? t(lang, "review_course") : t(lang, "start_course")}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Tips tab */}
        {tab === "tips" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
            {TIPS.map((tip, i) => (
              <div className="cyber-card" key={i} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                <div style={{ fontSize: "2rem", flexShrink: 0 }}>{tip.icon}</div>
                <div>
                  <h4 style={{ fontFamily: "var(--font-display)", fontSize: "0.78rem", color: "var(--accent-blue)", letterSpacing: "0.05em", marginBottom: 8 }}>
                    {tip.title}
                  </h4>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>{tip.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}


        {/* Phishing Game tab */}
        {tab === "game" && (
          <PhishingGame lang={lang} />
        )}

        {/* CyberWatch Agent Terminal tab */}
        {tab === "cyberwatch" && (
          <div style={{ animation: "fadeInUp 0.4s ease" }}>
            <div style={{ marginBottom: 20 }}>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1rem", fontWeight: 700, color: "var(--accent-green)", letterSpacing: "0.08em", marginBottom: 6 }}>
                🕵 CYBERWATCH AGENT TERMINAL
              </h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.82rem", fontFamily: "var(--font-mono)" }}>
                8 live threat scenarios · Phishing · Ransomware · Smishing · URL Attacks · Timer-based · Streak bonuses
              </p>
            </div>
            <CyberWatchGame lang={lang} />
          </div>
        )}
        {/* Badges tab */}
        {tab === "badges" && (
          <div>
            {completedCount === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 24px" }}>
                <div style={{ fontSize: "4rem", marginBottom: 16 }}>🏆</div>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1rem", color: "var(--text-secondary)", marginBottom: 12 }}>
                  {t(lang, "no_badges")}
                </h3>
                <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: 24 }}>
                  {t(lang, "no_badges_desc")}
                </p>
                <button className="btn-primary" onClick={() => setTab("courses")}>
                  {t(lang, "start_learning")}
                </button>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
                {COURSES.filter(c => completed[c.id]).map(c => (
                  <div className="cyber-card" key={c.id} style={{ textAlign: "center", padding: 32, borderColor: "rgba(0,255,136,0.3)" }}>
                    <div style={{ fontSize: "3rem", marginBottom: 12 }}>{c.icon}</div>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", marginBottom: 8 }}>{c.badge}</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{c.title}</div>
                    <div style={{ marginTop: 10, fontFamily: "var(--font-display)", fontSize: "0.85rem", color: "var(--accent-blue)" }}>+{c.xp} XP</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
