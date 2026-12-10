import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  BadgePercent, Building2, CalendarDays, CheckSquare, ClipboardList, Gift,
  LayoutDashboard, MapPinned, MessageSquareText, Settings, Ticket, Users, Utensils, UserRoundCog
} from "lucide-react";

const groups = [
  { title: "OVERVIEW", items: [{ label: "Dashboard", icon: LayoutDashboard, to: "/admin", end: true }, { label: "Bookings", icon: ClipboardList, to: "/admin/bookings" }, { label: "Event catalogue", icon: CalendarDays, to: "/admin/event-catalog" }] },
  { title: "GUEST EXPERIENCE", items: [{ label: "Halls & dining", icon: Utensils, to: "/admin/venues" }, { label: "Participants", icon: Users, to: "/admin/participants" }, { label: "Registrations", icon: Ticket, to: "/admin/registrations" }, { label: "Reviews", icon: MessageSquareText, to: "/admin/reviews" }, { label: "Offers", icon: BadgePercent, to: "/admin/discounts" }] },
  { title: "OPERATIONS", items: [{ label: "Employees", icon: UserRoundCog, to: "/admin/employees" }, { label: "Event assignments", icon: CheckSquare, to: "/admin/assignments" }, { label: "Vendors & catering", icon: Building2, to: "/admin/vendors" }, { label: "Locations", icon: MapPinned, to: "/admin/branches" }, { label: "Message previews", icon: MessageSquareText, to: "/admin/notifications" }, { label: "Admin TODO", icon: Gift, to: "/admin/tasks" }, { label: "Settings", icon: Settings, to: "/admin/settings" }] }
];

export default function Sidebar({ open, onNavigate }) {
  const location = useLocation();
  const [workspaceName, setWorkspaceName] = useState("EventHub");

  useEffect(() => {
    const loadName = () => {
      try {
        const saved = JSON.parse(localStorage.getItem("eventhub-settings") || "null");
        setWorkspaceName(saved?.workspaceName || "EventHub");
      } catch { setWorkspaceName("EventHub"); }
    };
    loadName();
    window.addEventListener("eventhub:settings-changed", loadName);
    return () => window.removeEventListener("eventhub:settings-changed", loadName);
  }, []);

  return (
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      {groups.map((group) => <section className="sidebar-group" key={group.title}>
        <p className="sidebar-heading">{group.title}</p>
        {group.items.map(({ label, icon: Icon, to, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onNavigate} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            <Icon size={17} /><span>{label}</span>
          </NavLink>
        ))}
      </section>)}
      <div className="sidebar-bottom"><span className="online-dot" /> Admin workspace<small>{workspaceName} · private</small></div>
    </aside>
  );
}
