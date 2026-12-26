import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Clock,
  FileText,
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
  deleteNoteRecord,
  fetchNotes,
  submitNewNote,
  updateNoteRecord,
} from '../../services/api.js';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';
import { NoteModal } from '../modals/NoteModal.jsx';
import { ConfirmDeleteNoteModal } from '../modals/ConfirmDeleteNoteModal.jsx';

const LINK_TABS = [
  { id: 'all', label: 'All Notes' },
  { id: 'lead', label: 'Linked to Lead' },
  { id: 'contact', label: 'Linked to Contact' },
  { id: 'general', label: 'General' },
];

function formatDateTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function NotesView({ leads, contacts, onDataChanged }) {
  const [notes, setNotes] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const [search, setSearch] = useState('');
  const [linkFilter, setLinkFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [deletingNote, setDeletingNote] = useState(null);

  const loadNotes = useCallback(
    async (opts) => {
      try {
        setError(null);
        const result = await fetchNotes({
          q: opts?.q ?? search,
          link: opts?.link ?? linkFilter,
        });
        setNotes(result.notes);
        setTotalCount(result.total);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load notes from Local Storage.');
      } finally {
        setLoading(false);
      }
    },
    [search, linkFilter]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadNotes({ q: search, link: linkFilter });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [search, linkFilter, loadNotes]);

  const summary = useMemo(() => {
    const leadLinked = notes.filter((n) => Boolean(n.associatedLead)).length;
    const contactLinked = notes.filter((n) => Boolean(n.associatedContact)).length;
    return { leadLinked, contactLinked };
  }, [notes]);

  const hasFilters = Boolean(search.trim()) || linkFilter !== 'all';

  const clearFilters = () => {
    setSearch('');
    setLinkFilter('all');
  };

  const handleOpenAdd = () => {
    setEditingNote(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (note) => {
    setEditingNote(note);
    setModalOpen(true);
  };

  const handleSaveNote = async (payload, existingId) => {
    if (existingId) {
      setBusyId(existingId);
      try {
        const updated = await updateNoteRecord(existingId, {
          title: payload.title,
          content: payload.content,
          company: payload.company || undefined,
          leadId: payload.leadId || null,
          contactId: payload.contactId || null,
        });
        setNotes((prev) => prev.map((item) => (item.id === existingId ? updated : item)));
        await loadNotes();
        onDataChanged(`Updated note "${updated.title}"`);
      } finally {
        setBusyId(null);
      }
    } else {
      const created = await submitNewNote({
        title: payload.title,
        content: payload.content,
        company: payload.company || undefined,
        leadId: payload.leadId || undefined,
        contactId: payload.contactId || undefined,
      });
      await loadNotes();
      onDataChanged(`Created note "${created.title}"`);
    }
  };

  const handleConfirmDelete = async (id) => {
    const target = notes.find((item) => item.id === id);
    setBusyId(id);
    try {
      await deleteNoteRecord(id);
      setNotes((prev) => prev.filter((item) => item.id !== id));
      await loadNotes();
      onDataChanged(`Deleted note${target ? ` "${target.title}"` : ''}`);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[26px] lg:text-[28px] font-bold tracking-[-0.025em] text-[#0F172A] leading-tight">
            Notes
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Capture call takeaways and account context stored locally in Browser Local Storage (demo data).
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setLoading(true);
              loadNotes();
            }}
            aria-label="Refresh notes"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={handleOpenAdd}>
            <Plus className="w-4 h-4" strokeWidth={2.2} />
            Add Note
          </Button>
        </div>
      </div>

      {/* Compact summary strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">Total Notes</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#0F172A] mt-1 leading-none">
            {totalCount}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">Linked to Leads</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#0284C7] mt-1 leading-none">
            {summary.leadLinked}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">Linked to Contacts</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#0F766E] mt-1 leading-none">
            {summary.contactLinked}
          </p>
        </Card>
      </div>

      {/* Search & filter bar */}
      <Card className="p-4 lg:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes by title, content, or company..."
              aria-label="Search notes"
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

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#F1F5F9]">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F9] rounded-xl">
            {LINK_TABS.map((tab) => {
              const active = linkFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLinkFilter(tab.id)}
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
            Showing <span className="font-semibold text-[#0F172A]">{notes.length}</span> of{' '}
            {totalCount} notes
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

      {/* Notes card grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-[180px] rounded-2xl bg-white border border-[#E6ECF5] animate-pulse"
            />
          ))}
        </div>
      ) : notes.length === 0 ? (
        <Card className="py-12 px-6 text-center">
          <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] text-[#64748B] flex items-center justify-center mx-auto mb-3">
            <FileText className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-[#0F172A]">
            {totalCount === 0 ? 'No notes saved yet' : 'No notes match your search'}
          </p>
          <p className="text-xs text-[#64748B] mt-1">
            {totalCount === 0
              ? 'Create your first note to store call takeaways and account context in Browser Local Storage.'
              : 'Try adjusting your search query or clearing active filters.'}
          </p>
          <div className="mt-4">
            {totalCount === 0 ? (
              <Button size="sm" onClick={handleOpenAdd}>
                <Plus className="w-3.5 h-3.5" />
                Create First Note
              </Button>
            ) : (
              <Button variant="secondary" size="sm" onClick={clearFilters}>
                Clear Filters
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {notes.map((note) => {
            const isBusy = busyId === note.id;
            return (
              <Card
                key={note.id}
                className="p-5 flex flex-col justify-between gap-4 hover:border-[#C5D4E8] transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-[15px] font-semibold text-[#0F172A] leading-snug break-words">
                        {note.title}
                      </h2>
                      <p className="text-xs text-[#64748B] mt-1">
                        {note.company} · {note.author}
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1 shrink-0">
                      {isBusy && (
                        <Loader2 className="w-3.5 h-3.5 text-[#0EA5E9] animate-spin mr-1" />
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(note)}
                        aria-label={`Edit ${note.title}`}
                        title="Edit note"
                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#64748B] hover:text-[#2563EB] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingNote(note)}
                        aria-label={`Delete ${note.title}`}
                        title="Delete note"
                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-[#334155] leading-relaxed mt-3 whitespace-pre-line break-words">
                    {note.content}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#F1F5F9] space-y-2">
                  {(note.associatedLead || note.associatedContact) && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475569]">
                      {note.associatedLead && (
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                          <span className="text-[#64748B]">Lead:</span>
                          <span className="font-medium text-[#0F172A]">
                            {note.associatedLead.name}
                          </span>
                          <span className="text-[#94A3B8]">({note.associatedLead.stage})</span>
                        </span>
                      )}
                      {note.associatedContact && (
                        <span className="inline-flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                          <span className="text-[#64748B]">Contact:</span>
                          <span className="font-medium text-[#0F172A]">
                            {note.associatedContact.name}
                          </span>
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-[#64748B] font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#94A3B8] shrink-0" />
                      Created {formatDateTime(note.createdAt)}
                    </span>
                    {note.updatedAt && note.updatedAt !== note.createdAt && (
                      <span className="text-[#94A3B8]">
                        Updated {formatDateTime(note.updatedAt)}
                      </span>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <NoteModal
        open={modalOpen}
        note={editingNote}
        leads={leads}
        contacts={contacts}
        onClose={() => {
          setModalOpen(false);
          setEditingNote(null);
        }}
        onSubmit={handleSaveNote}
      />

      <ConfirmDeleteNoteModal
        note={deletingNote}
        onClose={() => setDeletingNote(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
