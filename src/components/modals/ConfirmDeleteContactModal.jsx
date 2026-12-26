import { useState } from 'react';
import { Loader2, Trash2, X } from 'lucide-react';
import { Button } from '../ui/Button.jsx';

export function ConfirmDeleteContactModal({
  contact,
  onClose,
  onConfirm,
}) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);

  if (!contact) return null;

  const handleDelete = async () => {
    setError(null);
    setDeleting(true);
    try {
      await onConfirm(contact.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete contact.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-contact-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] bg-white rounded-2xl border border-[#E6ECF5] shadow-[0_24px_60px_rgba(15,23,42,0.18)] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center shrink-0">
            <Trash2 className="w-5 h-5" />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close confirmation dialog"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h2 id="delete-contact-title" className="text-lg font-bold text-[#0F172A] mt-4">
          Delete contact?
        </h2>
        <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
          This will permanently remove{' '}
          <span className="font-semibold text-[#0F172A]">{contact.name}</span> from{' '}
          <span className="font-semibold text-[#0F172A]">{contact.company}</span> from Browser Local Storage.
          This action cannot be undone.
        </p>

        {error && (
          <div className="mt-3 p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 mt-6">
          <Button type="button" variant="secondary" onClick={onClose} disabled={deleting}>
            Cancel
          </Button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl bg-[#DC2626] text-white hover:bg-[#B91C1C] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {deleting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Deleting...
              </>
            ) : (
              'Delete Contact'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
