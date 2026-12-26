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
  deleteLeadRecord,
  fetchLeads,
  formatCurrency,
  updateLeadRecord,
} from '../../services/api.js';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';
import { Avatar } from '../ui/Avatar.jsx';
import { EditLeadModal } from '../modals/EditLeadModal.jsx';
import { ConfirmDeleteModal } from '../modals/ConfirmDeleteModal.jsx';

const STAGES = ['New', 'Qualified', 'Proposal', 'Won', 'Lost'];
const PRIORITIES = ['High', 'Medium', 'Low'];
const SOURCES = ['Website', 'Referral', 'Cold Outreach', 'Event', 'Social'];

const STAGE_TEXT = {
  New: 'text-[#0284C7]',
  Qualified: 'text-[#0369A1]',
  Proposal: 'text-[#1D4ED8]',
  Won: 'text-[#0F766E]',
  Lost: 'text-[#64748B]',
};

const STAGE_DOT = {
  New: 'bg-[#38BDF8]',
  Qualified: 'bg-[#0EA5E9]',
  Proposal: 'bg-[#2563EB]',
  Won: 'bg-[#0D9488]',
  Lost: 'bg-[#94A3B8]',
};

const PRIORITY_TEXT = {
  High: 'text-[#DC2626]',
  Medium: 'text-[#D97706]',
  Low: 'text-[#0284C7]',
};

