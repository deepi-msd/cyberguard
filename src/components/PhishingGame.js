import { useState } from "react";
import { t } from "../i18n";

// =============================================
// PHISHING QUIZ DATA — Real vs Fake scenarios
// =============================================
const QUESTIONS = [
  {
    id: 1,
    type: "email",
    label: "📧 Email",
    content: {
      from: "security@paypa1.com",
      subject: "⚠️ Urgent: Your account has been suspended",
      body: "Dear Valued Customer,\n\nWe have detected suspicious activity on your PayPal account. Your account access has been temporarily suspended.\n\nPlease click the link below immediately to verify your identity:\nhttp://paypa1-secure.verify-account.net/login\n\nFailure to verify within 24 hours will result in permanent account closure.\n\nPayPal Security Team",
    },
    answer: "phishing",
    explanation: "Red flags: 'paypa1.com' (digit '1' instead of 'l'), fake domain 'paypa1-secure.verify-account.net', extreme urgency, threat of account closure. Legitimate PayPal uses 'paypal.com' only.",
    clues: ["Sender domain: paypa1.com ❌", "Suspicious link domain ❌", "Extreme urgency tactic ❌"],
    difficulty: "easy",
    xp: 10,
  },
  {
    id: 2,
    type: "url",
    label: "🌐 URL",
    content: {
      url: "https://www.google.com/gmail/about/",
      context: "You received this link from a friend saying 'Check out this Gmail feature!'",
    },
    answer: "real",
    explanation: "This is a legitimate Google URL. It uses HTTPS, the domain is 'google.com', the path '/gmail/about/' is a real Google page. Always verify the base domain — here it's google.com, which is authentic.",
    clues: ["Domain: google.com ✅", "HTTPS used ✅", "Trusted sender ✅"],
    difficulty: "easy",
    xp: 10,
  },
  {
    id: 3,
    type: "email",
    label: "📧 Email",
    content: {
      from: "noreply@amazon-security-center.com",
      subject: "Your Amazon order #408-3921847 has been flagged",
      body: "Hello,\n\nYour recent order has been flagged for verification due to an unusual payment method.\n\nOrder #408-3921847 — iPhone 15 Pro Max ($1,299)\n\nIf you did NOT place this order, click here to cancel:\nhttps://amazon-security-center.com/cancel?token=xK92mP\n\nIf you do not respond within 2 hours, the order will be processed and charged to your account.\n\nAmazon Customer Protection",
    },
    answer: "phishing",
    explanation: "Red flags: Sender is 'amazon-security-center.com', NOT 'amazon.com'. Amazon always uses @amazon.com addresses. The link goes to a fake domain. The fake high-value order creates panic to make you act without thinking.",
    clues: ["Sender: amazon-security-center.com ❌", "Not amazon.com ❌", "Fake order creates panic ❌", "2-hour deadline pressure ❌"],
    difficulty: "medium",
    xp: 20,
  },
  {
    id: 4,
    type: "url",
    label: "🌐 URL",
    content: {
      url: "http://192.168.1.105/login/bank/verify.php?redirect=stolen",
      context: "You received this link in an SMS claiming to be from your bank.",
    },
    answer: "phishing",
    explanation: "Critical red flags: URL uses a raw IP address (192.168.1.105) instead of a domain — legitimate banks NEVER use IP addresses. Uses HTTP (not HTTPS). Suspicious path '/bank/verify.php' and parameter 'redirect=stolen' reveal malicious intent.",
    clues: ["IP address instead of domain ❌", "HTTP not HTTPS ❌", "Suspicious path parameters ❌"],
    difficulty: "medium",
    xp: 20,
  },
  {
    id: 5,
    type: "email",
    label: "📧 Email",
    content: {
      from: "billing@netflix.com",
      subject: "Your Netflix membership — payment update needed",
      body: "Hi there,\n\nWe're having some trouble with your current billing information and we'll try again, but in the meantime you may want to update your payment details.\n\nUpdate your payment info\nhttps://www.netflix.com/YourAccount\n\nThe Netflix Team",
    },
    answer: "real",
    explanation: "This matches Netflix's actual billing email format. The sender is '@netflix.com', the link goes to 'netflix.com/YourAccount' (legitimate). Netflix does send these emails — but always verify by going directly to netflix.com rather than clicking the link.",
    clues: ["Sender: netflix.com ✅", "Link: netflix.com ✅", "No extreme urgency ✅", "Matches real Netflix format ✅"],
    difficulty: "hard",
    xp: 30,
  },
  {
    id: 6,
    type: "sms",
    label: "📱 SMS",
    content: {
      from: "HDFC-Bank",
      body: "HDFC Bank: Your a/c XX4521 debited Rs.15,000 on 22-Mar. If not done by you, call 1800-XXX-XXXX or visit hdfcbank.com",
    },
    answer: "real",
    explanation: "This is a legitimate bank SMS format. It shows partial account number (not full), references a specific transaction, provides the official bank website (hdfcbank.com), and does NOT ask you to click any link or share OTP/password.",
    clues: ["Partial account number only ✅", "No suspicious link ✅", "Official website reference ✅", "No OTP/password request ✅"],
    difficulty: "hard",
    xp: 30,
  },
  {
    id: 7,
    type: "email",
    label: "📧 Email",
    content: {
      from: "hr-noreply@company-hr-portal.info",
      subject: "ACTION REQUIRED: Update your salary details for this month's payroll",
      body: "Dear Employee,\n\nDue to a system migration, all employees must re-enter their banking details to ensure this month's salary is processed correctly.\n\nPlease complete this form immediately:\nhttps://company-hr-portal.info/payroll-update\n\nDeadline: TODAY 5:00 PM\n\nHR Department",
    },
    answer: "phishing",
    explanation: "This is a classic Business Email Compromise (BEC) attack. Red flags: Generic 'Dear Employee', unusual '.info' domain instead of your company's official domain, request for banking details via email (HR never does this), artificial 'TODAY' deadline. Always verify payroll changes directly with HR.",
    clues: ["Generic '.info' domain ❌", "Requests banking details ❌", "Same-day deadline ❌", "HR never asks banking details via email ❌"],
    difficulty: "hard",
    xp: 30,
  },
  {
    id: 8,
    type: "url",
    label: "🌐 URL",
    content: {
      url: "https://microsoftonline.com.secure-login-verify.ru/office365",
      context: "Your colleague forwarded this link saying 'You need to re-authenticate your Office 365 account.'",
    },
    answer: "phishing",
    explanation: "This is a sophisticated URL spoofing attack. Although 'microsoftonline.com' appears at the start, the ACTUAL domain is 'secure-login-verify.ru' (a Russian domain). The real Microsoft domain would be 'microsoftonline.com' with nothing after it before the path. Attackers exploit the fact that people read left-to-right and stop scanning the URL.",
    clues: ["Real domain: secure-login-verify.ru ❌", "Subdomain trick to fake Microsoft ❌", ".ru = Russian domain ❌", "Colleague's account may be compromised ❌"],
    difficulty: "expert",
    xp: 50,
  },
  {
    id: 9,
    type: "sms",
    label: "📱 SMS",
    content: {
      from: "+1-855-000-1234",
      body: "ALERT: Package delivery failed. Reschedule delivery at: http://bit.ly/3xKp92m to avoid return fees.",
    },
    answer: "phishing",
    explanation: "Classic delivery smishing attack. Red flags: You must have been expecting a package for this to be relevant (social engineering). The URL is shortened with bit.ly to hide the real destination. Legitimate delivery companies (FedEx, UPS, DHL) use their own official domains, never bit.ly links.",
    clues: ["Shortened URL hides destination ❌", "Unknown sender number ❌", "Delivery companies use official domains ❌", "Creates urgency about 'return fees' ❌"],
    difficulty: "medium",
    xp: 20,
  },
  {
    id: 10,
    type: "email",
    label: "📧 Email",
    content: {
      from: "security-alert@accounts.google.com",
      subject: "New sign-in to your Google Account",
      body: "Hi [User],\n\nA new sign-in was detected.\nDevice: Windows PC\nLocation: Mumbai, India\nTime: March 22, 2026, 10:45 AM IST\n\nIf this was you, no action needed.\nIf not, secure your account at:\nhttps://myaccount.google.com/security\n\nThe Google Team",
    },
    answer: "real",
    explanation: "This matches Google's real security alert format. Sender is '@accounts.google.com' (a legitimate Google subdomain). The link goes to 'myaccount.google.com'. It does NOT panic you — says 'no action needed' if it was you. Always verify by going to myaccount.google.com directly.",
    clues: ["Sender: accounts.google.com ✅", "Link: myaccount.google.com ✅", "Calm tone, no panic ✅", "Matches Google's real alert format ✅"],
    difficulty: "expert",
    xp: 50,
  },
];

