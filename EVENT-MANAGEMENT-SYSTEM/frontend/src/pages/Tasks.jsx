import { useEffect, useMemo, useState } from "react";
import { CalendarClock, Check, Circle, ListTodo, Plus, Trash2 } from "lucide-react";
import { createTask, deleteTask, getTasks, updateTask } from "../services/api.js";

const blank = { title: "", description: "", dueDate: "", priority: "Medium" };
const statuses = ["Todo", "In progress", "Done"];

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(blank);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("All tasks");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    try { setTasks(await getTasks()); setError(""); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  const counts = useMemo(() => ({ todo: tasks.filter((task) => task.status === "Todo").length, progress: tasks.filter((task) => task.status === "In progress").length, done: tasks.filter((task) => task.status === "Done").length }), [tasks]);
  const visible = useMemo(() => tasks.filter((task) => filter === "All tasks" || task.status === filter), [tasks, filter]);

  async function handleCreate(event) {
    event.preventDefault();
    try { await createTask(form); setForm(blank); setShowForm(false); setMessage("Admin task added to the board."); await load(); }
    catch (err) { setError(err.message); }
  }

  async function advance(task) {
    const next = statuses[(statuses.indexOf(task.status) + 1) % statuses.length];
    try { await updateTask(task._id, { status: next }); await load(); }
    catch (err) { setError(err.message); }
  }

  async function remove(task) {
    if (!window.confirm(`Delete “${task.title}”?`)) return;
    try { await deleteTask(task._id); setMessage("Task deleted."); await load(); }
    catch (err) { setError(err.message); }
  }

  return (
    <main className="main-content">
      <section className="page-title-row"><div><span className="eyebrow">ADMIN WORKSPACE</span><h1>TODO board</h1><p>Keep the behind-the-scenes details moving, one small win at a time.</p></div><button className="primary-button" onClick={() => setShowForm((open) => !open)}><Plus size={16} /> Add task</button></section>
      {error && <div className="alert error" role="alert">{error}</div>}{message && <div className="alert success" role="status">{message}</div>}
      <section className="task-summary"><div><Circle size={15} /><span>To do</span><strong>{counts.todo}</strong></div><div><CalendarClock size={15} /><span>In progress</span><strong>{counts.progress}</strong></div><div><Check size={15} /><span>Completed</span><strong>{counts.done}</strong></div></section>
      {showForm && <form className="event-form form-enter" onSubmit={handleCreate}><h2>Plan an admin task</h2><div className="form-grid"><label>Task title<input required maxLength={140} autoFocus value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Confirm venue booking" /></label><label>Due date<input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></label><label>Priority<select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}><option>Low</option><option>Medium</option><option>High</option></select></label></div><label>Description<textarea maxLength={1000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Add a helpful note" /></label><button className="primary-button">Add to TODO board</button></form>}
      <section className="content-card"><div className="section-title-row"><div><span className="eyebrow">ADMIN CHECKLIST</span><h2>{tasks.length} {tasks.length === 1 ? "task" : "tasks"}</h2></div><select className="compact-select" value={filter} onChange={(e) => setFilter(e.target.value)}><option>All tasks</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select></div>
        {loading ? <div className="loading-row"><span className="skeleton" /></div> : visible.length ? <div className="todo-list">{visible.map((task) => <article className={`todo-item ${task.status === "Done" ? "todo-done" : ""}`} key={task._id}><button className="todo-check" onClick={() => advance(task)} aria-label={`Change status for ${task.title}`} title={`Current status: ${task.status}`}><Check size={16} /></button><div className="todo-copy"><strong>{task.title}</strong>{task.description && <p>{task.description}</p>}<span>{task.dueDate ? `Due ${new Date(`${task.dueDate}T00:00:00`).toLocaleDateString()}` : "No due date"}</span></div><span className={`priority-badge priority-${task.priority.toLowerCase()}`}>{task.priority}</span><select className="task-status-select" value={task.status} onChange={(e) => updateTask(task._id, { status: e.target.value }).then(load).catch((err) => setError(err.message))} aria-label={`Status of ${task.title}`}>{statuses.map((status) => <option key={status}>{status}</option>)}</select><button className="icon-danger" onClick={() => remove(task)} aria-label={`Delete ${task.title}`}><Trash2 size={15} /></button></article>)}</div> : <div className="empty-state"><ListTodo size={30} /><h3>Your admin checklist starts here</h3><p>Add reminders for bookings, guest lists, and event-day preparations.</p><button className="primary-button" onClick={() => setShowForm(true)}><Plus size={16} /> Add first task</button></div>}
      </section>
    </main>
  );
}
