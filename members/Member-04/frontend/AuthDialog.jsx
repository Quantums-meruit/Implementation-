import { useState } from "react";
import { ArrowRight, Eye, EyeOff, X } from "lucide-react";
import api from "../../Member-02/frontend/api.js";

export default function AuthDialog({ mode, onClose, onAuthenticated }) {
  const [view, setView] = useState(mode || "register");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!mode) return null;

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = view === "register" ? "/auth/register" : "/auth/login";
      const response = await api.post(endpoint, form);
      onAuthenticated(response.data.data.user);
      onClose();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "We couldn't complete that request. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return <div className="modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <button className="modal-close" onClick={onClose} aria-label="Close dialog"><X size={19}/></button>
      <span className="kicker">{view === "register" ? "YOUR NEXT CHAPTER STARTS HERE" : "GOOD TO SEE YOU AGAIN"}</span>
      <h2 id="auth-title">{view === "register" ? "Find your people." : "Welcome back."}</h2>
      <p>{view === "register" ? "Create an account and start finding your community." : "Sign in to pick up where you left off."}</p>
      <form onSubmit={async event => {
        event.preventDefault();
        setError("");
        setLoading(true);
        try {
          const endpoint = view === "register" ? "/auth/register" : "/auth/login";
          const response = await api.post(endpoint, form);
          onAuthenticated(response.data.data.user);
          onClose();
        } catch (requestError) {
          setError(requestError.response?.data?.message || "We couldn't complete that request. Check your connection and try again.");
        } finally {
          setLoading(false);
        }
      }}>
        {view === "register" && <label>Full name<input name="name" autoComplete="name" value={form.name} onChange={event => setForm(current => ({...current,name:event.target.value}))} required maxLength="80" placeholder="Your name"/></label>}
        <label>Email address<input name="email" type="email" autoComplete="email" value={form.email} onChange={event => setForm(current => ({...current,email:event.target.value}))} required placeholder="you@example.com"/></label>
        <label>Password<span className="password-field"><input name="password" type={showPassword ? "text" : "password"} autoComplete={view === "register" ? "new-password" : "current-password"} value={form.password} onChange={event => setForm(current => ({...current,password:event.target.value}))} required minLength="8" placeholder="At least 8 characters"/><button type="button" onClick={()=>setShowPassword(value=>!value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></span></label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="button button-primary auth-submit" disabled={loading}>{loading ? "Please wait…" : view === "register" ? "Create account" : "Sign in"} <ArrowRight size={16}/></button>
      </form>
      <div className="auth-switch">{view === "register" ? "Already part of MosaicLink?" : "New to MosaicLink?"} <button onClick={()=>{setView(view === "register" ? "login" : "register");setError("");}}> {view === "register" ? "Sign in" : "Create an account"}</button></div>
    </section>
  </div>;
}
