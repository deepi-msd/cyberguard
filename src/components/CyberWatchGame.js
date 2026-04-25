import { useEffect, useRef } from "react";

// ── MISSIONS DATA ──────────────────────────────────────────────────
const MISSIONS = [
  {
    type:"phishing", label:"EMAIL THREAT", title:"Executive Impersonation — CEO Fraud",
    context:"PRIORITY ALERT: C-suite impersonation detected in enterprise mail relay.",
    evidence_label:"INTERCEPTED EMAIL",
    evidence:`FROM:    ceo.johnson@acme-corp.net
TO:      finance@acme-corp.com
SUBJECT: Urgent Wire Transfer Required — Confidential

Sarah,

I'm currently in a board meeting and unable to take calls.
I need you to process an urgent wire transfer of $127,500
to a new vendor — NovaTech Solutions LLC.

Account: 4821-0934-2211
Routing: 082736491
Bank:    First National Trust

This is time-sensitive. Do NOT discuss with anyone else.
I'll explain everything after the meeting.

— Robert Johnson, CEO`,
    scan_output:[["SCAN","Sender domain: acme-corp.net (registered 3 days ago)"],["CRITICAL","CEO's real domain is acme-corp.com — this is a lookalike"],["ALERT","Wire transfer + secrecy + urgency = BEC attack signature"],["WARN","No digital signature on email header"]],
    question:"Sarah receives this email. What is the CORRECT response?",
    choices:[["Process the transfer — the CEO's instructions must be followed",false],["Reply to the email asking for more details",false],["Call the CEO directly on his known number to verify",true],["Forward to IT department and continue working",false]],
    good_feedback:"THREAT NEUTRALIZED.\nThis is Business Email Compromise (BEC). The attacker registered acme-corp.net to impersonate acme-corp.com.\nGolden rule: ANY financial request via email must be verified by phone using a KNOWN number — not one provided in the email.",
    bad_feedback:"BREACH DETECTED.\nThis is a Business Email Compromise (BEC) attack. The domain 'acme-corp.net' is a lookalike registered 3 days ago. Replying gives the attacker more time. Always call the real person on a known number to verify wire transfer requests.",
    tip:"Wire transfer requests via email require out-of-band verification — always call on a known number."
  },
  {
    type:"phishing", label:"EMAIL THREAT", title:"Credential Harvesting — Shared Document Lure",
    context:"Spear-phishing via document sharing link detected.",
    evidence_label:"INTERCEPTED EMAIL",
    evidence:`FROM:    notifications@sharepoint-docs.online
TO:      target@company.com
SUBJECT: [Action Required] Shared document awaiting your review

Hi,

A document has been shared with you via SharePoint Online.

  📄 Q4_Financial_Report_CONFIDENTIAL.xlsx

  [OPEN DOCUMENT]
  https://sharepoint-docs.online/view?id=8xK2mP&auth=redirect

Please review and sign by end of day.

Microsoft SharePoint`,
    scan_output:[["DNS","sharepoint-docs.online — NOT microsoft.com"],["ALERT","Real SharePoint domain: sharepoint.com or *.sharepoint.com"],["SCAN","Link redirects through 3 proxy hops"],["WARN","'Confidential' + deadline pressure = social engineering"]],
    question:"You receive this email at work. What is the correct action?",
    choices:[["Click the link — it looks like a legitimate SharePoint notification",false],["Do not click — report to IT and verify via official SharePoint portal",true],["Download the document to check it locally",false],["Reply asking who sent the document",false]],
    good_feedback:"THREAT NEUTRALIZED.\nThe domain 'sharepoint-docs.online' is not Microsoft's domain. Real SharePoint links come from *.sharepoint.com or *.microsoft.com only.\nAlways go directly to the official portal instead of clicking email links.",
    bad_feedback:"BREACH DETECTED.\n'sharepoint-docs.online' is a phishing domain. Clicking would have led to a credential-harvesting page mimicking Microsoft login. Real SharePoint notifications always come from *.sharepoint.com or *.microsoft.com.",
    tip:"Hover over any link before clicking. Verify the base domain — Microsoft links must end in .microsoft.com or .sharepoint.com."
  },
  {
    type:"url", label:"URL ANALYSIS", title:"Homoglyph Attack — Unicode Domain Spoofing",
    context:"URL interception from browser proxy — visual spoofing detected.",
    evidence_label:"INTERCEPTED URL",
    evidence:`Requested URL:
https://www.pаypal.com/signin

Hex inspection:
  п  → U+0440 (Cyrillic small letter er)
  а  → U+0430 (Cyrillic small letter a)

Rendered identically to:
  https://www.paypal.com/signin

Certificate: Valid SSL ✓ (for pаypal.com)
Registrar:   Namecheap (registered yesterday)`,
    scan_output:[["UNICODE","Cyrillic 'а' (U+0430) masquerading as Latin 'a'"],["CRITICAL","Domain is pаypal.com ≠ paypal.com — homoglyph attack"],["SCAN","SSL certificate valid but for the FAKE domain"],["WARN","Registered yesterday — zero trust history"]],
    question:"The URL looks exactly like PayPal. What should you conclude?",
    choices:[["It is safe — it has a valid SSL certificate (HTTPS)",false],["It is a homoglyph attack — Cyrillic characters spoof the domain",true],["It might be a PayPal mirror site — proceed with caution",false],["Run a virus scan on the page before entering credentials",false]],
    good_feedback:"THREAT NEUTRALIZED.\nHomoglyph attacks use visually identical characters from other Unicode blocks. An SSL certificate only proves the domain owns the cert — it does NOT prove the domain is legitimate.\nBrowser password managers won't autofill on fake domains — another protection layer.",
    bad_feedback:"BREACH DETECTED.\nSSL certificates do NOT validate legitimacy — they only encrypt traffic. Attackers easily obtain SSL certs for their fake domains. The Cyrillic 'а' makes this pаypal.com, not paypal.com. Your credentials would have been stolen.",
    tip:"A padlock/HTTPS does NOT mean a site is safe — it just means traffic is encrypted. Always check the full domain carefully."
  },
  {
    type:"smishing", label:"SMS THREAT", title:"Package Delivery Smishing — Credential Theft",
    context:"SMS gateway analysis — smishing payload detected.",
    evidence_label:"INTERCEPTED SMS",
    evidence:`FROM:  FedEx-Delivery
TO:    +91 98XXX XXXXX

FedEx: Your package #FX-8821047 could not
be delivered. A customs fee of ₹199 is
required to release your shipment.

Pay now to avoid return:
http://fedex-india.customs-pay.net/pay

This link expires in 2 hours.`,
    scan_output:[["SCAN","Domain: customs-pay.net — NOT fedex.com"],["ALERT","FedEx official domain is fedex.com ONLY"],["WARN","₹199 micro-payment designed to harvest card details"],["CRITICAL","2-hour expiry creates artificial urgency"]],
    question:"You're expecting a package. This SMS arrives. What do you do?",
    choices:[["Pay the ₹199 — it is a small amount and probably legitimate",false],["Click the link to check if the package tracking number is real",false],["Delete the SMS and check directly on fedex.com using your tracking number",true],["Forward the SMS to friends to warn them",false]],
    good_feedback:"THREAT NEUTRALIZED.\nThis is a classic customs-fee smishing attack. FedEx NEVER asks for customs payments via SMS link. The small ₹199 amount is designed to seem harmless — but the real goal is harvesting your full card details on the fake payment page.",
    bad_feedback:"BREACH DETECTED.\nThis smishing attack uses a fake FedEx domain to harvest payment card details. The small ₹199 fee seems harmless, but entering your card on the fake page hands attackers your full card number, CVV, and billing address.",
    tip:"Always go directly to the delivery company's official app or website. Never pay customs fees through SMS links."
  },
  {
    type:"url", label:"URL ANALYSIS", title:"Subdomain Spoofing — Banking Credential Theft",
    context:"Malicious URL flagged by DNS filtering layer.",
    evidence_label:"INTERCEPTED URL",
    evidence:`Full URL:
https://sbi.com.secure-netbanking-login.xyz/auth

URL Components:
  Protocol:   https://
  Subdomain:  sbi.com
  Domain:     secure-netbanking-login.xyz
  Path:       /auth

Victim reads: "sbi.com..." → assumes State Bank of India
Actual domain: secure-netbanking-login.xyz
SSL Certificate: Valid (Let's Encrypt — auto-issued)`,
    scan_output:[["DNS","Actual domain: secure-netbanking-login.xyz (.xyz TLD)"],["CRITICAL","'sbi.com' is a SUBDOMAIN — the domain is .xyz site"],["SCAN","Let's Encrypt cert — free, auto-issued, not a trust indicator"],["ALERT","Designed to fool left-to-right readers into seeing 'sbi.com'"]],
    question:"A user reads 'sbi.com' in the URL and proceeds. What happened?",
    choices:[["The user is safe — sbi.com appears in the URL confirming it is the bank",false],["The user fell for subdomain spoofing — the real domain is the .xyz site",true],["The URL is safe because it uses HTTPS",false],["The URL needs to be checked on a URL scanner first",false]],
    good_feedback:"THREAT NEUTRALIZED.\nSubdomain spoofing: attackers place 'sbi.com' as a subdomain of their malicious domain. The actual domain — what the server really is — is the last two parts before the path: 'secure-netbanking-login.xyz'. People read left-to-right and stop at the first recognizable name.",
    bad_feedback:"BREACH DETECTED.\nThe user was fooled by subdomain spoofing. 'sbi.com' here is a subdomain (like 'mail' in mail.google.com), not the actual domain. The server belongs to 'secure-netbanking-login.xyz'. All credentials entered went straight to attackers.",
    tip:"To find the real domain: strip the protocol and path, then read backwards. The domain is the last segment before the first slash."
  },
  {
    type:"smishing", label:"SMS THREAT", title:"OTP Bypass — Real-Time 2FA Interception",
    context:"Social engineering call following credential theft — 2FA bypass in progress.",
    evidence_label:"RECONSTRUCTED SCENARIO",
    evidence:`[Attacker has stolen AGENT's Microsoft password from a data breach]

Step 1 — Attacker triggers login at outlook.com
         → Microsoft sends OTP to AGENT's phone

Step 2 — Phone rings. Caller ID: "Microsoft Security"
         Caller: "Hi, this is David from Microsoft Security.
                  We detected unauthorized access to your
                  account. I need to verify your identity.
                  Please read me the 6-digit code you just
                  received on your phone."

Step 3 — OTP code received via SMS:
         "Microsoft account security code: 847291.
          Please share it when asked.
          [Microsoft Security]"`,
    scan_output:[["INTEL","Context: credentials already stolen in prior breach"],["CRITICAL","Real 2FA codes must NEVER be shared with anyone"],["CRITICAL","'Security agent will call' = social engineering setup"],["WARN","Microsoft / IT will NEVER ask for your OTP code"]],
    question:"Someone calls asking for the 6-digit code. What happens if you share it?",
    choices:[["Share it — it is the security team helping you recover access",false],["Read only the first 3 digits as a compromise",false],["Never share OTP codes — hang up and call real IT on a known number",true],["Ask the caller to verify their identity first, then share",false]],
    good_feedback:"THREAT NEUTRALIZED.\nReal-time 2FA bypass: attacker has your password, triggers the OTP, then calls posing as support to extract the code before it expires.\nGolden rule: OTP codes are YOUR secret. No company ever calls to ask for one.",
    bad_feedback:"BREACH DETECTED.\nSharing that OTP grants the attacker full account access. They already have your password — they just needed the code you received. This is a man-in-the-middle attack against 2FA.",
    tip:"OTP codes are YOUR secret. No legitimate company will ever ask for one."
  },
  {
    type:"ransomware", label:"ACTIVE INFECTION", title:"Network Encrypted — Incident Response",
    context:"CRITICAL: Ransomware spreading across the network RIGHT NOW. You have 30 seconds.",
    evidence_label:"RANSOM NOTE",
    evidence:`████████████████████████████████████████████
█                                          █
█    YOUR NETWORK HAS BEEN ENCRYPTED      █
█                                          █
█  847 machines encrypted with AES-256    █
█  + RSA-2048 asymmetric key              █
█                                          █
█  Payment: 12 Bitcoin  (~$430,000)       █
█  Deadline: 72 hours                     █
█  Wallet: bc1q8f...k9a2                  █
█                                          █
█  DO NOT contact law enforcement.        █
█  DO NOT attempt to decrypt yourself.    █
████████████████████████████████████████████`,
    scan_output:[["CRITICAL","RANSOMWARE ACTIVE — SPREADING NOW"],["ALERT","847 endpoints compromised"],["TASK","Identify correct incident response protocol"],["INFO","Offline backups confirmed available (3 days old)"]],
    question:"You are the incident commander. First priority?",
    choices:[["Pay the ransom immediately to minimize downtime",false],["Manually decrypt files from an infected machine",false],["Isolate network, activate IR plan, preserve logs, restore from backups",true],["Reboot all machines to stop the encryption process",false]],
    good_feedback:"THREAT CONTAINED.\nCorrect IR order: (1) Network isolation stops lateral spread.\n(2) Preserve logs for forensics and law enforcement.\n(3) Do NOT pay — only ~65% of payers recover files.\n(4) Restore from offline backups.\n(5) Report to FBI IC3 and CISA.",
    bad_feedback:"BREACH ESCALATED.\nPaying funds criminal operations and doesn't guarantee recovery. Rebooting destroys forensic evidence. Correct order:\nisolate → preserve logs → report → restore from backups → engage a cybersecurity incident response firm.",
    tip:"Regular offline backups are your best defence against ransomware. Test them monthly."
  },
  {
    type:"phishing", label:"EMAIL THREAT", title:"HR Payroll BEC — Banking Detail Theft",
    context:"Business Email Compromise targeting payroll credentials.",
    evidence_label:"INTERCEPTED EMAIL",
    evidence:`FROM:    hr-noreply@company-hr-portal.info
TO:      employee@company.com
SUBJECT: ACTION REQUIRED: Update salary bank details — Payroll Migration

Dear Employee,

Due to a critical system migration, ALL employees must
re-verify their salary bank account details by TODAY.

Please complete the secure form immediately:
https://company-hr-portal.info/payroll-update

⚠ Deadline: TODAY 5:00 PM
⚠ Employees who do not update will miss this month's salary.

HR Department`,
    scan_output:[["DNS","company-hr-portal.info — NOT your company domain"],["CRITICAL","HR NEVER requests banking details via email link"],["ALERT","'.info' TLD commonly used in BEC attacks"],["WARN","'Miss salary' creates maximum emotional urgency"]],
    question:"You receive this email. What do you do?",
    choices:[["Complete the form — missing salary is too risky",false],["Call HR on the official company number to verify",true],["Reply to the email asking if this is real",false],["Update details but use a secondary account just in case",false]],
    good_feedback:"THREAT NEUTRALIZED.\nBEC payroll fraud: attackers impersonate HR to redirect salary to attacker-controlled accounts. The domain 'company-hr-portal.info' is not your company's domain.\nAlways call HR directly on the official number — NEVER reply to suspicious emails.",
    bad_feedback:"BREACH DETECTED.\nThis is a BEC payroll fraud attack. Submitting your banking details on this form would redirect your salary to an attacker-controlled account. The domain is fake; replying gives attackers more time. Verify by calling HR directly.",
    tip:"HR will never ask for banking details via an email link. Always verify payroll changes through official HR channels."
  }
];

