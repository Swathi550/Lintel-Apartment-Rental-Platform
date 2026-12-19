import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context.jsx';
import { ArrowRightIcon, LintelLogo, LockIcon, MailIcon } from '../components/Icons.jsx';
import FocusReveal from '../components/FocusReveal.jsx';

const home = (u) => (u.role === 'Landlord' ? '/landlord' : '/tenant');

function Shell({ title, sub, children, alt }) {
  return (
    <div className="auth-stage">
      {/* Full-bleed continuous villa background flowing under the navbar & behind the floating card */}
      <div className="auth-full-bg" aria-hidden="true" />
      <div className="auth-full-scrim" aria-hidden="true" />
      <svg className="auth-curve-lines" viewBox="0 0 1440 820" preserveAspectRatio="none" aria-hidden="true">
        <path d="M980 -60 C 890 220, 960 520, 1490 790" fill="none" stroke="rgba(230, 188, 130, 0.28)" strokeWidth="1.4" />
        <path d="M-40 720 C 320 820, 880 830, 1480 650" fill="none" stroke="rgba(133, 211, 218, 0.26)" strokeWidth="1.3" />
      </svg>

      <div className="wrap auth-inner">
        <div className="auth-copy-side">
          <p className="hero-eyebrow auth-eyebrow">
            <span>Welcome to Lintel</span>
            <i aria-hidden="true" />
          </p>
          <h1 className="auth-headline">
            <FocusReveal text="Find your" triggerOnView={false} blur={16} stagger={0.032} delay={0.05} /><br />
            <FocusReveal text="perfect " triggerOnView={false} blur={16} stagger={0.032} delay={0.28} />
            <em><FocusReveal text="home," triggerOnView={false} blur={18} stagger={0.04} delay={0.5} /></em>
          </h1>
          <p className="auth-subline">directly from those who built it.</p>
          <span className="auth-short-rule" aria-hidden="true" />
        </div>

        <div className="auth-card">
          <div className="auth-card-logo">
            <i aria-hidden="true" />
            <LintelLogo size={32} className="auth-mark" />
            <i aria-hidden="true" />
          </div>
          <h2 className="auth-card-title">
            <FocusReveal text={title} triggerOnView={false} blur={14} stagger={0.028} />
          </h2>
          <p className="auth-card-sub">{sub}</p>

          {children}

          <div className="auth-or">
            <i aria-hidden="true" />
            <span>or</span>
            <i aria-hidden="true" />
          </div>
          <p className="alt">{alt}</p>
        </div>
      </div>
    </div>
  );
}

export function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const from = useLocation().state?.from;
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const target = from && from !== '/' ? from : null;
  if (user) return <Navigate to={target || home(user)} replace />;

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try { const u = await login(form.email, form.password); nav(target || home(u), { replace: true }); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }

  return (
    <Shell
      title="Welcome back"
      sub="Sign in to manage your requests, saved homes, or listings."
      alt={<>New here? <Link to="/register">Create an account</Link></>}
    >
      <form onSubmit={submit} className="stack auth-form-fields" noValidate>
        <label className="auth-field">
          <span className="auth-field-label"><MailIcon size={15} /> Email</span>
          <input
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
          />
        </label>
        <label className="auth-field">
          <span className="auth-field-label"><LockIcon size={15} /> Password</span>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="••••••••"
          />
        </label>
        {error && <p className="err" role="alert">{error}</p>}
        <button type="submit" className="btn copper block pill-btn auth-submit" disabled={busy}>
          {busy ? 'Signing in…' : <><span>Sign In</span> <ArrowRightIcon size={15} /></>}
        </button>
      </form>
    </Shell>
  );
}

export function Register() {
  const { user, register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'Tenant' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={home(user)} replace />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try { const u = await register(form); nav(home(u), { replace: true }); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }

  return (
    <Shell
      title="Create your account"
      sub="Tell us how you’ll use Lintel."
      alt={<>Already registered? <Link to="/login">Sign in</Link></>}
    >
      <form onSubmit={submit} className="stack auth-form-fields">
        <fieldset className="roles">
          <legend className="label">I want to</legend>
          {[
            ['Tenant', 'Rent a home', 'Browse & send requests'],
            ['Landlord', 'List my property', 'Publish & manage requests'],
          ].map(([v, t, d]) => (
            <label key={v} className={form.role === v ? 'on' : ''}>
              <input type="radio" name="role" value={v} checked={form.role === v} onChange={set('role')} />
              <strong>{t}</strong><span>{d}</span>
            </label>
          ))}
        </fieldset>
        <label className="auth-field">
          <span className="auth-field-label">Full name</span>
          <input autoComplete="name" required minLength={2} value={form.name} onChange={set('name')} placeholder="Your full name" />
        </label>
        <label className="auth-field">
          <span className="auth-field-label"><MailIcon size={15} /> Email</span>
          <input type="email" autoComplete="email" required value={form.email} onChange={set('email')} placeholder="you@example.com" />
        </label>
        <label className="auth-field">
          <span className="auth-field-label"><LockIcon size={15} /> Password</span>
          <input type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={set('password')} placeholder="Create a strong password" />
          <span className="hint">At least 8 characters, with a letter and a number.</span>
        </label>
        {error && <p className="err" role="alert">{error}</p>}
        <button type="submit" className="btn copper block pill-btn auth-submit" disabled={busy}>
          {busy ? 'Creating account…' : <><span>Create Account</span> <ArrowRightIcon size={15} /></>}
        </button>
      </form>
    </Shell>
  );
}
