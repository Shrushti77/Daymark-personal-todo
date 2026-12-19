import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { api } from './api';
import { ConfirmDialog, TaskDialog } from './components/TaskDialogs';
import { SessionLoader, Toast } from './components/Feedback';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import AuthPage from './pages/AuthPage';
import CalendarPage from './pages/CalendarPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import TasksPage from './pages/TasksPage';
import { daysInMonth, fromLocalDateKey, startOfMonth, toLocalDateKey } from './utils/calendarUtils';
import { isOverdue, sameLocalDay, sortTaskList, startOfTomorrow } from './utils/taskUtils';
import { ROUTE_PATHS, viewForPath } from './utils/routes';

export default function App() {
  const [user, setUser] = useState(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('dueAt');
  const [sortDirection, setSortDirection] = useState('asc');
  const [taskDialog, setTaskDialog] = useState(null);
  const [taskSaving, setTaskSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [clock, setClock] = useState(() => Date.now());
  const [calendar, setCalendar] = useState(() => {
    const today = new Date();
    return { selectedDate: toLocalDateKey(today), monthDate: startOfMonth(today) };
  });
  const location = useLocation();
  const navigate = useNavigate();
  const view = viewForPath(location.pathname);
  const searchRef = useRef(null);

  const notify = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    let mounted = true;
    api.get('/auth/me')
      .then(({ user: currentUser }) => {
        if (mounted) setUser(currentUser);
      })
      .catch(() => {
        if (mounted) setUser(null);
      })
      .finally(() => {
        if (mounted) setSessionLoading(false);
      });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!user?.id) {
      setTasks([]);
      setTasksLoading(false);
      return undefined;
    }
    let mounted = true;
    setTasksLoading(true);
    api.get('/tasks')
      .then(({ tasks: loadedTasks }) => {
        if (mounted) setTasks(Array.isArray(loadedTasks) ? loadedTasks : []);
      })
      .catch((error) => {
        if (mounted) notify(error.message, 'error');
      })
      .finally(() => {
        if (mounted) setTasksLoading(false);
      });
    return () => { mounted = false; };
  }, [user?.id, notify]);

  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const now = new Date(clock);
  const counts = useMemo(() => {
    const pending = tasks.filter((task) => !task.completed);
    const completed = tasks.filter((task) => task.completed);
    const overdue = pending.filter((task) => isOverdue(task, now));
    const dueToday = pending.filter((task) => sameLocalDay(task.dueAt, now));
    const upcoming = pending.filter((task) => new Date(task.dueAt) >= startOfTomorrow(now));
    return {
      total: tasks.length,
      pending: pending.length,
      completed: completed.length,
      overdue: overdue.length,
      upcoming: upcoming.length,
      dueToday: dueToday.length,
    };
  }, [tasks, clock]);

  const filteredTasks = useMemo(() => {
    let visible = [...tasks];
    const searchTerm = search.trim().toLowerCase();
    if (view === 'pending') visible = visible.filter((task) => !task.completed);
    if (view === 'completed') visible = visible.filter((task) => task.completed);
    if (view === 'overdue') visible = visible.filter((task) => isOverdue(task, now));
    if (view === 'upcoming') visible = visible.filter((task) => !task.completed && new Date(task.dueAt) >= startOfTomorrow(now));
    if (view === 'today') visible = visible.filter((task) => !task.completed && sameLocalDay(task.dueAt, now));
    if (view === 'overview') visible = visible.filter((task) => !task.completed);
    if (searchTerm) {
      visible = visible.filter((task) => `${task.title} ${task.description}`.toLowerCase().includes(searchTerm));
    }
    if (priorityFilter !== 'all') visible = visible.filter((task) => task.priority === priorityFilter);
    return sortTaskList(visible, sortBy, sortDirection);
  }, [tasks, view, search, priorityFilter, sortBy, sortDirection, clock]);

  const dashboardTasks = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();
    const matching = searchTerm
      ? tasks.filter((task) => `${task.title} ${task.description}`.toLowerCase().includes(searchTerm))
      : tasks;
    const endOfToday = new Date(now);
    endOfToday.setHours(23, 59, 59, 999);
    const todayTasks = sortTaskList(matching.filter((task) => task.dueAt && sameLocalDay(task.dueAt, now)), 'dueAt', 'asc');
    const upcomingTasks = sortTaskList(matching.filter((task) => !task.completed && task.dueAt && new Date(task.dueAt) > endOfToday), 'dueAt', 'asc');
    return { todayTasks, upcomingTasks };
  }, [tasks, search, clock]);

  const calendarTasks = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();
    return searchTerm
      ? tasks.filter((task) => `${task.title} ${task.description}`.toLowerCase().includes(searchTerm))
      : tasks;
  }, [tasks, search]);

  const changeView = useCallback((nextView) => {
    navigate(ROUTE_PATHS[nextView] || ROUTE_PATHS.overview);
    setMobileNavOpen(false);
  }, [navigate]);

  const selectCalendarDate = useCallback((dateKey) => {
    const date = fromLocalDateKey(dateKey);
    setCalendar({ selectedDate: dateKey, monthDate: startOfMonth(date) });
  }, []);

  const openCalendar = useCallback((dateKey = calendar.selectedDate) => {
    const date = fromLocalDateKey(dateKey);
    setCalendar({ selectedDate: dateKey, monthDate: startOfMonth(date) });
    navigate(ROUTE_PATHS.calendar);
    setMobileNavOpen(false);
  }, [calendar.selectedDate, navigate]);

  const shiftCalendarMonth = useCallback((offset) => {
    setCalendar((current) => {
      const monthDate = new Date(current.monthDate.getFullYear(), current.monthDate.getMonth() + offset, 1, 12, 0, 0, 0);
      const selected = fromLocalDateKey(current.selectedDate);
      const selectedDay = Math.min(selected.getDate(), daysInMonth(monthDate));
      const selectedDate = toLocalDateKey(new Date(monthDate.getFullYear(), monthDate.getMonth(), selectedDay, 12, 0, 0, 0));
      return { monthDate, selectedDate };
    });
  }, []);

  const goToCalendarToday = useCallback(() => {
    const today = new Date();
    setClock(today.getTime());
    setCalendar({ selectedDate: toLocalDateKey(today), monthDate: startOfMonth(today) });
  }, []);

  const openCreateTask = useCallback((prefillDate = null) => setTaskDialog({ task: null, prefillDate }), []);
  const openEditTask = useCallback((task) => setTaskDialog({ task }), []);
  const closeTaskDialog = useCallback(() => setTaskDialog(null), []);
  const closeDeleteDialog = useCallback(() => setDeleteTarget(null), []);

  const saveTask = useCallback(async (values) => {
    setTaskSaving(true);
    try {
      if (taskDialog?.task) {
        const { task } = await api.patch(`/tasks/${taskDialog.task.id}`, values);
        setTasks((current) => current.map((item) => item.id === task.id ? task : item));
        notify('Task changes saved.');
      } else {
        const { task } = await api.post('/tasks', values);
        setTasks((current) => [task, ...current]);
        if (!['overview', 'all', 'calendar'].includes(view)) navigate(ROUTE_PATHS.all);
        notify('A new task is on your list.');
      }
      setTaskDialog(null);
      return true;
    } catch (error) {
      notify(error.message, 'error');
      return false;
    } finally {
      setTaskSaving(false);
    }
  }, [taskDialog, notify, view, navigate]);

  const toggleTask = useCallback(async (task) => {
    const nextCompleted = !task.completed;
    try {
      const { task: updated } = await api.patch(`/tasks/${task.id}`, { completed: nextCompleted });
      setTasks((current) => current.map((item) => item.id === updated.id ? updated : item));
      notify(nextCompleted ? 'Nicely done. Task completed.' : 'Task reopened and back on your list.');
    } catch (error) {
      notify(error.message, 'error');
    }
  }, [notify]);

  const confirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    try {
      await api.delete(`/tasks/${deleteTarget.id}`);
      setTasks((current) => current.filter((task) => task.id !== deleteTarget.id));
      notify('Task removed.');
      setDeleteTarget(null);
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setDeleteBusy(false);
    }
  }, [deleteTarget, notify]);

  const handleAuthSuccess = useCallback((authenticatedUser) => {
    const today = new Date();
    setUser(authenticatedUser);
    setSearch('');
    setPriorityFilter('all');
    setCalendar({ selectedDate: toLocalDateKey(today), monthDate: startOfMonth(today) });
    navigate(ROUTE_PATHS.overview, { replace: true });
  }, [navigate]);

  const handleLogout = useCallback(async () => {
    try {
      await api.post('/auth/logout', {});
      setUser(null);
      setTasks([]);
      setSearch('');
      setPriorityFilter('all');
      navigate(ROUTE_PATHS.overview, { replace: true });
      notify('You’re signed out. See you soon.');
    } catch (error) {
      notify(error.message, 'error');
    }
  }, [notify, navigate]);

  const updateProfile = useCallback(async (values) => {
    try {
      const { user: updated } = await api.patch('/profile', values);
      setUser(updated);
      notify('Your profile is up to date.');
      return true;
    } catch (error) {
      notify(error.message, 'error');
      return false;
    }
  }, [notify]);

  const updatePassword = useCallback(async (values) => {
    try {
      const result = await api.patch('/profile/password', values);
      notify(result.message || 'Password updated successfully.');
      return true;
    } catch (error) {
      notify(error.message, 'error');
      return false;
    }
  }, [notify]);

  if (sessionLoading) return <SessionLoader />;
  if (!user) {
    return <><AuthPage onSuccess={handleAuthSuccess} />{toast && <Toast toast={toast} onDismiss={dismissToast} />}</>;
  }

  const taskPage = (taskView) => (
    <TasksPage
      view={taskView}
      counts={counts}
      tasks={filteredTasks}
      loading={tasksLoading}
      search={search}
      onClearSearch={() => setSearch('')}
      priorityFilter={priorityFilter}
      onPriorityFilter={setPriorityFilter}
      sortBy={sortBy}
      onSortBy={setSortBy}
      sortDirection={sortDirection}
      onToggleSortDirection={() => setSortDirection((direction) => direction === 'asc' ? 'desc' : 'asc')}
      onCreate={openCreateTask}
      onToggle={toggleTask}
      onEdit={openEditTask}
      onDelete={setDeleteTarget}
      onView={changeView}
    />
  );

  return (
    <div className="app-shell">
      <Sidebar
        user={user}
        view={view}
        counts={counts}
        onLogout={handleLogout}
        mobileOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />
      <main className="main-shell">
        <Topbar
          view={view}
          search={search}
          onSearch={setSearch}
          searchRef={searchRef}
          onMenu={() => setMobileNavOpen(true)}
          user={user}
          onProfile={() => changeView('profile')}
        />
        <Routes>
          <Route path="/" element={<Navigate to={ROUTE_PATHS.overview} replace />} />
          <Route path={ROUTE_PATHS.overview} element={(
            <div key="overview" className="page-wrap page-enter">
              <DashboardPage
                user={user}
                tasks={tasks}
                counts={counts}
                loading={tasksLoading}
                now={now}
                todayTasks={dashboardTasks.todayTasks}
                upcomingTasks={dashboardTasks.upcomingTasks}
                onOpenCalendar={openCalendar}
                onCreate={openCreateTask}
                onView={changeView}
                onToggle={toggleTask}
                onEdit={openEditTask}
                onDelete={setDeleteTarget}
                search={search}
                onClearSearch={() => setSearch('')}
              />
            </div>
          )} />
          <Route path={ROUTE_PATHS.calendar} element={(
            <div key="calendar" className="page-wrap page-enter">
              <CalendarPage
                tasks={calendarTasks}
                loading={tasksLoading}
                search={search}
                onClearSearch={() => setSearch('')}
                selectedDateKey={calendar.selectedDate}
                monthDate={calendar.monthDate}
                now={now}
                onSelectDate={selectCalendarDate}
                onShiftMonth={shiftCalendarMonth}
                onToday={goToCalendarToday}
                onCreate={openCreateTask}
                onToggle={toggleTask}
                onEdit={openEditTask}
                onDelete={setDeleteTarget}
              />
            </div>
          )} />
          <Route path={ROUTE_PATHS.profile} element={<div key="profile" className="page-wrap page-enter"><ProfilePage user={user} onUpdateProfile={updateProfile} onChangePassword={updatePassword} /></div>} />
          <Route path={ROUTE_PATHS.all} element={<div key="all" className="page-wrap page-enter">{taskPage('all')}</div>} />
          <Route path={ROUTE_PATHS.pending} element={<div key="pending" className="page-wrap page-enter">{taskPage('pending')}</div>} />
          <Route path={ROUTE_PATHS.today} element={<div key="today" className="page-wrap page-enter">{taskPage('today')}</div>} />
          <Route path={ROUTE_PATHS.upcoming} element={<div key="upcoming" className="page-wrap page-enter">{taskPage('upcoming')}</div>} />
          <Route path={ROUTE_PATHS.overdue} element={<div key="overdue" className="page-wrap page-enter">{taskPage('overdue')}</div>} />
          <Route path={ROUTE_PATHS.completed} element={<div key="completed" className="page-wrap page-enter">{taskPage('completed')}</div>} />
          <Route path="*" element={<Navigate to={ROUTE_PATHS.overview} replace />} />
        </Routes>
      </main>

      {taskDialog && <TaskDialog task={taskDialog.task} prefillDate={taskDialog.prefillDate} busy={taskSaving} onClose={closeTaskDialog} onSave={saveTask} />}
      {deleteTarget && <ConfirmDialog task={deleteTarget} busy={deleteBusy} onClose={closeDeleteDialog} onConfirm={confirmDelete} />}
      {toast && <Toast toast={toast} onDismiss={dismissToast} />}
    </div>
  );
}
