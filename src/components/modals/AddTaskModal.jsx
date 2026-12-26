import { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { Button } from '../ui/Button.jsx';

const PRIORITIES = ['High', 'Medium', 'Low'];

export function AddTaskModal({ open, onClose, onSubmit }) {
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [dueDate, setDueDate] = useState('Tomorrow · 10:00 AM');
  const [priority, setPriority] = useState('Medium');
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !company.trim() || !dueDate.trim()) {
      setError('Task title, company, and due date are required.');
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        title: title.trim(),
        company: company.trim(),
        dueDate: dueDate.trim(),
        priority,
      });
      setTitle('');
      setCompany('');
      setDueDate('Tomorrow · 10:00 AM');
      setPriority('Medium');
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
      aria-labelledby="add-task-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] bg-white rounded-2xl border border-[#E6ECF5] shadow-[0_24px_60px_rgba(15,23,42,0.18)] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 id="add-task-title" className="text-lg font-bold text-[#0F172A]">
              New Follow-up Task
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Schedule a reminder tied to an active account.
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

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">Task Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Send updated proposal deck"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5F2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">Company</label>
            <input
              type="text"
              required
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Northstar Systems"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5F2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">Due Date & Time</label>
              <input
                type="text"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                placeholder="Dec 30 · 2:00 PM"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5F2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">Priority</label>
              <select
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
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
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