const TYPE_COLORS = { phishing:"#4488ff", smishing:"#ffbb00", ransomware:"#ff3355", url:"#00eeff" };
const TYPE_LABELS = { phishing:"⬡ PHISHING", smishing:"⬡ SMISHING", ransomware:"⬡ RANSOMWARE", url:"⬡ URL ATTACK" };
const SCAN_COLORS = {
  SCAN:"#00ff88", ALERT:"#ff3355", CRITICAL:"#ff3355",
  WARN:"#ffbb00", INFO:"#4488ff", DNS:"#00eeff",
  FILE:"#00eeff", TRACE:"#00eeff", UNICODE:"#00eeff",
  INTEL:"#00ff88", NOTE:"#ffbb00", TASK:"#ffbb00"
};
const RANKS = [
  [90, "ELITE AGENT",    "CLEARANCE: ALPHA",  "#00ff88"],
  [70, "SENIOR ANALYST", "CLEARANCE: BETA",   "#00eeff"],
  [50, "FIELD AGENT",    "CLEARANCE: GAMMA",  "#ffbb00"],
  [0,  "CADET",          "CLEARANCE: PENDING","#ff3355"]
];
const TIMER_SECONDS  = 45;
const LIVES_START    = 3;
const POINTS_CORRECT = 10;
const STREAK_BONUS   = 3;
const STREAK_THRESHOLD = 3;

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length-1; i>0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}

