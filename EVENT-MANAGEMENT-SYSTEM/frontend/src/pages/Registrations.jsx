import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Check, ClipboardList, Plus, Trash2, UserRound } from "lucide-react";
import { createRegistration, deleteRegistration, getEvents, getParticipants, getRegistrations, updateRegistration } from "../services/api.js";

export default function Registrations() {
  const [events, setEvents] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [selection, setSelection] = useState({ eventId: "", participantId: "" });
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("All registrations");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    try {
      const [eventList, guestList, registrationList] = await Promise.all([getEvents(), getParticipants(), getRegistrations()]);
      setEvents(eventList); setParticipants(guestList); setRegistrations(registrationList); setError("");
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  const visible = useMemo(() => registrations.filter((item) => filter === "All registrations" || item.status === filter), [registrations, filter]);

  async function handleCreate(event) {
    event.preventDefault();
    try { await createRegistration(selection); setSelection({ eventId: "", participantId: "" }); setShowForm(false); setMessage("Guest registered for the event."); await load(); }
    catch (err) { setError(err.message); }
  }

  async function toggleStatus(item) {
    const status = item.status === "Confirmed" ? "Cancelled" : "Confirmed";
    try { await updateRegistration(item._id, { status }); setMessage(`Registration ${status.toLowerCase()}.`); await load(); }
    catch (err) { setError(err.message); }
  }

  async function remove(item) {
    if (!window.confirm(`Delete the registration for ${item.participant?.name || "this guest"}?`)) return;
    try { await deleteRegistration(item._id); setMessage("Registration deleted."); await load(); }
    catch (err) { setError(err.message); }
  }

  return (
    <main className="main-content">
      <section className="page-title-row"><div><span className="eyebrow">GUEST MANAGEMENT</span><h1>Registrations</h1><p>Match your participants with the events they are attending.</p></div><button className="primary-button" onClick={() => setShowForm((open) => !open)}><Plus size={16} /> New registration</button></section>
      {error && <div className="alert error" role="alert">{error}</div>}{message && <div className="alert success" role="status">{message}</div>}
      {showForm && <form className="event-form form-enter" onSubmit={handleCreate}><h2>Register a guest</h2>{(!events.length || !participants.length) && <p className="inline-hint">Add at least one event and one participant before creating a registration.</p>}<div className="form-grid"><label>Event<select required value={selection.eventId} onChange={(e) => setSelection({ ...selection, eventId: e.target.value })}><option value="">Choose an event</option>{events.map((event) => <option key={event._id} value={event._id}>{event.title} · {event.date}</option>)}</select></label><label>Participant<select required value={selection.participantId} onChange={(e) => setSelection({ ...selection, participantId: e.target.value })}><option value="">Choose a participant</option>{participants.map((person) => <option key={person._id} value={person._id}>{person.name} · {person.email}</option>)}</select></label></div><button className="primary-button" disabled={!events.length || !participants.length}>Confirm registration</button></form>}
      <section className="content-card"><div className="section-title-row"><div><span className="eyebrow">ATTENDANCE</span><h2>{registrations.length} total registrations</h2></div><select className="compact-select" value={filter} onChange={(e) => setFilter(e.target.value)}><option>All registrations</option><option>Confirmed</option><option>Cancelled</option></select></div>
        {loading ? <div className="loading-row"><span className="skeleton" /></div> : visible.length ? <div className="registration-list">{visible.map((item) => <article className="registration-row" key={item._id}><span className="registration-icon"><ClipboardList size={19} /></span><div className="registration-main"><strong>{item.participant?.name || "Deleted participant"}</strong><small><UserRound size={13} /> {item.participant?.email || "—"}</small></div><div className="registration-event"><strong><CalendarDays size={14} /> {item.event?.title || "Deleted event"}</strong><small>{item.event?.date || "Date unavailable"}</small></div><span className={`status-pill ${item.status.toLowerCase()}`}>{item.status}</span><div className="row-actions"><button className="edit-link" onClick={() => toggleStatus(item)}><Check size={14} /> {item.status === "Confirmed" ? "Cancel" : "Confirm"}</button><button className="icon-danger" onClick={() => remove(item)} aria-label="Delete registration"><Trash2 size={15} /></button></div></article>)}</div> : <div className="empty-state"><ClipboardList size={30} /><h3>No registrations yet</h3><p>Create a registration to connect a guest with an event.</p><button className="primary-button" onClick={() => setShowForm(true)}><Plus size={16} /> Register a guest</button></div>}
      </section>
    </main>
  );
}
