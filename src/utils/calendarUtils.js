import { defaultDueValue, isOverdue, sameLocalDay } from './taskUtils';

export function toLocalDateKey(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  const pad = (part) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromLocalDateKey(key) {
  const [year, month, day] = String(key).split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function startOfMonth(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  return new Date(date.getFullYear(), date.getMonth(), 1, 12, 0, 0, 0);
}

export function shiftMonth(value, offset) {
  const date = value instanceof Date ? value : new Date(value);
  return new Date(date.getFullYear(), date.getMonth() + offset, 1, 12, 0, 0, 0);
}

export function daysInMonth(value) {
  const date = value instanceof Date ? value : new Date(value);
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

export function dueValueForDateKey(key) {
  return `${key}T${defaultDueValue().slice(11)}`;
}

export function buildCalendarDays(monthValue) {
  const month = startOfMonth(monthValue);
  const mondayFirstOffset = (month.getDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(month.getFullYear(), month.getMonth(), index - mondayFirstOffset + 1, 12, 0, 0, 0);
    return {
      date,
      key: toLocalDateKey(date),
      inMonth: date.getMonth() === month.getMonth(),
    };
  });
}

export function calendarTaskStatus(task, now = new Date()) {
  if (task.completed) return 'completed';
  if (isOverdue(task, now)) return 'overdue';
  if (task.dueAt && sameLocalDay(task.dueAt, now)) return 'pending';
  return 'upcoming';
}

export function formatTaskTime(value) {
  if (!value) return 'No time set';
  return new Date(value).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}