export default function CyberWatchGame({ lang = "en" }) {
  const iframeRef = useRef(null);

  // Build the full self-contained HTML game as a blob
  const buildGameHTML = () => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>CyberWatch Agent Terminal</title>
<link href="https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Orbitron:wght@400;700;900&display=swap" rel="stylesheet"/>
<style>
  :root {
    --green:#00ff88;--red:#ff3355;--amber:#ffbb00;--blue:#4488ff;
    --cyan:#00eeff;--white:#e8f0e8;--gray:#445544;--dim:#223322;
    --bg:#030a03;--panel:#060e06;--border:#1a2e1a;
  }
  *{box-sizing:border-box;margin:0;padding:0;}
  body{background:var(--bg);color:var(--white);font-family:'Share Tech Mono',monospace;min-height:100vh;overflow-x:hidden;}
  body::before{content:'';position:fixed;inset:0;background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,255,80,0.015) 2px,rgba(0,255,80,0.015) 4px);pointer-events:none;z-index:9999;}
  @keyframes flicker{0%,100%{opacity:1}92%{opacity:1}93%{opacity:0.92}94%{opacity:1}}
  body{animation:flicker 8s infinite;}
  .screen{display:none;flex-direction:column;min-height:100vh;padding:20px;}
  .screen.active{display:flex;}
  #screen-title{align-items:center;justify-content:center;text-align:center;gap:24px;}
  .ascii-logo{font-size:clamp(6px,1.4vw,13px);color:var(--green);line-height:1.2;white-space:pre;letter-spacing:0;}
  @keyframes pulse-glow{0%,100%{text-shadow:0 0 20px rgba(0,255,136,0.4)}50%{text-shadow:0 0 40px rgba(0,255,136,0.8),0 0 80px rgba(0,255,136,0.3)}}
  .ascii-logo{animation:pulse-glow 3s ease-in-out infinite;}
  .hline{width:100%;max-width:700px;height:1px;background:linear-gradient(90deg,transparent,var(--gray),transparent);margin:4px 0;}
  .title-stats{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-width:600px;width:100%;text-align:left;}
  .title-stat{color:var(--gray);font-size:12px;}
  .title-stat span{color:var(--white);}
  .name-input-wrap{display:flex;flex-direction:column;gap:12px;align-items:center;}
  .agent-label{color:var(--green);font-size:13px;}
  .terminal-input{background:transparent;border:none;border-bottom:1px solid var(--green);color:var(--green);font-family:'Share Tech Mono',monospace;font-size:18px;text-align:center;width:300px;outline:none;caret-color:var(--green);padding:8px 0;}
  .terminal-input::placeholder{color:var(--gray);}
  .btn-primary{background:transparent;border:1px solid var(--green);color:var(--green);font-family:'Orbitron',monospace;font-size:12px;font-weight:700;letter-spacing:3px;padding:12px 32px;cursor:pointer;transition:all 0.2s;text-transform:uppercase;}
  .btn-primary:hover{background:var(--green);color:var(--bg);box-shadow:0 0 20px rgba(0,255,136,0.5);}
  #screen-intro{justify-content:center;align-items:flex-start;max-width:700px;margin:0 auto;gap:6px;}
  .intro-line{color:var(--white);font-size:13px;}
  .intro-line.green{color:var(--green);}
  .intro-line.indent{color:var(--green);padding-left:20px;}
  .intro-btn-wrap{margin-top:24px;}
  #screen-game{max-width:800px;margin:0 auto;gap:0;overflow-y:auto;}
  .game-inner{padding-bottom:40px;}
  .hud{display:flex;align-items:center;gap:20px;padding:10px 0;border-bottom:1px solid var(--border);border-top:1px solid var(--border);flex-wrap:wrap;font-size:13px;margin-bottom:12px;}
  .hud-score{color:var(--green);}
  .hud-lives{display:flex;gap:4px;}
  .life-pip{font-size:14px;}
  .life-pip.alive{color:var(--red);}
  .life-pip.dead{color:var(--dim);}
  .hud-streak{color:var(--amber);}
  .hud-progress{color:var(--cyan);margin-left:auto;}
  .mission-header{margin-bottom:12px;}
  .mission-type{font-size:13px;font-weight:bold;margin-bottom:2px;}
  .mission-title{font-family:'Orbitron',monospace;font-size:15px;color:var(--white);margin-bottom:4px;}
  .mission-context{color:var(--gray);font-size:12px;}
  .evidence-box{border-left:3px solid var(--gray);padding:12px 16px;margin:12px 0;background:var(--panel);font-size:12px;}
  .evidence-label{font-size:11px;margin-bottom:8px;text-transform:uppercase;}
  .evidence-content{color:var(--white);line-height:1.6;white-space:pre-wrap;font-size:12px;}
  .scan-output{margin:12px 0;}
  .scan-line{display:flex;align-items:baseline;gap:8px;font-size:12px;margin:3px 0;opacity:0;}
  .scan-line.visible{opacity:1;}
  .scan-tag{min-width:80px;font-size:11px;}
  .scan-msg{color:var(--gray);}
  .timer-wrap{margin:12px 0;}
  .timer-bar-container{height:6px;background:var(--dim);border-radius:3px;overflow:hidden;margin-top:4px;}
  .timer-bar-fill{height:100%;transition:width 0.1s linear,background 0.3s;border-radius:3px;}
  .timer-label{font-size:12px;color:var(--gray);display:flex;justify-content:space-between;}
  .question-text{color:var(--white);font-size:13px;margin:12px 0 8px;}
  .choices{display:flex;flex-direction:column;gap:8px;margin:8px 0;}
  .choice-btn{background:transparent;border:1px solid var(--border);color:var(--white);font-family:'Share Tech Mono',monospace;font-size:12px;text-align:left;padding:10px 14px;cursor:pointer;display:flex;gap:12px;align-items:center;transition:all 0.15s;}
  .choice-btn:hover:not(:disabled){border-color:var(--green);color:var(--green);background:rgba(0,255,136,0.05);}
  .choice-btn:disabled{cursor:not-allowed;}
  .choice-key{color:var(--green);font-size:12px;min-width:24px;}
  .choice-btn.correct{border-color:var(--green);color:var(--green);background:rgba(0,255,136,0.08);}
  .choice-btn.wrong{border-color:var(--red);color:var(--red);background:rgba(255,51,85,0.08);}
  .choice-btn.reveal{border-color:var(--green);color:var(--green);}
  .feedback-box{padding:14px;margin:12px 0;font-size:12px;line-height:1.7;display:none;}
  .feedback-box.correct{border:1px solid var(--green);color:var(--green);}
  .feedback-box.wrong{border:1px solid var(--red);color:var(--red);}
  .feedback-box.visible{display:block;}
  .feedback-header{font-family:'Orbitron',monospace;font-size:13px;font-weight:700;margin-bottom:8px;}
  .feedback-tip{color:var(--amber);margin-top:8px;font-size:11px;}
  .next-btn{margin-top:12px;width:100%;}
  #screen-results{max-width:700px;margin:0 auto;gap:16px;align-items:center;justify-content:center;text-align:center;}
  .rank-title{font-family:'Orbitron',monospace;font-size:clamp(20px,5vw,36px);font-weight:900;letter-spacing:4px;}
  .rank-sub{font-size:12px;color:var(--gray);letter-spacing:3px;}
  .stats-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%;max-width:500px;text-align:left;}
  .stat-item{border:1px solid var(--border);padding:12px;}
  .stat-label{font-size:10px;color:var(--gray);margin-bottom:4px;letter-spacing:2px;}
  .stat-value{font-size:18px;font-family:'Orbitron',monospace;}
  .reminders{width:100%;max-width:600px;text-align:left;}
  .reminder-item{display:flex;gap:12px;align-items:flex-start;margin:6px 0;font-size:12px;}
  .reminder-label{min-width:90px;font-weight:bold;}
  .reminder-text{color:var(--gray);}
  .results-btns{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;}
  .color-green{color:var(--green);}
  .color-red{color:var(--red);}
  .color-amber{color:var(--amber);}
  .color-blue{color:var(--blue);}
  .color-cyan{color:var(--cyan);}
  .color-gray{color:var(--gray);}
  @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
  .cursor::after{content:'█';animation:blink 1s infinite;color:var(--green);}
  @keyframes glitch{0%{transform:translate(0)}20%{transform:translate(-2px,1px)}40%{transform:translate(2px,-1px)}60%{transform:translate(-1px,2px)}80%{transform:translate(1px,-2px)}100%{transform:translate(0)}}
  .glitch{animation:glitch 0.3s ease infinite;}
  @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
  .fade-in{animation:fadeIn 0.4s ease forwards;}
  .progress-dots{display:flex;gap:6px;margin:8px 0;}
  .progress-dot{width:8px;height:8px;border-radius:50%;background:var(--dim);transition:background 0.3s;}
  .progress-dot.done{background:var(--green);}
  .progress-dot.current{background:var(--amber);}
  .progress-dot.failed{background:var(--red);}
