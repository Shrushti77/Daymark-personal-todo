import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Sparkles, X } from 'lucide-react';

export function SessionLoader() {
  return (
    <div className="session-loader" role="status" aria-label="Loading your workspace">
      <div className="loader-brand"><span className="brand-symbol"><Sparkles size={17} /></span> daymark</div>
      <div className="loader-orbit"><span /><span /><span /></div>
      <p>Finding your focus…</p>
    </div>
  );
}

export function Toast({ toast, onDismiss }) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, 4200);
    return () => window.clearTimeout(timer);
  }, [toast.id]);

  return (
    <div className={`toast toast-${toast.type}`} role={toast.type === 'error' ? 'alert' : 'status'}>
      <span className="toast-icon">{toast.type === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}</span>
      <span>{toast.message}</span>
      <button onClick={onDismiss} aria-label="Dismiss message"><X size={15} /></button>
    </div>
  );
}
