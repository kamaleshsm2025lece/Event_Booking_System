import { useEffect, useState } from "react";
import { Check, RotateCcw, Settings as SettingsIcon, ShieldCheck } from "lucide-react";

const defaultSettings = { workspaceName: "EventHub", eventReminders: true, participantUpdates: true };

export default function Settings({ user }) {
  const [settings, setSettings] = useState(defaultSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("eventhub-settings") || "null");
      if (stored) setSettings({ ...defaultSettings, ...stored });
    } catch {
      localStorage.removeItem("eventhub-settings");
    }
  }, []);

  function updateSetting(key, value) {
    setSettings((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function persist(value) {
    localStorage.setItem("eventhub-settings", JSON.stringify(value));
    window.dispatchEvent(new Event("eventhub:settings-changed"));
    setSaved(true);
  }

  function handleSave(event) {
    event.preventDefault();
    persist(settings);
  }

  function resetSettings() {
    setSettings(defaultSettings);
    persist(defaultSettings);
  }

  return (
    <main className="main-content">
      <section className="page-title-row"><div><span className="eyebrow">PREFERENCES</span><h1>Settings</h1><p>Make your workspace feel like yours.</p></div></section>
      <form className="settings-form" onSubmit={handleSave}>
        <section className="settings-card">
          <div className="settings-card-heading"><span className="settings-icon"><SettingsIcon size={19} /></span><div><h2>Workspace</h2><p>Choose the name shown at the bottom of your workspace menu.</p></div></div>
          <label className="settings-field">Workspace name<input required maxLength={60} value={settings.workspaceName} onChange={(event) => updateSetting("workspaceName", event.target.value)} /></label>
        </section>
        <section className="settings-card">
          <div className="settings-card-heading"><span className="settings-icon"><SettingsIcon size={19} /></span><div><h2>Notifications</h2><p>Choose which updates you want to see in this browser.</p></div></div>
          <label className="settings-toggle"><span><strong>Event reminders</strong><small>Remind me about upcoming events.</small></span><input type="checkbox" checked={settings.eventReminders} onChange={(event) => updateSetting("eventReminders", event.target.checked)} /></label>
          <label className="settings-toggle"><span><strong>Participant updates</strong><small>Show updates when participant information changes.</small></span><input type="checkbox" checked={settings.participantUpdates} onChange={(event) => updateSetting("participantUpdates", event.target.checked)} /></label>
        </section>
        <section className="settings-card account-settings-card">
          <div className="settings-card-heading"><span className="settings-icon"><ShieldCheck size={19} /></span><div><h2>Administrator account</h2><p>Your current signed-in account.</p></div></div>
          <div className="account-details"><span className="account-avatar">{(user?.name || "A").slice(0, 1).toUpperCase()}</span><span><strong>{user?.name || "Administrator"}</strong><small>{user?.email}</small></span><span className="role-pill">Admin</span></div>
        </section>
        <div className="settings-actions"><button className="secondary-button" type="button" onClick={resetSettings}><RotateCcw size={15} /> Reset preferences</button>{saved && <span className="settings-saved"><Check size={16} /> Saved on this browser</span>}<button className="primary-button" type="submit">Save settings</button></div>
      </form>
    </main>
  );
}
