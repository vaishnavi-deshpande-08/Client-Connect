import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { Button } from '../ui/Button.jsx';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactModal({ open, contact, leads, onClose, onSubmit }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [notes, setNotes] = useState('');
  const [leadId, setLeadId] = useState('');
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const isEdit = Boolean(contact);

  useEffect(() => {
    if (!open) return;
    if (contact) {
      setName(contact.name);
      setEmail(contact.email);
      setPhone(contact.phone || '');
      setCompany(contact.company);
      setRole(contact.role || '');
      setNotes(contact.notes || '');
      setLeadId(contact.leadId || '');
    } else {
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setRole('');
      setNotes('');
      setLeadId('');
    }
    setError(null);
  }, [open, contact]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedCompany = company.trim();

    if (!trimmedName) {
      setError('Full name is required.');
      return;
    }
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!trimmedCompany) {
      setError('Company name is required.');
      return;
    }

    setSaving(true);
    try {
      await onSubmit(
        {
          name: trimmedName,
          email: trimmedEmail,
          phone: phone.trim(),
          company: trimmedCompany,
          role: role.trim() || 'Contact',
          notes: notes.trim(),
          leadId,
        },
        contact?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save contact.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[520px] max-h-[92vh] overflow-y-auto crm-scroll bg-white rounded-2xl border border-[#E6ECF5] shadow-[0_24px_60px_rgba(15,23,42,0.18)] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 id="contact-modal-title" className="text-lg font-bold text-[#0F172A]">
              {isEdit ? 'Edit Contact' : 'Add Contact'}
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              {isEdit
                ? 'Update contact details in Browser Local Storage.'
                : 'Save a new contact record in Browser Local Storage.'}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-medium text-[#334155] mb-1.5">
                Full Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Sophia Chen"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5F2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-xs font-medium text-[#334155] mb-1.5">
                Email <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sophia@company.com"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5F2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="contact-company" className="block text-xs font-medium text-[#334155] mb-1.5">
                Company <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="contact-company"
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Northstar Systems"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5F2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              />
            </div>
            <div>
              <label htmlFor="contact-phone" className="block text-xs font-medium text-[#334155] mb-1.5">
                Phone
              </label>
              <input
                id="contact-phone"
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
              <label htmlFor="contact-role" className="block text-xs font-medium text-[#334155] mb-1.5">
                Job Title
              </label>
              <input
                id="contact-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="VP of Revenue"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5F2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              />
            </div>
            <div>
              <label htmlFor="contact-lead" className="block text-xs font-medium text-[#334155] mb-1.5">
                Associated Lead (optional)
              </label>
              <select
                id="contact-lead"
                value={leadId}
                onChange={(e) => setLeadId(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-[#DCE5F2] bg-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              >
                <option value="">Auto-match by email or company</option>
                {leads.map((lead) => (
                  <option key={lead.id} value={lead.id}>
                    {lead.name} — {lead.company} ({lead.stage})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="contact-notes" className="block text-xs font-medium text-[#334155] mb-1.5">
              Notes
            </label>
            <textarea
              id="contact-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Communication preferences, relationship context, or key notes..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5F2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40 resize-none"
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
                  {isEdit ? 'Saving...' : 'Adding...'}
                </>
              ) : isEdit ? (
                'Save Changes'
              ) : (
                'Add Contact'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
