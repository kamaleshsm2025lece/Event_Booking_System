import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Check, Clock3, MapPin, ShieldCheck } from "lucide-react";
import QrCode from "../components/QrCode.jsx";
import { getPublicBooking, payDemoBooking } from "../services/api.js";

export default function BookingConfirmation() {
  const { reference } = useParams();
  const location = useLocation();
  const [booking, setBooking] = useState(location.state?.booking || null);
  const [loading, setLoading] = useState(!location.state?.booking);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (booking) return;
    getPublicBooking(reference).then(setBooking).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, [reference]);

  async function completeDemoPayment() {
    setPaying(true); setError("");
    try { const response = await payDemoBooking(reference); setBooking(response.booking); }
    catch (err) { setError(err.message); }
    finally { setPaying(false); }
  }

  if (loading) return <main className="booking-shell"><img className="booking-logo" src="/eventhub-logo.svg" alt="EventHub" /><p>Finding your booking…</p></main>;
  if (!booking) return <main className="booking-shell"><img className="booking-logo" src="/eventhub-logo.svg" alt="EventHub"/><h1>We couldn’t find that booking.</h1><p>{error}</p><Link className="primary-button" to="/">Return to EventHub</Link></main>;

  return <main className="confirmation-page"><header className="booking-nav"><Link to="/" className="booking-back"><ArrowLeft size={16} /> EventHub home</Link><img src="/eventhub-logo.svg" alt="EventHub"/><span><ShieldCheck size={15}/> Your booking details</span></header><section className="confirmation-card"><div className="confirmation-top"><span className="confirmation-check"><Check size={26}/></span><span className="eyebrow">REQUEST RECEIVED</span><h1>Something lovely<br/><em>is in the works.</em></h1><p>We’ve saved your booking details. Your EventHub team will confirm the request.</p></div><div className="confirmation-details"><div className="confirmation-info"><span className="booking-status">{booking.status}</span><h2>{booking.eventPackage?.title || booking.venue?.name}</h2><p>{booking.bookingType} · {booking.branch?.name}</p><div><CalendarDays size={16}/> {new Date(`${booking.date}T00:00:00`).toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"})}</div><div><Clock3 size={16}/> {booking.startTime}–{booking.endTime} · {booking.guestCount} guests</div><div><MapPin size={16}/> {booking.venue?.name}, {booking.branch?.city}</div><div className="booking-reference">REFERENCE <strong>{booking.bookingRef}</strong></div><div className="payment-status-line">Demo payment: <strong>{booking.paymentStatus}</strong></div></div><div className="ticket-qr"><QrCode value={booking.qrPayload || booking.bookingRef} size={160}/><small>BOOKING PASS · SAVE THIS REFERENCE</small></div></div><div className="confirmation-total"><span>Estimated booking total</span><strong>₹{Number(booking.totalAmount).toLocaleString("en-IN")}</strong></div>{error && <div className="alert error">{error}</div>}{booking.paymentStatus !== "Paid" ? <button className="primary-button demo-pay-button" onClick={completeDemoPayment} disabled={paying}>{paying ? "Completing demo checkout…" : "Complete demo payment"}<span>₹{Number(booking.totalAmount).toLocaleString("en-IN")}</span></button> : <div className="payment-success"><Check size={17}/> Demo payment complete — no real charge was taken.</div>}<div className="confirmation-actions"><button className="secondary-button" onClick={() => window.print()}>Print booking pass</button><Link to="/" className="quiet-link">Explore more experiences <ArrowLeft size={14}/></Link></div><small className="demo-note">This project uses simulated payments for demonstration. No money was charged.</small></section></main>;
}
