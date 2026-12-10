import { useState } from "react";
import { ArrowRight, CalendarDays, Eye, EyeOff, ShieldCheck, Sparkles } from "lucide-react";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onLogin({ email, password });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-art-panel">
        <img className="login-logo" src="/eventhub-logo.svg" alt="EventHub" />
        <div className="login-art-copy">
          <span className="eyebrow"><Sparkles size={14} /> YOUR MOMENTS, WELL ORGANIZED</span>
          <h1>Bring every<br /><span>great event</span><br />to life.</h1>
          <p>One calm space to plan, host, and remember the moments that bring people together.</p>
          <div className="login-proof"><span><CalendarDays size={16} /> Events, beautifully organized</span><span><ShieldCheck size={16} /> Private admin workspace</span></div>
        </div>
        <span className="art-caption">A little more magic in every gathering.</span>
      </section>

      <section className="login-form-panel">
        <div className="login-form-wrap">
          <span className="login-mobile-brand"><img src="/eventhub-logo.svg" alt="EventHub" /></span>
          <span className="eyebrow">ADMIN WORKSPACE</span>
          <h2>Welcome back</h2>
          <p className="login-subtitle">Sign in to continue to your EventHub dashboard.</p>
          {error && <div className="alert error" role="alert">{error}</div>}
          <form className="login-form" onSubmit={handleSubmit}>
            <label>Email address
              <input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@example.com" />
            </label>
            <label>Password
              <span className="password-field">
                <input type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
                <button type="button" className="password-toggle" onClick={() => setShowPassword((show) => !show)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </span>
            </label>
            <button className="primary-button login-submit" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}<ArrowRight size={17} />
            </button>
          </form>
          <p className="login-footnote"><ShieldCheck size={14} /> Admin access only. Your session is protected.</p>
        </div>
      </section>
    </main>
  );
}
