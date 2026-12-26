import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { Button } from '../ui/Button.jsx';

const PRIORITIES = ['High', 'Medium', 'Low'];
const STATUSES = ['Pending', 'In Progress', 'Completed'];

function toDateInputValue(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatReadableDue(dateInput) {
  const [y, m, d] = dateInput.split('-').map(Number);
  if (!y || !m || !d) return dateInput;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function TaskModal({ open, task, leads, contacts, onClose, onSubmit }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDateInput, setDueDateInput] = useState('');
  const [dueLabel, setDueLabel] = useState('');
  const [company, setCompany] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [status, setStatus] = useState('Pending');
  const [leadId, setLeadId] = useState('');
  const [contactId, setContactId] = useState('');
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const isEdit = Boolean(task);

  useEffect(() => {
    if (!open) return;
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setDueDateInput(toDateInputValue(task.dueAt));
      setDueLabel(task.dueDate || '');
      setCompany(task.company || '');
      setPriority(task.priority || 'Medium');
      setStatus(task.status || (task.completed ? 'Completed' : 'Pending'));
      setLeadId(task.leadId || '');
      setContactId(task.contactId || '');
    } else {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setTitle('');
      setDescription('');
      setDueDateInput(toDateInputValue(tomorrow.toISOString()));
      setDueLabel('');
      setCompany('');
      setPriority('Medium');
      setStatus('Pending');
      setLeadId('');
      setContactId('');
    }
    setError(null);
  }, [open, task]);

  if (!open) return null;

  const handleLeadChange = (nextLeadId) => {
    setLeadId(nextLeadId);
    if (!company.trim() && nextLeadId) {
      const matched = leads.find((l) => l.id === nextLeadId);
      if (matched) setCompany(matched.company);
    }
  };

  const handleContactChange = (nextContactId) => {
    setContactId(nextContactId);
    if (!company.trim() && nextContactId) {
      const matched = contacts.find((c) => c.id === nextContactId);
      if (matched) setCompany(matched.company);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Task title is required.');
      return;
    }
    if (!dueDateInput && !dueLabel.trim()) {
      setError('Please select a due date.');
      return;
    }

    let isoDueAt = '';
    let finalDueLabel = dueLabel.trim();
    if (dueDateInput) {
      const [y, m, d] = dueDateInput.split('-').map(Number);
      const localDate = new Date(y, m - 1, d, 17, 0, 0);
      isoDueAt = localDate.toISOString();
      finalDueLabel = formatReadableDue(dueDateInput);
    }

    setSaving(true);
    try {
      await onSubmit(
        {
          title: trimmedTitle,
          description: description.trim(),
          dueAt: isoDueAt,
          dueDate: finalDueLabel,
          company: company.trim(),
          priority,
          status,
          leadId,
          contactId,
        },
        task?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save task.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[540px] max-h-[92vh] overflow-y-auto crm-scroll bg-white rounded-2xl border border-[#E6ECF5] shadow-[0_24px_60px_rgba(15,23,42,0.18)] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 id="task-modal-title" className="text-lg font-bold text-[#0F172A]">
              {isEdit ? 'Edit Task' : 'New Follow-up Task'}
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              {isEdit
                ? 'Updates save directly to Browser Local Storage.'
                : 'Schedule a follow-up task saved in Browser Local Storage.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="task-title" className="block text-xs font-medium text-[#334155] mb-1.5">
              Title <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Send updated SLA & pricing sheet"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5F2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
            />
          </div>

          <div>
            <label
              htmlFor="task-description"
              className="block text-xs font-medium text-[#334155] mb-1.5"
            >
              Description
            </label>
            <textarea
              id="task-description"
              rows={3}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add follow-up context, deliverables, or meeting agenda..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5F2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label htmlFor="task-due" className="block text-xs font-medium text-[#334155] mb-1.5">
                Due Date <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="task-due"
                type="date"
                value={dueDateInput}
                onChange={(e) => setDueDateInput(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-[#DCE5F2] bg-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              />
            </div>

            <div>
              <label
                htmlFor="task-priority"
                className="block text-xs font-medium text-[#334155] mb-1.5"
              >
                Priority
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-[#DCE5F2] bg-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-status"
                className="block text-xs font-medium text-[#334155] mb-1.5"
              >
                Status
              </label>
              <select
                id="task-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-[#DCE5F2] bg-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="task-lead" className="block text-xs font-medium text-[#334155] mb-1.5">
                Associated Lead (optional)
              </label>
              <select
                id="task-lead"
                value={leadId}
                onChange={(e) => handleLeadChange(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-[#DCE5F2] bg-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              >
                <option value="">None</option>
                {leads.map((lead) => (
                  <option key={lead.id} value={lead.id}>
                    {lead.name} — {lead.company}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="task-contact"
                className="block text-xs font-medium text-[#334155] mb-1.5"
              >
                Associated Contact (optional)
              </label>
              <select
                id="task-contact"
                value={contactId}
                onChange={(e) => handleContactChange(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-[#DCE5F2] bg-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              >
                <option value="">None</option>
                {contacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.company}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="task-company"
              className="block text-xs font-medium text-[#334155] mb-1.5"
            >
              Company / Account Label (optional)
            </label>
            <input
              id="task-company"
              type="text"
              maxLength={120}
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Defaults to linked lead/contact company or General"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5F2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {isEdit ? 'Saving...' : 'Creating...'}
                </>
              ) : isEdit ? (
                'Save Changes'
              ) : (
                'Create Task'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
