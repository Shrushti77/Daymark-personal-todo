import { useEffect, useState } from 'react';
import { AlertCircle, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, UserRound, Check } from 'lucide-react';
import { Avatar } from '../components/Brand';
import PageIntro from '../components/PageIntro';

export default function ProfilePage({ user, onUpdateProfile, onChangePassword }) {
  const [name, setName] = useState(user.name || '');
  const [email, setEmail] = useState(user.email || '');
  const [profileBusy, setProfileBusy] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [localError, setLocalError] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);

  useEffect(() => {
    setName(user.name || '');
    setEmail(user.email || '');
  }, [user.name, user.email]);

  async function submitProfile(event) {
    event.preventDefault();
    setProfileBusy(true);
    setLocalError('');
    await onUpdateProfile({ name, email });
    setProfileBusy(false);
  }

  async function submitPassword(event) {
    event.preventDefault();
    setLocalError('');
    if (newPassword.length < 8) {
      setLocalError('Use at least 8 characters for your new password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setLocalError('Your new passwords do not match.');
      return;
    }
    setPasswordBusy(true);
    const changed = await onChangePassword({ currentPassword, newPassword });
    setPasswordBusy(false);
    if (changed) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  }

  return (
    <div className="profile-page">
      <PageIntro eyebrow="THE DETAILS THAT MAKE IT YOURS" title="Your profile" subtitle="A little about you, and the keys to your account." />
      <div className="profile-grid">
        <section className="surface-card profile-card">
          <div className="profile-card-heading"><div><p className="section-eyebrow">PERSONAL DETAILS</p><h2>Your account</h2></div><span className="profile-lock"><LockKeyhole size={16} />PRIVATE</span></div>
          <div className="profile-identity"><Avatar name={user.name} size="large" /><div><strong>{user.name}</strong><span>Making room for what matters.</span></div><span className="identity-spark">✳</span></div>
          <form className="profile-form" onSubmit={submitProfile}>
            <label className="field-group"><span>Full name</span><div className="input-shell"><UserRound size={17} /><input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required minLength={2} maxLength={60} /></div></label>
            <label className="field-group"><span>Email address</span><div className="input-shell"><Mail size={17} /><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required maxLength={254} /></div></label>
            <div className="profile-form-footer"><p>Your details stay attached to your personal account.</p><button className="button button-primary" disabled={profileBusy}>{profileBusy ? <span className="button-spinner" /> : <><Check size={16} />Save details</>}</button></div>
          </form>
        </section>

        <section className="surface-card password-card">
          <div className="profile-card-heading"><div><p className="section-eyebrow">ACCOUNT SECURITY</p><h2>Change password</h2></div><div className="security-emblem"><ShieldCheck size={19} /></div></div>
          <p className="password-intro">Choose a strong password you haven’t used before. Your account stays protected with a one-way hash.</p>
          <form className="profile-form" onSubmit={submitPassword}>
            <label className="field-group"><span>Current password</span><div className="input-shell"><LockKeyhole size={17} /><input type={passwordVisible ? 'text' : 'password'} value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" required /></div></label>
            <label className="field-group"><span>New password <small>8+ characters</small></span><div className="input-shell"><LockKeyhole size={17} /><input type={passwordVisible ? 'text' : 'password'} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" minLength={8} maxLength={128} required /><button className="password-toggle" type="button" aria-label={passwordVisible ? 'Hide passwords' : 'Show passwords'} onClick={() => setPasswordVisible((visible) => !visible)}>{passwordVisible ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
            <label className="field-group"><span>Confirm new password</span><div className="input-shell"><LockKeyhole size={17} /><input type={passwordVisible ? 'text' : 'password'} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" minLength={8} maxLength={128} required /></div></label>
            {localError && <div className="form-error" role="alert"><AlertCircle size={15} />{localError}</div>}
            <div className="profile-form-footer password-form-footer"><p><ShieldCheck size={14} /> Your password is never stored in plain text.</p><button className="button button-dark" disabled={passwordBusy}>{passwordBusy ? <span className="button-spinner" /> : 'Update password'}</button></div>
          </form>
        </section>

        <section className="profile-privacy-card"><div className="privacy-icon"><ShieldCheck size={20} /></div><div><strong>Your space is yours.</strong><p>Every task is saved to your account and checked on the server before it can be viewed or changed.</p></div><span className="privacy-orbit" /></section>
      </div>
    </div>
  );
}
