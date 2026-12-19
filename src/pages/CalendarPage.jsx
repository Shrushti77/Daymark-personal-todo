import { useMemo } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import DailyQuote from '../components/DailyQuote';
import { CalendarGrid } from '../components/CalendarGrid';
import PageIntro from '../components/PageIntro';
import { calendarTaskStatus, formatTaskTime, fromLocalDateKey } from '../utils/calendarUtils';
import { PRIORITY_LABEL, sameLocalDay, sortTaskList } from '../utils/taskUtils';

export default function CalendarPage({ tasks, loading, search, onClearSearch, selectedDateKey, monthDate, now, onSelectDate, onShiftMonth, onToday, onCreate, onToggle, onEdit, onDelete }) {
  const selectedDate = fromLocalDateKey(selectedDateKey);
  const selectedLabel = selectedDate.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  const monthLabel = monthDate.toLocaleDateString([], { month: 'long', year: 'numeric' });
  const dayTasks = useMemo(() => sortTaskList(
    tasks.filter((task) => task.dueAt && sameLocalDay(task.dueAt, selectedDate)),
    'dueAt',
    'asc',
  ), [tasks, selectedDateKey]);

  return (
    <div className="calendar-page">
      <PageIntro
        eyebrow="YOUR TIME, IN VIEW"
        title="Calendar"
        subtitle="See what’s coming, notice what’s done, and make room for the next step."
        action={<div className="calendar-intro-actions"><button className="button button-quiet" onClick={onToday}><RotateCcw size={15} />Today</button><button className="button button-primary" onClick={() => onCreate(selectedDateKey)}><Plus size={16} />Add task</button></div>}
      />

      <div className="calendar-layout">
        <section className="surface-card calendar-board" aria-label="Monthly task calendar">
          <header className="calendar-board-heading">
            <div><p className="section-eyebrow">A CLEARER VIEW OF YOUR TIME</p><h2>{monthLabel}</h2></div>
            <div className="calendar-month-controls">
              <button className="calendar-icon-button" type="button" onClick={() => onShiftMonth(-1)} aria-label="Previous month"><ChevronLeft size={18} /></button>
              <button className="calendar-today-button" type="button" onClick={onToday}>Today</button>
              <button className="calendar-icon-button" type="button" onClick={() => onShiftMonth(1)} aria-label="Next month"><ChevronRight size={18} /></button>
            </div>
          </header>
          <CalendarGrid monthDate={monthDate} tasks={tasks} selectedDate={selectedDateKey} today={now} onSelectDate={onSelectDate} />
          <div className="calendar-legend" aria-label="Calendar task status legend">
            <span><i className="legend-status-dot marker-pending" />Pending today</span>
            <span><i className="legend-status-dot marker-upcoming" />Upcoming</span>
            <span><i className="legend-status-dot marker-overdue" />Overdue</span>
            <span><i className="legend-status-dot marker-completed" />Completed</span>
          </div>
        </section>

        <aside className="calendar-day-panel">
          <DailyQuote date={selectedDate} compact />
          <section className="surface-card calendar-agenda-card" aria-labelledby="calendar-agenda-title">
            <header className="calendar-agenda-heading">
              <div><p className="section-eyebrow">YOUR DAY, AT A GLANCE</p><h2 id="calendar-agenda-title">{selectedLabel}</h2><p>{dayTasks.length ? `${dayTasks.length} ${dayTasks.length === 1 ? 'task' : 'tasks'} on your schedule` : 'A little room to breathe.'}</p></div>
              <span className="calendar-agenda-date"><strong>{selectedDate.getDate()}</strong><small>{selectedDate.toLocaleDateString([], { month: 'short' }).toUpperCase()}</small></span>
            </header>
            {search && <div className="search-context calendar-search-note">Matching <strong>“{search}”</strong><button onClick={onClearSearch}>Clear search</button></div>}
            {loading ? <div className="task-skeleton-list calendar-task-skeleton" aria-label="Loading scheduled tasks" role="status"><span /><span /><span /></div> : dayTasks.length ? (
              <div className="calendar-agenda-list">
                {dayTasks.map((task) => <CalendarTaskRow key={task.id} task={task} now={now} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />)}
              </div>
            ) : (
              <div className="calendar-empty-state">
                <span className="calendar-empty-icon"><CalendarDays size={20} /></span>
                <h3>{search ? 'No matching tasks on this day' : 'Nothing planned for this day'}</h3>
                <p>{search ? 'Try another phrase or clear the search to see all of your scheduled tasks.' : 'Keep the space open, or add one small thing you’d like to make time for.'}</p>
                <div className="calendar-empty-actions">{search && <button className="subtle-link" onClick={onClearSearch}>Clear search</button>}<button className="button button-soft" onClick={() => onCreate(selectedDateKey)}><Plus size={15} />Schedule a task</button></div>
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

function CalendarTaskRow({ task, now, onToggle, onEdit, onDelete }) {
  const status = calendarTaskStatus(task, now);
  const statusLabel = status === 'completed' ? 'Completed' : status === 'overdue' ? 'Overdue' : status === 'pending' ? 'Pending' : 'Upcoming';
  return (
    <article className={`calendar-task-row ${task.completed ? 'task-row-complete' : ''}`}>
      <button className={`task-check ${task.completed ? 'task-check-on' : ''}`} onClick={() => onToggle(task)} aria-label={task.completed ? `Reopen ${task.title}` : `Complete ${task.title}`} aria-pressed={task.completed}>
        {task.completed && <span aria-hidden="true">✓</span>}
      </button>
      <div className="calendar-task-main">
        <div className="calendar-task-title-row"><button className="calendar-task-title" onClick={() => onEdit(task)}>{task.title}</button><span className={`priority-tag priority-${task.priority}`}><i />{PRIORITY_LABEL[task.priority] || 'Medium'}</span></div>
        {task.description && <p className="calendar-task-description">{task.description}</p>}
        <div className="calendar-task-meta"><span className="calendar-task-time"><Clock3 size={13} />{formatTaskTime(task.dueAt)}</span><span className={`calendar-task-status calendar-status-${status}`}><i />{statusLabel}</span></div>
      </div>
      <div className="calendar-task-actions">
        <button className="task-icon-button" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`} title="Edit task"><Pencil size={15} /></button>
        <button className="task-icon-button task-delete-button" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`} title="Delete task"><Trash2 size={15} /></button>
      </div>
    </article>
  );
}
