import { Check, Clock3, Pencil, Plus, Trash2 } from 'lucide-react';
import { formatCompletionDate, formatDueDate, isOverdue, PRIORITY_LABEL } from '../utils/taskUtils';

export function TaskList({ tasks, loading, onCreate, onToggle, onEdit, onDelete, emptyTitle, emptyDescription, emptyAction, emptyActionLabel = 'Add your first task', onEmptyAction }) {
  if (loading) {
    return <div className="task-skeleton-list" aria-label="Loading tasks" role="status"><span /><span /><span /></div>;
  }
  if (!tasks.length) {
    return (
      <div className="empty-state">
        <div className="empty-art"><span className="empty-art-ring" /><span className="empty-art-check"><Check size={20} /></span><span className="empty-art-star">✳</span></div>
        <h3>{emptyTitle}</h3>
        <p>{emptyDescription}</p>
        {emptyAction && <button className="button button-soft" onClick={onEmptyAction || onCreate}><Plus size={16} />{emptyActionLabel}</button>}
      </div>
    );
  }
  return <div className="task-list">{tasks.map((task, index) => <TaskRow key={task.id} task={task} index={index} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />)}</div>;
}

function TaskRow({ task, index, onToggle, onEdit, onDelete }) {
  const overdue = isOverdue(task);
  return (
    <article className={`task-row ${task.completed ? 'task-row-complete' : ''} ${overdue ? 'task-row-overdue' : ''}`} style={{ '--row-index': index }}>
      <button className={`task-check ${task.completed ? 'task-check-on' : ''}`} onClick={() => onToggle(task)} aria-label={task.completed ? `Reopen ${task.title}` : `Complete ${task.title}`} aria-pressed={task.completed}>
        {task.completed && <Check size={14} strokeWidth={3} />}
      </button>
      <div className="task-row-content">
        <div className="task-title-line"><h3>{task.title}</h3><span className={`priority-tag priority-${task.priority}`}><i />{PRIORITY_LABEL[task.priority] || 'Medium'}</span></div>
        {task.description && <p className="task-description">{task.description}</p>}
        <div className="task-meta-line">
          {task.completed ? (
            <>
              <span className="task-due due-completed"><Check size={13} />{formatCompletionDate(task.completedAt)}</span>
              <span className="task-due"><Clock3 size={13} />{formatDueDate(task)}</span>
            </>
          ) : (
            <span className={`task-due ${overdue ? 'due-overdue' : ''}`}><Clock3 size={13} />{formatDueDate(task)}</span>
          )}
          <span className="task-id-label">TASK {task.id.slice(-4).toUpperCase()}</span>
        </div>
      </div>
      <div className="task-row-actions">
        <button className="task-icon-button" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`} title="Edit"><Pencil size={15} /></button>
        <button className="task-icon-button task-delete-button" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`} title="Delete"><Trash2 size={15} /></button>
      </div>
    </article>
  );
}
