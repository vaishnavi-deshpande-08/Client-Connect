import {
  LayoutDashboard,
  Users,
  UserCircle2,
  Kanban,
  FileText,
  CheckSquare,
  Settings,
  LogOut,
} from 'lucide-react';

const PRIMARY_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'leads', label: 'Leads', icon: Users },
  { id: 'contacts', label: 'Contacts', icon: UserCircle2 },
  { id: 'pipeline', label: 'Pipeline', icon: Kanban },
  { id: 'notes', label: 'Notes', icon: FileText },
  { id: 'tasks', label: 'Follow-ups / Tasks', icon: CheckSquare },
];

export function Sidebar({ activePage, onNavigate, onLogout }) {
  return (
    <aside
      aria-label="Primary navigation"
      className="fixed inset-y-0 left-0 z-30 w-[68px] bg-white border-r border-[#E6ECF5] flex flex-col items-center py-5 justify-between"
    >
      {/* Top logo mark */}
      <div className="flex flex-col items-center gap-7 w-full">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          aria-label="ClientConnect Home"
          className="group relative w-10 h-10 rounded-xl bg-gradient-to-br from-[#2563EB] via-[#0EA5E9] to-[#06B6D4] flex items-center justify-center shadow-[0_4px_14px_rgba(37,99,235,0.28)] cursor-pointer transition-transform duration-150 hover:scale-[1.04]"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-5 h-5 text-white"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M16 18a4 4 0 0 1-8 0" />
            <path d="M8 6a4 4 0 0 1 8 0" />
            <path d="M4 12h16" />
            <circle cx="8" cy="12" r="2.2" fill="currentColor" stroke="none" />
            <circle cx="16" cy="12" r="2.2" fill="currentColor" stroke="none" />
          </svg>
        </button>

        {/* Main navigation icons */}
        <nav className="flex flex-col items-center gap-2.5 w-full">
          {PRIMARY_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activePage === id;
            return (
              <div key={id} className="group relative flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => onNavigate(id)}
                  aria-label={label}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]/50 ${
                    isActive
                      ? 'bg-gradient-to-br from-[#2563EB] via-[#0EA5E9] to-[#06B6D4] text-white shadow-[0_4px_12px_rgba(14,165,233,0.3)]'
                      : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]'
                  }`}
                >
                  <Icon className="w-[19px] h-[19px]" strokeWidth={isActive ? 2.1 : 1.85} />
                </button>
                <span
                  role="tooltip"
                  className="pointer-events-none absolute left-[54px] px-2.5 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-medium whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 shadow-lg z-40"
                >
                  {label}
                </span>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bottom settings and logout icons */}
      <div className="flex flex-col items-center gap-2.5 w-full">
        <div className="w-7 h-px bg-[#E6ECF5] mb-1" />
        <div className="group relative flex items-center justify-center">
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label="Settings"
            aria-current={activePage === 'settings' ? 'page' : undefined}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]/50 ${
              activePage === 'settings'
                ? 'bg-gradient-to-br from-[#2563EB] via-[#0EA5E9] to-[#06B6D4] text-white shadow-[0_4px_12px_rgba(14,165,233,0.3)]'
                : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]'
            }`}
          >
            <Settings className="w-[19px] h-[19px]" strokeWidth={1.85} />
          </button>
          <span
            role="tooltip"
            className="pointer-events-none absolute left-[54px] px-2.5 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-medium whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 shadow-lg z-40"
          >
            Settings
          </span>
        </div>

        <div className="group relative flex items-center justify-center">
          <button
            type="button"
            onClick={onLogout}
            aria-label="Logout"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]/40"
          >
            <LogOut className="w-[19px] h-[19px]" strokeWidth={1.85} />
          </button>
          <span
            role="tooltip"
            className="pointer-events-none absolute left-[54px] px-2.5 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-medium whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 shadow-lg z-40"
          >
            Logout
          </span>
        </div>
      </div>
    </aside>
  );
}
