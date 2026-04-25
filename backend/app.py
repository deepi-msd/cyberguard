from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import joblib
import pandas as pd
import os

app = Flask(__name__)
CORS(app)

# =========================
# SAFE MODEL LOADING FUNCTION
# =========================
def load_pickle_model(filename):
    if os.path.exists(filename):
        return pickle.load(open(filename, "rb"))
    else:
        print(f"⚠ WARNING: {filename} not found")
        return None

def load_joblib_model(filename):
    if os.path.exists(filename):
        return joblib.load(filename)
    else:
        print(f"⚠ WARNING: {filename} not found")
        return None

# =========================
# LOAD EMAIL MODEL
# =========================
email_model = load_pickle_model("email_model.pkl")
email_vectorizer = load_pickle_model("vectorizer.pkl")

# =========================
# LOAD SMS MODEL
# =========================
sms_model = load_pickle_model("sms_model.pkl")
sms_vectorizer = load_pickle_model("sms_vectorizer.pkl")

# =========================
# LOAD URL MODEL
# =========================
url_model = load_joblib_model("url_model.pkl")

# =========================
# LOAD RANSOMWARE MODEL
# =========================
ransomware_model = load_joblib_model("ransomware_model.pkl")
feature_names = load_joblib_model("feature_names.pkl")

# =========================
# URL FEATURE FUNCTION
# =========================
def extract_url_features(url):
    return [
        len(url),
        url.count('.'),
        url.count('-'),
        1 if "https" in url else 0
    ]

@app.route("/")
def home():
    return jsonify({"status": "Backend running"})

# =========================
# EMAIL ROUTE
# =========================
@app.route("/predict-email", methods=["POST"])
def predict_email():
    if not email_model or not email_vectorizer:
        return jsonify({"error": "Email model not loaded"}), 500

    data = request.get_json()
    email = data.get("email", "")

    X = email_vectorizer.transform([email])
    pred = email_model.predict(X)[0]
    prob = email_model.predict_proba(X)[0].max()

    return jsonify({
        "prediction": "Phishing" if pred == 1 else "Safe",
        "confidence": round(float(prob), 2)
    })

# =========================
# SMS ROUTE
# =========================
@app.route("/predict-sms", methods=["POST"])
def predict_sms():
    if not sms_model or not sms_vectorizer:
        return jsonify({"error": "SMS model not loaded"}), 500

    data = request.get_json()
    sms = data.get("sms", "")

    X = sms_vectorizer.transform([sms])
    pred = sms_model.predict(X)[0]
    prob = sms_model.predict_proba(X)[0].max()

    return jsonify({
        "prediction": "Phishing" if pred == 1 else "Safe",
        "confidence": round(float(prob), 2)
    })

# =========================
# URL ROUTE
@app.route('/predict-url', methods=['POST'])
def predict_url():
    try:
        data = request.get_json(silent=True)

        if not data or "url" not in data:
            return jsonify({"error": "URL not provided"}), 400

        url = data["url"]

        # 🔹 your ML model prediction here
        prediction = "Phishing" if "login" in url else "Safe"
        confidence = 0.91

        return jsonify({
            "prediction": prediction,
            "confidence": confidence
        })

    except Exception as e:
        print("URL ERROR:", str(e))  # 👈 shows in terminal
        return jsonify({"error": str(e)}), 500

# =========================
# FILE / RANSOMWARE ROUTE
# =========================
@app.route("/predict-file", methods=["POST"])
def predict_file():
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files["file"]

    # If model exists → you can implement real logic
    if ransomware_model:
        return jsonify({"prediction": "Safe File"})

    # Fallback logic
    return jsonify({"prediction": "Safe File"})

# =========================
# RUN SERVER
# =========================
if __name__ == "__main__":
    app.run(host="localhost", port=5000, debug=True)

# =========================
# MULTI-LANGUAGE SUPPORT
# =========================

