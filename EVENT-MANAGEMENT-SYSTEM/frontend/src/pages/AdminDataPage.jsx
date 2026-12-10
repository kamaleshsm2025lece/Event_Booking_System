import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { BadgePercent, Building2, Check, CheckSquare, Edit3, MapPinned, Plus, Search, Trash2, UserRoundCog, Utensils, X } from "lucide-react";
import { createAdminRecord, deleteAdminRecord, getAdminResource, getBookings, updateAdminRecord, setAssignmentStatus } from "../services/api.js";

const categoryOptions = ["Weddings", "Receptions", "Birthdays", "Business", "Dining", "Celebrity"];
const configs = {
  branches: { title: "Locations", description: "Manage the EventHub branches and service areas.", icon: MapPinned, fields: ["name", "city", "address", "phone", "description", "image", "active"] },
  venues: { title: "Halls & dining", description: "Manage halls, gardens, conference rooms, and dining spaces.", icon: Utensils, fields: ["name", "branch", "type", "categories", "description", "capacity", "pricePerEvent", "pricePerPerson", "amenities", "image", "active"] },
  "event-catalog": { title: "Event catalogue", description: "Build the experiences guests can discover and book.", icon: Building2, fields: ["title", "category", "subtitle", "description", "startingPrice", "capacity", "durationHours", "venueTypes", "image", "featured", "active"] },
  employees: { title: "Employees", description: "Maintain staff profiles and their employee IDs.", icon: UserRoundCog, fields: ["name", "role", "email", "phone", "skills", "branch", "active"] },
  assignments: { title: "Event assignments", description: "Assign employees to bookings, shifts, and duties.", icon: CheckSquare, fields: ["employee", "booking", "branch", "date", "startTime", "endTime", "duty", "status"] },
  vendors: { title: "Vendors & catering", description: "Keep catering, decor, photography, and service partners organized.", icon: Building2, fields: ["name", "category", "contactName", "email", "phone", "description", "branch", "rating", "active"] },
  discounts: { title: "Offers & discounts", description: "Create demo coupon codes for event and dining bookings.", icon: BadgePercent, fields: ["code", "type", "amount", "minimumSpend", "maxUses", "expiresAt", "active"] },
  reviews: { title: "Guest reviews", description: "Review guest feedback and choose which reviews appear publicly.", icon: Check, fields: ["customerName", "rating", "comment", "category", "approved"] }
};

const labels = { eventPackage: "Event package", pricePerEvent: "Hall price (₹)", pricePerPerson: "Dining price per guest (₹)", startingPrice: "Starting price (₹)", capacity: "Guest capacity", durationHours: "Duration (hours)", maxUses: "Maximum uses", minimumSpend: "Minimum spend (₹)", expiresAt: "Expiry date", venueTypes: "Suitable venues (comma separated)", categories: "Suitable categories (comma separated)", amenities: "Amenities (comma separated)", skills: "Skills (comma separated)", startTime: "Start time", endTime: "End time" };
const categories = ["Weddings", "Receptions", "Birthdays", "Business", "Dining", "Celebrity"];
const emptyForm = (fields) => Object.fromEntries(fields.map((field) => [field,
  ["active", "featured", "approved"].includes(field) ? true
    : ["rating", "capacity", "pricePerEvent", "pricePerPerson", "startingPrice", "durationHours", "amount", "minimumSpend", "maxUses"].includes(field) ? "0"
      : field === "status" ? "Assigned"
        : field === "type" ? fields.includes("pricePerEvent") ? "Banquet hall" : "Percent"
          : field === "category" ? fields.includes("startingPrice") ? "Weddings" : fields.includes("rating") ? "Catering" : "Weddings"
            : ""
]));

function displayValue(resource, item) {
  const place = item.branch?.name || item.branch?.city;
  const person = item.employee?.name || item.employee?.employeeId;
  if (resource === "branches") return `${item.city} · ${item.address}`;
  if (resource === "venues") return `${item.type} · ${place || "Location not set"} · ${item.capacity} guests`;
  if (resource === "event-catalog") return `${item.category} · from ₹${Number(item.startingPrice || 0).toLocaleString("en-IN")}`;
  if (resource === "employees") return `${item.employeeId} · ${item.role} · ${place || "No branch"}`;
  if (resource === "assignments") return `${person || "Staff member"} · ${item.date} · ${item.startTime}-${item.endTime} · ${item.status}`;
  if (resource === "vendors") return `${item.category} · ${item.phone}`;
  if (resource === "discounts") return `${item.type === "Percent" ? `${item.amount}% off` : `₹${item.amount} off`} · ${item.usedCount || 0}/${item.maxUses} used`;
  if (resource === "reviews") return `${"★".repeat(item.rating)}${"☆".repeat(5 - item.rating)} · ${item.approved ? "Published" : "Awaiting approval"}`;
  return "";
}

