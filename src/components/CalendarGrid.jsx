import { buildCalendarDays, calendarTaskStatus, toLocalDateKey } from '../utils/calendarUtils';
import { PRIORITY_ORDER } from '../utils/taskUtils';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const STATUS_ORDER = { overdue: 0, pending: 1, upcoming: 2, completed: 3 };

export function CalendarGrid({ monthDate, tasks = [], selectedDate, today = new Date(), onSelectDate, compact = false }) {
  const todayKey = toLocalDateKey(today);
  const taskMap = new Map();
  tasks.forEach((task) => {
    if (!task.dueAt) return;
    const key = toLocalDateKey(task.dueAt);
    const group = taskMap.get(key) || [];
    group.push(task);
    taskMap.set(key, group);
  });

  return (
    <div className={`month-calendar ${compact ? 'month-calendar-compact' : ''}`}>
      <div className="calendar-weekday-row" aria-hidden="true">
        {WEEKDAYS.map((weekday) => <span key={weekday}>{weekday}</span>)}
      </div>
      <div className="calendar-day-grid" key={`${monthDate.getFullYear()}-${monthDate.getMonth()}`}>
        {buildCalendarDays(monthDate).map(({ date, key, inMonth }) => {
          const dayTasks = taskMap.get(key) || [];
          const markers = [...dayTasks]
            .sort((a, b) => (STATUS_ORDER[calendarTaskStatus(a, today)] - STATUS_ORDER[calendarTaskStatus(b, today)]) || ((PRIORITY_ORDER[a.priority] ?? 1) - (PRIORITY_ORDER[b.priority] ?? 1)))
            .slice(0, compact ? 3 : 4);
          const classes = [
            'calendar-day',
            !inMonth && 'calendar-day-outside',
            key === todayKey && 'calendar-day-today',
            key === selectedDate && 'calendar-day-selected',
            dayTasks.length && 'calendar-day-has-tasks',
          ].filter(Boolean).join(' ');
          const dateLabel = date.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
          const taskLabel = `${dayTasks.length} ${dayTasks.length === 1 ? 'task' : 'tasks'} due`;
          const statusCounts = dayTasks.reduce((counts, task) => {
            const status = calendarTaskStatus(task, today);
            counts[status] = (counts[status] || 0) + 1;
            return counts;
          }, {});
          const statusLabel = Object.entries(statusCounts).map(([status, count]) => `${count} ${status}`).join(', ');
          return (
            <button
              type="button"
              className={classes}
              key={key}
              aria-label={`${dateLabel}; ${taskLabel}${statusLabel ? `; ${statusLabel}` : ''}`}
              aria-pressed={key === selectedDate}
              onClick={() => onSelectDate(key)}
            >
              <span className="calendar-day-number">{date.getDate()}</span>
              <span className="calendar-day-markers" aria-hidden="true">
                {markers.map((task) => <i key={task.id} title={`${task.title} · ${calendarTaskStatus(task, today)}`} className={`calendar-marker marker-${calendarTaskStatus(task, today)} marker-priority-${task.priority || 'medium'}`} />)}
                {dayTasks.length > markers.length && <span className="calendar-more-count">+{dayTasks.length - markers.length}</span>}
              </span>
              {!compact && dayTasks.length > 0 && <span className="calendar-day-count">{dayTasks.length} {dayTasks.length === 1 ? 'task' : 'tasks'}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
