import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CalendarDays, Check, Plus, Trash2, X } from 'lucide-react';
import { defaultDueValue, PRIORITY_LABEL, toLocalDateTimeValue } from '../utils/taskUtils';
import { dueValueForDateKey } from '../utils/calendarUtils';

export function TaskDialog({ task, prefillDate, busy, onClose, onSave }) {
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', dueAt: prefillDate ? dueValueForDateKey(prefillDate) : defaultDueValue() });
  const [error, setError] = useState('');
  const titleRef = useRef(null);

  useEffect(() => {
    setForm(task ? {
      title: task.title,
      description: task.description || '',
      priority: task.priority || 'medium',
      dueAt: toLocalDateTimeValue(task.dueAt),
    } : { title: '', description: '', priority: 'medium', dueAt: prefillDate ? dueValueForDateKey(prefillDate) : defaultDueValue() });
    setError('');
    const timer = window.setTimeout(() => titleRef.current?.focus(), 140);
    return () => window.clearTimeout(timer);
  }, [task?.id, prefillDate]);

  useEffect(() => {
    const onKeyDown = (event) => { if (event.key === 'Escape' && !busy) onClose(); };
    window.addEventListener('keydown', onKeyDown);
    document.body.classList.add('modal-open');
    return () => { window.removeEventListener('keydown', onKeyDown); document.body.classList.remove('modal-open'); };
  }, [busy, onClose]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    if (!form.title.trim()) return setError('Give this task a short, clear title.');
    if (!form.dueAt || Number.isNaN(new Date(form.dueAt).getTime())) return setError('Choose a valid due date and time.');
    const saved = await onSave({ ...form, title: form.title.trim(), description: form.description.trim(), dueAt: new Date(form.dueAt).toISOString() });
    if (!saved) setError('We couldn’t save that just yet. Check the message and try again.');
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onClose(); }}>
      <section className="task-dialog modal-panel" role="dialog" aria-modal="true" aria-labelledby="task-dialog-title">
        <div className="dialog-top-accent" />
        <div className="dialog-header"><div><span className="dialog-overline">A THOUGHTFUL NEXT STEP</span><h2 id="task-dialog-title">{task ? 'Edit this task' : 'Make it a task.'}</h2><p>Small, clear and yours to shape.</p></div><button className="dialog-close" onClick={onClose} aria-label="Close dialog" disabled={busy}><X size={19} /></button></div>
        <form onSubmit={submit} className="task-form">
          <label className="field-group"><span>Task title <b>*</b></span><input ref={titleRef} className="plain-input" value={form.title} onChange={(event) => updateField('title', event.target.value)} placeholder="What would you like to get done?" maxLength={120} required /></label>
          <label className="field-group"><span>Description <small>OPTIONAL</small></span><textarea className="plain-input task-description-input" value={form.description} onChange={(event) => updateField('description', event.target.value)} placeholder="A little context, if it helps…" maxLength={1600} rows={3} /><span className="input-character-count">{form.description.length}/1600</span></label>
          <div className="form-row-two">
            <label className="field-group"><span>Due date & time <b>*</b></span><div className="datetime-shell"><CalendarDays size={17} /><input type="datetime-local" className="plain-input" value={form.dueAt} onChange={(event) => updateField('dueAt', event.target.value)} required /></div></label>
            <fieldset className="field-group priority-field"><legend>Priority</legend><div className="priority-selectors">
              {['low', 'medium', 'high'].map((level) => <button type="button" key={level} className={`priority-choice priority-choice-${level} ${form.priority === level ? 'priority-choice-active' : ''}`} aria-pressed={form.priority === level} onClick={() => updateField('priority', level)}><i />{PRIORITY_LABEL[level]}</button>)}
            </div></fieldset>
          </div>
          {error && <div className="form-error" role="alert"><AlertCircle size={15} />{error}</div>}
          <div className="dialog-footer"><span><span className="required-star">*</span> Required fields</span><div><button className="button button-quiet" type="button" onClick={onClose} disabled={busy}>Cancel</button><button className="button button-primary" type="submit" disabled={busy}>{busy ? <span className="button-spinner" /> : <>{task ? <Check size={16} /> : <Plus size={17} />}{task ? 'Save changes' : 'Add to my list'}</>}</button></div></div>
        </form>
      </section>
    </div>
  );
}

export function ConfirmDialog({ task, busy, onClose, onConfirm }) {
  useEffect(() => {
    const onKeyDown = (event) => { if (event.key === 'Escape' && !busy) onClose(); };
    window.addEventListener('keydown', onKeyDown);
    document.body.classList.add('modal-open');
    return () => { window.removeEventListener('keydown', onKeyDown); document.body.classList.remove('modal-open'); };
  }, [busy, onClose]);

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onClose(); }}>
      <section className="confirm-dialog modal-panel" role="alertdialog" aria-modal="true" aria-labelledby="delete-title">
        <div className="confirm-icon"><Trash2 size={20} /></div><button className="dialog-close confirm-close" onClick={onClose} aria-label="Close dialog" disabled={busy}><X size={18} /></button>
        <p className="dialog-overline">A MOMENT BEFORE YOU GO</p><h2 id="delete-title">Remove this task?</h2><p className="confirm-task-name">“{task.title}”</p><p className="confirm-description">This will permanently remove it from your list. You can’t undo this step.</p>
        <div className="confirm-actions"><button className="button button-quiet" onClick={onClose} disabled={busy}>Keep task</button><button className="button button-danger" onClick={onConfirm} disabled={busy}>{busy ? <span className="button-spinner" /> : <><Trash2 size={15} />Remove task</>}</button></div>
      </section>
    </div>
  );
}
