import { Sparkles } from 'lucide-react';
import { initials } from '../utils/taskUtils';

export function Brand({ light = false }) {
  return (
    <div className={`brand-lockup ${light ? 'brand-light' : ''}`}>
      <span className="brand-symbol"><Sparkles size={17} strokeWidth={2.3} /></span>
      <span className="brand-word">daymark</span>
      <span className="brand-period">.</span>
    </div>
  );
}

export function Avatar({ name, size = 'normal' }) {
  return <span className={`avatar avatar-${size}`} aria-hidden="true">{initials(name)}</span>;
}
