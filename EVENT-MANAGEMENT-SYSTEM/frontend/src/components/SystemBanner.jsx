import { useEffect, useState } from "react";
import { getHealth } from "../services/api.js";

export default function SystemBanner({ user }) {
  const [status, setStatus] = useState("Checking");
  const [clock, setClock] = useState(new Date());

  useEffect(() => {
    let active = true;
    const check = async () => {
      try {
        await getHealth();
        if (active) setStatus("Online");
      } catch {
        if (active) setStatus("Offline");
      }
    };
    check();
    const healthTimer = setInterval(check, 15000);
    const clockTimer = setInterval(() => setClock(new Date()), 1000);
    return () => {
      active = false;
      clearInterval(healthTimer);
      clearInterval(clockTimer);
    };
  }, []);

  return (
    <section className="system-banner">
      <div>
        <span className="eyebrow">YOUR EVENT WORKSPACE</span>
        <h2>Welcome back, {user?.name || "Administrator"}</h2>
        <p>Here is what's happening with your events today.</p>
      </div>
      <div className="system-meta">
        <span className={`connection ${status === "Online" ? "connected" : "disconnected"}`}>
          <i /> API {status}
        </span>
        <strong>{clock.toLocaleTimeString()}</strong>
        <small>{clock.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}</small>
      </div>
    </section>
  );
}
