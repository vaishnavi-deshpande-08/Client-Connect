import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, Search, X } from 'lucide-react';
import { Avatar } from '../ui/Avatar.jsx';
import { formatCurrency } from '../../services/api.js';

const HEADER_LINKS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'leads', label: 'Leads' },
  { id: 'contacts', label: 'Contacts' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'notes', label: 'Notes' },
];

export function TopHeader({
  user,
  activePage,
  onNavigate,
  onLogout,
  leads,
  contacts,
  tasks,
}) {
  const displayName = user?.name || 'User';
  const displayEmail = user?.email || '';
  const displayInitials = user?.initials || 'CC';
  const avatarSrc = undefined;
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      const target = e.target;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      inputRef.current?.focus();
    }
  }, [searchOpen]);

  const trimmedQuery = query.trim().toLowerCase();
  const matchedLeads = trimmedQuery
    ? leads.filter(
        (l) =>
          l.name.toLowerCase().includes(trimmedQuery) ||
          l.company.toLowerCase().includes(trimmedQuery)
      ).slice(0, 4)
    : [];
  const matchedContacts = trimmedQuery
    ? contacts.filter(
        (c) =>
          c.name.toLowerCase().includes(trimmedQuery) ||
          c.company.toLowerCase().includes(trimmedQuery)
      ).slice(0, 3)
    : [];

  const openTasks = tasks.filter((t) => !t.completed);

  return (
    <header className="sticky top-0 z-20 h-[68px] bg-white/95 backdrop-blur-sm border-b border-[#E6ECF5] px-5 lg:px-7 flex items-center justify-between gap-6">
      {/* Brand zone */}
      <button
        type="button"
        onClick={() => onNavigate('dashboard')}
        className="text-[19px] font-bold tracking-[-0.02em] text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer flex items-center"
      >
        Client<span className="bg-gradient-to-r from-[#2563EB] to-[#06B6D4] bg-clip-text text-transparent">Connect</span>
      </button>

      {/* Primary navigation links */}
      <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
        {HEADER_LINKS.map((link) => {
          const isActive = activePage === link.id;
          return (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive ? 'text-[#0F172A]' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {link.label}
              {isActive && (
                <span className="absolute inset-x-0 -bottom-[17px] h-[2px] rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Utility actions */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Search popover */}
        <div ref={searchRef} className="relative">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Search CRM"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.9} />
          </button>

          {searchOpen && (
            <div className="absolute right-0 mt-2.5 w-[320px] bg-white border border-[#E6ECF5] rounded-2xl shadow-[0_14px_38px_rgba(15,23,42,0.12)] p-3 z-40">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F6F8FB] border border-[#E6ECF5]">
                <Search className="w-4 h-4 text-[#64748B] shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search leads or companies..."
                  className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="text-[#94A3B8] hover:text-[#475569] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="mt-2.5 max-h-[260px] overflow-y-auto crm-scroll">
                {!trimmedQuery ? (
                  <p className="px-2 py-4 text-xs text-[#64748B] text-center">
                    Type a name or company to jump straight to it.
                  </p>
                ) : matchedLeads.length === 0 && matchedContacts.length === 0 ? (
                  <p className="px-2 py-4 text-xs text-[#64748B] text-center">
                    No results found for "{query}".
                  </p>
                ) : (
                  <div className="space-y-3">
                    {matchedLeads.length > 0 && (
                      <div>
                        <p className="px-2 pb-1 text-[11px] font-medium text-[#64748B]">Leads</p>
                        {matchedLeads.map((lead) => (
                          <button
                            key={lead.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              onNavigate('leads');
                            }}
                            className="w-full flex items-center justify-between gap-2 px-2 py-2 rounded-lg hover:bg-[#F6F8FB] text-left cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#0F172A] truncate">{lead.name}</p>
                              <p className="text-[11px] text-[#64748B] truncate">{lead.company}</p>
                            </div>
                            <span className="text-xs font-mono tabular-nums text-[#0F172A] shrink-0">
                              {formatCurrency(lead.value)}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                    {matchedContacts.length > 0 && (
                      <div>
                        <p className="px-2 pb-1 text-[11px] font-medium text-[#64748B]">Contacts</p>
                        {matchedContacts.map((contact) => (
                          <button
                            key={contact.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              onNavigate('contacts');
                            }}
                            className="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-[#F6F8FB] text-left cursor-pointer"
                          >
                            <Avatar
                              src={contact.avatar}
                              name={contact.name}
                              initials={contact.initials}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#0F172A] truncate">{contact.name}</p>
                              <p className="text-[11px] text-[#64748B] truncate">{contact.company}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Notifications popover */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Upcoming follow-up notifications"
            className="relative w-9 h-9 rounded-xl flex items-center justify-center text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px]" strokeWidth={1.9} />
            {openTasks.length > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#2563EB] text-white text-[10px] font-semibold flex items-center justify-center leading-none">
                {openTasks.length > 9 ? '9+' : openTasks.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2.5 w-[310px] bg-white border border-[#E6ECF5] rounded-2xl shadow-[0_14px_38px_rgba(15,23,42,0.12)] p-3.5 z-40">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#E6ECF5]">
                <h3 className="text-sm font-semibold text-[#0F172A]">Notifications</h3>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    onNavigate('tasks');
                  }}
                  className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                >
                  View tasks
                </button>
              </div>
              <div className="mt-2 space-y-1.5 max-h-[240px] overflow-y-auto crm-scroll">
                {openTasks.length === 0 ? (
                  <p className="py-5 text-xs text-[#64748B] text-center">You are all caught up.</p>
                ) : (
                  openTasks.slice(0, 5).map((task) => (
                    <div key={task.id} className="px-2.5 py-2 rounded-xl hover:bg-[#F6F8FB]">
                      <p className="text-xs font-medium text-[#0F172A] leading-snug">{task.title}</p>
                      <p className="text-[11px] text-[#64748B] mt-0.5">
                        {task.company} · {task.dueDate}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="w-px h-6 bg-[#E6ECF5] mx-1" />

        {/* Profile avatar dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl hover:bg-[#F6F8FB] transition-colors cursor-pointer"
          >
            <Avatar
              src={avatarSrc}
              name={displayName}
              initials={displayInitials}
              color={user?.avatarColor || '#2563EB'}
              size="sm"
            />
            <span className="hidden sm:inline text-sm font-medium text-[#0F172A] whitespace-nowrap">
              {displayName}
            </span>
            <ChevronDown className="w-4 h-4 text-[#64748B] shrink-0" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2.5 w-[220px] bg-white border border-[#E6ECF5] rounded-2xl shadow-[0_14px_38px_rgba(15,23,42,0.12)] p-2 z-40">
              <div className="px-3 py-2 border-b border-[#E6ECF5] mb-1">
                <p className="text-sm font-semibold text-[#0F172A] truncate">{displayName}</p>
                {displayEmail && (
                  <p className="text-xs text-[#64748B] truncate">{displayEmail}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onNavigate('settings');
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-[#334155] hover:bg-[#F6F8FB] hover:text-[#0F172A] cursor-pointer"
              >
                Account settings
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onNavigate('tasks');
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-[#334155] hover:bg-[#F6F8FB] hover:text-[#0F172A] cursor-pointer"
              >
                My follow-ups
              </button>
              <div className="h-px bg-[#E6ECF5] my-1" />
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onLogout();
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
