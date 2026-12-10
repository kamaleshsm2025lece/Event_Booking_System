import { useEffect, useState } from "react";
import { AtSign, Bell, MessageCircle, Send } from "lucide-react";
import { createNotificationPreview, getNotificationLogs } from "../services/api.js";

const blank = { channel: "Email", recipient: "", subject: "Your EventHub booking update", message: "We’re looking forward to welcoming you. Your event details are ready in your booking pass." };

export default function NotificationCenter() {
  const [form, setForm] = useState(blank);
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  async function load() { try { setLogs(await getNotificationLogs()); setError(""); } catch (err) { setError(err.message); } finally { setLoading(false); } }
  useEffect(() => { load(); }, []);

  async function submit(event) {
    event.preventDefault();
    try { await createNotificationPreview(form); setNotice("Preview saved to the notification log. No message was sent."); setForm(blank); await load(); }
    catch (err) { setError(err.message); }
  }

  return <main className="main-content"><section className="page-title-row"><div><span className="eyebrow">DEMO MESSAGE STUDIO</span><h1>Message previews</h1><p>Draft guest reminders and inspect the message log before connecting a delivery provider.</p></div><span className="preview-only-badge"><Bell size={15}/> Preview only</span></section>{error && <div className="alert error">{error}</div>}{notice && <div className="alert success">{notice}</div>}
    <div className="message-layout"><form className="event-form message-form" onSubmit={submit}><h2>Create a reminder preview</h2><div className="message-channel-tabs"><button type="button" className={form.channel === "Email" ? "active" : ""} onClick={() => setForm({ ...form, channel: "Email" })}><AtSign size={15}/> Email</button><button type="button" className={form.channel === "WhatsApp" ? "active" : ""} onClick={() => setForm({ ...form, channel: "WhatsApp" })}><MessageCircle size={15}/> WhatsApp</button></div><label>{form.channel === "Email" ? "Recipient email" : "Recipient phone"}<input required type={form.channel === "Email" ? "email" : "tel"} value={form.recipient} onChange={(event) => setForm({ ...form, recipient: event.target.value })} placeholder={form.channel === "Email" ? "guest@example.com" : "+91 90000 00000"}/></label>{form.channel === "Email" && <label>Subject<input required maxLength={140} value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })}/></label>}<label>Message<textarea required maxLength={1600} rows={5} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })}/></label><button className="primary-button"><Send size={15}/> Save preview</button><p className="demo-disclaimer">Email and WhatsApp delivery are not connected in this demo. This stores a preview only.</p></form><section className="content-card message-preview"><span className="eyebrow">LIVE PREVIEW</span><div className="preview-envelope"><div className="preview-envelope-top"><img src="/eventhub-logo.svg" alt="EventHub"/><span>{form.channel} preview</span></div>{form.channel === "Email" && <small>{form.subject}</small>}<p>{form.message || "Your message will appear here."}</p><div>— The EventHub team</div></div></section></div>
    <section className="content-card notification-log"><div className="section-title-row"><div><span className="eyebrow">ACTIVITY</span><h2>Recent previews</h2></div><span className="muted">{logs.length} saved</span></div>{loading ? <p className="muted">Loading previews…</p> : logs.length ? <div className="notification-log-list">{logs.map((log) => <article key={log._id}><span className="notification-channel-icon">{log.channel.startsWith("Email") ? <AtSign size={16}/> : <MessageCircle size={16}/>}</span><div><strong>{log.subject || log.channel}</strong><small>{log.channel} · {log.recipient} · {new Date(log.createdAt).toLocaleString()}</small><p>{log.message}</p></div><span className="status-pill completed">{log.status}</span></article>)}</div> : <div className="empty-state"><Bell size={25}/><h3>No message previews yet</h3><p>Draft an email or WhatsApp reminder to see it here.</p></div>}</section>
  </main>;
}