</style>
</head>
<body>
<div class="screen active" id="screen-title">
  <pre class="ascii-logo">
  ██████╗██╗   ██╗██████╗ ███████╗██████╗ ██╗    ██╗ █████╗ ████████╗ ██████╗██╗  ██╗
 ██╔════╝╚██╗ ██╔╝██╔══██╗██╔════╝██╔══██╗██║    ██║██╔══██╗╚══██╔══╝██╔════╝██║  ██║
 ██║      ╚████╔╝ ██████╔╝█████╗  ██████╔╝██║ █╗ ██║███████║   ██║   ██║     ███████║
 ██║       ╚██╔╝  ██╔══██╗██╔══╝  ██╔══██╗██║███╗██║██╔══██║   ██║   ██║     ██╔══██║
 ╚██████╗   ██║   ██████╔╝███████╗██║  ██║╚███╔███╔╝██║  ██║   ██║   ╚██████╗██║  ██║
  ╚═════╝   ╚═╝   ╚═════╝ ╚══════╝╚═╝  ╚═╝ ╚══╝╚══╝ ╚═╝  ╚═╝   ╚═╝    ╚═════╝╚═╝  ╚═╝
                         A G E N T   T E R M I N A L
  </pre>
  <div class="hline"></div>
  <div class="title-stats">
    <div class="title-stat">MISSION: <span>8 live cyber threat scenarios</span></div>
    <div class="title-stat">SCORING: <span>+10 XP correct · Streak bonus x3+</span></div>
    <div class="title-stat">LIVES: <span>3 breach alerts · Lose all = fail</span></div>
    <div class="title-stat">ATTACKS: <span>Phishing · Ransomware · Smishing · URL</span></div>
  </div>
  <div class="hline"></div>
  <div class="name-input-wrap">
    <div class="agent-label">AGENT:// Enter your codename</div>
    <input class="terminal-input" id="agent-input" type="text" placeholder="AGENT" maxlength="20" autocomplete="off"/>
    <button class="btn-primary" id="start-btn">▶ INITIALIZE MISSION</button>
  </div>
