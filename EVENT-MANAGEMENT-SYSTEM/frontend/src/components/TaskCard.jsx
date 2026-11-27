import { CalendarDays, MapPin, Users, Trash2 } from "lucide-react";

export default function TaskCard({ event, onDelete }) {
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
      <button className="delete-link" onClick={() => onDelete(event._id)}>
        <Trash2 size={15} /> Delete event
      </button>
    </article>
  );
}
