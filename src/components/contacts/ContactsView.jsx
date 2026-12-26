import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  deleteContactRecord,
  fetchContacts,
  formatCurrency,
  submitNewContact,
  updateContactRecord,
} from '../../services/api.js';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';
import { Avatar } from '../ui/Avatar.jsx';
import { ContactModal } from '../modals/ContactModal.jsx';
import { ConfirmDeleteContactModal } from '../modals/ConfirmDeleteContactModal.jsx';

const LEAD_FILTER_TABS = [
  { id: 'all', label: 'All Contacts' },
  { id: 'linked', label: 'With Lead' },
  { id: 'unlinked', label: 'No Lead' },
];

const STAGE_DOT = {
  New: 'bg-[#38BDF8]',
  Qualified: 'bg-[#0EA5E9]',
  Proposal: 'bg-[#2563EB]',
  Won: 'bg-[#0D9488]',
  Lost: 'bg-[#94A3B8]',
};

export function ContactsView({ leads, onDataChanged }) {
  const [contacts, setContacts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [roles, setRoles] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [leadFilter, setLeadFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [deletingContact, setDeletingContact] = useState(null);

  const loadContacts = useCallback(
    async (opts) => {
      try {
        setError(null);
        const result = await fetchContacts({
          q: opts?.q ?? search,
          company: opts?.company ?? companyFilter,
          role: opts?.role ?? roleFilter,
          lead: opts?.lead ?? leadFilter,
        });
        setContacts(result.contacts);
        setCompanies(result.companies);
        setRoles(result.roles);
        setTotalCount(result.total);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load contacts from Local Storage.');
      } finally {
        setLoading(false);
      }
    },
    [search, companyFilter, roleFilter, leadFilter]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadContacts({ q: search, company: companyFilter, role: roleFilter, lead: leadFilter });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [search, companyFilter, roleFilter, leadFilter, loadContacts]);

  const summary = useMemo(() => {
    const linked = contacts.filter((c) => Boolean(c.associatedLead)).length;
    const withPhone = contacts.filter((c) => Boolean(c.phone?.trim())).length;
    return {
      companies: companies.length,
      linked,
      withPhone,
    };
  }, [contacts, companies]);

  const hasFilters =
    Boolean(search.trim()) ||
    companyFilter !== 'All' ||
    roleFilter !== 'All' ||
    leadFilter !== 'all';

  const clearFilters = () => {
    setSearch('');
    setCompanyFilter('All');
    setRoleFilter('All');
    setLeadFilter('all');
  };

  const handleOpenAdd = () => {
    setEditingContact(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (contact) => {
    setEditingContact(contact);
    setModalOpen(true);
  };

  const handleSaveContact = async (payload, existingId) => {
    if (existingId) {
      setBusyId(existingId);
      try {
        const updated = await updateContactRecord(existingId, {
          name: payload.name,
          email: payload.email,
          phone: payload.phone,
          company: payload.company,
          role: payload.role,
          notes: payload.notes,
          leadId: payload.leadId || null,
        });
        setContacts((prev) => prev.map((item) => (item.id === existingId ? updated : item)));
        await loadContacts();
        onDataChanged(`Saved changes for ${updated.name}`);
      } finally {
        setBusyId(null);
      }
    } else {
      const created = await submitNewContact({
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        company: payload.company,
        role: payload.role,
        notes: payload.notes,
        leadId: payload.leadId || undefined,
      });
      await loadContacts();
      onDataChanged(`Added contact ${created.name}`);
    }
  };

  const handleConfirmDelete = async (id) => {
    const target = contacts.find((item) => item.id === id);
    setBusyId(id);
    try {
      await deleteContactRecord(id);
      setContacts((prev) => prev.filter((item) => item.id !== id));
      await loadContacts();
      onDataChanged(`Deleted contact ${target ? target.name : ''}`.trim());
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
            Contacts
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            View, search, and manage customer contacts stored locally in Browser Local Storage (demo data).
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setLoading(true);
              loadContacts();
            }}
            aria-label="Refresh contacts"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={handleOpenAdd}>
            <Plus className="w-4 h-4" strokeWidth={2.2} />
            Add Contact
          </Button>
        </div>
      </div>

      {/* Compact summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">Total Contacts</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#0F172A] mt-1 leading-none">
            {totalCount}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">Companies</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#0F172A] mt-1 leading-none">
            {summary.companies}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">Linked to Leads</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#0284C7] mt-1 leading-none">
            {summary.linked}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">With Phone</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#0F766E] mt-1 leading-none">
            {summary.withPhone}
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
              placeholder="Search contacts by name, email, or company..."
              aria-label="Search contacts"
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
                aria-label="Filter by company"
                value={companyFilter}
                onChange={(e) => setCompanyFilter(e.target.value)}
                className="pl-3.5 pr-8 py-2.5 bg-white border border-[#DCE5F2] rounded-xl text-xs font-medium text-[#0F172A] appearance-none focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40 cursor-pointer"
              >
                <option value="All">All Companies</option>
                {companies.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#64748B] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                aria-label="Filter by job title"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="pl-3.5 pr-8 py-2.5 bg-white border border-[#DCE5F2] rounded-xl text-xs font-medium text-[#0F172A] appearance-none focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40 cursor-pointer"
              >
                <option value="All">All Job Titles</option>
                {roles.map((r) => (
                  <option key={r} value={r}>
                    {r}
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
            {LEAD_FILTER_TABS.map((tab) => {
              const active = leadFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLeadFilter(tab.id)}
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
            Showing <span className="font-semibold text-[#0F172A]">{contacts.length}</span> of{' '}
            {totalCount} contacts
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

      {/* Contacts table */}
      <Card className="p-4 lg:p-6">
        {loading ? (
          <div className="space-y-3 py-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 rounded-xl bg-[#F1F5F9] animate-pulse" />
            ))}
          </div>
        ) : contacts.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-semibold text-[#0F172A]">
              {totalCount === 0 ? 'No contacts saved yet' : 'No contacts match your filters'}
            </p>
            <p className="text-xs text-[#64748B] mt-1">
              {totalCount === 0
                ? 'Add your first contact to save it in Browser Local Storage.'
                : 'Try adjusting your search query or clearing active filters.'}
            </p>
            <div className="mt-4">
              {totalCount === 0 ? (
                <Button size="sm" onClick={handleOpenAdd}>
                  <Plus className="w-3.5 h-3.5" />
                  Add First Contact
                </Button>
              ) : (
                <Button variant="secondary" size="sm" onClick={clearFilters}>
                  Clear Filters
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto crm-scroll -mx-2 px-2">
            <table className="w-full min-w-[900px] border-collapse">
              <thead>
                <tr className="border-b border-[#EDF2F8] text-left text-[11.5px] font-medium text-[#64748B]">
                  <th className="pb-3 pr-3 font-medium">Name</th>
                  <th className="pb-3 px-2 font-medium">Job Title</th>
                  <th className="pb-3 px-2 font-medium">Company</th>
                  <th className="pb-3 px-2 font-medium">Phone</th>
                  <th className="pb-3 px-2 font-medium">Associated Lead</th>
                  <th className="pb-3 pl-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {contacts.map((contact) => {
                  const isBusy = busyId === contact.id;
                  const lead = contact.associatedLead;
                  return (
                    <tr key={contact.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3.5 pr-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar
                            src={contact.avatar}
                            name={contact.name}
                            initials={contact.initials}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-[#0F172A] truncate">
                              {contact.name}
                            </p>
                            <p className="text-[11.5px] text-[#64748B] truncate">{contact.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-2">
                        <p className="text-[13px] text-[#334155] whitespace-nowrap">
                          {contact.role || 'Contact'}
                        </p>
                      </td>

                      <td className="py-3.5 px-2">
                        <p className="text-[13px] font-medium text-[#0F172A] whitespace-nowrap">
                          {contact.company}
                        </p>
                        {contact.notes && (
                          <p className="text-[11.5px] text-[#94A3B8] truncate max-w-[200px]">
                            {contact.notes}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-2 text-[12px] text-[#475569] font-mono tabular-nums whitespace-nowrap">
                        {contact.phone || <span className="text-[#CBD5E1] font-sans">—</span>}
                      </td>

                      <td className="py-3.5 px-2 whitespace-nowrap">
                        {lead ? (
                          <div className="inline-flex items-center gap-2">
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                STAGE_DOT[lead.stage] || 'bg-[#94A3B8]'
                              }`}
                            />
                            <span className="text-xs font-medium text-[#0F172A]">
                              {lead.name}
                            </span>
                            <span className="text-[11.5px] text-[#64748B] font-mono tabular-nums">
                              {lead.stage} · {formatCurrency(lead.value)}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-[#94A3B8]">No linked lead</span>
                        )}
                      </td>

                      <td className="py-3.5 pl-2 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {isBusy && (
                            <Loader2 className="w-3.5 h-3.5 text-[#0EA5E9] animate-spin mr-1" />
                          )}
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(contact)}
                            aria-label={`Edit ${contact.name}`}
                            title="Edit contact"
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#64748B] hover:text-[#2563EB] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingContact(contact)}
                            aria-label={`Delete ${contact.name}`}
                            title="Delete contact"
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ContactModal
        open={modalOpen}
        contact={editingContact}
        leads={leads}
        onClose={() => {
          setModalOpen(false);
          setEditingContact(null);
        }}
        onSubmit={handleSaveContact}
      />

      <ConfirmDeleteContactModal
        contact={deletingContact}
        onClose={() => setDeletingContact(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
