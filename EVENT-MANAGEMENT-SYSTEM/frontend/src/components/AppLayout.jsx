import { useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import Sidebar from "./Sidebar.jsx";

export default function AppLayout({ user, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <>
      <Navbar user={user} onLogout={onLogout} onMenuClick={() => setSidebarOpen((open) => !open)} />
      <div className="app-layout">
        <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
        <Outlet />
      </div>
    </>
  );
}
