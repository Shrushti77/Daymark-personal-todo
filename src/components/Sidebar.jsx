import { NavLink } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Circle,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Sparkles,
  X,
} from 'lucide-react';
import { ROUTE_PATHS } from '../utils/routes';
import { Avatar, Brand } from './Brand';

export function Sidebar({ user, view, counts, onLogout, mobileOpen, onClose }) {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, to: ROUTE_PATHS.overview },
    { id: 'calendar', label: 'Calendar', icon: CalendarDays, to: ROUTE_PATHS.calendar },
    { id: 'all', label: 'All tasks', icon: ListChecks, to: ROUTE_PATHS.all, count: counts.total },
    { id: 'pending', label: 'Pending', icon: Circle, to: ROUTE_PATHS.pending, count: counts.pending },
    { id: 'today', label: 'Today', icon: CalendarDays, to: ROUTE_PATHS.today, count: counts.dueToday },
    { id: 'upcoming', label: 'Upcoming', icon: ArrowUpRight, to: ROUTE_PATHS.upcoming, count: counts.upcoming },
    { id: 'overdue', label: 'Overdue', icon: AlertCircle, to: ROUTE_PATHS.overdue, count: counts.overdue, alert: counts.overdue > 0 },
    { id: 'completed', label: 'Completed', icon: CheckCircle2, to: ROUTE_PATHS.completed, count: counts.completed },
  ];

  return (
    <>
      {mobileOpen && <button className="sidebar-scrim" aria-label="Close navigation" onClick={onClose} />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand-row"><Brand /><button className="sidebar-close" aria-label="Close navigation" onClick={onClose}><X size={18} /></button></div>
        <div className="workspace-label"><span className="workspace-line" />YOUR WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navItems.map(({ id, label, icon: Icon, count, alert, to }) => (
            <NavLink key={id} to={to} end className={`nav-item ${view === id ? 'nav-active' : ''}`} onClick={onClose}>
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
              {typeof count === 'number' && <span className={`nav-count ${alert ? 'nav-count-alert' : ''}`}>{count}</span>}
              {view === id && <span className="nav-active-edge" />}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-flex" />
        <div className="sidebar-prompt">
          <div className="prompt-orb"><Sparkles size={17} /></div>
          <span className="prompt-caption">A SMALL REMINDER</span>
          <p>One thing at a time is still moving forward.</p>
          <span className="prompt-star">✳</span>
        </div>
        <div className="sidebar-bottom">
          <NavLink to={ROUTE_PATHS.profile} className={`account-switch ${view === 'profile' ? 'account-active' : ''}`} onClick={onClose}>
            <Avatar name={user.name} size="small" />
            <span className="account-copy"><strong>{user.name}</strong><small>{user.email}</small></span>
            <ChevronDown className="account-chevron" size={15} />
          </NavLink>
          <button className="logout-button" onClick={onLogout}><LogOut size={16} /><span>Sign out</span></button>
          <div className="sidebar-version"><span className="version-dot" /> A LITTLE MORE IN FOCUS <span>v1.0</span></div>
        </div>
      </aside>
    </>
  );
}
