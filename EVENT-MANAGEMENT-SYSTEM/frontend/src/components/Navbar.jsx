import { useState } from "react";
import { Bell, ChevronDown, LogOut, Menu, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar({ onMenuClick, user, onLogout }) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  function logout() {
    onLogout?.();
    navigate("/login", { replace: true });
  }

  return (
    <header className="navbar">
      <button className="mobile-menu" onClick={onMenuClick} aria-label="Toggle navigation">
        <Menu size={21} />
      </button>
      <Link to="/" className="brand" aria-label="EventHub dashboard"><img src="/eventhub-logo.svg" alt="EventHub" /></Link>
      <div className="navbar-right">
        <span className="admin-label">{user?.name || "Administrator"}<small>{user?.role || "admin"}</small></span>
        <div className="menu-anchor">
          <button className={`icon-button ${notificationsOpen ? "is-open" : ""}`} aria-label="Open notifications" aria-expanded={notificationsOpen} onClick={() => { setNotificationsOpen((open) => !open); setProfileOpen(false); }}><Bell size={19} /><i className="notification-pip" /></button>
          {notificationsOpen && <div className="top-popover notification-popover"><strong>You’re all caught up</strong><p>Event and participant updates will appear here.</p><Link to="/admin/settings" onClick={() => setNotificationsOpen(false)}>Manage preferences</Link></div>}
        </div>
        <div className="menu-anchor">
          <button className="profile-trigger" onClick={() => { setProfileOpen((open) => !open); setNotificationsOpen(false); }} aria-expanded={profileOpen} aria-label="Open administrator menu">
            <span className="avatar">{(user?.name || "A").slice(0, 1).toUpperCase()}</span><ChevronDown size={14} />
          </button>
          {profileOpen && <div className="top-popover profile-popover"><div className="profile-summary"><UserRound size={17} /><span><strong>{user?.name || "Administrator"}</strong><small>{user?.email || "Admin account"}</small></span></div><button className="logout-button" onClick={logout}><LogOut size={16} /> Sign out</button></div>}
        </div>
      </div>
    </header>
  );
}