export function LeadsView({ onOpenAddLead, refreshSignal, onDataChanged }) {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');

  const [editingLead, setEditingLead] = useState(null);
  const [deletingLead, setDeletingLead] = useState(null);

  const loadLeads = useCallback(async () => {
    try {
      setError(null);
      const result = await fetchLeads();
      setLeads(result.leads);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load leads from Local Storage.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeads();
  }, [loadLeads, refreshSignal]);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((lead) => {
      if (stageFilter !== 'All' && lead.stage !== stageFilter) return false;
      if (priorityFilter !== 'All' && lead.priority !== priorityFilter) return false;
      if (sourceFilter !== 'All' && lead.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.company.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        (lead.phone && lead.phone.toLowerCase().includes(q))
      );
    });
  }, [leads, search, stageFilter, priorityFilter, sourceFilter]);

  const summary = useMemo(() => {
    const activePipeline = leads
      .filter((l) => l.stage !== 'Lost')
      .reduce((sum, l) => sum + l.value, 0);
    const highPriority = leads.filter((l) => l.priority === 'High' && l.stage !== 'Lost').length;
    const wonCount = leads.filter((l) => l.stage === 'Won').length;
    return {
      total: leads.length,
      activePipeline,
      highPriority,
      wonCount,
    };
  }, [leads]);

  const hasFilters =
    Boolean(search.trim()) ||
    stageFilter !== 'All' ||
    priorityFilter !== 'All' ||
    sourceFilter !== 'All';

  const clearFilters = () => {
    setSearch('');
    setStageFilter('All');
    setPriorityFilter('All');
    setSourceFilter('All');
  };

  const handleInlineUpdate = async (id, updates) => {
    setBusyId(id);
    try {
      const updated = await updateLeadRecord(id, updates);
      setLeads((prev) => prev.map((item) => (item.id === id ? updated : item)));
      const label = updates.stage
        ? `Status updated to ${updates.stage}`
        : `Priority updated to ${updates.priority}`;
      onDataChanged(label);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update lead.');
    } finally {
      setBusyId(null);
    }
  };

  const handleEditSave = async (id, payload) => {
    const updated = await updateLeadRecord(id, payload);
    setLeads((prev) => prev.map((item) => (item.id === id ? updated : item)));
    onDataChanged(`Saved changes for ${updated.company}`);
  };

  const handleConfirmDelete = async (id) => {
    const target = leads.find((item) => item.id === id);
    await deleteLeadRecord(id);
    setLeads((prev) => prev.filter((item) => item.id !== id));
    onDataChanged(`Deleted lead ${target ? `for ${target.company}` : ''}`.trim());
  };

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[26px] lg:text-[28px] font-bold tracking-[-0.025em] text-[#0F172A] leading-tight">
            Leads
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Manage, qualify, and update opportunities stored locally in Browser Local Storage (demo data).
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setLoading(true);
              loadLeads();
            }}
            aria-label="Refresh leads"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={onOpenAddLead}>
            <Plus className="w-4 h-4" strokeWidth={2.2} />
            Add New Lead
          </Button>
        </div>
      </div>

      {/* Compact summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">Total Leads</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#0F172A] mt-1 leading-none">
            {summary.total}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">Active Pipeline</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#0F172A] mt-1 leading-none">
            {formatCurrency(summary.activePipeline)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">High Priority</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#DC2626] mt-1 leading-none">
            {summary.highPriority}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">Won Deals</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#0F766E] mt-1 leading-none">
            {summary.wonCount}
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
              placeholder="Search by contact, company, email, or phone..."
              aria-label="Search leads"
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

            <div className="relative">
              <select
                aria-label="Filter by source"
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="pl-3.5 pr-8 py-2.5 bg-white border border-[#DCE5F2] rounded-xl text-xs font-medium text-[#0F172A] appearance-none focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40 cursor-pointer"
              >
                <option value="All">All Sources</option>
                {SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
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

        {/* Status segmented filter tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#F1F5F9]">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F9] rounded-xl">
            {['All', ...STAGES].map((tab) => {
              const active = stageFilter === tab;
              const count =
                tab === 'All'
                  ? leads.length
                  : leads.filter((l) => l.stage === tab).length;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStageFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] text-white shadow-sm'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {tab} <span className={`font-mono tabular-nums ml-1 ${active ? 'text-white/85' : 'text-[#94A3B8]'}`}>{count}</span>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[#64748B] tabular-nums">
            Showing <span className="font-semibold text-[#0F172A]">{filteredLeads.length}</span> of{' '}
            {leads.length} leads
          </p>
        </div>
      </Card>

      {error && (
        <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
          {error}
        </div>
      )}

      {/* Leads table */}
      <Card className="p-4 lg:p-6">
        {loading ? (
          <div className="space-y-3 py-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 rounded-xl bg-[#F1F5F9] animate-pulse" />
            ))}
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-semibold text-[#0F172A]">
              {leads.length === 0 ? 'No leads saved yet' : 'No leads match your filters'}
            </p>
            <p className="text-xs text-[#64748B] mt-1">
              {leads.length === 0
                ? 'Add your first lead to save it in Browser Local Storage.'
                : 'Try adjusting your search query or clearing active filters.'}
            </p>
            <div className="mt-4">
              {leads.length === 0 ? (
                <Button size="sm" onClick={onOpenAddLead}>
                  <Plus className="w-3.5 h-3.5" />
                  Add First Lead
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
            <table className="w-full min-w-[920px] border-collapse">
              <thead>
                <tr className="border-b border-[#EDF2F8] text-left text-[11.5px] font-medium text-[#64748B]">
                  <th className="pb-3 pr-3 font-medium">Lead</th>
                  <th className="pb-3 px-2 font-medium">Company</th>
                  <th className="pb-3 px-2 font-medium">Source</th>
                  <th className="pb-3 px-2 font-medium">Status</th>
                  <th className="pb-3 px-2 font-medium">Priority</th>
                  <th className="pb-3 px-2 text-right font-medium">Deal Value</th>
                  <th className="pb-3 px-2 font-medium">Added</th>
                  <th className="pb-3 pl-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filteredLeads.map((lead) => {
                  const isBusy = busyId === lead.id;
                  return (
                    <tr key={lead.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3.5 pr-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar
                            name={lead.name}
                            initials={lead.initials}
                            color={lead.avatarColor}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-[#0F172A] truncate">
                              {lead.name}
                            </p>
                            <p className="text-[11.5px] text-[#64748B] truncate">{lead.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-2">
                        <p className="text-[13px] font-medium text-[#334155] whitespace-nowrap">
                          {lead.company}
                        </p>
                        {lead.phone && (
                          <p className="text-[11.5px] text-[#94A3B8] font-mono tabular-nums whitespace-nowrap">
                            {lead.phone}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-2 text-xs text-[#64748B] whitespace-nowrap">
                        {lead.source}
                      </td>

                      {/* Inline status selector */}
                      <td className="py-3.5 px-2 whitespace-nowrap">
                        <div className="relative inline-flex items-center">
                          <span
                            className={`w-1.5 h-1.5 rounded-full absolute left-2.5 pointer-events-none ${STAGE_DOT[lead.stage]}`}
                          />
                          <select
                            aria-label={`Status for ${lead.name}`}
                            disabled={isBusy}
                            value={lead.stage}
                            onChange={(e) =>
                              handleInlineUpdate(lead.id, { stage: e.target.value })
                            }
                            className={`pl-6 pr-6 py-1.5 rounded-lg border border-transparent hover:border-[#DCE5F2] focus:border-[#0EA5E9] bg-transparent text-xs font-semibold appearance-none cursor-pointer focus:outline-none transition-colors ${STAGE_TEXT[lead.stage]}`}
                          >
                            {STAGES.map((s) => (
                              <option key={s} value={s} className="text-[#0F172A] font-medium">
                                {s}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="w-3 h-3 text-[#94A3B8] absolute right-1.5 pointer-events-none" />
                        </div>
                      </td>

                      {/* Inline priority selector */}
                      <td className="py-3.5 px-2 whitespace-nowrap">
                        <div className="relative inline-flex items-center">
                          <select
                            aria-label={`Priority for ${lead.name}`}
                            disabled={isBusy}
                            value={lead.priority || 'Medium'}
                            onChange={(e) =>
                              handleInlineUpdate(lead.id, {
                                priority: e.target.value,
                              })
                            }
                            className={`pl-2 pr-6 py-1.5 rounded-lg border border-transparent hover:border-[#DCE5F2] focus:border-[#0EA5E9] bg-transparent text-xs font-semibold appearance-none cursor-pointer focus:outline-none transition-colors ${PRIORITY_TEXT[lead.priority || 'Medium']}`}
                          >
                            {PRIORITIES.map((p) => (
                              <option key={p} value={p} className="text-[#0F172A] font-medium">
                                {p}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="w-3 h-3 text-[#94A3B8] absolute right-1.5 pointer-events-none" />
                        </div>
                      </td>

                      <td className="py-3.5 px-2 text-right text-[13px] font-mono tabular-nums font-semibold text-[#0F172A] whitespace-nowrap">
                        {formatCurrency(lead.value)}
                      </td>

                      <td className="py-3.5 px-2 text-[12px] text-[#64748B] font-mono tabular-nums whitespace-nowrap">
                        {lead.date}
                      </td>

                      <td className="py-3.5 pl-2 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {isBusy && <Loader2 className="w-3.5 h-3.5 text-[#0EA5E9] animate-spin mr-1" />}
                          <button
                            type="button"
                            onClick={() => setEditingLead(lead)}
                            aria-label={`Edit ${lead.name}`}
                            title="Edit lead"
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#64748B] hover:text-[#2563EB] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingLead(lead)}
                            aria-label={`Delete ${lead.name}`}
                            title="Delete lead"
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

      <EditLeadModal
        lead={editingLead}
        onClose={() => setEditingLead(null)}
        onSubmit={handleEditSave}
      />

      <ConfirmDeleteModal
        lead={deletingLead}
        onClose={() => setDeletingLead(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
