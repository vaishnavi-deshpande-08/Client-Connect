import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  GripVertical,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { fetchLeads, formatCurrency, updateLeadRecord } from '../../services/api.js';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';
import { Avatar } from '../ui/Avatar.jsx';
import { EditLeadModal } from '../modals/EditLeadModal.jsx';

const STAGES = ['New', 'Qualified', 'Proposal', 'Won', 'Lost'];
const PRIORITIES = ['High', 'Medium', 'Low'];
const SOURCES = ['Website', 'Referral', 'Cold Outreach', 'Event', 'Social'];

const STAGE_META = {
  New: {
    dot: 'bg-[#38BDF8]',
    accent: 'text-[#0284C7]',
    dropRing: 'border-[#38BDF8] bg-[#F0F9FF]',
    bar: 'bg-[#38BDF8]',
  },
  Qualified: {
    dot: 'bg-[#0EA5E9]',
    accent: 'text-[#0369A1]',
    dropRing: 'border-[#0EA5E9] bg-[#F0F9FF]',
    bar: 'bg-[#0EA5E9]',
  },
  Proposal: {
    dot: 'bg-[#2563EB]',
    accent: 'text-[#1D4ED8]',
    dropRing: 'border-[#2563EB] bg-[#EFF6FF]',
    bar: 'bg-[#2563EB]',
  },
  Won: {
    dot: 'bg-[#0D9488]',
    accent: 'text-[#0F766E]',
    dropRing: 'border-[#0D9488] bg-[#F0FDFA]',
    bar: 'bg-[#0D9488]',
  },
  Lost: {
    dot: 'bg-[#94A3B8]',
    accent: 'text-[#64748B]',
    dropRing: 'border-[#94A3B8] bg-[#F1F5F9]',
    bar: 'bg-[#94A3B8]',
  },
};

const PRIORITY_TEXT = {
  High: 'text-[#DC2626]',
  Medium: 'text-[#D97706]',
  Low: 'text-[#0284C7]',
};

