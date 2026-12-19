import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
  Check,
} from 'lucide-react';
import { api } from '../api';
import { Brand } from '../components/Brand';

export default function AuthPage({ onSuccess }) {
  const [mode, setMode] = useState('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const path = mode === 'register' ? '/auth/register' : '/auth/login';
      const body = mode === 'register' ? { name, email, password } : { email, password };
      const { user } = await api.post(path, body);
      onSuccess(user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
  }

  return (
    <div className="auth-page">
      <section className="auth-story">
        <div className="auth-story-grain" aria-hidden="true" />
        <div className="auth-story-top"><Brand light /><span className="auth-top-note">A HOME FOR YOUR HEADSPACE</span></div>
        <div className="auth-story-copy">
          <p className="auth-kicker"><span className="kicker-star">✳</span> LESS RUSH. MORE ROOM.</p>
          <h1>Make space<br />for what <em>matters.</em></h1>
          <p className="auth-story-description">A thoughtful place for your tasks, your time and all the little wins in between.</p>
          <div className="auth-promise"><span className="promise-icon"><ShieldCheck size={16} /></span><span>Quietly private. Just yours.</span></div>
        </div>
        <div className="auth-art" aria-hidden="true">
          <div className="auth-art-glow" />
          <div className="auth-art-orbit orbit-outer"><i /></div>
          <div className="auth-art-orbit orbit-inner"><i /></div>
          <div className="auth-art-sphere"><div className="sphere-shine" /><div className="sphere-ridge" /></div>
          <div className="auth-art-card auth-card-one"><span className="art-check"><Check size={13} /></span><span>one thing at a time</span></div>
          <div className="auth-art-card auth-card-two"><span className="art-dot" /> <span>a little progress adds up</span></div>
          <div className="auth-art-star star-one">✳</div>
          <div className="auth-art-star star-two">✦</div>
        </div>
        <div className="auth-story-footer"><span>MAKE TODAY FEEL A LITTLE LIGHTER</span><span className="footer-line" /><span>01 — 01</span></div>
      </section>

      <section className="auth-form-side">
        <div className="auth-mobile-brand"><Brand /></div>
        <div className="auth-switch-top">
          <span>{mode === 'register' ? 'Already have an account?' : 'New to Daymark?'}</span>
          <button type="button" className="text-link" onClick={() => switchMode(mode === 'register' ? 'login' : 'register')}>
            {mode === 'register' ? 'Log in' : 'Create account'} <ArrowUpRight size={14} />
          </button>
        </div>
        <div className="auth-form-wrap">
          <div className="auth-form-heading">
            <div className="auth-form-eyebrow"><span className="status-dot" /> YOUR SPACE IS WAITING</div>
            <h2>{mode === 'register' ? 'Start with a clear mind.' : 'Welcome back.'}</h2>
            <p>{mode === 'register' ? 'Set up your personal space in a moment.' : 'Pick up right where you left off.'}</p>
          </div>
          <form className="auth-form" onSubmit={submit} noValidate>
            {mode === 'register' && (
              <label className="field-group">
                <span>Your name</span>
                <div className="input-shell"><UserRound size={17} /><input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Alex Morgan" required minLength={2} maxLength={60} /></div>
              </label>
            )}
            <label className="field-group">
              <span>Email address</span>
              <div className="input-shell"><Mail size={17} /><input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required maxLength={254} /></div>
            </label>
            <label className="field-group">
              <span>Password <small>{mode === 'register' ? '8+ characters' : ''}</small></span>
              <div className="input-shell"><LockKeyhole size={17} /><input type={showPassword ? 'text' : 'password'} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required minLength={8} maxLength={128} /><button type="button" className="password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
            </label>
            {error && <div className="form-error" role="alert"><AlertCircle size={16} />{error}</div>}
            <button className="button button-primary auth-submit" type="submit" disabled={busy}>
              {busy ? <span className="button-spinner" /> : <>{mode === 'register' ? 'Create my space' : 'Log in to Daymark'} <ArrowRight size={17} /></>}
            </button>
          </form>
          <div className="auth-divider"><span /> <small>MADE FOR YOUR EVERYDAY</small> <span /></div>
          <div className="auth-footnote"><ShieldCheck size={16} /><p>Your tasks are private to your account. We keep your space yours.</p></div>
        </div>
        <div className="auth-bottom-note"><span>© {new Date().getFullYear()} DAYMARK</span><span>SMALL STEPS, CLEARER DAYS.</span></div>
      </section>
    </div>
  );
}
