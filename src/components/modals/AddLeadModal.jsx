import { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { Button } from '../ui/Button.jsx';

const STAGES = ['New', 'Qualified', 'Proposal', 'Won', 'Lost'];
const PRIORITIES = ['High', 'Medium', 'Low'];
const SOURCES = ['Website', 'Referral', 'Cold Outreach', 'Event', 'Social'];

export function AddLeadModal({ open, onClose, onSubmit }) {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [value, setValue] = useState('');
  const [stage, setStage] = useState('New');
  const [priority, setPriority] = useState('Medium');
  const [source, setSource] = useState('Website');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    const numericVal = Number(value);
    if (!name.trim() || !company.trim() || !email.trim()) {
      setError('Name, company, and email are required.');
      return;
    }
    if (!Number.isFinite(numericVal) || numericVal <= 0) {
      setError('Please enter a valid deal value greater than 0.');
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        name: name.trim(),
        company: company.trim(),
        email: email.trim(),
        phone: phone.trim(),
        value: numericVal,
        stage,
        priority,
        source,
        notes: notes.trim(),
      });
      setName('');
      setCompany('');
      setEmail('');
      setPhone('');
      setValue('');
      setStage('New');
      setPriority('Medium');
      setSource('Website');
      setNotes('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save lead.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-lead-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[500px] bg-white rounded-2xl border border-[#E6ECF5] shadow-[0_24px_60px_rgba(15,23,42,0.18)] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 id="add-lead-title" className="text-lg font-bold text-[#0F172A]">
              Add New Lead
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Save an opportunity directly into your pipeline.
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">Contact Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jordan Ellis"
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
                placeholder="Acme Cloud Inc."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5F2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jordan@acmecloud.com"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5F2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (415) 555-0192"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5F2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">Deal Value ($)</label>
              <input
                type="number"
                required
                min="1"
                step="100"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="45000"
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-xl border border-[#DCE5F2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">Source</label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-[#DCE5F2] bg-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              >
                {SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">Stage / Status</label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-[#DCE5F2] bg-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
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

          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">Notes (optional)</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Key context, timeline, or buying committee details..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5F2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40 resize-none"
            />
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
                'Save Lead'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
