import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronRight, MapPin, Menu, ShieldCheck, Sparkles, Star, Utensils } from "lucide-react";
import { createPublicReview, getCatalog } from "../services/api.js";

const categories = ["All", "Weddings", "Receptions", "Birthdays", "Business", "Dining", "Celebrity"];
const imageFor = (category) => ({ Weddings: "/category-wedding.svg", Receptions: "/category-reception.svg", Birthdays: "/category-birthday.svg", Business: "/category-business.svg", Dining: "/category-dining.svg", Celebrity: "/category-celebrity.svg" }[category] || "/event-hero.svg");

export default function PublicHome() {
  const [catalog, setCatalog] = useState({ events: [], venues: [], branches: [], reviews: [] });
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [error, setError] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [review, setReview] = useState({ customerName: "", rating: 5, comment: "", category: "EventHub" });
  const [reviewMessage, setReviewMessage] = useState("");

  useEffect(() => {
    getCatalog().then(setCatalog).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  const visibleEvents = useMemo(() => category === "All" ? catalog.events : catalog.events.filter((event) => event.category === category), [catalog.events, category]);

  async function submitReview(event) {
    event.preventDefault();
    try {
      const result = await createPublicReview(review);
      setReviewMessage(result.message);
      setReview({ customerName: "", rating: 5, comment: "", category: "EventHub" });
      setReviewOpen(false);
    } catch (err) { setReviewMessage(err.message); }
  }

  return <div className="public-site">
    <header className="public-nav"><Link to="/" className="public-brand"><img src="/eventhub-logo.svg" alt="EventHub" /></Link><nav><a href="#experiences">Experiences</a><a href="#venues">Spaces</a><a href="#reviews">Guest stories</a></nav><div className="public-nav-actions"><Link className="text-login" to="/login">Admin sign in</Link><Link className="primary-button" to="/book">Plan your event <ArrowRight size={16} /></Link><button className="public-menu-button" aria-label="Explore experiences" onClick={() => document.getElementById("experiences")?.scrollIntoView({ behavior: "smooth" })}><Menu size={20} /></button></div></header>

    <main>
      <section className="public-hero">
        <div className="public-hero-content"><span className="eyebrow"><Sparkles size={13} /> THE ART OF BRINGING PEOPLE TOGETHER</span><h1>Moments made<br /><em>magnificent.</em></h1><p>From intimate dinners to once-in-a-lifetime celebrations, find the setting and care your occasion deserves.</p><div className="hero-actions"><Link className="primary-button" to="/book">Explore experiences <ArrowRight size={16} /></Link><a className="quiet-link" href="#experiences">Discover EventHub <ArrowDown size={15} /></a></div><div className="hero-trust"><span><ShieldCheck size={15} /> Thoughtfully hosted</span><span><Star size={15} /> Made for your moment</span></div></div>
        <div className="hero-art"><img src="/event-hero.svg" alt="A glowing invitation for an elegant celebration" /><div className="hero-note"><span className="note-sparkle">✦</span><strong>Your day.<br />Your kind of magic.</strong><small>We’ll take care of the details.</small></div><span className="hero-art-caption">AN OCCASION, ELEVATED</span></div>
        <div className="hero-bottom-line"><span>EVENTS · DINING · GATHERINGS</span><span>01 — 06</span></div>
      </section>

      <section className="category-strip" aria-label="Event categories">{categories.slice(1).map((item, index) => <button key={item} className={`category-chip ${category === item ? "selected" : ""}`} onClick={() => { setCategory(item); setShowAll(false); document.getElementById("experiences")?.scrollIntoView({ behavior: "smooth" }); }}><span>0{index + 1}</span>{item}<ChevronRight size={14} /></button>)}</section>

      <section className="public-section experiences-section" id="experiences"><div className="public-section-heading"><div><span className="eyebrow">CURATED FOR THE WAY YOU CELEBRATE</span><h2>Find your <em>kind</em> of occasion.</h2><p>Beautifully considered packages, ready to make your own.</p></div><Link className="quiet-link" to="/book">View all experiences <ArrowUpRight size={15} /></Link></div>
        <div className="category-tabs">{categories.map((item) => <button key={item} className={category === item ? "active" : ""} onClick={() => { setCategory(item); setShowAll(false); }}>{item}</button>)}</div>
        {error && <div className="public-error">{error} — the catalogue will appear when the backend is running.</div>}
        {loading ? <div className="public-card-grid">{[1, 2, 3].map((item) => <div className="experience-skeleton" key={item} />)}</div> : visibleEvents.length ? <><div className="public-card-grid">{visibleEvents.slice(0, showAll ? visibleEvents.length : 12).map((experience, index) => <article className="experience-card" style={{ "--card-index": index % 12 }} key={experience._id}><Link className="experience-image" to={`/book?packageId=${experience._id}`}><img src={experience.image || imageFor(experience.category)} alt={`${experience.category} experience`} onError={(event) => { event.currentTarget.src = imageFor(experience.category); }} />{experience.featured && <span className="featured-badge"><Sparkles size={12} /> EDITOR’S PICK</span>}<span className="experience-category">{experience.category}</span></Link><div className="experience-card-copy"><h3>{experience.title}</h3><p>{experience.subtitle || experience.description}</p><div className="experience-card-meta"><span><UsersLabel /> Up to {experience.capacity} guests</span><span>From ₹{Number(experience.startingPrice || 0).toLocaleString("en-IN")}</span></div><Link className="experience-book-link" to={`/book?packageId=${experience._id}`}>Explore experience <ArrowRight size={14} /></Link></div></article>)}</div>{visibleEvents.length > 12 && <button className="load-more-experiences" onClick={() => setShowAll((value) => !value)}>{showAll ? "Show fewer experiences" : `Show all ${visibleEvents.length} experiences`} <ArrowDown size={14}/></button>}</> : <div className="public-empty"><CalendarDays size={24} /><h3>{error ? "Catalogue connection pending" : "Experiences are being prepared"}</h3><p>Run the demo-data seed script to load the 50+ experiences.</p><Link to="/login">Admin sign in <ArrowRight size={14} /></Link></div>}
      </section>

      <section className="signature-band"><div className="signature-image"><img src="/category-dining.svg" alt="An elegant dining setting" /></div><div className="signature-copy"><span className="eyebrow">A TABLE WITH A LITTLE MORE SOUL</span><h2>Dining that<br /><em>feels like an occasion.</em></h2><p>Choose your table, gather your favourite people, and leave the details to us.</p><Link className="primary-button" to="/book?type=Dining">Reserve a dining experience <ArrowRight size={15} /></Link></div><div className="signature-number">02<span>/ 06</span></div></section>

      <section className="public-section venues-section" id="venues"><div className="public-section-heading"><div><span className="eyebrow">SPACES WITH A SENSE OF PLACE</span><h2>Set the scene.</h2><p>Thoughtful rooms and beautiful backdrops for every way of gathering.</p></div><Link className="quiet-link" to="/book">Find a space <ArrowRight size={15} /></Link></div><div className="venue-card-grid">{catalog.venues.slice(0, 6).map((venue, index) => <article className="venue-card" key={venue._id} style={{ "--venue-index": index }}><img src={venue.image || "/event-hero.svg"} alt={venue.name} onError={(event) => { event.currentTarget.src = "/event-hero.svg"; }} /><div className="venue-card-scrim" /><div className="venue-card-content"><span>{venue.type} · {venue.branch?.city || "EventHub"}</span><h3>{venue.name}</h3><small><MapPin size={13} /> Up to {venue.capacity} guests</small><Link to={`/book?type=${venue.type === "Restaurant" || venue.type === "Private dining" ? "Dining" : "Event"}&branchId=${venue.branch?._id || ""}&venueId=${venue._id}`}>Reserve this space <ArrowRight size={14} /></Link></div></article>)}</div></section>

      <section className="public-quote-section" id="reviews"><span className="eyebrow">KIND WORDS, KEPT CLOSE</span><h2>“The whole evening felt <em>effortless.</em>”</h2><div className="review-stars">★★★★★</div><p>From the first hello to the final farewell, the details were handled with so much care.</p><small>AN EVENTHUB GUEST</small><div className="quote-controls"><button aria-label="Previous story" onClick={() => document.getElementById("review-list")?.scrollBy({ left: -330, behavior: "smooth" })}>←</button><button aria-label="Next story" onClick={() => document.getElementById("review-list")?.scrollBy({ left: 330, behavior: "smooth" })}>→</button></div>
        {!!catalog.reviews.length && <div className="review-list" id="review-list">{catalog.reviews.map((item) => <blockquote key={item._id}><div className="review-stars">{"★".repeat(item.rating)}</div><p>“{item.comment}”</p><cite>{item.customerName} · {item.category}</cite></blockquote>)}</div>}
        {reviewMessage && <p className="review-feedback">{reviewMessage}</p>}{reviewOpen ? <form className="review-form" onSubmit={submitReview}><input required maxLength={100} value={review.customerName} onChange={(event) => setReview({ ...review, customerName: event.target.value })} placeholder="Your name" /><select value={review.rating} onChange={(event) => setReview({ ...review, rating: Number(event.target.value) })}>{[5, 4, 3, 2, 1].map((rating) => <option value={rating} key={rating}>{rating} stars</option>)}</select><textarea required maxLength={1000} value={review.comment} onChange={(event) => setReview({ ...review, comment: event.target.value })} placeholder="Share a little about your experience" /><button className="primary-button">Send review for approval</button></form> : <button className="quiet-link review-open" onClick={() => setReviewOpen(true)}>Share a guest story <ArrowRight size={14} /></button>}
      </section>

      <section className="public-cta"><div><span className="eyebrow">THE NEXT LOVELY THING STARTS HERE</span><h2>Let’s make it <em>yours.</em></h2><p>Tell us what you’re celebrating. We’ll help with the rest.</p></div><Link className="primary-button" to="/book">Start planning <ArrowRight size={16} /></Link></section>
    </main>

    <footer className="public-footer"><Link to="/" className="public-brand"><img src="/eventhub-logo.svg" alt="EventHub" /></Link><span>Made for moments worth keeping.</span><div><Link to="/login">Admin</Link><a href="#experiences">Experiences</a><a href="#venues">Spaces</a></div><small>© {new Date().getFullYear()} EventHub · Demo hospitality experience</small></footer>
  </div>;
}

function UsersLabel() { return <span aria-hidden="true">♧</span>; }
