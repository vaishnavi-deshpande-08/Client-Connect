import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { Button } from '../ui/Button.jsx';

export function NoteModal({ open, note, leads, contacts, onClose, onSubmit }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [company, setCompany] = useState('');
  const [leadId, setLeadId] = useState('');
  const [contactId, setContactId] = useState('');
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const isEdit = Boolean(note);

  useEffect(() => {
    if (!open) return;
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setCompany(note.company || '');
      setLeadId(note.leadId || '');
      setContactId(note.contactId || '');
    } else {
      setTitle('');
      setContent('');
      setCompany('');
      setLeadId('');
      setContactId('');
    }
    setError(null);
  }, [open, note]);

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
    const trimmedContent = content.trim();

    if (!trimmedTitle) {
      setError('Note title is required.');
      return;
    }
    if (!trimmedContent) {
      setError('Note content is required.');
      return;
    }

    setSaving(true);
    try {
      await onSubmit(
        {
          title: trimmedTitle,
          content: trimmedContent,
          company: company.trim(),
          leadId,
          contactId,
        },
        note?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save note.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[540px] max-h-[92vh] overflow-y-auto crm-scroll bg-white rounded-2xl border border-[#E6ECF5] shadow-[0_24px_60px_rgba(15,23,42,0.18)] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 id="note-modal-title" className="text-lg font-bold text-[#0F172A]">
              {isEdit ? 'Edit Note' : 'Add Note'}
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              {isEdit
                ? 'Updates save directly to Browser Local Storage.'
                : 'Save a sales note in Browser Local Storage.'}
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
            <label htmlFor="note-title" className="block text-xs font-medium text-[#334155] mb-1.5">
              Title <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="note-title"
              type="text"
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Q1 pricing alignment call"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5F2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
            />
          </div>

          <div>
            <label htmlFor="note-content" className="block text-xs font-medium text-[#334155] mb-1.5">
              Content <span className="text-[#DC2626]">*</span>
            </label>
            <textarea
              id="note-content"
              rows={5}
              required
              maxLength={4000}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Capture meeting takeaways, next steps, objections, or account context..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5F2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40 resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="note-lead" className="block text-xs font-medium text-[#334155] mb-1.5">
                Associated Lead (optional)
              </label>
              <select
                id="note-lead"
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
              <label htmlFor="note-contact" className="block text-xs font-medium text-[#334155] mb-1.5">
                Associated Contact (optional)
              </label>
              <select
                id="note-contact"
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
            <label htmlFor="note-company" className="block text-xs font-medium text-[#334155] mb-1.5">
              Company / Account Label (optional)
            </label>
            <input
              id="note-company"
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
                'Create Note'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
