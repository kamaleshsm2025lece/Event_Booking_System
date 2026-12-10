import { CalendarDays, MapPin, Users, Trash2, Pencil } from "lucide-react";

export default function TaskCard({ event, onDelete, onEdit }) {
  return (
    <article className="event-card">
      <div className="event-card-top">
        <div className="event-icon"><CalendarDays size={20} /></div>
        <span className={`status-pill ${(event.status || "Upcoming").toLowerCase()}`}>
          {event.status || "Upcoming"}
        </span>
      </div>
      <h3>{event.title}</h3>
      <div className="event-detail"><CalendarDays size={15} /> {event.date}</div>
      <div className="event-detail"><MapPin size={15} /> {event.location}</div>
      <div className="event-detail"><Users size={15} /> {event.capacity} seats</div>
      {event.description && <p className="event-description">{event.description}</p>}
      <div className="card-actions">
        <button className="edit-link" onClick={() => onEdit(event)}><Pencil size={15} /> Edit</button>
        <button className="delete-link" onClick={() => onDelete(event._id)}><Trash2 size={15} /> Delete</button>
      </div>
    </article>
  );
}
