import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  ListChecks,
  Plus,
  Sparkles,
} from 'lucide-react';
import DailyQuote from '../components/DailyQuote';
import { TaskList } from '../components/TaskList';
import { firstName, formatDueDate, greetingFor, isOverdue, PRIORITY_LABEL } from '../utils/taskUtils';

export default function DashboardPage({ user, tasks, counts, loading, onCreate, onView, onToggle, onEdit, onDelete, search, onClearSearch, now, todayTasks, upcomingTasks, onOpenCalendar }) {
  const completedPercent = counts.total ? Math.round((counts.completed / counts.total) * 100) : 0;
  const chartCompleted = tasks.filter((task) => task.completed).length;
  const chartOverdue = tasks.filter((task) => isOverdue(task, now)).length;
  const chartOnTrack = Math.max(0, tasks.length - chartCompleted - chartOverdue);
  const completedEdge = chartCompleted / (tasks.length || 1) * 100;
  const overdueEdge = (chartCompleted + chartOverdue) / (tasks.length || 1) * 100;
  const donut = tasks.length
    ? `conic-gradient(var(--lime) 0 ${completedEdge}%, var(--coral) ${completedEdge}% ${overdueEdge}%, var(--violet-soft) ${overdueEdge}% 100%)`
    : 'conic-gradient(var(--line) 0 100%)';
  const statItems = [
    { label: 'Total tasks', value: counts.total, icon: ListChecks, tone: 'stat-ink', note: 'Across your workspace' },
    { label: 'Pending', value: counts.pending, icon: Circle, tone: 'stat-violet', note: 'Still in motion' },
    { label: 'Completed', value: counts.completed, icon: CheckCircle2, tone: 'stat-lime', note: 'Nicely taken care of' },
    { label: 'Overdue', value: counts.overdue, icon: AlertCircle, tone: 'stat-coral', note: 'Ready for a reset' },
    { label: 'Upcoming', value: counts.upcoming, icon: CalendarDays, tone: 'stat-blue', note: 'Coming up next' },
  ];
  const visibleTodayTasks = search ? todayTasks.filter((task) => `${task.title} ${task.description}`.toLowerCase().includes(search.trim().toLowerCase())) : todayTasks;
  const visibleUpcomingTasks = search ? upcomingTasks.filter((task) => `${task.title} ${task.description}`.toLowerCase().includes(search.trim().toLowerCase())) : upcomingTasks;

  return (
    <div className="dashboard-page">
      <section className="welcome-heading">
        <div>
          <p className="page-eyebrow"><span className="eyebrow-pip" />{now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          <h1>{greetingFor(now)}, {firstName(user.name)}<span className="heading-sparkle">✳</span></h1>
          <p className="welcome-subtitle">A little clarity goes a long way. What matters most today?</p>
        </div>
        <button className="button button-primary create-main-button" onClick={() => onCreate()}><Plus size={18} />Create a task</button>
      </section>

      <section className="hero-panel" onPointerMove={tiltHero} onPointerLeave={resetHeroTilt}>
        <div className="hero-copy">
          <div className="hero-pill"><span className="hero-pill-star">✳</span> A LITTLE MORE IN FOCUS</div>
          <h2>Make today<br />feel <em>lighter.</em></h2>
          <p>Good days aren’t built all at once. Start with the next small thing.</p>
          <div className="hero-bottom-row">
            <button className="hero-cta" onClick={() => onCreate()}><span>Add your next step</span><ArrowRight size={16} /></button>
            <span className="hero-completion-copy">{counts.total ? `${counts.completed} of ${counts.total} tasks complete` : 'Your first task starts here'}</span>
          </div>
        </div>
        <div className="hero-scene" aria-hidden="true">
          <div className="scene-floor" />
          <div className="scene-halo halo-one" />
          <div className="scene-halo halo-two" />
          <div className="scene-orbit scene-orbit-one"><i /></div>
          <div className="scene-orbit scene-orbit-two"><i /></div>
          <div className="scene-sphere"><span className="scene-sphere-light" /><span className="scene-sphere-ribbon" /></div>
          <div className="scene-glass-card scene-card-progress">
            <span className="scene-card-mark"><Check size={13} /></span>
            <span className="scene-card-label">YOUR MOMENTUM</span>
            <strong>{completedPercent}<small>%</small></strong>
            <span className="scene-card-track"><i style={{ width: `${completedPercent}%` }} /></span>
          </div>
          <div className="scene-glass-card scene-card-note"><span className="note-sun">✳</span><span>slow is a<br />beautiful speed</span></div>
          <span className="scene-tiny-star scene-star-a">✦</span><span className="scene-tiny-star scene-star-b">✳</span>
        </div>
        <div className="hero-index"><span>01</span><i /><span>MAKE ROOM</span></div>
      </section>

      <section className="stat-grid" aria-label="Task summary">
        {statItems.map(({ label, value, icon: Icon, tone, note }) => (
          <article key={label} className={`stat-card ${tone}`}>
            <div className="stat-top"><span>{label}</span><span className="stat-icon"><Icon size={16} strokeWidth={1.9} /></span></div>
            <div className="stat-number">{value}</div>
            <div className="stat-note">{note}</div>
          </article>
        ))}
      </section>

      <section className="dashboard-feature-grid dashboard-feature-grid-single" aria-label="Daily inspiration">
        <DailyQuote date={now} />
      </section>

      <section className="dashboard-lower-grid">
        <div className="surface-card focus-list-card today-focus-card">
          <div className="section-heading-row">
            <div><p className="section-eyebrow">TODAY, AT YOUR PACE</p><h2>Today's tasks</h2><p className="section-description">A grounded plan for the hours in front of you.</p></div>
            <button className="subtle-link" onClick={() => onOpenCalendar()}><CalendarDays size={14} />Day view</button>
          </div>
          {search && <div className="search-context">Showing results for <strong>“{search}”</strong><button onClick={onClearSearch}>Clear</button></div>}
          <TaskList
            tasks={visibleTodayTasks.slice(0, 5)}
            loading={loading}
            onCreate={() => onCreate()}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
            emptyTitle={search ? 'Nothing found for today' : 'Nothing planned for today'}
            emptyDescription={search ? 'Try another search or clear the search field.' : 'Keep the day open, or add one small thing you would like to make time for.'}
            emptyAction={!search}
            emptyActionLabel="Add a task for today"
            onEmptyAction={() => onCreate()}
          />
        </div>

        <div className="dashboard-side-stack">
          <UpcomingCard tasks={visibleUpcomingTasks.slice(0, 4)} loading={loading} search={search} onClearSearch={onClearSearch} onCreate={onCreate} onToggle={onToggle} onEdit={onEdit} onView={() => onView('upcoming')} />
          <div className="surface-card distribution-card">
            <div className="section-heading-row compact-heading"><div><p className="section-eyebrow">THE BIG PICTURE</p><h2>Your task mix</h2></div><button className="circle-arrow" onClick={() => onView('all')} aria-label="View all tasks"><ArrowUpRight size={15} /></button></div>
            <div className="distribution-content">
              <div className={`donut-chart ${tasks.length ? '' : 'donut-empty'}`} style={{ background: donut }}><div className="donut-hole"><strong>{counts.total}</strong><span>IN TOTAL</span></div></div>
              <div className="chart-legend"><LegendRow label="Complete" value={chartCompleted} tone="legend-lime" /><LegendRow label="Overdue" value={chartOverdue} tone="legend-coral" /><LegendRow label="In progress" value={chartOnTrack} tone="legend-violet" /></div>
            </div>
            <div className="chart-footnote"><Sparkles size={14} />{tasks.length ? `${completedPercent}% of your tasks are complete` : 'Your progress will show up here'}</div>
          </div>
        </div>
      </section>
    </div>
  );
}

function UpcomingCard({ tasks, loading, search, onClearSearch, onCreate, onToggle, onEdit, onView }) {
  return (
    <section className="surface-card upcoming-card" aria-labelledby="upcoming-card-title">
      <div className="section-heading-row compact-heading"><div><p className="section-eyebrow">A LITTLE HEAD START</p><h2 id="upcoming-card-title">Upcoming deadlines</h2></div><button className="circle-arrow" onClick={onView} aria-label="View upcoming tasks"><ArrowUpRight size={15} /></button></div>
      {loading ? <div className="task-skeleton-list upcoming-skeleton" aria-label="Loading upcoming deadlines" role="status"><span /><span /><span /></div> : tasks.length ? (
        <div className="upcoming-task-list">
          {tasks.map((task) => <article className="upcoming-task" key={task.id}>
            <button className={`task-check ${task.completed ? 'task-check-on' : ''}`} onClick={() => onToggle(task)} aria-label={task.completed ? `Reopen ${task.title}` : `Complete ${task.title}`} aria-pressed={task.completed}>{task.completed && <Check size={13} />}</button>
            <div className="upcoming-task-copy"><button className="upcoming-task-title" onClick={() => onEdit(task)}>{task.title}</button><span className="upcoming-task-due"><Clock3 size={12} />{formatDueDate(task)}</span></div>
            <span className={`priority-tag priority-${task.priority}`}><i />{PRIORITY_LABEL[task.priority] || 'Medium'}</span>
          </article>)}
        </div>
      ) : (
        <div className="upcoming-empty"><p>{search ? 'No upcoming deadlines match this search.' : 'Nothing waiting just around the corner.'}</p>{search ? <button className="subtle-link" onClick={onClearSearch}>Clear search</button> : <button className="subtle-link" onClick={() => onCreate()}>Plan something <ArrowRight size={14} /></button>}</div>
      )}
    </section>
  );
}

function tiltHero(event) {
  if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const bounds = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  event.currentTarget.style.setProperty('--pointer-x', `${(x * 3).toFixed(2)}deg`);
  event.currentTarget.style.setProperty('--pointer-y', `${(-y * 2.5).toFixed(2)}deg`);
}

function resetHeroTilt(event) {
  event.currentTarget.style.setProperty('--pointer-x', '0deg');
  event.currentTarget.style.setProperty('--pointer-y', '0deg');
}

function LegendRow({ label, value, tone }) {
  return <div className="legend-row"><span className={`legend-swatch ${tone}`} /><span>{label}</span><strong>{value}</strong></div>;
}