export function PipelineView({
  onOpenAddLead,
  refreshSignal,
  onDataChanged,
}) {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');

  const [draggingId, setDraggingId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);
  const [selectedLead, setSelectedLead] = useState(null);

  const loadPipeline = useCallback(async () => {
    try {
      setError(null);
      const result = await fetchLeads();
      setLeads(result.leads);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load pipeline leads.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPipeline();
  }, [loadPipeline, refreshSignal]);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((lead) => {
      if (priorityFilter !== 'All' && (lead.priority || 'Medium') !== priorityFilter) {
        return false;
      }
      if (sourceFilter !== 'All' && lead.source !== sourceFilter) {
        return false;
      }
      if (!q) return true;
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.company.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        (lead.phone && lead.phone.toLowerCase().includes(q))
      );
    });
  }, [leads, search, priorityFilter, sourceFilter]);

  const columns = useMemo(() => {
    return STAGES.map((stage) => {
      const items = filteredLeads.filter((lead) => lead.stage === stage);
      const totalValue = items.reduce((sum, lead) => sum + lead.value, 0);
      return { stage, items, count: items.length, totalValue };
    });
  }, [filteredLeads]);

  const summary = useMemo(() => {
    const activePipeline = leads
      .filter((l) => l.stage !== 'Lost')
      .reduce((sum, l) => sum + l.value, 0);
    const openCount = leads.filter((l) => ['New', 'Qualified', 'Proposal'].includes(l.stage)).length;
    const wonLeads = leads.filter((l) => l.stage === 'Won');
    const lostCount = leads.filter((l) => l.stage === 'Lost').length;
    const wonRevenue = wonLeads.reduce((sum, l) => sum + l.value, 0);
    const closedTotal = wonLeads.length + lostCount;
    const winRate = closedTotal > 0 ? Math.round((wonLeads.length / closedTotal) * 100) : 0;
    return { activePipeline, openCount, wonRevenue, winRate };
  }, [leads]);

  const hasFilters =
    Boolean(search.trim()) || priorityFilter !== 'All' || sourceFilter !== 'All';

  const clearFilters = () => {
    setSearch('');
    setPriorityFilter('All');
    setSourceFilter('All');
  };

  const moveLeadToStage = useCallback(
    async (leadId, targetStage) => {
      const targetLead = leads.find((l) => l.id === leadId);
      if (!targetLead || targetLead.stage === targetStage) return;

      const previousStage = targetLead.stage;
      setError(null);
      setBusyId(leadId);

      // Optimistically move card immediately, then persist to Local Storage
      setLeads((prev) =>
        prev.map((item) => (item.id === leadId ? { ...item, stage: targetStage } : item))
      );

      try {
        const updated = await updateLeadRecord(leadId, { stage: targetStage });
        setLeads((prev) => prev.map((item) => (item.id === leadId ? updated : item)));
        onDataChanged(`Moved ${updated.company} from ${previousStage} to ${targetStage}`);
      } catch (err) {
        // Revert optimistic change if the update fails
        setLeads((prev) =>
          prev.map((item) => (item.id === leadId ? { ...item, stage: previousStage } : item))
        );
        setError(
          err instanceof Error
            ? `Could not move ${targetLead.company}: ${err.message}`
            : `Could not move ${targetLead.company} to ${targetStage}.`
        );
      } finally {
        setBusyId(null);
      }
    },
    [leads, onDataChanged]
  );

  const handleDragStart = (e, lead) => {
    if (busyId === lead.id) {
      e.preventDefault();
      return;
    }
    setDraggingId(lead.id);
    e.dataTransfer.setData('text/plain', lead.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDragOverStage(null);
  };

  const handleDragOverColumn = (e, stage) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverStage !== stage) {
      setDragOverStage(stage);
    }
  };

  const handleDragLeaveColumn = (e, stage) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      if (dragOverStage === stage) {
        setDragOverStage(null);
      }
    }
  };

  const handleDropOnColumn = async (e, stage) => {
    e.preventDefault();
    const droppedId = e.dataTransfer.getData('text/plain') || draggingId;
    setDraggingId(null);
    setDragOverStage(null);
    if (!droppedId) return;
    await moveLeadToStage(droppedId, stage);
  };

  const handleSaveLeadDetails = async (id, payload) => {
    setBusyId(id);
    try {
      const updated = await updateLeadRecord(id, payload);
      setLeads((prev) => prev.map((item) => (item.id === id ? updated : item)));
      onDataChanged(`Saved changes for ${updated.company}`);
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
            Sales Pipeline
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Drag and drop leads across stages to update deals in Browser Local Storage (demo data).
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setLoading(true);
              loadPipeline();
            }}
            aria-label="Refresh pipeline"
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

      {/* Pipeline summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">Active Pipeline</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#0F172A] mt-1 leading-none">
            {formatCurrency(summary.activePipeline)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">Open Deals</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#0284C7] mt-1 leading-none">
            {summary.openCount}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">Won Revenue</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#0F766E] mt-1 leading-none">
            {formatCurrency(summary.wonRevenue)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#64748B]">Win Rate</p>
          <p className="text-[22px] font-bold font-mono tabular-nums text-[#0F172A] mt-1 leading-none">
            {summary.winRate}%
          </p>
        </Card>
      </div>

      {/* Search & filters */}
      <Card className="p-4 lg:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search pipeline by lead, company, email, or phone..."
              aria-label="Search pipeline leads"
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

            <p className="text-xs text-[#64748B] tabular-nums pl-1">
              <span className="font-semibold text-[#0F172A]">{filteredLeads.length}</span> of{' '}
              {leads.length}
            </p>
          </div>
        </div>
      </Card>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            aria-label="Dismiss error"
            className="text-[#DC2626] hover:text-[#991B1B] cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Kanban Board */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {STAGES.map((stage) => (
            <div
              key={stage}
              className="h-[340px] rounded-2xl bg-white border border-[#E6ECF5] animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto crm-scroll pb-2 -mx-1 px-1">
          <div className="grid grid-cols-5 gap-4 min-w-[1140px]">
            {columns.map(({ stage, items, count, totalValue }) => {
              const meta = STAGE_META[stage];
              const isDropTarget = dragOverStage === stage;

              return (
                <section
                  key={stage}
                  aria-label={`${stage} stage column`}
                  onDragOver={(e) => handleDragOverColumn(e, stage)}
                  onDragLeave={(e) => handleDragLeaveColumn(e, stage)}
                  onDrop={(e) => handleDropOnColumn(e, stage)}
                  className={`flex flex-col rounded-2xl border transition-colors min-h-[420px] ${
                    isDropTarget
                      ? `${meta.dropRing} border-dashed`
                      : 'bg-[#F8FAFC] border-[#E6ECF5]'
                  }`}
                >
                  {/* Column accent top strip */}
                  <div className={`h-1 w-full rounded-t-2xl ${meta.bar}`} />

                  {/* Column header */}
                  <div className="px-3.5 pt-3.5 pb-3 border-b border-[#E6ECF5]/80">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${meta.dot}`} />
                        <h2 className="text-sm font-semibold text-[#0F172A] truncate">{stage}</h2>
                      </div>
                      <span className="text-xs font-mono tabular-nums font-semibold text-[#475569]">
                        {count}
                      </span>
                    </div>
                    <p className={`text-xs font-mono tabular-nums font-semibold mt-1.5 ${meta.accent}`}>
                      {formatCurrency(totalValue)}
                    </p>
                  </div>

                  {/* Cards list */}
                  <div className="flex-1 p-2.5 space-y-2.5">
                    {items.length === 0 ? (
                      <div className="h-[104px] rounded-xl border border-dashed border-[#DCE5F2] flex items-center justify-center px-3 text-center">
                        <p className="text-[11.5px] text-[#94A3B8]">
                          {isDropTarget ? `Drop to move to ${stage}` : 'Drag a lead here'}
                        </p>
                      </div>
                    ) : (
                      items.map((lead) => {
                        const isDragging = draggingId === lead.id;
                        const isBusy = busyId === lead.id;
                        const priority = lead.priority || 'Medium';

                        return (
                          <article
                            key={lead.id}
                            draggable={!isBusy}
                            onDragStart={(e) => handleDragStart(e, lead)}
                            onDragEnd={handleDragEnd}
                            className={`group rounded-xl bg-white border border-[#E6ECF5] p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all ${
                              isDragging
                                ? 'opacity-45 scale-[0.98] border-[#0EA5E9]'
                                : 'hover:border-[#C5D4E8] hover:shadow-[0_6px_18px_rgba(15,23,42,0.06)]'
                            } ${isBusy ? 'opacity-75' : 'cursor-grab active:cursor-grabbing'}`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedLead(lead)}
                                className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
                              >
                                <Avatar
                                  name={lead.name}
                                  initials={lead.initials}
                                  color={lead.avatarColor}
                                  size="sm"
                                />
                                <div className="min-w-0">
                                  <p className="text-[13px] font-semibold text-[#0F172A] truncate group-hover:text-[#2563EB] transition-colors">
                                    {lead.company}
                                  </p>
                                  <p className="text-[11.5px] text-[#64748B] truncate">
                                    {lead.name}
                                  </p>
                                </div>
                              </button>

                              <span className="text-[#CBD5E1] group-hover:text-[#94A3B8] shrink-0 mt-0.5">
                                {isBusy ? (
                                  <Loader2 className="w-3.5 h-3.5 text-[#0EA5E9] animate-spin" />
                                ) : (
                                  <GripVertical className="w-3.5 h-3.5" />
                                )}
                              </span>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2">
                              <span className="text-[13px] font-mono tabular-nums font-bold text-[#0F172A]">
                                {formatCurrency(lead.value)}
                              </span>
                              <span className={`text-[11.5px] font-semibold ${PRIORITY_TEXT[priority]}`}>
                                {priority}
                              </span>
                            </div>

                            <div className="mt-2.5 pt-2.5 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                              <span className="text-[11px] text-[#94A3B8] truncate">
                                {lead.source} · {lead.date}
                              </span>

                              <div className="relative shrink-0">
                                <select
                                  aria-label={`Move ${lead.company} to stage`}
                                  disabled={isBusy}
                                  value={lead.stage}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) =>
                                    moveLeadToStage(lead.id, e.target.value)
                                  }
                                  className="pl-1.5 pr-5 py-0.5 rounded-md border border-transparent hover:border-[#DCE5F2] focus:border-[#0EA5E9] bg-transparent text-[11px] font-medium text-[#475569] appearance-none cursor-pointer focus:outline-none"
                                >
                                  {STAGES.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                                <ChevronDown className="w-3 h-3 text-[#94A3B8] absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none" />
                              </div>
                            </div>
                          </article>
                        );
                      })
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}

      <EditLeadModal
        lead={selectedLead}
        onClose={() => setSelectedLead(null)}
        onSubmit={handleSaveLeadDetails}
      />
    </div>
  );
}