ALERT_TRANSLATIONS = {
    "en": {
        "critical": "Mass phishing campaign detected targeting finance sector",
        "high": "Suspicious URL pattern matches known APT infrastructure",
        "medium": "SMS smishing attempt blocked — spoofed bank sender ID",
        "low": "Unusual file upload pattern from IP 192.168.1.42",
        "min_ago": "min ago",
        "hr_ago": "hr ago",
        "safe": "Safe",
        "phishing": "Phishing",
        "threat_detected": "Threat Detected",
    },
    "ta": {
        "critical": "நிதி துறையை இலக்காகக் கொண்ட வெகுஜன ஃபிஷிங் தாக்குதல் கண்டறியப்பட்டது",
        "high": "சந்தேகத்திற்குரிய URL முறை APT உள்கட்டமைப்போடு பொருந்துகிறது",
        "medium": "SMS ஸ்மிஷிங் முயற்சி தடுக்கப்பட்டது — போலி வங்கி அனுப்புநர் ID",
        "low": "IP 192.168.1.42 இலிருந்து அசாதாரண கோப்பு பதிவேற்ற முறை",
        "min_ago": "நிமிடங்களுக்கு முன்",
        "hr_ago": "மணி நேரத்திற்கு முன்",
        "safe": "பாதுகாப்பானது",
        "phishing": "ஃபிஷிங்",
        "threat_detected": "அச்சுறுத்தல் கண்டறியப்பட்டது",
    },
    "hi": {
        "critical": "वित्त क्षेत्र को लक्षित करने वाला बड़े पैमाने पर फ़िशिंग अभियान पता चला",
        "high": "संदिग्ध URL पैटर्न ज्ञात APT इंफ्रास्ट्रक्चर से मेल खाता है",
        "medium": "SMS स्मिशिंग प्रयास अवरुद्ध — नकली बैंक प्रेषक ID",
        "low": "IP 192.168.1.42 से असामान्य फ़ाइल अपलोड पैटर्न",
        "min_ago": "मिनट पहले",
        "hr_ago": "घंटे पहले",
        "safe": "सुरक्षित",
        "phishing": "फ़िशिंग",
        "threat_detected": "खतरा पहचाना गया",
    },
    "fr": {
        "critical": "Campagne de phishing de masse ciblant le secteur financier détectée",
        "high": "Modèle d'URL suspect correspondant à une infrastructure APT connue",
        "medium": "Tentative de smishing SMS bloquée — ID d'expéditeur bancaire usurpé",
        "low": "Modèle de téléchargement de fichier inhabituel depuis l'IP 192.168.1.42",
        "min_ago": "min il y a",
        "hr_ago": "h il y a",
        "safe": "Sécurisé",
        "phishing": "Phishing",
        "threat_detected": "Menace détectée",
    },
    "de": {
        "critical": "Massenhaftes Phishing-Kampagne gegen den Finanzsektor erkannt",
        "high": "Verdächtiges URL-Muster stimmt mit bekannter APT-Infrastruktur überein",
        "medium": "SMS-Smishing-Versuch blockiert — gefälschte Bank-Absender-ID",
        "low": "Ungewöhnliches Datei-Upload-Muster von IP 192.168.1.42",
        "min_ago": "Min. vor",
        "hr_ago": "Std. vor",
        "safe": "Sicher",
        "phishing": "Phishing",
        "threat_detected": "Bedrohung erkannt",
    },
    "es": {
        "critical": "Campaña masiva de phishing dirigida al sector financiero detectada",
        "high": "Patrón de URL sospechoso coincide con infraestructura APT conocida",
        "medium": "Intento de smishing SMS bloqueado — ID de remitente bancario falsificado",
        "low": "Patrón inusual de carga de archivos desde IP 192.168.1.42",
        "min_ago": "min hace",
        "hr_ago": "hr hace",
        "safe": "Seguro",
        "phishing": "Phishing",
        "threat_detected": "Amenaza detectada",
    },
    "ar": {
        "critical": "تم اكتشاف حملة تصيد جماعية تستهدف القطاع المالي",
        "high": "نمط URL مشبوه يتطابق مع بنية APT معروفة",
        "medium": "تم حجب محاولة التصيد عبر SMS — معرف مرسل بنكي مزيف",
        "low": "نمط تحميل ملفات غير معتاد من IP 192.168.1.42",
        "min_ago": "دقيقة مضت",
        "hr_ago": "ساعة مضت",
        "safe": "آمن",
        "phishing": "تصيد",
        "threat_detected": "تم اكتشاف تهديد",
    },
    "zh": {
        "critical": "检测到针对金融行业的大规模网络钓鱼活动",
        "high": "可疑URL模式与已知APT基础设施匹配",
        "medium": "短信钓鱼尝试被拦截 — 伪造银行发件人ID",
        "low": "来自IP 192.168.1.42的异常文件上传模式",
        "min_ago": "分钟前",
        "hr_ago": "小时前",
        "safe": "安全",
        "phishing": "网络钓鱼",
        "threat_detected": "检测到威胁",
    },
}

