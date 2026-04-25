# 🛡 CyberGuard — Threat Intelligence Platform

AI-powered cybersecurity platform with real-time threat detection, multilingual alerts, and gamified phishing awareness training.

---

## 🚀 Quick Start

### Frontend
```bash
cd cyberguard_modified
npm install
npm start
# Runs on http://localhost:3000
```

### Backend
```bash
pip install flask flask-cors pandas scikit-learn joblib
python backend_app_modified.py
# Runs on http://localhost:5000
```

---

## ✨ New Features (v2)

### 🌐 Multi-Language Support

Switchable live from the Navbar — **8 languages** supported:

| Code | Language | Flag | Code | Language | Flag |
|------|----------|------|------|----------|------|
| `en` | English  | 🇬🇧  | `fr` | French   | 🇫🇷  |
| `ta` | Tamil    | 🇮🇳  | `de` | German   | 🇩🇪  |
| `hi` | Hindi    | 🇮🇳  | `es` | Spanish  | 🇪🇸  |
| `ar` | Arabic   | 🇸🇦  | `zh` | Chinese  | 🇨🇳  |

**What gets translated:**
- Dashboard KPI labels, chart titles, scan buttons & results
- Live alert messages (fetched from backend `/alerts?lang=XX`)
- Education Hub labels, navigation, badge screen
- Phishing Game UI (prompts, buttons, rank levels)
- Navbar links, logout, error messages

**How it works:**
- `src/i18n.js` — flat key-value translation map for all 8 languages
- `LangContext` (in `App.js`) — React context, stores language globally
- `useLang()` hook — any component reads `{ lang, setLang }` from context
- Language preference synced to backend on login (`POST /user/language`)

**To add a new language:** add an entry in `src/i18n.js` → `LANGUAGES` array and `TRANSLATIONS` object, then mirror it in `backend_app_modified.py` → `ALERT_TRANSLATIONS`.

---

### 🎮 Gamified Phishing Awareness Module

**Location:** Education Hub → 🎮 Phishing Challenge Arena tab

An interactive quiz with 10 real-world email/URL/SMS scenarios:

| Difficulty | XP  | Example scenario |
|------------|-----|-----------------|
| Easy       | +10 | Obvious paypa1.com typosquat |
| Medium     | +20 | bit.ly smishing SMS |
| Hard       | +30 | Convincing Netflix/HR email |
| Expert     | +50 | Subdomain spoofing (.ru trick) |

**Rank system:**
| Rank | XP Range | Icon |
|------|----------|------|
| 🟢 Rookie | 0–59 | |
| 🔵 Analyst | 60–119 | |
| 🟠 Expert | 120–199 | |
| 🔴 Elite Agent | 200+ | |

---

## 🗂 Changed Files

```
src/
├── App.js                 ← Added LangContext + useLang() export
├── i18n.js                ← NEW: translations (8 langs, 60+ keys)
├── components/
│   ├── Navbar.js          ← Language dropdown switcher
│   └── PhishingGame.js    ← NEW: gamified phishing quiz
└── pages/
    ├── Dashboard.js       ← Fully translated; fetches alerts from backend
    ├── EducationPage.js   ← Fully translated; added Phishing Game tab
    ├── LoginPage.js       ← Syncs lang preference to backend on login
    └── SignupPage.js      ← Syncs lang preference to backend on signup

backend_app_modified.py    ← All original routes + 3 new endpoints
```

---

## 🔌 New Backend API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/alerts?lang=ta` | Live alerts in selected language |
| `GET`  | `/user/language?email=...` | Get saved language preference |
| `POST` | `/user/language` | Save language preference |
| `POST` | `/predict-email-i18n` | Email scan with translated result label |

---
# cyberguard