const LEVELS = [
  { min: 0, max: 59, label_key: "level_rookie", color: "#00ff88", icon: "🟢" },
  { min: 60, max: 119, label_key: "level_analyst", color: "#00d4ff", icon: "🔵" },
  { min: 120, max: 199, label_key: "level_expert", color: "#ff9900", icon: "🟠" },
  { min: 200, max: Infinity, label_key: "level_elite", color: "#ff3355", icon: "🔴" },
];

function getLevel(score) {
  return LEVELS.find(l => score >= l.min && score <= l.max) || LEVELS[0];
}

const DIFFICULTY_COLORS = {
  easy: "var(--accent-green)",
  medium: "var(--accent-orange)",
  hard: "#ff9900",
  expert: "var(--accent-red)",
};

export default function PhishingGame({ lang = "en", onXPEarned }) {
  const [gameState, setGameState] = useState("intro"); // intro | playing | result | final
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [shuffledQ] = useState(() => [...QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 7));

  const question = shuffledQ[currentQ];
  const level = getLevel(score);
  const totalQ = shuffledQ.length;

  const handleAnswer = (choice) => {
    if (answered !== null) return;
    const correct = choice === question.answer;
    const earned = correct ? question.xp : 0;
    setAnswered(choice);
    setShowExplanation(true);
    setScore(s => s + earned);
    setAnswers(a => [...a, { correct, xp: earned, id: question.id }]);
  };

  const nextQuestion = () => {
    if (currentQ + 1 >= totalQ) {
      setGameState("final");
      if (onXPEarned) onXPEarned(score);
    } else {
      setCurrentQ(q => q + 1);
      setAnswered(null);
      setShowExplanation(false);
      setGameState("playing");
    }
  };

  const restartGame = () => {
    setGameState("intro");
    setCurrentQ(0);
    setScore(0);
    setAnswered(null);
    setShowExplanation(false);
    setAnswers([]);
  };

  const correctCount = answers.filter(a => a.correct).length;
  const accuracy = totalQ > 0 ? Math.round((correctCount / totalQ) * 100) : 0;

  // --- INTRO SCREEN ---
  if (gameState === "intro") {
    return (
      <div className="cyber-card" style={{ padding: 40, textAlign: "center", animation: "fadeInUp 0.4s ease" }}>
        <div style={{ fontSize: "4rem", marginBottom: 16 }}>🎮</div>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", letterSpacing: "0.08em", marginBottom: 12, color: "var(--accent-blue)" }}>
          {t(lang, "phishing_game_title")}
        </h2>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", lineHeight: 1.7, marginBottom: 28, maxWidth: 500, margin: "0 auto 28px" }}>
          {t(lang, "phishing_game_desc")}
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 32, maxWidth: 480, margin: "0 auto 32px" }}>
          {[
            { icon: "❓", label: `${totalQ} Questions` },
            { icon: "⚡", label: "Up to 270 XP" },
            { icon: "🏅", label: "4 Rank Levels" },
          ].map((s, i) => (
            <div key={i} style={{ padding: "14px 10px", background: "rgba(0,136,255,0.06)", border: "1px solid var(--border)", borderRadius: 8 }}>
              <div style={{ fontSize: "1.5rem", marginBottom: 6 }}>{s.icon}</div>
              <div style={{ fontSize: "0.72rem", fontFamily: "var(--font-display)", color: "var(--text-secondary)", letterSpacing: "0.05em" }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 32, flexWrap: "wrap" }}>
          {LEVELS.map(l => (
            <div key={l.label_key} style={{
              padding: "6px 14px", borderRadius: 20, fontSize: "0.72rem",
              background: `${l.color}15`, border: `1px solid ${l.color}40`,
              color: l.color, fontFamily: "var(--font-display)", letterSpacing: "0.05em"
            }}>
              {l.icon} {t(lang, l.label_key)}
            </div>
          ))}
        </div>

        <button className="btn-primary" style={{ padding: "14px 40px", fontSize: "0.85rem", letterSpacing: "0.1em" }}
          onClick={() => setGameState("playing")}>
          {t(lang, "start_game")} ⚡
        </button>
      </div>
    );
  }

  // --- FINAL SCREEN ---
  if (gameState === "final") {
    const finalLevel = getLevel(score);
    return (
      <div className="cyber-card" style={{ padding: 40, textAlign: "center", animation: "fadeInUp 0.4s ease" }}>
        <div style={{ fontSize: "3rem", marginBottom: 8 }}>🏆</div>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", letterSpacing: "0.08em", marginBottom: 24, color: "var(--accent-blue)" }}>
          {t(lang, "game_over")}
        </h2>

        <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", padding: "24px 40px", background: `${finalLevel.color}10`, border: `2px solid ${finalLevel.color}40`, borderRadius: 12, marginBottom: 28 }}>
          <div style={{ fontSize: "2.5rem", marginBottom: 8 }}>{finalLevel.icon}</div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", fontWeight: 900, color: finalLevel.color }}>{score} XP</div>
          <div style={{ color: finalLevel.color, fontSize: "0.9rem", fontFamily: "var(--font-display)", letterSpacing: "0.08em", marginTop: 4 }}>
            {t(lang, finalLevel.label_key)}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 32, maxWidth: 420, margin: "0 auto 32px" }}>
          {[
            { label: t(lang, "final_score"), value: score, color: "var(--accent-blue)" },
            { label: "Correct", value: `${correctCount}/${totalQ}`, color: "var(--accent-green)" },
            { label: "Accuracy", value: `${accuracy}%`, color: "var(--accent-cyan)" },
          ].map((s, i) => (
            <div key={i} style={{ padding: "16px 8px", background: "rgba(0,136,255,0.06)", border: "1px solid var(--border)", borderRadius: 8 }}>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", fontWeight: 900, color: s.color, marginBottom: 4 }}>{s.value}</div>
              <div style={{ fontSize: "0.68rem", color: "var(--text-muted)", fontFamily: "var(--font-display)", letterSpacing: "0.05em" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Per-question review */}
        <div style={{ marginBottom: 28, textAlign: "left" }}>
          <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontFamily: "var(--font-display)", letterSpacing: "0.08em", marginBottom: 12 }}>ROUND SUMMARY</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {answers.map((a, i) => (
              <div key={i} style={{
                width: 36, height: 36, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
                background: a.correct ? "rgba(0,255,136,0.1)" : "rgba(255,51,85,0.1)",
                border: `1px solid ${a.correct ? "rgba(0,255,136,0.3)" : "rgba(255,51,85,0.3)"}`,
                fontSize: "1rem", fontWeight: 700,
              }}>
                {a.correct ? "✓" : "✗"}
              </div>
            ))}
          </div>
        </div>

        <button className="btn-primary" style={{ padding: "12px 32px" }} onClick={restartGame}>
          {t(lang, "play_again")}
        </button>
      </div>
    );
  }

  // --- PLAYING SCREEN ---
  const isEmail = question.type === "email";
  const isSMS = question.type === "sms";
  const isURL = question.type === "url";

  return (
    <div style={{ animation: "fadeInUp 0.35s ease" }}>
      {/* Progress + Score bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: "0.75rem", color: "var(--text-muted)", letterSpacing: "0.08em" }}>
          {t(lang, "round")} <span style={{ color: "var(--accent-blue)", fontWeight: 700 }}>{currentQ + 1}</span> {t(lang, "of")} {totalQ}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ padding: "5px 14px", background: "rgba(0,136,255,0.1)", border: "1px solid rgba(0,136,255,0.3)", borderRadius: 20, fontSize: "0.78rem", fontFamily: "var(--font-display)", color: "var(--accent-blue)" }}>
            ⚡ {score} XP
          </div>
          <div style={{ padding: "5px 14px", background: `${DIFFICULTY_COLORS[question.difficulty]}15`, border: `1px solid ${DIFFICULTY_COLORS[question.difficulty]}40`, borderRadius: 20, fontSize: "0.7rem", fontFamily: "var(--font-display)", color: DIFFICULTY_COLORS[question.difficulty], letterSpacing: "0.05em" }}>
            {question.difficulty.toUpperCase()}
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: 4, background: "var(--border)", borderRadius: 2, marginBottom: 20 }}>
        <div style={{ height: "100%", borderRadius: 2, width: `${((currentQ) / totalQ) * 100}%`, background: "linear-gradient(90deg, var(--accent-blue2), var(--accent-blue))", transition: "width 0.4s ease" }} />
      </div>

      {/* Question prompt */}
      <div style={{ marginBottom: 16, fontFamily: "var(--font-display)", fontSize: "0.8rem", color: "var(--text-secondary)", letterSpacing: "0.05em" }}>
        {t(lang, "is_this_safe")}
      </div>

      {/* Content card */}
      <div className="cyber-card" style={{ marginBottom: 20, padding: "24px 28px", borderColor: answered ? (answered === question.answer ? "rgba(0,255,136,0.4)" : "rgba(255,51,85,0.4)") : "var(--border)" }}>
        {/* Badge */}
        <div style={{ marginBottom: 14 }}>
          <span style={{ padding: "4px 12px", background: "rgba(0,136,255,0.1)", border: "1px solid rgba(0,136,255,0.3)", borderRadius: 20, fontSize: "0.68rem", fontFamily: "var(--font-display)", color: "var(--accent-blue)" }}>
            {question.label}
          </span>
        </div>

        {/* Email layout */}
        {isEmail && (
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.82rem" }}>
            <div style={{ marginBottom: 8, padding: "8px 12px", background: "rgba(0,0,0,0.3)", borderRadius: 4 }}>
              <span style={{ color: "var(--text-muted)", fontSize: "0.72rem" }}>FROM: </span>
              <span style={{ color: "var(--accent-cyan)" }}>{question.content.from}</span>
            </div>
            <div style={{ marginBottom: 14, padding: "8px 12px", background: "rgba(0,0,0,0.3)", borderRadius: 4 }}>
              <span style={{ color: "var(--text-muted)", fontSize: "0.72rem" }}>SUBJECT: </span>
              <span style={{ color: "var(--text-primary)", fontWeight: 700 }}>{question.content.subject}</span>
            </div>
            <div style={{ padding: "14px 16px", background: "rgba(0,136,255,0.03)", border: "1px solid var(--border)", borderRadius: 6, whiteSpace: "pre-wrap", lineHeight: 1.7, color: "var(--text-secondary)", fontSize: "0.83rem" }}>
              {question.content.body}
            </div>
          </div>
        )}

        {/* SMS layout */}
        {isSMS && (
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>
            <div style={{ marginBottom: 12, padding: "8px 12px", background: "rgba(0,0,0,0.3)", borderRadius: 4 }}>
              <span style={{ color: "var(--text-muted)", fontSize: "0.72rem" }}>FROM: </span>
              <span style={{ color: "var(--accent-cyan)" }}>{question.content.from}</span>
            </div>
            <div style={{ padding: "14px 16px", background: "rgba(0,212,255,0.04)", border: "1px solid var(--border)", borderRadius: 12, borderTopLeftRadius: 4, lineHeight: 1.7, color: "var(--text-secondary)", maxWidth: "80%" }}>
              {question.content.body}
            </div>
          </div>
        )}

        {/* URL layout */}
        {isURL && (
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>
            <div style={{ marginBottom: 12, color: "var(--text-secondary)", fontSize: "0.82rem", lineHeight: 1.6 }}>
              {question.content.context}
            </div>
            <div style={{ padding: "12px 16px", background: "rgba(0,0,0,0.4)", border: "1px solid var(--border)", borderRadius: 6, wordBreak: "break-all", color: "var(--accent-cyan)", fontSize: "0.88rem" }}>
              🔗 {question.content.url}
            </div>
          </div>
        )}
      </div>

      {/* Answer buttons */}
      {!answered && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <button
            onClick={() => handleAnswer("real")}
            style={{
              padding: "16px 20px", borderRadius: 8, border: "1px solid rgba(0,255,136,0.3)",
              background: "rgba(0,255,136,0.06)", cursor: "pointer", fontFamily: "var(--font-display)",
              fontSize: "0.85rem", letterSpacing: "0.08em", color: "var(--accent-green)",
              transition: "all 0.2s",
            }}
            onMouseEnter={e => e.target.style.background = "rgba(0,255,136,0.15)"}
            onMouseLeave={e => e.target.style.background = "rgba(0,255,136,0.06)"}
          >
            {t(lang, "real")}
          </button>
          <button
            onClick={() => handleAnswer("phishing")}
            style={{
              padding: "16px 20px", borderRadius: 8, border: "1px solid rgba(255,51,85,0.3)",
              background: "rgba(255,51,85,0.06)", cursor: "pointer", fontFamily: "var(--font-display)",
              fontSize: "0.85rem", letterSpacing: "0.08em", color: "var(--accent-red)",
              transition: "all 0.2s",
            }}
            onMouseEnter={e => e.target.style.background = "rgba(255,51,85,0.15)"}
            onMouseLeave={e => e.target.style.background = "rgba(255,51,85,0.06)"}
          >
            {t(lang, "phishing")}
          </button>
        </div>
      )}

      {/* Result + Explanation */}
      {answered && showExplanation && (
        <div style={{ animation: "fadeInUp 0.3s ease" }}>
          <div style={{
            padding: "16px 20px", borderRadius: 8, marginBottom: 16,
            background: answered === question.answer ? "rgba(0,255,136,0.08)" : "rgba(255,51,85,0.08)",
            border: `1px solid ${answered === question.answer ? "rgba(0,255,136,0.3)" : "rgba(255,51,85,0.3)"}`,
          }}>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "1rem", fontWeight: 700, marginBottom: 6, color: answered === question.answer ? "var(--accent-green)" : "var(--accent-red)" }}>
              {answered === question.answer ? t(lang, "correct") : t(lang, "wrong")}
              {answered === question.answer && <span style={{ marginLeft: 8, fontSize: "0.78rem", color: "var(--accent-cyan)" }}>+{question.xp} XP</span>}
            </div>
            <p style={{ fontSize: "0.83rem", color: "var(--text-secondary)", lineHeight: 1.7, marginBottom: 12 }}>
              <strong style={{ color: "var(--accent-blue)" }}>{t(lang, "explanation")}:</strong> {question.explanation}
            </p>
            {/* Clues */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {question.clues.map((clue, i) => (
                <span key={i} style={{
                  padding: "3px 10px", borderRadius: 20, fontSize: "0.68rem",
                  background: clue.includes("✅") ? "rgba(0,255,136,0.1)" : "rgba(255,51,85,0.1)",
                  border: `1px solid ${clue.includes("✅") ? "rgba(0,255,136,0.3)" : "rgba(255,51,85,0.3)"}`,
                  color: clue.includes("✅") ? "var(--accent-green)" : "var(--accent-red)",
                  fontFamily: "var(--font-mono)",
                }}>
                  {clue}
                </span>
              ))}
            </div>
          </div>

          <button className="btn-primary" style={{ width: "100%", padding: 12 }} onClick={nextQuestion}>
            {currentQ + 1 >= totalQ ? `🏆 ${t(lang, "game_over")}` : t(lang, "next_round")}
          </button>
        </div>
      )}
    </div>
  );
}
