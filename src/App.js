import { useState, createContext, useContext } from "react";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import Dashboard from "./pages/Dashboard";
import EducationPage from "./pages/EducationPage";
import Navbar from "./components/Navbar";

// ── Language Context ──────────────────────────────────────────
export const LangContext = createContext({ lang: "en", setLang: () => {} });
export const useLang = () => useContext(LangContext);
// ─────────────────────────────────────────────────────────────

function App() {
  const [page, setPage] = useState("home");
  const [user, setUser] = useState(null);
  const [lang, setLang] = useState("en");

  const navigate = (p) => setPage(p);

  const handleLogin = (userData) => {
    setUser(userData);
    setPage("dashboard");
  };

  const handleLogout = () => {
    setUser(null);
    setPage("home");
  };

  const isAuthPage = page === "login" || page === "signup";
  const isHomePage = page === "home";

  return (
    <LangContext.Provider value={{ lang, setLang }}>
      <div style={{ position: "relative", zIndex: 1 }}>
        {!isAuthPage && !isHomePage && (
          <Navbar page={page} navigate={navigate} user={user} onLogout={handleLogout} />
        )}

        {page === "home" && <HomePage navigate={navigate} />}
        {page === "login" && <LoginPage navigate={navigate} onLogin={handleLogin} />}
        {page === "signup" && <SignupPage navigate={navigate} onLogin={handleLogin} />}
        {page === "dashboard" && <Dashboard navigate={navigate} user={user} />}
        {page === "education" && <EducationPage navigate={navigate} user={user} />}
      </div>
    </LangContext.Provider>
  );
}

export default App;
