import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Login from "./pages/Login.jsx";
import Participants from "./pages/Participants.jsx";
import Registrations from "./pages/Registrations.jsx";
import Settings from "./pages/Settings.jsx";
import Tasks from "./pages/Tasks.jsx";
import PublicHome from "./pages/PublicHome.jsx";
import BookingPage from "./pages/BookingPage.jsx";
import BookingConfirmation from "./pages/BookingConfirmation.jsx";
import BookingsAdmin from "./pages/BookingsAdmin.jsx";
import AdminDataPage from "./pages/AdminDataPage.jsx";
import NotificationCenter from "./pages/NotificationCenter.jsx";
import BrandSplash from "./components/BrandSplash.jsx";
import { clearToken, getMe, getToken, login as loginRequest, saveToken } from "./services/api.js";

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [showIntro, setShowIntro] = useState(() => !sessionStorage.getItem("eventhub-intro-seen"));

  useEffect(() => {
    let active = true;
    const token = getToken();
    if (token) {
      getMe()
        .then((response) => { if (active) setUser(response.user); })
        .catch(() => { clearToken(); })
        .finally(() => { if (active) setCheckingSession(false); });
    } else {
      setCheckingSession(false);
    }
    const expire = () => { clearToken(); setUser(null); };
    window.addEventListener("eventhub:session-expired", expire);
    return () => { active = false; window.removeEventListener("eventhub:session-expired", expire); };
  }, []);

  useEffect(() => {
    if (!showIntro) return undefined;
    const timer = setTimeout(() => {
      sessionStorage.setItem("eventhub-intro-seen", "true");
      setShowIntro(false);
    }, 1450);
    return () => clearTimeout(timer);
  }, [showIntro]);

  async function handleLogin(credentials) {
    const response = await loginRequest(credentials);
    saveToken(response.token);
    setUser(response.user);
  }

  function handleLogout() {
    clearToken();
    setUser(null);
  }

  if (showIntro || checkingSession) return <BrandSplash />;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicHome />} />
        <Route path="/book" element={<BookingPage />} />
        <Route path="/booking/:reference" element={<BookingConfirmation />} />
        <Route path="/login" element={user ? <Navigate to="/admin" replace /> : <Login onLogin={handleLogin} />} />
        <Route element={user ? <AppLayout user={user} onLogout={handleLogout} /> : <Navigate to="/login" replace />}>
          <Route path="/admin" element={<Dashboard user={user} />} />
          <Route path="/admin/participants" element={<Participants />} />
          <Route path="/admin/registrations" element={<Registrations />} />
          <Route path="/admin/tasks" element={<Tasks />} />
          <Route path="/admin/settings" element={<Settings user={user} />} />
          <Route path="/admin/bookings" element={<BookingsAdmin />} />
          <Route path="/admin/branches" element={<AdminDataPage />} />
          <Route path="/admin/venues" element={<AdminDataPage />} />
          <Route path="/admin/event-catalog" element={<AdminDataPage />} />
          <Route path="/admin/employees" element={<AdminDataPage />} />
          <Route path="/admin/assignments" element={<AdminDataPage />} />
          <Route path="/admin/vendors" element={<AdminDataPage />} />
          <Route path="/admin/discounts" element={<AdminDataPage />} />
          <Route path="/admin/reviews" element={<AdminDataPage />} />
          <Route path="/admin/notifications" element={<NotificationCenter />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
