import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  deleteTaskRecord,
  fetchTasks,
  submitNewTask,
  toggleTaskComplete,
  updateTaskRecord,
} from '../../services/api.js';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';
import { TaskModal } from '../modals/TaskModal.jsx';
import { ConfirmDeleteTaskModal } from '../modals/ConfirmDeleteTaskModal.jsx';

const DUE_TABS = [
  { id: 'all', label: 'All Tasks' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'today', label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
];

const PRIORITIES = ['High', 'Medium', 'Low'];
const STATUSES = ['Pending', 'In Progress', 'Completed'];

const PRIORITY_TEXT = {
  High: 'text-[#DC2626]',
  Medium: 'text-[#D97706]',
  Low: 'text-[#0284C7]',
};

const STATUS_STYLE = {
  Pending: 'text-[#64748B]',
  'In Progress': 'text-[#2563EB]',
  Completed: 'text-[#0F766E]',
};

export function TasksView({ leads, contacts, refreshSignal, onDataChanged }) {
  const [tasks, setTasks] = useState([]);
  const [counts, setCounts] = useState({ total: 0, overdue: 0, upcoming: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [dueFilter, setDueFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);

  const loadTasks = useCallback(
    async (opts) => {
      try {
        setError(null);
        const result = await fetchTasks({
          q: opts?.q ?? search,
          status: opts?.status ?? statusFilter,
          priority: opts?.priority ?? priorityFilter,
          due: opts?.due ?? dueFilter,
        });
        setTasks(result.tasks);
        setCounts(result.counts);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load tasks from Local Storage.');
      } finally {
        setLoading(false);
      }
    },
    [search, statusFilter, priorityFilter, dueFilter]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadTasks({ q: search, status: statusFilter, priority: priorityFilter, due: dueFilter });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [search, statusFilter, priorityFilter, dueFilter, refreshSignal, loadTasks]);

  const grouped = useMemo(() => {
    const overdue = [];
    const upcoming = [];
    const completed = [];

    for (const task of tasks) {
      if (task.completed || task.status === 'Completed') {
        completed.push(task);
      } else if (task.isOverdue || task.dueBucket === 'overdue') {
        overdue.push(task);
      } else {
        upcoming.push(task);
      }
    }
    return { overdue, upcoming, completed };
  }, [tasks]);

  const hasFilters =
    Boolean(search.trim()) ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All' ||
    dueFilter !== 'all';

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setDueFilter('all');
  };

  const handleOpenAdd = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSaveTask = async (payload, existingId) => {
    if (existingId) {
      setBusyId(existingId);
      try {
        const updated = await updateTaskRecord(existingId, {
          title: payload.title,
          description: payload.description,
          dueDate: payload.dueDate || undefined,
          dueAt: payload.dueAt || null,
          company: payload.company || undefined,
          priority: payload.priority,
          status: payload.status,
          leadId: payload.leadId || null,
          contactId: payload.contactId || null,
        });
        setTasks((prev) => prev.map((t) => (t.id === existingId ? updated : t)));
        await loadTasks();
        onDataChanged(`Updated task "${updated.title}"`);
      } finally {
        setBusyId(null);
      }
    } else {
      const created = await submitNewTask({
        title: payload.title,
        description: payload.description,
        dueDate: payload.dueDate || undefined,
        dueAt: payload.dueAt || undefined,
        company: payload.company || undefined,
        priority: payload.priority,
        status: payload.status,
        leadId: payload.leadId || undefined,
        contactId: payload.contactId || undefined,
      });
      await loadTasks();
      onDataChanged(`Created task "${created.title}"`);
    }
  };

  const handleToggle = async (task) => {
    setBusyId(task.id);
    try {
      const updated = await toggleTaskComplete(task.id);
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
      await loadTasks();
      onDataChanged(
        updated.completed ? `Completed "${updated.title}"` : `Reopened "${updated.title}"`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update task.');
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusChange = async (task, status) => {
    setBusyId(task.id);
    try {
      const updated = await updateTaskRecord(task.id, { status });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
      await loadTasks();
      onDataChanged(`Task marked ${status}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update task status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async (id) => {
    const target = tasks.find((t) => t.id === id);
    setBusyId(id);
    try {
      await deleteTaskRecord(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      await loadTasks();
      onDataChanged(`Deleted task${target ? ` "${target.title}"` : ''}`);
    } finally {
      setBusyId(null);
    }
  };

  const renderSection = (title, items, accentClass, icon) => {
    if (items.length === 0) return null;
    const Icon = icon;
    return (
      <Card className="p-5">
        <div className="flex items-center justify-between pb-3.5 border-b border-[#EDF2F8]">
          <div className="flex items-center gap-2">
            <Icon className={`w-4 h-4 ${accentClass}`} />
            <h2 className="text-sm font-semibold text-[#0F172A]">{title}</h2>
          </div>
          <span className="text-xs font-mono tabular-nums font-medium text-[#64748B]">
            {items.length}
          </span>
        </div>

        <ul className="divide-y divide-[#F1F5F9]">
          {items.map((task) => {
            const isBusy = busyId === task.id;
            const currentStatus =
              task.status || (task.completed ? 'Completed' : 'Pending');
            const isOverdue = !task.completed && (task.isOverdue || task.dueBucket === 'overdue');
            return (
              <li
                key={task.id}
                className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3.5 hover:bg-[#F8FAFC]/70 -mx-2 px-2 rounded-xl transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggle(task)}
                    aria-label={
                      task.completed
                        ? `Mark "${task.title}" as pending`
                        : `Mark "${task.title}" as completed`
                    }
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-60 ${
                      task.completed
                        ? 'bg-[#0D9488] border-[#0D9488] text-white'
                        : isOverdue
                          ? 'border-[#DC2626] hover:bg-[#FEF2F2]'
                          : 'border-[#CBD5E1] hover:border-[#0EA5E9]'
                    }`}
                  >
                    {task.completed && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-semibold leading-snug break-words ${
                        task.completed ? 'line-through text-[#94A3B8]' : 'text-[#0F172A]'
                      }`}
                    >
                      {task.title}
                    </p>

                    {task.description && (
                      <p className="text-xs text-[#475569] leading-relaxed mt-1 break-words">
                        {task.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-xs text-[#64748B]">
                      <span
                        className={`inline-flex items-center gap-1 font-mono tabular-nums ${
                          isOverdue ? 'text-[#DC2626] font-semibold' : 'text-[#64748B]'
                        }`}
                      >
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        {task.dueDate}
                        {isOverdue && <span className="font-sans text-[11px] ml-0.5">· Overdue</span>}
                        {!task.completed && task.dueBucket === 'today' && (
                          <span className="font-sans text-[11px] text-[#0284C7] ml-0.5">· Due today</span>
                        )}
                      </span>

                      <span className="font-medium text-[#334155]">{task.company}</span>

                      {task.associatedLead && (
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                          <span>Lead:</span>
                          <span className="font-medium text-[#0F172A]">
                            {task.associatedLead.name}
                          </span>
                        </span>
                      )}

                      {task.associatedContact && (
                        <span className="inline-flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                          <span>Contact:</span>
                          <span className="font-medium text-[#0F172A]">
                            {task.associatedContact.name}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pl-8 sm:pl-0 shrink-0">
                  <div className="relative inline-flex items-center">
                    <select
                      aria-label={`Status for ${task.title}`}
                      disabled={isBusy}
                      value={currentStatus}
                      onChange={(e) => handleStatusChange(task, e.target.value)}
                      className={`pl-2.5 pr-6 py-1.5 rounded-lg border border-transparent hover:border-[#DCE5F2] focus:border-[#0EA5E9] bg-transparent text-xs font-semibold appearance-none cursor-pointer focus:outline-none ${STATUS_STYLE[currentStatus]}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s} className="text-[#0F172A] font-medium">
                          {s}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3 h-3 text-[#94A3B8] absolute right-1.5 pointer-events-none" />
                  </div>

                  <span
                    className={`text-xs font-semibold min-w-[52px] text-right ${
                      PRIORITY_TEXT[task.priority]
                    }`}
                  >
                    {task.priority}
                  </span>

                  <div className="inline-flex items-center gap-0.5 ml-1">
                    {isBusy && <Loader2 className="w-3.5 h-3.5 text-[#0EA5E9] animate-spin mr-1" />}
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(task)}
                      aria-label={`Edit ${task.title}`}
                      title="Edit task"
                      className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#64748B] hover:text-[#2563EB] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingTask(task)}
                      aria-label={`Delete ${task.title}`}
                      title="Delete task"
                      className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    );
  };

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[26px] lg:text-[28px] font-bold tracking-[-0.025em] text-[#0F172A] leading-tight">
            Follow-ups & Tasks
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Track overdue, upcoming, and completed follow-ups stored locally in Browser Local Storage (demo data).
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setLoading(true);
              loadTasks();
            }}
            aria-label="Refresh tasks"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={handleOpenAdd}>
            <Plus className="w-4 h-4" strokeWidth={2.2} />
            Add Task
          </Button>
        </div>
      </div>

      {/* Compact summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">Total Tasks</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#0F172A] mt-1 leading-none">
            {counts.total}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">Overdue</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#DC2626] mt-1 leading-none">
            {counts.overdue}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">Upcoming</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#0284C7] mt-1 leading-none">
            {counts.upcoming}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">Completed</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#0F766E] mt-1 leading-none">
            {counts.completed}
          </p>
        </Card>
      </div>

      {/* Search & filters */}
      <Card className="p-4 lg:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks by title, description, company, or linked record..."
              aria-label="Search tasks"
              className="w-full pl-10 pr-9 py-2.5 bg-[#F6F8FB] border border-[#E6ECF5] rounded-xl text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40 transition-colors"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="relative">
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-3.5 pr-8 py-2.5 bg-white border border-[#DCE5F2] rounded-xl text-xs font-medium text-[#0F172A] appearance-none focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40 cursor-pointer"
              >
                <option value="All">All Statuses</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#64748B] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                aria-label="Filter by priority"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="pl-3.5 pr-8 py-2.5 bg-white border border-[#DCE5F2] rounded-xl text-xs font-medium text-[#0F172A] appearance-none focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40 cursor-pointer"
              >
                <option value="All">All Priorities</option>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p} Priority
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#64748B] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] rounded-xl whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#F1F5F9]">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F9] rounded-xl">
            {DUE_TABS.map((tab) => {
              const active = dueFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDueFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] text-white shadow-sm'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[#64748B] tabular-nums">
            Showing <span className="font-semibold text-[#0F172A]">{tasks.length}</span> of{' '}
            {counts.total} tasks
          </p>
        </div>
      </Card>

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]"
        >
          {error}
        </div>
      )}

      {/* Grouped Task Sections */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-[112px] rounded-2xl bg-white border border-[#E6ECF5] animate-pulse"
            />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <Card className="py-12 px-6 text-center">
          <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] text-[#64748B] flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-[#0F172A]">
            {counts.total === 0 ? 'No tasks scheduled yet' : 'No tasks match your filters'}
          </p>
          <p className="text-xs text-[#64748B] mt-1">
            {counts.total === 0
              ? 'Create your first follow-up task to save it in Browser Local Storage.'
              : 'Try adjusting your search query or clearing active filters.'}
          </p>
          <div className="mt-4">
            {counts.total === 0 ? (
              <Button size="sm" onClick={handleOpenAdd}>
                <Plus className="w-3.5 h-3.5" />
                Add First Task
              </Button>
            ) : (
              <Button variant="secondary" size="sm" onClick={clearFilters}>
                Clear Filters
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {renderSection('Overdue', grouped.overdue, 'text-[#DC2626]', AlertCircle)}
          {renderSection('Upcoming & Today', grouped.upcoming, 'text-[#0284C7]', Clock)}
          {renderSection('Completed', grouped.completed, 'text-[#0F766E]', CheckCircle2)}
        </div>
      )}

      <TaskModal
        open={modalOpen}
        task={editingTask}
        leads={leads}
        contacts={contacts}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
      />

      <ConfirmDeleteTaskModal
        task={deletingTask}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
