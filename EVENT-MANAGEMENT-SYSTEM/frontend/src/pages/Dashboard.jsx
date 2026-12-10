import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CalendarDays, Users, CalendarCheck, Plus, Search, ListTodo, Sparkles } from "lucide-react";
import SystemBanner from "../components/SystemBanner.jsx";
import TaskCard from "../components/TaskCard.jsx";
import { createEvent, deleteEvent, getEvents, getParticipants, updateEvent } from "../services/api.js";

const emptyForm = { title: "", date: "", location: "", capacity: "50", description: "", status: "Upcoming" };

export default function Dashboard({ user }) {
  const location = useLocation();
  const [events, setEvents] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All events");

  async function loadData() {
    setLoading(true);
    try {
      const [eventData, participantData] = await Promise.all([getEvents(), getParticipants()]);
      setEvents(eventData);
      setParticipants(participantData);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);
  useEffect(() => {
    if (location.hash === "#events") document.getElementById("events")?.scrollIntoView({ behavior: "smooth" });
  }, [location.hash]);

  const upcomingCount = useMemo(() => events.filter((event) => event.status === "Upcoming").length, [events]);
  const filteredEvents = useMemo(() => events.filter((event) => {
    const matchesSearch = `${event.title} ${event.location}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (filter === "All events" || event.status === filter);
  }), [events, filter, search]);

  function startEdit(event) {
    setEditingId(event._id);
    setForm({ title: event.title, date: event.date, location: event.location, capacity: String(event.capacity), description: event.description || "", status: event.status || "Upcoming" });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const payload = { ...form, capacity: Number(form.capacity) };
      if (editingId) await updateEvent(editingId, payload);
      else await createEvent(payload);
      setMessage(editingId ? "Event details updated." : "Event created successfully.");
      closeForm();
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this event? Existing registrations will remain until removed.")) return;
    try {
      await deleteEvent(id);
      setMessage("Event deleted.");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="main-content" id="dashboard">
      <SystemBanner user={user} />
      {error && <div className="alert error" role="alert">{error}</div>}
      {message && <div className="alert success" role="status">{message}</div>}

      <section className="dashboard-hero">
        <div><span className="eyebrow"><Sparkles size={13} /> YOUR EVENT STUDIO</span><h1>Make room for<br /><span>great moments.</span></h1><p>Plan gatherings, welcome your guests, and keep every detail on track.</p></div>
        <img src="/event-hero.svg" alt="Illustration of an event invitation and calendar" />
      </section>

      <section className="page-title-row dashboard-title-row">
        <div><span className="eyebrow">OVERVIEW</span><h2>Workspace overview</h2><p>Your event operations at a glance.</p></div>
        <button className="primary-button" onClick={() => { setEditingId(null); setForm(emptyForm); setShowForm((show) => !show); }}><Plus size={17} /> Create event</button>
      </section>

      {showForm && <form className="event-form form-enter" onSubmit={handleSave}>
        <div className="section-title-row"><h2>{editingId ? "Edit event" : "Create a new event"}</h2><button type="button" className="icon-button" onClick={closeForm} aria-label="Close event form">×</button></div>
        <div className="form-grid">
          <label>Event name<input required maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Annual Tech Fest" /></label>
          <label>Date<input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
          <label>Location<input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Venue or address" /></label>
          <label>Seat capacity<input required type="number" min="1" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} /></label>
          <label>Event status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Upcoming</option><option>Completed</option><option>Cancelled</option></select></label>
        </div>
        <label>Description<textarea maxLength={1000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Tell guests what to expect" /></label>
        <div className="form-actions"><button className="primary-button" type="submit" disabled={saving}>{saving ? "Saving..." : editingId ? "Save changes" : "Create event"}</button><button className="secondary-button" type="button" onClick={closeForm}>Cancel</button></div>
      </form>}

      <section className="stats-grid">
        <Link className="stat-card stat-link" to="/#events"><div className="stat-label"><span>Total events</span><CalendarDays /></div><strong>{events.length}</strong><small>Events in your workspace</small></Link>
        <Link className="stat-card stat-link" to="/admin/participants"><div className="stat-label"><span>Participants</span><Users /></div><strong>{participants.length}</strong><small>People in your guest list</small></Link>
        <Link className="stat-card stat-link" to="/#events"><div className="stat-label"><span>Upcoming events</span><CalendarCheck /></div><strong>{upcomingCount}</strong><small>Scheduled gatherings</small></Link>
      </section>

      <section className="events-section" id="events">
        <div className="section-title-row events-heading"><div><span className="eyebrow">STAY ORGANIZED</span><h2>Recent events</h2></div><span className="muted">{events.length} total</span></div>
        <div className="event-toolbar"><label className="search-field"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search events or venues" /></label><select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter events"><option>All events</option><option>Upcoming</option><option>Completed</option><option>Cancelled</option></select></div>
        {loading ? <div className="loading-row"><span className="skeleton" /><span className="skeleton" /></div> : filteredEvents.length ? <div className="events-grid">{filteredEvents.map((event) => <TaskCard key={event._id} event={event} onEdit={startEdit} onDelete={handleDelete} />)}</div> : <div className="empty-state"><CalendarDays size={30} /><h3>{events.length ? "No matching events" : "Your calendar is waiting"}</h3><p>{events.length ? "Try another search or filter." : "Create your first event and start bringing people together."}</p>{!events.length && <button className="primary-button" onClick={() => setShowForm(true)}><Plus size={16} /> Create your first event</button>}</div>}
      </section>

      <Link className="admin-todo-nudge" to="/admin/tasks"><span className="todo-nudge-icon"><ListTodo size={19} /></span><span><strong>Keep the little details on track</strong><small>Open your admin TODO board</small></span><span className="arrow-nudge">→</span></Link>
    </main>
  );
}
