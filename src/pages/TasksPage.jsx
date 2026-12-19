import { ArrowDownWideNarrow, ChevronDown, Clock3, Plus, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { TaskList } from '../components/TaskList';
import PageIntro from '../components/PageIntro';

export default function TasksPage({ view, counts, tasks, loading, search, onClearSearch, priorityFilter, onPriorityFilter, sortBy, onSortBy, sortDirection, onToggleSortDirection, onCreate, onToggle, onEdit, onDelete, onView }) {
  const title = ({ all: 'All tasks', pending: 'Pending', today: 'Today', upcoming: 'Upcoming', overdue: 'Overdue', completed: 'Completed' })[view] || 'Tasks';
  const subtitles = {
    all: 'Every task, in one calm and clear place.',
    pending: 'The open loops you can close, one by one.',
    today: 'A thoughtful plan for the hours in front of you.',
    upcoming: 'Give future-you a little head start.',
    overdue: 'A gentle reset. Pick what still matters.',
    completed: 'Proof that small steps add up.',
  };
  const totalForView = {
    all: counts.total,
    pending: counts.pending,
    today: counts.dueToday,
    upcoming: counts.upcoming,
    overdue: counts.overdue,
    completed: counts.completed,
  }[view] ?? counts.total;
  const filters = [
    ['all', 'All', counts.total],
    ['pending', 'Pending', counts.pending],
    ['today', 'Today', counts.dueToday],
    ['upcoming', 'Upcoming', counts.upcoming],
    ['overdue', 'Overdue', counts.overdue],
    ['completed', 'Completed', counts.completed],
  ];
  const todayGroups = view === 'today' ? [
    { id: 'morning', label: 'Morning', range: 'Before 12 PM', tasks: tasks.filter((task) => new Date(task.dueAt).getHours() < 12) },
    { id: 'afternoon', label: 'Afternoon', range: '12–5 PM', tasks: tasks.filter((task) => new Date(task.dueAt).getHours() >= 12 && new Date(task.dueAt).getHours() < 17) },
    { id: 'evening', label: 'Evening', range: '5 PM onward', tasks: tasks.filter((task) => new Date(task.dueAt).getHours() >= 17) },
  ].filter((group) => group.tasks.length > 0) : [];
  const listProps = {
    loading,
    onCreate,
    onToggle,
    onEdit,
    onDelete,
    emptyTitle: search ? 'No tasks match that search' : priorityFilter !== 'all' ? 'No tasks at this priority' : `Nothing in ${title.toLowerCase()} right now`,
    emptyDescription: search ? 'Try a different phrase or clear the search.' : priorityFilter !== 'all' ? 'Choose a different priority or clear the filter.' : view === 'completed' ? 'When you complete a task, it will find its way here.' : view === 'overdue' ? 'Everything is on time. Enjoy the breathing room.' : 'This part of your list is clear. Add something when you are ready.',
    emptyAction: view !== 'completed' && view !== 'overdue' && !search,
    onEmptyAction: onCreate,
  };

  return (
    <div className="tasks-page">
      <PageIntro eyebrow="YOUR PERSONAL SPACE" title={title} subtitle={subtitles[view]} action={<button className="button button-primary" onClick={onCreate}><Plus size={17} />Create a task</button>} />
      <div className="task-workspace-card surface-card">
        <div className="task-toolbar-main">
          <div className="filter-tabs" role="tablist" aria-label="Filter tasks by status">
            {filters.map(([id, label, count]) => (
              <button key={id} role="tab" aria-selected={view === id} className={`filter-tab ${view === id ? 'filter-tab-active' : ''}`} onClick={() => onView(id)}>
                {label}<span>{count}</span>
              </button>
            ))}
          </div>
          <div className="result-count"><strong>{tasks.length}</strong> {tasks.length === 1 ? 'task' : 'tasks'}{view !== 'all' ? ` · ${totalForView} in ${title.toLowerCase()}` : ''}</div>
        </div>
        <div className="task-toolbar-filters">
          <div className="toolbar-filter-label"><SlidersHorizontal size={15} /><span>Refine your list</span></div>
          <label className="select-shell"><span>Priority</span><select aria-label="Filter by priority" value={priorityFilter} onChange={(event) => onPriorityFilter(event.target.value)}><option value="all">All priorities</option><option value="high">High priority</option><option value="medium">Medium priority</option><option value="low">Low priority</option></select><ChevronDown size={14} /></label>
          <label className="select-shell sort-select"><span>Sort by</span><select aria-label="Sort tasks" value={sortBy} onChange={(event) => onSortBy(event.target.value)}><option value="dueAt">Due date</option><option value="priority">Priority</option><option value="createdAt">Date created</option></select><ChevronDown size={14} /></label>
          <button className="sort-direction" onClick={onToggleSortDirection} aria-label={`Sort ${sortDirection === 'asc' ? 'descending' : 'ascending'}`} title={`Currently ${sortDirection === 'asc' ? 'ascending' : 'descending'}`}><ArrowDownWideNarrow size={17} className={sortDirection === 'desc' ? 'sort-reversed' : ''} /></button>
          {priorityFilter !== 'all' && <button className="clear-filters" onClick={() => onPriorityFilter('all')}>Clear filters <X size={13} /></button>}
        </div>
        {search && <div className="search-context">Matching <strong>“{search}”</strong><button onClick={onClearSearch}>Clear search</button></div>}
        <div className="task-list-section">
          {view === 'today' && tasks.length > 0 ? (
            <div className="today-time-groups">
              {todayGroups.map((group) => (
                <section className="today-time-group" key={group.id} aria-labelledby={`time-group-${group.id}`}>
                  <header className="today-time-heading">
                    <span className="today-time-icon"><Clock3 size={14} /></span>
                    <span className="today-time-label"><h2 id={`time-group-${group.id}`}>{group.label}</h2><small>{group.range}</small></span>
                    <span className="today-time-count">{group.tasks.length} {group.tasks.length === 1 ? 'task' : 'tasks'}</span>
                  </header>
                  <TaskList {...listProps} tasks={group.tasks} loading={false} />
                </section>
              ))}
            </div>
          ) : (
            <TaskList {...listProps} tasks={tasks} />
          )}
        </div>
      </div>
      <div className="tasks-page-foot"><span><ShieldCheck size={14} />Only you can see and manage these tasks.</span><span>TIME IS YOURS TO SHAPE <i>✳</i></span></div>
    </div>
  );
}
