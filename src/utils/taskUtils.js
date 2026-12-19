export const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };
export const PRIORITY_LABEL = { high: 'High', medium: 'Medium', low: 'Low' };
export const VIEW_LABELS = {
  overview: 'Overview',
  calendar: 'Calendar',
  all: 'All tasks',
  pending: 'Pending',
  today: 'Today',
  upcoming: 'Upcoming',
  overdue: 'Overdue',
  completed: 'Completed',
  profile: 'Your profile',
};

export function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || '').join('') || 'Y';
}

export function firstName(name = '') {
  return name.trim().split(/\s+/)[0] || 'there';
}

export function greetingFor(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function sameLocalDay(a, b) {
  const first = new Date(a);
  const second = new Date(b);
  return first.getFullYear() === second.getFullYear()
    && first.getMonth() === second.getMonth()
    && first.getDate() === second.getDate();
}

export function startOfTomorrow(now = new Date()) {
  const start = new Date(now);
  start.setDate(start.getDate() + 1);
  start.setHours(0, 0, 0, 0);
  return start;
}

export function isOverdue(task, now = new Date()) {
  return !task.completed && task.dueAt && new Date(task.dueAt).getTime() < now.getTime();
}

function formatClock(date) {
  return new Date(date).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function formatCompletionDate(value) {
  if (!value) return 'Completed';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Completed';
  const dateLabel = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  const timeLabel = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return `Completed ${dateLabel} · ${timeLabel}`;
}

export function formatDueDate(task, now = new Date()) {
  if (!task.dueAt) return 'No due date';
  const due = new Date(task.dueAt);
  if (task.completed) return `Due ${due.toLocaleDateString([], { month: 'short', day: 'numeric' })}`;
  if (isOverdue(task, now)) {
    return `Overdue · ${sameLocalDay(due, now) ? 'today' : due.toLocaleDateString([], { month: 'short', day: 'numeric' })} at ${formatClock(due)}`;
  }
  if (sameLocalDay(due, now)) return `Today · ${formatClock(due)}`;
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (sameLocalDay(due, tomorrow)) return `Tomorrow · ${formatClock(due)}`;
  return `${due.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })} · ${formatClock(due)}`;
}

export function defaultDueValue() {
  const date = new Date();
  date.setMinutes(0, 0, 0);
  date.setHours(date.getHours() + 1);
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function toLocalDateTimeValue(value) {
  const date = value ? new Date(value) : new Date();
  const pad = (number) => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function sortTaskList(items, sortBy, direction) {
  const sign = direction === 'asc' ? 1 : -1;
  return [...items].sort((a, b) => {
    if (sortBy === 'priority') {
      return ((PRIORITY_ORDER[a.priority] ?? 1) - (PRIORITY_ORDER[b.priority] ?? 1)) * sign
        || new Date(a.dueAt) - new Date(b.dueAt);
    }
    if (sortBy === 'createdAt') return (new Date(a.createdAt) - new Date(b.createdAt)) * sign;
    return (new Date(a.dueAt) - new Date(b.dueAt)) * sign;
  });
}
