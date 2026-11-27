import { Bell, CalendarDays, Menu } from "lucide-react";

export default function Navbar({ onMenuClick }) {
  return (
    <header className="navbar">
      <button className="mobile-menu" onClick={onMenuClick} aria-label="Toggle navigation">
        <Menu size={21} />
      </button>
      <div className="brand">
        <span className="brand-mark"><CalendarDays size={21} /></span>
        <span>EVENT<span className="brand-accent">HUB</span></span>
      </div>
      <div className="navbar-right">
        <span className="admin-label">Administrator</span>
        <button className="icon-button" aria-label="Notifications"><Bell size={19} /></button>
        <div className="avatar">A</div>
      </div>
    </header>
  );
}