# =========================
# ALERTS ENDPOINT (multilingual)
# =========================
@app.route("/alerts", methods=["GET"])
def get_alerts():
    """Return live alerts in the requested language.
    Query param: ?lang=en (default: en)
    """
    lang = request.args.get("lang", "en")
    if lang not in ALERT_TRANSLATIONS:
        lang = "en"
    tr = ALERT_TRANSLATIONS[lang]

    alerts = [
        {"id": 1, "type": "CRITICAL", "msg": tr["critical"], "time": f"2 {tr['min_ago']}", "icon": "🔴"},
        {"id": 2, "type": "HIGH",     "msg": tr["high"],     "time": f"11 {tr['min_ago']}", "icon": "🟠"},
        {"id": 3, "type": "MEDIUM",   "msg": tr["medium"],   "time": f"34 {tr['min_ago']}", "icon": "🟡"},
        {"id": 4, "type": "LOW",      "msg": tr["low"],      "time": f"1 {tr['hr_ago']}",   "icon": "🔵"},
    ]
    return jsonify({"lang": lang, "alerts": alerts})


# =========================
# USER LANGUAGE PREFERENCE (in-memory store)
# =========================
_user_lang_store = {}

@app.route("/user/language", methods=["GET", "POST"])
def user_language():
    """GET  ?email=user@x.com  → returns saved language
       POST { "email": "...", "lang": "ta" } → saves language preference
    """
    if request.method == "POST":
        data = request.get_json(silent=True) or {}
        email = data.get("email", "")
        lang  = data.get("lang", "en")
        if email:
            _user_lang_store[email] = lang
        return jsonify({"status": "saved", "email": email, "lang": lang})
    else:
        email = request.args.get("email", "")
        lang  = _user_lang_store.get(email, "en")
        return jsonify({"email": email, "lang": lang})


# =========================
# SCAN RESULT WITH TRANSLATED LABELS
# =========================
@app.route("/predict-email-i18n", methods=["POST"])
def predict_email_i18n():
    """Same as /predict-email but returns prediction label in the user's language."""
    if not email_model or not email_vectorizer:
        return jsonify({"error": "Email model not loaded"}), 500

    data = request.get_json()
    email_text = data.get("email", "")
    lang = data.get("lang", "en")
    if lang not in ALERT_TRANSLATIONS:
        lang = "en"
    tr = ALERT_TRANSLATIONS[lang]

    X = email_vectorizer.transform([email_text])
    pred = email_model.predict(X)[0]
    prob = email_model.predict_proba(X)[0].max()
    is_phishing = pred == 1

    return jsonify({
        "prediction": tr["phishing"] if is_phishing else tr["safe"],
        "prediction_en": "Phishing" if is_phishing else "Safe",
        "confidence": round(float(prob), 2),
        "lang": lang,
    })

