import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Mail, Phone, Plus, Search, Trash2, Users, X } from "lucide-react";
import { Link } from "react-router-dom";
import { createParticipant, deleteParticipant, getParticipants } from "../services/api.js";

const blank = { name: "", email: "", phone: "" };

export default function Participants() {
  const [participants, setParticipants] = useState([]);
  const [form, setForm] = useState(blank);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    try { setParticipants(await getParticipants()); setError(""); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  const visible = useMemo(() => participants.filter((person) => `${person.name} ${person.email} ${person.phone}`.toLowerCase().includes(search.toLowerCase())), [participants, search]);

  async function handleCreate(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await createParticipant(form);
      setForm(blank);
      setShowForm(false);
      setMessage("Participant added to your guest list.");
      await load();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function handleDelete(person) {
    if (!window.confirm(`Remove ${person.name} from the participant list?`)) return;
    try { await deleteParticipant(person._id); setMessage("Participant removed."); await load(); }
    catch (err) { setError(err.message); }
  }

  return (
    <main className="main-content">
      <section className="page-title-row"><div><span className="eyebrow">YOUR COMMUNITY</span><h1>Participants</h1><p>Keep guest details together and easy to find.</p></div><button className="primary-button" onClick={() => setShowForm((open) => !open)}>{showForm ? <X size={16} /> : <Plus size={16} />}{showForm ? "Close" : "Add participant"}</button></section>
      {error && <div className="alert error" role="alert">{error}</div>}{message && <div className="alert success" role="status">{message}</div>}
      {showForm && <form className="event-form form-enter" onSubmit={handleCreate}><h2>Add a participant</h2><div className="form-grid"><label>Full name<input required maxLength={100} autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Guest name" /></label><label>Email address<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="guest@example.com" /></label><label>Phone number<input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 555 0100" /></label></div><div className="form-actions"><button className="primary-button" disabled={saving}>{saving ? "Adding..." : "Add participant"}</button><button type="button" className="secondary-button" onClick={() => { setShowForm(false); setForm(blank); }}>Cancel</button></div></form>}
      <section className="content-card participant-section"><div className="section-title-row"><div><span className="eyebrow">GUEST DIRECTORY</span><h2>{participants.length} {participants.length === 1 ? "participant" : "participants"}</h2></div><label className="search-field"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search participants" /></label></div>
        {loading ? <div className="loading-row"><span className="skeleton" /></div> : visible.length ? <div className="participant-grid">{visible.map((person) => <article className="participant-card" key={person._id}><div className="participant-card-top"><span className="participant-avatar">{person.name.slice(0, 1).toUpperCase()}</span><button className="icon-danger" onClick={() => handleDelete(person)} aria-label={`Delete ${person.name}`}><Trash2 size={16} /></button></div><h3>{person.name}</h3><p><Mail size={15} />{person.email}</p><p><Phone size={15} />{person.phone}</p><span className="participant-tag"><Users size={13} /> Guest</span></article>)}</div> : <div className="empty-state"><Users size={30} /><h3>{participants.length ? "No guests found" : "Start your guest list"}</h3><p>{participants.length ? "Try another name, email, or phone." : "Add participant details to prepare for your next event."}</p>{!participants.length && <button className="primary-button" onClick={() => setShowForm(true)}><Plus size={16} /> Add first participant</button>}</div>}
      </section>
      <Link className="text-link" to="/admin/registrations">Manage event registrations <ArrowUpRight size={15} /></Link>
    </main>
  );
}
