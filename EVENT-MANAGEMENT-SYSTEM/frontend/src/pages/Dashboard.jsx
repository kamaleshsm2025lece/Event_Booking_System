import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Users, CalendarCheck, Plus, X } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import Sidebar from "../components/Sidebar.jsx";
import SystemBanner from "../components/SystemBanner.jsx";
import TaskCard from "../components/TaskCard.jsx";
import { createEvent, deleteEvent, getEvents, getParticipants } from "../services/api.js";

const emptyForm = { title: "", date: "", location: "", capacity: "50", description: "" };

export default function Dashboard() {
  const [events, setEvents] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadData() {
    setLoading(true);
    try {
      const [eventData, participantData] = await Promise.all([getEvents(), getParticipants()]);
      setEvents(eventData);
      setParticipants(participantData);
      setError("");
    } catch (err) {
      setError(`${err.message}. Check that the backend and MongoDB are running.`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  const upcomingCount = useMemo(
    () => events.filter((event) => event.status === "Upcoming").length,
    [events]
  );

  async function handleCreate(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await createEvent({ ...form, capacity: Number(form.capacity) });
      setForm(emptyForm);
      setShowForm(false);
      setMessage("Event created successfully.");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this event?")) return;
    try {
      await deleteEvent(id);
      setMessage("Event deleted.");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      <div className="app-layout">
        <Sidebar open={sidebarOpen} />
        <main className="main-content" id="dashboard">
          <SystemBanner />
          {error && <div className="alert error">{error}</div>}
          {message && <div className="alert success">{message}</div>}

          <section className="page-title-row">
            <div>
              <span className="eyebrow">OVERVIEW</span>
              <h1>Dashboard</h1>
              <p>Track and manage all your events from one place.</p>
            </div>
            <button className="primary-button" onClick={() => setShowForm(!showForm)}>
              {showForm ? <X size={17} /> : <Plus size={17} />}
              {showForm ? "Close" : "Create event"}
            </button>
          </section>

          {showForm && (
            <form className="event-form" onSubmit={handleCreate}>
              <h2>Create a new event</h2>
              <div className="form-grid">
                <label>Event name<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Annual Tech Fest" /></label>
                <label>Date<input required type="date" min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
                <label>Location<input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Venue or address" /></label>
                <label>Seat capacity<input required type="number" min="1" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} /></label>
              </div>
              <label>Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Tell people about this event" /></label>
              <button className="primary-button" type="submit">Save event</button>
            </form>
          )}

          <section className="stats-grid">
            <div className="stat-card"><div className="stat-label"><span>Total events</span><CalendarDays /></div><strong>{events.length}</strong><small>Events in your workspace</small></div>
            <div className="stat-card"><div className="stat-label"><span>Participants</span><Users /></div><strong>{participants.length}</strong><small>Registered participants</small></div>
            <div className="stat-card"><div className="stat-label"><span>Upcoming events</span><CalendarCheck /></div><strong>{upcomingCount}</strong><small>Scheduled events</small></div>
          </section>

          <section className="events-section" id="events">
            <div className="section-title-row">
              <div><span className="eyebrow">STAY ORGANIZED</span><h2>Recent events</h2></div>
              <span className="muted">{events.length} total</span>
            </div>
            {loading ? <p className="muted">Loading events...</p> :
              events.length ? (
                <div className="events-grid">
                  {events.map((event) => <TaskCard key={event._id} event={event} onDelete={handleDelete} />)}
                </div>
              ) : <div className="empty-state"><CalendarDays size={30} /><h3>No events yet</h3><p>Create your first event to get started.</p><button className="primary-button" onClick={() => setShowForm(true)}>Create your first event</button></div>
            }
          </section>
        </main>
      </div>
    </>
  );
}