</div>

<div class="screen" id="screen-intro">
  <div id="intro-lines"></div>
  <div class="intro-btn-wrap">
    <button class="btn-primary" id="intro-begin-btn" style="display:none">[ PRESS TO BEGIN MISSION ]</button>
  </div>
</div>

<div class="screen" id="screen-game">
<div class="game-inner">
  <div class="hud">
    <span class="hud-score">⬡ <span id="hud-score">0</span> XP</span>
    <span class="hud-lives" id="hud-lives"></span>
    <span class="hud-streak" id="hud-streak">x0 STREAK</span>
    <span class="hud-progress" id="hud-progress">THREAT 1/8</span>
  </div>
  <div class="progress-dots" id="progress-dots"></div>
  <div class="mission-header fade-in" id="mission-header">
    <div class="mission-type" id="mission-type"></div>
    <div class="mission-title" id="mission-title"></div>
    <div class="mission-context" id="mission-context"></div>
  </div>
  <div class="evidence-box fade-in" id="evidence-box">
    <div class="evidence-label" id="evidence-label"></div>
    <div class="evidence-content" id="evidence-content"></div>
  </div>
  <div class="scan-output" id="scan-output"></div>
  <div class="timer-wrap">
    <div class="timer-label">
      <span>TIME REMAINING</span>
      <span id="timer-text">45.0s</span>
    </div>
    <div class="timer-bar-container">
      <div class="timer-bar-fill" id="timer-bar" style="width:100%;background:var(--green)"></div>
    </div>
  </div>
  <div class="question-text" id="question-text"></div>
  <div class="choices" id="choices"></div>
  <div class="feedback-box" id="feedback-box">
    <div class="feedback-header" id="feedback-header"></div>
    <div id="feedback-text"></div>
    <div class="feedback-tip" id="feedback-tip"></div>
  </div>
  <button class="btn-primary next-btn" id="next-btn" style="display:none" onclick="nextRound()"></button>
