import { CalendarDays, LayoutDashboard, Users, Ticket, Settings } from "lucide-react";

const items = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Events", icon: CalendarDays },
  { label: "Participants", icon: Users },
  { label: "Registrations", icon: Ticket },
  { label: "Settings", icon: Settings }
];

export default function Sidebar({ open }) {
  return (
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <p className="sidebar-heading">WORKSPACE</p>
      {items.map(({ label, icon: Icon, active }) => (
        <a
          key={label}
          href={label === "Dashboard" ? "#dashboard" : `#${label.toLowerCase()}`}
          className={`nav-item ${active ? "active" : ""}`}
        >
          <Icon size={18} />
          <span>{label}</span>
        </a>
      ))}
      <div className="sidebar-bottom">
        <span className="online-dot" /> System operational
        <small>Event Management System v1.0</small>
      </div>
    </aside>
  );
}
