import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BadgePercent, CalendarDays, Check, MapPin, ShieldCheck } from "lucide-react";
import { createPublicBooking, getCatalog, validateDiscount } from "../services/api.js";

const initialForm = { bookingType: "Event", eventPackageId: "", branchId: "", venueId: "", date: "", startTime: "17:00", endTime: "22:00", guestCount: "80", customerName: "", customerEmail: "", customerPhone: "", notes: "", discountCode: "" };

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState({ events: [], venues: [], branches: [] });
  const [form, setForm] = useState({ ...initialForm, bookingType: searchParams.get("type") === "Dining" ? "Dining" : "Event", guestCount: searchParams.get("type") === "Dining" ? "2" : "80", eventPackageId: searchParams.get("packageId") || "", branchId: searchParams.get("branchId") || "", venueId: searchParams.get("venueId") || "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [discount, setDiscount] = useState(null);
  const [discountMessage, setDiscountMessage] = useState("");

  useEffect(() => { getCatalog().then(setCatalog).catch((err) => setError(err.message)).finally(() => setLoading(false)); }, []);

  const selectedPackage = catalog.events.find((item) => item._id === form.eventPackageId);
  const visibleVenues = catalog.venues.filter((venue) => {
    if (form.branchId && venue.branch?._id !== form.branchId) return false;
    if (form.bookingType === "Dining") return ["Restaurant", "Private dining"].includes(venue.type);
    if (["Restaurant", "Private dining"].includes(venue.type)) return false;
    return !selectedPackage?.venueTypes?.length || selectedPackage.venueTypes.includes(venue.type);
  });
  const selectedVenue = catalog.venues.find((item) => item._id === form.venueId);
  const subtotal = form.bookingType === "Dining" ? Number(selectedVenue?.pricePerPerson || 0) * Number(form.guestCount || 0) : Number(selectedPackage?.startingPrice || 0);
  const total = discount ? Math.max(0, discount.newTotal) : subtotal;

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    if (["eventPackageId", "venueId", "branchId", "guestCount", "bookingType"].includes(key)) setDiscount(null);
  }

  async function applyDiscount() {
    if (!form.discountCode.trim()) { setDiscountMessage("Enter a code first."); return; }
    try { const quote = await validateDiscount(form.discountCode, subtotal); setDiscount(quote); setDiscountMessage(`Nice! ₹${quote.amountOff.toLocaleString("en-IN")} discount applied.`); }
    catch (err) { setDiscount(null); setDiscountMessage(err.message); }
  }

  async function submit(event) {
    event.preventDefault(); setSaving(true); setError("");
    try {
      const booking = await createPublicBooking(form);
      navigate(`/booking/${booking.bookingRef}`, { state: { booking } });
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  if (loading) return <main className="booking-shell"><img className="booking-logo" src="/eventhub-logo.svg" alt="EventHub" /><p>Setting the table for you…</p></main>;

  return <main className="booking-page"><header className="booking-nav"><Link to="/" className="booking-back"><ArrowLeft size={16} /> Back to EventHub</Link><img src="/eventhub-logo.svg" alt="EventHub" /><span><ShieldCheck size={15} /> Secure booking request</span></header>
    <div className="booking-layout"><section className="booking-form-column"><span className="eyebrow">YOUR MOMENT STARTS HERE</span><h1>Let’s make it <em>yours.</em></h1><p className="booking-intro">Tell us a little about your plans. Our team will take it from here.</p>{error && <div className="alert error">{error}</div>}
      <form className="booking-form" onSubmit={submit}>
        <div className="booking-type-tabs"><button type="button" className={form.bookingType === "Event" ? "active" : ""} onClick={() => { update("bookingType", "Event"); update("venueId", ""); update("guestCount", "80"); }}>Event experience</button><button type="button" className={form.bookingType === "Dining" ? "active" : ""} onClick={() => { update("bookingType", "Dining"); update("eventPackageId", ""); update("venueId", ""); update("guestCount", "2"); update("startTime", "19:00"); update("endTime", "21:00"); }}>Dining reservation</button></div>
        {form.bookingType === "Event" && <label>Choose an experience<select required value={form.eventPackageId} onChange={(event) => { update("eventPackageId", event.target.value); update("venueId", ""); }}><option value="">Select an experience</option>{catalog.events.map((item) => <option key={item._id} value={item._id}>{item.category} · {item.title}</option>)}</select></label>}
        <div className="form-grid"><label>EventHub location<select required value={form.branchId} onChange={(event) => { update("branchId", event.target.value); update("venueId", ""); }}><option value="">Choose a location</option>{catalog.branches.map((branch) => <option key={branch._id} value={branch._id}>{branch.name} · {branch.city}</option>)}</select></label><label>Space<select required value={form.venueId} onChange={(event) => update("venueId", event.target.value)}><option value="">Choose a space</option>{visibleVenues.map((venue) => <option key={venue._id} value={venue._id}>{venue.name} · {venue.capacity} guests</option>)}</select></label></div>
        <div className="form-grid"><label>Date<input required type="date" min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={(event) => update("date", event.target.value)} /></label><label>Number of guests<input required type="number" min="1" max={selectedVenue?.capacity || undefined} value={form.guestCount} onChange={(event) => update("guestCount", event.target.value)} /></label><label>Start time<input required type="time" value={form.startTime} onChange={(event) => update("startTime", event.target.value)} /></label><label>End time<input required type="time" value={form.endTime} onChange={(event) => update("endTime", event.target.value)} /></label></div>
        <div className="booking-divider"><span>YOUR DETAILS</span></div><div className="form-grid"><label>Your name<input required maxLength={100} autoComplete="name" value={form.customerName} onChange={(event) => update("customerName", event.target.value)} placeholder="Full name" /></label><label>Phone number<input required type="tel" autoComplete="tel" value={form.customerPhone} onChange={(event) => update("customerPhone", event.target.value)} placeholder="+91 90000 00000" /></label><label className="form-full">Email address<input required type="email" autoComplete="email" value={form.customerEmail} onChange={(event) => update("customerEmail", event.target.value)} placeholder="you@example.com" /></label><label className="form-full">Anything we should know?<textarea maxLength={1000} value={form.notes} onChange={(event) => update("notes", event.target.value)} placeholder="Dietary needs, accessibility, or the feeling you have in mind" /></label></div>
        <div className="discount-entry"><label><BadgePercent size={16} /> Discount code<input value={form.discountCode} onChange={(event) => { update("discountCode", event.target.value.toUpperCase()); setDiscountMessage(""); }} placeholder="WELCOME10" /></label><button type="button" className="secondary-button" onClick={applyDiscount}>Apply code</button></div>{discountMessage && <p className={`discount-message ${discount ? "ok" : ""}`}>{discountMessage}</p>}
        <button className="primary-button booking-submit" disabled={saving || (form.bookingType === "Event" && !selectedPackage)}>{saving ? "Preparing your booking…" : "Request this experience"}<ArrowRight size={16} /></button><p className="booking-fineprint">This is a demo booking request. You won’t be charged unless you choose the simulated checkout on the next screen.</p>
      </form>
    </section>
    <aside className="booking-summary"><img src={form.bookingType === "Dining" ? "/category-dining.svg" : selectedPackage?.image || "/event-hero.svg"} alt="Selected EventHub experience"/><div className="booking-summary-content"><span className="eyebrow">A THOUGHTFUL START</span><h2>{form.bookingType === "Dining" ? selectedVenue?.name || "Your dining table" : selectedPackage?.title || "Your celebration"}</h2><p>{form.bookingType === "Dining" ? "A table, a menu, and time together." : selectedPackage?.subtitle || "Choose an experience to preview your plan."}</p><div className="summary-line"><span><MapPin size={14} /> {selectedVenue?.branch?.city || "Choose your location"}</span><span><CalendarDays size={14} /> {form.date || "Choose a date"}</span></div><div className="summary-line"><span>{selectedVenue?.name || "Choose your space"}</span><span>{form.guestCount || 0} guests</span></div><div className="price-line"><span>Estimated total</span><strong>₹{total.toLocaleString("en-IN")}</strong></div><small className="summary-tax-note">Final details are confirmed by the EventHub team.</small></div><div className="summary-assurance"><Check size={15} /> Thoughtfully hosted, from first hello to final farewell.</div></aside></div>
  </main>;
}