</div>
</div>

<div class="screen" id="screen-results">
  <div class="rank-title" id="result-rank"></div>
  <div class="rank-sub" id="result-sub"></div>
  <div class="hline" style="max-width:500px"></div>
  <div class="stats-grid">
    <div class="stat-item"><div class="stat-label">FINAL SCORE</div><div class="stat-value color-green" id="res-score"></div></div>
    <div class="stat-item"><div class="stat-label">THREATS NEUTRALIZED</div><div class="stat-value color-cyan" id="res-threats"></div></div>
    <div class="stat-item"><div class="stat-label">BREACH ALERTS</div><div class="stat-value color-red" id="res-breaches"></div></div>
    <div class="stat-item"><div class="stat-label">BEST STREAK</div><div class="stat-value color-amber" id="res-streak"></div></div>
    <div class="stat-item"><div class="stat-label">AVG RESPONSE TIME</div><div class="stat-value" id="res-avg"></div></div>
    <div class="stat-item"><div class="stat-label">CLEARANCE LEVEL</div><div class="stat-value" id="res-clearance"></div></div>
  </div>
  <div class="hline" style="max-width:500px"></div>
  <div class="reminders">
    <div style="font-size:11px;color:var(--gray);letter-spacing:2px;margin-bottom:10px;">DEBRIEF — KEY TAKEAWAYS</div>
    <div class="reminder-item"><span class="reminder-label color-red">PHISHING</span><span class="reminder-text">Verify sender domains — display names can be faked. Go direct, never click.</span></div>
    <div class="reminder-item"><span class="reminder-label color-cyan">URL ATTACK</span><span class="reminder-text">HTTPS ≠ safe. Check the real domain — read right-to-left from the first slash.</span></div>
    <div class="reminder-item"><span class="reminder-label color-amber">SMISHING</span><span class="reminder-text">Never pay fees or share OTPs via SMS links. Go to the official app directly.</span></div>
    <div class="reminder-item"><span class="reminder-label color-red">RANSOMWARE</span><span class="reminder-text">Isolate → Preserve → Report → Restore. Never pay — offline backups are your lifeline.</span></div>
  </div>
  <div class="results-btns">
    <button class="btn-primary" onclick="restartGame()">▶ NEW MISSION</button>
  </div>
</div>

<script>
const MISSIONS=${JSON.stringify(MISSIONS)};
const TYPE_COLORS=${JSON.stringify(TYPE_COLORS)};
const TYPE_LABELS=${JSON.stringify(TYPE_LABELS)};
const SCAN_COLORS=${JSON.stringify(SCAN_COLORS)};
const RANKS=${JSON.stringify(RANKS)};
const TIMER_SECONDS=${TIMER_SECONDS};
const LIVES_START=${LIVES_START};
const POINTS_CORRECT=${POINTS_CORRECT};
const STREAK_BONUS=${STREAK_BONUS};
const STREAK_THRESHOLD=${STREAK_THRESHOLD};

let agentName='',missions=[],missionIdx=0,score=0,lives=LIVES_START,streak=0,bestStreak=0;
let correctCount=0,totalTime=0,roundCount=0,timerInterval=null,timerStart=0,roundDone=false,dotStates=[];

