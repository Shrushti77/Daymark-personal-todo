export const ROUTE_PATHS = Object.freeze({
  overview: '/overview',
  calendar: '/calendar',
  all: '/tasks',
  pending: '/pending',
  today: '/today',
  upcoming: '/upcoming',
  overdue: '/overdue',
  completed: '/completed',
  profile: '/profile',
});

const VIEW_BY_PATH = Object.fromEntries(
  Object.entries(ROUTE_PATHS).map(([view, path]) => [path, view]),
);

export function viewForPath(pathname) {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/') return 'overview';
  return VIEW_BY_PATH[normalized] || 'overview';
}