function getTitle(resource, item) {
  if (resource === "assignments") return item.duty;
  return item.name || item.title || item.code || item.customerName;
}

export default function AdminDataPage() {
  const location = useLocation();
  const resource = location.pathname.split("/").at(-1);
  const config = configs[resource] || configs.branches;
  const Icon = config.icon;
  const [records, setRecords] = useState([]);
  const [references, setReferences] = useState({ branches: [], employees: [], bookings: [] });
  const [form, setForm] = useState(emptyForm(config.fields));
  const [editingId, setEditingId] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true);
    try {
      const data = await getAdminResource(resource);
      setRecords(data);
      if (["venues", "employees", "assignments", "vendors"].includes(resource)) {
        const [branches, employees, bookings] = await Promise.all([getAdminResource("branches"), getAdminResource("employees"), getBookings().catch(() => [])]);
        setReferences({ branches, employees, bookings });
      }
      setError("");
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { setForm(emptyForm(config.fields)); setEditingId(""); setShowForm(false); load(); }, [resource]);

  const visible = useMemo(() => records.filter((record) => JSON.stringify(record).toLowerCase().includes(query.toLowerCase())), [records, query]);

  function beginEdit(record) {
    const next = emptyForm(config.fields);
    for (const field of config.fields) {
      const value = record[field];
      if (Array.isArray(value)) next[field] = value.join(", ");
      else if (value && typeof value === "object") next[field] = value._id || "";
      else if (value !== undefined && value !== null) next[field] = value;
    }
    setForm(next); setEditingId(record._id); setShowForm(true); window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cleanPayload() {
    const payload = { ...form };
    for (const key of config.fields) {
      if (["categories", "amenities", "skills", "venueTypes"].includes(key)) payload[key] = String(payload[key]).split(",").map((item) => item.trim()).filter(Boolean);
      else if (["active", "featured", "approved"].includes(key)) payload[key] = Boolean(payload[key]);
      else if (["capacity", "pricePerEvent", "pricePerPerson", "startingPrice", "durationHours", "rating", "amount", "minimumSpend", "maxUses"].includes(key)) payload[key] = Number(payload[key] || 0);
      else if (payload[key] === "") delete payload[key];
    }
    return payload;
  }

  async function handleSave(event) {
    event.preventDefault(); setError(""); setNotice("");
    try {
      const payload = cleanPayload();
      if (editingId) await updateAdminRecord(resource, editingId, payload);
      else await createAdminRecord(resource, payload);
      setNotice(editingId ? "Changes saved." : "Record added."); setShowForm(false); setEditingId(""); setForm(emptyForm(config.fields)); await load();
    } catch (err) { setError(err.message); }
  }

  async function remove(record) {
    if (!window.confirm(`Delete “${getTitle(resource, record)}”?`)) return;
    try { await deleteAdminRecord(resource, record._id); setNotice("Record deleted."); await load(); }
    catch (err) { setError(err.message); }
  }

  async function markAttendance(record) {
    const status = record.status === "Assigned" ? "Checked in" : record.status === "Checked in" ? "Completed" : "Assigned";
    try { await setAssignmentStatus(record._id, status); setNotice(`Assignment marked ${status.toLowerCase()}.`); await load(); }
    catch (err) { setError(err.message); }
  }

  function renderField(field) {
    const label = labels[field] || field.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase());
    if (["active", "featured", "approved"].includes(field)) return <label className="manager-switch" key={field}><input type="checkbox" checked={Boolean(form[field])} onChange={(event) => setForm({ ...form, [field]: event.target.checked })} /><span>{label}</span></label>;
    if (["branch", "employee", "booking"].includes(field)) {
      const options = field === "branch" ? references.branches : field === "employee" ? references.employees : references.bookings;
      return <label key={field}>{label}<select required={field !== "booking"} value={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.value })}><option value="">{field === "booking" ? "No booking linked" : `Select ${label.toLowerCase()}`}</option>{options.map((option) => <option value={option._id} key={option._id}>{field === "branch" ? `${option.name} · ${option.city}` : field === "employee" ? `${option.employeeId} · ${option.name}` : `${option.bookingRef} · ${option.date}`}</option>)}</select></label>;
    }
    if (["type", "category", "status"].includes(field)) {
      const options = field === "category" ? resource === "vendors" ? ["Catering", "Decor", "Photography", "Audio & lighting", "Florist", "Other"] : categories : field === "type" ? resource === "venues" ? ["Banquet hall", "Garden", "Conference room", "Restaurant", "Private dining"] : ["Percent", "Fixed"] : ["Assigned", "Checked in", "Completed", "Cancelled"];
      return <label key={field}>{label}<select value={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.value })}>{options.map((option) => <option key={option}>{option}</option>)}</select></label>;
    }
    const isLong = ["description", "comment", "amenities", "skills", "venueTypes", "categories"].includes(field);
    const type = ["capacity", "pricePerEvent", "pricePerPerson", "startingPrice", "durationHours", "rating", "amount", "minimumSpend", "maxUses"].includes(field) ? "number" : field === "expiresAt" || field === "date" ? "date" : field === "startTime" || field === "endTime" ? "time" : field === "email" ? "email" : "text";
    return <label className={isLong ? "manager-wide" : ""} key={field}>{label}{isLong ? <textarea required={field === "comment"} value={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.value })} /> : <input required={["name", "title", "city", "address", "capacity", "role", "duty", "code", "phone"].includes(field)} min={type === "number" ? 0 : undefined} value={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.value })} />}</label>;
  }

  return <main className="main-content">
    <section className="page-title-row"><div><span className="eyebrow">ADMIN MANAGEMENT</span><h1><Icon size={24} /> {config.title}</h1><p>{config.description}</p></div><button className="primary-button" onClick={() => { setEditingId(""); setForm(emptyForm(config.fields)); setShowForm((open) => !open); }}>{showForm ? <X size={16} /> : <Plus size={16} />}{showForm ? "Close" : "Add new"}</button></section>
    {error && <div className="alert error">{error}</div>}{notice && <div className="alert success">{notice}</div>}
    {showForm && <form className="event-form manager-form form-enter" onSubmit={handleSave}><h2>{editingId ? `Edit ${config.title.toLowerCase()}` : `Add ${config.title.toLowerCase()}`}</h2><div className="form-grid manager-grid">{config.fields.map(renderField)}</div><div className="form-actions"><button className="primary-button">{editingId ? "Save changes" : "Create record"}</button><button className="secondary-button" type="button" onClick={() => { setShowForm(false); setEditingId(""); }}>Cancel</button></div></form>}
    <section className="content-card"><div className="section-title-row"><div><span className="eyebrow">MANAGED RECORDS</span><h2>{records.length} records</h2></div><label className="search-field"><Search size={15} /><input placeholder="Search records" value={query} onChange={(event) => setQuery(event.target.value)} /></label></div>
      {loading ? <div className="loading-row"><span className="skeleton" /></div> : visible.length ? <div className="manager-list">{visible.map((record) => <article className="manager-row" key={record._id}><span className="manager-record-icon"><Icon size={17} /></span><div className="manager-record-copy"><strong>{getTitle(resource, record) || "Untitled"}</strong><small>{displayValue(resource, record)}</small></div>{resource === "employees" && <span className="employee-id">{record.employeeId}</span>}{resource === "assignments" && <button className="edit-link" onClick={() => markAttendance(record)}>{record.status === "Assigned" ? "Check in" : record.status === "Checked in" ? "Check out" : "Reopen"}</button>}{resource === "reviews" && <span className={`status-pill ${record.approved ? "completed" : "cancelled"}`}>{record.approved ? "Published" : "Pending"}</span>}<button className="edit-link" onClick={() => beginEdit(record)}><Edit3 size={14} /> Edit</button><button className="icon-danger" aria-label={`Delete ${getTitle(resource, record)}`} onClick={() => remove(record)}><Trash2 size={15} /></button></article>)}</div> : <div className="empty-state"><Icon size={29} /><h3>{records.length ? "No matching records" : `No ${config.title.toLowerCase()} yet`}</h3><p>{records.length ? "Try a different search." : "Add your first record to get started."}</p>{!records.length && <button className="primary-button" onClick={() => setShowForm(true)}><Plus size={15} /> Add first record</button>}</div>}
    </section>
  </main>;
}