function showScreen(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));document.getElementById(id).classList.add('active');}
function shuffle(arr){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function sleep(ms){return new Promise(r=>setTimeout(r,ms));}

document.getElementById('agent-input').addEventListener('keydown',e=>{if(e.key==='Enter')startGame();});
document.getElementById('start-btn').addEventListener('click',startGame);

function startGame(){agentName=document.getElementById('agent-input').value.trim()||'AGENT';showIntro();}

async function showIntro(){
  showScreen('screen-intro');
  const container=document.getElementById('intro-lines');
  container.innerHTML='';
  const lines=[
    {text:'INCOMING TRANSMISSION — AGENT '+agentName.toUpperCase(),cls:'intro-line green'},
    {text:'',cls:'intro-line'},
    {text:'Our intelligence division has detected a cybercrime syndicate',cls:'intro-line'},
    {text:'operating across four attack vectors:',cls:'intro-line'},
    {text:'',cls:'intro-line'},
    {text:'  PHISHING    — Email credential harvesting',cls:'intro-line indent'},
    {text:'  RANSOMWARE  — File encryption for ransom',cls:'intro-line indent'},
    {text:'  SMISHING    — SMS-based social engineering',cls:'intro-line indent'},
    {text:'  URL ATTACK  — Domain spoofing and homoglyphs',cls:'intro-line indent'},
    {text:'',cls:'intro-line'},
    {text:'Your mission: identify and neutralize 8 live threat scenarios.',cls:'intro-line'},
    {text:'A timer runs on each threat. Wrong calls trigger BREACH ALERTS.',cls:'intro-line'},
    {text:'Three breaches and the mission fails.',cls:'intro-line'},
    {text:'',cls:'intro-line'},
    {text:'Good luck, Agent.',cls:'intro-line green'},
  ];
  for(const l of lines){const div=document.createElement('div');div.className=l.cls;div.style.fontSize='13px';div.textContent=l.text;container.appendChild(div);await sleep(60);}
  const btn=document.getElementById('intro-begin-btn');btn.style.display='block';btn.onclick=beginMissions;
}

function beginMissions(){
  missions=shuffle(MISSIONS);missionIdx=0;score=0;lives=LIVES_START;streak=0;bestStreak=0;
  correctCount=0;totalTime=0;roundCount=0;dotStates=new Array(missions.length).fill('pending');
  showScreen('screen-game');loadRound();
}

async function loadRound(){
  roundDone=false;
  const m=missions[missionIdx];
  const color=TYPE_COLORS[m.type]||'#e8f0e8';
  updateHUD();updateProgressDots();
  const mType=document.getElementById('mission-type');
  mType.textContent=TYPE_LABELS[m.type]||m.type.toUpperCase();
  mType.style.color=color;
  document.getElementById('mission-title').textContent=m.title;
  document.getElementById('mission-context').textContent=m.context;
  const evBox=document.getElementById('evidence-box');
  evBox.style.borderLeftColor=color;
  const evLabel=document.getElementById('evidence-label');
  evLabel.textContent='▌ '+m.evidence_label;
  evLabel.style.color=color;
  document.getElementById('evidence-content').textContent=m.evidence;
  const scanContainer=document.getElementById('scan-output');
  scanContainer.innerHTML='';
  for(let i=0;i<m.scan_output.length;i++){
    const[tag,msg]=m.scan_output[i];
    const line=document.createElement('div');
    line.className='scan-line';
    line.innerHTML='<span class="scan-tag" style="color:'+(SCAN_COLORS[tag]||'#e8f0e8')+'">['+tag+']</span><span class="scan-msg">'+msg+'</span>';
    scanContainer.appendChild(line);
    setTimeout(()=>line.classList.add('visible'),i*220);
  }
  await sleep(m.scan_output.length*220+200);
  document.getElementById('question-text').textContent='QUESTION: '+m.question;
  const choicesEl=document.getElementById('choices');
  choicesEl.innerHTML='';
  const keys=['A','B','C','D'];
  m.choices.forEach(([text,correct],i)=>{
    const btn=document.createElement('button');
    btn.className='choice-btn';btn.dataset.correct=correct;btn.dataset.idx=i;
    btn.innerHTML='<span class="choice-key">['+keys[i]+']</span><span>'+text+'</span>';
    btn.addEventListener('click',()=>handleChoice(i));
    choicesEl.appendChild(btn);
  });
  const fb=document.getElementById('feedback-box');
  fb.className='feedback-box';
  document.getElementById('next-btn').style.display='none';
  startTimer();
  document.addEventListener('keydown',onKeyPress);
}

function onKeyPress(e){
  if(roundDone)return;
  const map={a:0,b:1,c:2,d:3};
  const idx=map[e.key.toLowerCase()];
  if(idx!==undefined&&idx<missions[missionIdx].choices.length)handleChoice(idx);
}

function startTimer(){
  clearInterval(timerInterval);
  timerStart=Date.now();
  const bar=document.getElementById('timer-bar');
  const label=document.getElementById('timer-text');
  const isLast=missions[missionIdx].type==='ransomware'&&missionIdx===missions.length-1;
  const seconds=isLast?30:TIMER_SECONDS;
  timerInterval=setInterval(()=>{
    const elapsed=(Date.now()-timerStart)/1000;
    const remaining=Math.max(0,seconds-elapsed);
    const pct=remaining/seconds;
    label.textContent=remaining.toFixed(1)+'s';
    bar.style.width=(pct*100)+'%';
    bar.style.background=pct>0.5?'var(--green)':pct>0.25?'var(--amber)':'var(--red)';
    if(remaining<=0){clearInterval(timerInterval);if(!roundDone)handleTimeout();}
  },100);
}

function stopTimer(){clearInterval(timerInterval);return(Date.now()-timerStart)/1000;}

function handleTimeout(){
  const elapsed=stopTimer();totalTime+=elapsed;roundCount++;
  document.removeEventListener('keydown',onKeyPress);roundDone=true;
  const m=missions[missionIdx];
  const btns=document.querySelectorAll('.choice-btn');
  btns.forEach(btn=>{btn.disabled=true;if(btn.dataset.correct==='true')btn.classList.add('reveal');});
  showFeedback(false,m.bad_feedback,m.tip,0,0,true);
  lives--;streak=0;dotStates[missionIdx]='failed';updateHUD();updateProgressDots();
  const nextBtn=document.getElementById('next-btn');nextBtn.style.display='block';
  if(lives<=0){nextBtn.textContent='▶ SEE RESULTS';nextBtn.onclick=()=>showResults();}
  else if(missionIdx>=missions.length-1){nextBtn.textContent='▶ SEE RESULTS';nextBtn.onclick=()=>showResults();}
  else{nextBtn.textContent='▶ NEXT THREAT';nextBtn.onclick=nextRound;}
}

function handleChoice(chosenIdx){
  if(roundDone)return;roundDone=true;
  document.removeEventListener('keydown',onKeyPress);
  const elapsed=stopTimer();totalTime+=elapsed;roundCount++;
  const m=missions[missionIdx];
  const isCorrect=m.choices[chosenIdx][1];
  const btns=document.querySelectorAll('.choice-btn');
  btns.forEach((btn,i)=>{
    btn.disabled=true;
    const correct=m.choices[i][1];
    if(i===chosenIdx&&isCorrect)btn.classList.add('correct');
    else if(i===chosenIdx&&!isCorrect)btn.classList.add('wrong');
    else if(correct)btn.classList.add('reveal');
  });
  let scoreDelta=0;
  if(isCorrect){const bonus=(streak+1)>=STREAK_THRESHOLD?STREAK_BONUS:0;scoreDelta=POINTS_CORRECT+bonus;score+=scoreDelta;streak++;correctCount++;if(streak>bestStreak)bestStreak=streak;dotStates[missionIdx]='done';}
  else{lives--;streak=0;dotStates[missionIdx]='failed';}
  updateHUD();updateProgressDots();
  showFeedback(isCorrect,isCorrect?m.good_feedback:m.bad_feedback,m.tip,scoreDelta,streak,false);
  const nextBtn=document.getElementById('next-btn');nextBtn.style.display='block';
  if(lives<=0){nextBtn.textContent='▶ SEE RESULTS';nextBtn.onclick=()=>showResults();}
  else if(missionIdx>=missions.length-1){nextBtn.textContent='▶ SEE RESULTS';nextBtn.onclick=()=>showResults();}
  else{nextBtn.textContent='▶ NEXT THREAT';nextBtn.onclick=nextRound;}
}

function showFeedback(correct,text,tip,scoreDelta,currentStreak,timedOut){
  const fb=document.getElementById('feedback-box');
  const header=document.getElementById('feedback-header');
  const body=document.getElementById('feedback-text');
  const tipEl=document.getElementById('feedback-tip');
  fb.className='feedback-box visible '+(correct?'correct':'wrong');
  if(timedOut)header.textContent='⏱ TIME EXPIRED — BREACH AUTO-DETECTED';
  else if(correct){const bonus=currentStreak>=STREAK_THRESHOLD?'  [x'+currentStreak+' STREAK BONUS!]':'';header.textContent='✓ THREAT NEUTRALIZED  +'+scoreDelta+' XP'+bonus;}
  else header.textContent='✗ BREACH DETECTED';
  body.innerHTML=text.split('\\n').map(l=>'<div>'+l+'</div>').join('');
  tipEl.textContent='TIP ▸ '+tip;
}

function nextRound(){missionIdx++;if(missionIdx>=missions.length||lives<=0){showResults();return;}document.getElementById('screen-game').scrollTo(0,0);loadRound();}

function updateHUD(){
  document.getElementById('hud-score').textContent=score;
  document.getElementById('hud-streak').textContent='x'+streak+' STREAK';
  document.getElementById('hud-progress').textContent='THREAT '+(missionIdx+1)+'/'+missions.length;
  const livesEl=document.getElementById('hud-lives');livesEl.innerHTML='';
  for(let i=0;i<LIVES_START;i++){const pip=document.createElement('span');pip.className='life-pip '+(i<lives?'alive':'dead');pip.textContent=i<lives?'■':'□';livesEl.appendChild(pip);}
}

function updateProgressDots(){
  const container=document.getElementById('progress-dots');container.innerHTML='';
  dotStates.forEach((state,i)=>{
    const dot=document.createElement('div');dot.className='progress-dot';
    if(i===missionIdx&&state==='pending')dot.classList.add('current');
    else if(state==='done')dot.classList.add('done');
    else if(state==='failed')dot.classList.add('failed');
    container.appendChild(dot);
  });
}

function showResults(){
  clearInterval(timerInterval);document.removeEventListener('keydown',onKeyPress);
  showScreen('screen-results');
  const maxScore=missions.length*(POINTS_CORRECT+STREAK_BONUS);
  const pct=maxScore?(score/maxScore)*100:0;
  let rank=RANKS[RANKS.length-1];
  for(const r of RANKS){if(pct>=r[0]){rank=r;break;}}
  const rankEl=document.getElementById('result-rank');rankEl.textContent=rank[1];rankEl.style.color=rank[3];
  document.getElementById('result-sub').textContent=rank[2];
  document.getElementById('res-score').textContent=score+' / '+maxScore+' XP';
  document.getElementById('res-threats').textContent=correctCount+' / '+missions.length;
  document.getElementById('res-breaches').textContent=(LIVES_START-lives);
  document.getElementById('res-streak').textContent='x'+bestStreak;
  document.getElementById('res-avg').textContent=(roundCount?(totalTime/roundCount).toFixed(1):0)+'s';
  const clr=document.getElementById('res-clearance');clr.textContent=rank[2];clr.style.color=rank[3];
}

function restartGame(){
  missions=shuffle(MISSIONS);missionIdx=0;score=0;lives=LIVES_START;streak=0;bestStreak=0;
  correctCount=0;totalTime=0;roundCount=0;dotStates=new Array(missions.length).fill('pending');
  showScreen('screen-game');document.getElementById('screen-game').scrollTo(0,0);loadRound();
}
</script>
</body>
</html>`;

  useEffect(() => {
    if (!iframeRef.current) return;
    const html = buildGameHTML();
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    iframeRef.current.src = url;
    return () => URL.revokeObjectURL(url);
    // eslint-disable-next-line
  }, []);

  return (
    <div style={{
      width: "100%",
      borderRadius: 8,
      overflow: "hidden",
      border: "1px solid var(--border)",
      boxShadow: "0 0 30px rgba(0,255,136,0.08)",
    }}>
      <iframe
        ref={iframeRef}
        title="CyberWatch Agent Terminal"
        style={{
          width: "100%",
          height: "90vh",
          border: "none",
          display: "block",
          background: "#030a03",
        }}
        sandbox="allow-scripts allow-same-origin"
      />
    </div>
  );
}
