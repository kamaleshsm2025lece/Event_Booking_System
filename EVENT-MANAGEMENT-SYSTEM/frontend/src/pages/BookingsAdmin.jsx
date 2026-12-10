import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Check, Clock3, CreditCard, MapPin, Search, Ticket, Trash2, Users } from "lucide-react";
import QrCode from "../components/QrCode.jsx";
import { deleteBooking, getBookings, updateBooking } from "../services/api.js";

export default function BookingsAdmin() {
  const [bookings, setBookings] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All bookings");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [ticket, setTicket] = useState(null);

  async function load() {
    setLoading(true);
    try { setBookings(await getBookings()); setError(""); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  const visible = useMemo(() => bookings.filter((booking) => {
    const haystack = `${booking.bookingRef} ${booking.customerName} ${booking.customerEmail} ${booking.eventPackage?.title || ""} ${booking.venue?.name || ""}`.toLowerCase();
    return haystack.includes(query.toLowerCase()) && (status === "All bookings" || booking.status === status);
  }), [bookings, query, status]);

  async function changeStatus(booking, next) {
    try { await updateBooking(booking._id, { status: next }); setNotice(`Booking ${booking.bookingRef} marked ${next.toLowerCase()}.`); await load(); }
    catch (err) { setError(err.message); }
  }

  async function remove(booking) {
    if (!window.confirm(`Delete booking ${booking.bookingRef}?`)) return;
    try { await deleteBooking(booking._id); setNotice("Booking deleted."); await load(); }
    catch (err) { setError(err.message); }
  }

  async function copyReference(reference) {
    try { await navigator.clipboard.writeText(reference); setNotice("Booking reference copied."); }
    catch { setNotice(`Booking reference: ${reference}`); }
  }

  return <main className="main-content"><section className="page-title-row"><div><span className="eyebrow">GUEST EXPERIENCE</span><h1>Bookings</h1><p>Review incoming event and dining requests in one place.</p></div><div className="booking-count-badge"><Ticket size={17}/>{bookings.length} requests</div></section>
    {error && <div className="alert error">{error}</div>}{notice && <div className="alert success">{notice}</div>}
    <section className="content-card"><div className="section-title-row"><div><span className="eyebrow">BOOKING DESK</span><h2>Guest requests</h2></div><div className="booking-filters"><label className="search-field"><Search size={15}/><input placeholder="Search guest or reference" value={query} onChange={(event) => setQuery(event.target.value)}/></label><select className="compact-select" value={status} onChange={(event) => setStatus(event.target.value)}><option>All bookings</option><option>Requested</option><option>Confirmed</option><option>Cancelled</option><option>Completed</option></select></div></div>
      {loading ? <div className="loading-row"><span className="skeleton"/></div> : visible.length ? <div className="booking-admin-list">{visible.map((booking) => <article className="booking-admin-card" key={booking._id}><div className="booking-admin-head"><div><span className={`status-pill ${booking.status.toLowerCase()}`}>{booking.status}</span><span className="booking-ref-tag">{booking.bookingRef}</span></div><button className="icon-danger" onClick={() => remove(booking)} aria-label="Delete booking"><Trash2 size={15}/></button></div><h3>{booking.eventPackage?.title || booking.venue?.name || "EventHub reservation"}</h3><div className="booking-admin-details"><span><Users size={14}/> {booking.customerName} · {booking.guestCount} guests</span><span><CalendarDays size={14}/> {booking.date}</span><span><Clock3 size={14}/> {booking.startTime}–{booking.endTime}</span><span><MapPin size={14}/> {booking.venue?.name} · {booking.branch?.city}</span><span><CreditCard size={14}/> {booking.paymentStatus} · ₹{Number(booking.totalAmount).toLocaleString("en-IN")}</span></div><div className="booking-admin-actions"><button className="edit-link" onClick={() => setTicket(booking)}><Ticket size={14}/> View QR pass</button><button className="edit-link" onClick={() => copyReference(booking.bookingRef)}>Copy reference</button>{booking.status !== "Confirmed" && <button className="primary-button compact-button" onClick={() => changeStatus(booking, "Confirmed")}><Check size={14}/> Confirm</button>}{booking.status !== "Cancelled" && <button className="delete-link" onClick={() => changeStatus(booking, "Cancelled")}>Cancel</button>}</div></article>)}</div> : <div className="empty-state"><Ticket size={29}/><h3>No booking requests yet</h3><p>Guest requests will show here after they reserve an experience.</p></div>}
    </section>
    {ticket && <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setTicket(null); }}><section className="ticket-modal" role="dialog" aria-modal="true" aria-labelledby="ticket-title"><button className="modal-close" onClick={() => setTicket(null)} aria-label="Close ticket">×</button><span className="eyebrow">EVENTHUB BOOKING PASS</span><h2 id="ticket-title">{ticket.bookingRef}</h2><p>{ticket.customerName} · {ticket.eventPackage?.title || ticket.venue?.name}</p><QrCode value={ticket.qrPayload || ticket.bookingRef} size={190}/><small>Demo QR booking reference</small><button className="primary-button" onClick={() => window.print()}>Print pass</button></section></div>}
  </main>;
}
