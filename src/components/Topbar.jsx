import { ChevronRight, Menu, Search } from 'lucide-react';
import { Avatar } from './Brand';
import { VIEW_LABELS } from '../utils/taskUtils';

export function Topbar({ view, search, onSearch, searchRef, onMenu, user, onProfile }) {
  const today = new Date();
  return (
    <header className="topbar">
      <div className="topbar-leading">
        <button className="mobile-menu-button" aria-label="Open navigation" onClick={onMenu}><Menu size={20} /></button>
        <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><strong>{VIEW_LABELS[view]}</strong></div>
      </div>
      <div className="topbar-actions">
        <label className="global-search"><Search size={17} /><input ref={searchRef} value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Find something…" aria-label="Search tasks" /><kbd>⌘ K</kbd></label>
        <div className="topbar-date"><span>{today.toLocaleDateString([], { weekday: 'short' }).toUpperCase()}</span><strong>{today.toLocaleDateString([], { month: 'short', day: 'numeric' })}</strong></div>
        <button className="topbar-avatar-button" onClick={onProfile} aria-label="Open profile"><Avatar name={user.name} size="small" /></button>
      </div>
    </header>
  );
}
