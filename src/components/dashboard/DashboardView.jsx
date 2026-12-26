import {
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronRight,
  Loader2,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { formatCurrency } from '../../services/api.js';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';
import { Avatar } from '../ui/Avatar.jsx';
import { PipelineEngagementChart } from '../charts/PipelineEngagementChart.jsx';
import { RevenueTrendChart } from '../charts/RevenueTrendChart.jsx';
import { LeadsSourceChart } from '../charts/LeadsSourceChart.jsx';

const DATE_RANGES = [
  'This Month',
  'Last 30 Days',
  'This Quarter',
  'This Year',
];

const STAGE_STYLE = {
  New: { bar: '#38BDF8', text: 'text-[#0284C7]', dot: 'bg-[#38BDF8]' },
  Qualified: { bar: '#0EA5E9', text: 'text-[#0369A1]', dot: 'bg-[#0EA5E9]' },
  Proposal: { bar: '#2563EB', text: 'text-[#1D4ED8]', dot: 'bg-[#2563EB]' },
  Won: { bar: '#0D9488', text: 'text-[#0F766E]', dot: 'bg-[#0D9488]' },
  Lost: { bar: '#94A3B8', text: 'text-[#64748B]', dot: 'bg-[#94A3B8]' },
};

const PRIORITY_STYLE = {
  High: 'text-[#DC2626]',
  Medium: 'text-[#D97706]',
  Low: 'text-[#0284C7]',
};

export function DashboardView({
  user,
  snapshot,
  range,
  onRangeChange,
  onOpenAddLead,
  onOpenAddTask,
  onToggleTask,
  onNavigate,
  onAnalyzePipeline,
  aiLoading,
  aiError,
  aiInsights,
  aiGeneratedAt,
}) {
  const { kpis } = snapshot;
  const greetingName = user?.name?.trim().split(/\s+/)[0] || '';
  const pipelineGoalPct = Math.min(
    100,
    Math.round((kpis.pipelineGoalValue / Math.max(1, kpis.pipelineGoalTarget)) * 100)
  );
  const revenueGoalPct = Math.min(
    100,
    Math.round((kpis.wonRevenue / Math.max(1, kpis.wonRevenueTarget)) * 100)
  );

  return (
    <div className="space-y-6">
      {/* Dashboard header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[26px] lg:text-[28px] font-bold tracking-[-0.025em] text-[#0F172A] leading-tight">
            {greetingName ? `Welcome Back, ${greetingName}` : 'Welcome Back'}
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Here is your sample sales pipeline overview for {range.toLowerCase()} (stored locally).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="relative flex items-center">
            <Calendar className="w-4 h-4 text-[#64748B] absolute left-3 pointer-events-none" />
            <select
              aria-label="Select date range"
              value={range}
              onChange={(e) => onRangeChange(e.target.value)}
              className="pl-9 pr-8 py-2.5 bg-white border border-[#DCE5F2] rounded-xl text-sm font-medium text-[#0F172A] hover:border-[#C5D4E8] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40 transition-colors cursor-pointer appearance-none"
            >
              {DATE_RANGES.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <ChevronRight className="w-4 h-4 text-[#64748B] absolute right-2.5 rotate-90 pointer-events-none" />
          </div>

          <Button onClick={onOpenAddLead}>
            <Plus className="w-4 h-4" strokeWidth={2.2} />
            Add New Lead
          </Button>
        </div>
      </div>

      {/* Responsive three-column layout: Left (~280-310px), Centre (largest), Right (~280-320px) */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(265px,0.92fr)_minmax(0,1.65fr)_minmax(275px,0.98fr)] gap-5 items-start">
        {/* LEFT COLUMN */}
        <div className="flex flex-col gap-5 min-w-0">
          {/* Pipeline Goal financial card (blue gradient) */}
          <section className="relative overflow-hidden rounded-2xl p-5 text-white bg-gradient-to-br from-[#1D4ED8] via-[#0EA5E9] to-[#06B6D4] shadow-[0_10px_28px_rgba(14,165,233,0.28)]">
            <div className="absolute -right-8 -top-10 w-36 h-36 rounded-full bg-white/15 blur-xl pointer-events-none" />
            <div className="absolute -left-10 -bottom-12 w-32 h-32 rounded-full bg-cyan-200/20 blur-xl pointer-events-none" />

            <div className="relative flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-white/85">Pipeline Goal</span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/95">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A5F3FC]" />
                Demo · Local
              </span>
            </div>

            <div className="relative mt-4">
              <p className="text-[31px] font-bold tracking-[-0.03em] leading-none font-mono tabular-nums">
                {formatCurrency(kpis.pipelineGoalValue)}
              </p>
              <p className="text-xs text-white/80 mt-2 tabular-nums">
                Active pipeline · Target {formatCurrency(kpis.pipelineGoalTarget, true)}
              </p>
            </div>

            <div className="relative mt-5">
              <div className="flex items-center justify-between text-[11px] text-white/85 mb-1.5 tabular-nums">
                <span>Goal progress</span>
                <span className="font-mono font-semibold text-white">{pipelineGoalPct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/25 overflow-hidden">
                <div
                  className="h-full rounded-full bg-white transition-all duration-300"
                  style={{ width: `${pipelineGoalPct}%` }}
                />
              </div>
            </div>
          </section>

          {/* Weekly Revenue */}
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#64748B]">Weekly Revenue</p>
                <p className="text-[24px] font-bold text-[#0F172A] tracking-[-0.025em] mt-1.5 font-mono tabular-nums leading-none">
                  {formatCurrency(kpis.weeklyRevenue)}
                </p>
              </div>
              {kpis.weeklyGrowthPct !== null ? (
                <span
                  className={`inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums shrink-0 pt-0.5 ${
                    kpis.weeklyGrowthPct >= 0 ? 'text-[#0F766E]' : 'text-[#DC2626]'
                  }`}
                >
                  {kpis.weeklyGrowthPct >= 0 ? (
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5" />
                  )}
                  {kpis.weeklyGrowthPct >= 0 ? '+' : ''}
                  {kpis.weeklyGrowthPct}%
                </span>
              ) : (
                <span className="text-[11px] font-medium text-[#94A3B8] shrink-0 pt-1">
                  No prior 7d
                </span>
              )}
            </div>
            <p className="text-xs text-[#64748B] mt-2.5">
              Won deals in last 7 days
            </p>
          </Card>

          {/* Conversion */}
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#64748B]">Conversion</p>
                <p className="text-[24px] font-bold text-[#0F172A] tracking-[-0.025em] mt-1.5 font-mono tabular-nums leading-none">
                  {kpis.winRate}%
                </p>
              </div>
              {kpis.winRateDeltaPct !== null ? (
                <span
                  className={`inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums shrink-0 pt-0.5 ${
                    kpis.winRateDeltaPct >= 0 ? 'text-[#0F766E]' : 'text-[#DC2626]'
                  }`}
                >
                  {kpis.winRateDeltaPct >= 0 ? (
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5" />
                  )}
                  {kpis.winRateDeltaPct >= 0 ? '+' : ''}
                  {kpis.winRateDeltaPct}%
                </span>
              ) : (
                <span className="text-[11px] font-medium text-[#94A3B8] shrink-0 pt-1">
                  No prior period
                </span>
              )}
            </div>
            <p className="text-xs text-[#64748B] mt-1.5">Win rate across closed deals</p>

            <div className="mt-4 pt-3.5 border-t border-[#EDF2F8] flex items-center justify-between text-xs">
              <div>
                <span className="text-[#64748B]">Total leads</span>
                <p className="font-mono tabular-nums font-semibold text-[#0F172A] text-sm mt-0.5">
                  {kpis.totalLeads}
                </p>
              </div>
              <div className="text-right">
                <span className="text-[#64748B]">Open tasks</span>
                <p className="font-mono tabular-nums font-semibold text-[#0F172A] text-sm mt-0.5">
                  {kpis.openTasks}
                </p>
              </div>
            </div>
          </Card>

          {/* Upcoming Follow-ups */}
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <h2 className="text-[15px] font-semibold text-[#0F172A]">Upcoming Follow-ups</h2>
              <button
                type="button"
                onClick={onOpenAddTask}
                aria-label="Add follow-up task"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#2563EB] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {snapshot.upcomingTasks.length === 0 ? (
              <p className="text-xs text-[#64748B] py-4 text-center">No follow-ups scheduled.</p>
            ) : (
              <ul className="divide-y divide-[#F1F5F9]">
                {snapshot.upcomingTasks.slice(0, 4).map((task) => (
                  <li key={task.id} className="py-3 first:pt-1 last:pb-1 flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={task.completed ? `Mark ${task.title} incomplete` : `Complete ${task.title}`}
                      className={`mt-0.5 w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        task.completed
                          ? 'bg-[#0EA5E9] border-[#0EA5E9] text-white'
                          : 'border-[#CBD5E1] hover:border-[#0EA5E9]'
                      }`}
                    >
                      {task.completed && <Check className="w-3 h-3" strokeWidth={2.5} />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-[13px] font-medium leading-snug ${
                          task.completed ? 'line-through text-[#94A3B8]' : 'text-[#0F172A]'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-1 text-[11.5px] text-[#64748B]">
                        <span className="truncate max-w-[130px]">{task.company}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{task.dueDate}</span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-semibold ${PRIORITY_STYLE[task.priority]}`}>
                          {task.priority}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* Top Contacts */}
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <h2 className="text-[15px] font-semibold text-[#0F172A]">Top Contacts</h2>
              <button
                type="button"
                onClick={() => onNavigate('contacts')}
                className="text-xs font-medium text-[#2563EB] hover:underline whitespace-nowrap cursor-pointer"
              >
                View All
              </button>
            </div>

            {snapshot.topContacts.length === 0 ? (
              <p className="text-xs text-[#64748B] py-4 text-center">No contacts yet.</p>
            ) : (
              <>
                <div className="flex items-center -space-x-2 mb-4">
                  {snapshot.topContacts.slice(0, 5).map((contact) => (
                    <Avatar
                      key={contact.id}
                      src={contact.avatar}
                      name={`${contact.name} · ${contact.company}`}
                      initials={contact.initials}
                      color="#0EA5E9"
                      size="md"
                      className="hover:z-10 hover:scale-105 transition-transform"
                    />
                  ))}
                </div>

                <ul className="space-y-2.5">
                  {snapshot.topContacts.slice(0, 3).map((contact) => (
                    <li key={contact.id} className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar
                          src={contact.avatar}
                          name={contact.name}
                          initials={contact.initials}
                          color="#2563EB"
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#0F172A] truncate">{contact.name}</p>
                          <p className="text-[11px] text-[#64748B] truncate">{contact.company}</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono tabular-nums font-medium text-[#334155] shrink-0">
                        {formatCurrency(contact.totalValue, true)}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>
        </div>

        {/* CENTRE COLUMN (main content, largest width) */}
        <div className="flex flex-col gap-5 min-w-0">
          {/* Pipeline Engagement */}
          <Card className="p-5 lg:p-6">
            <PipelineEngagementChart
              monthly={snapshot.engagement.monthly}
              annual={snapshot.engagement.annual}
            />
          </Card>

          {/* Lead Activity Table */}
          <Card className="p-5 lg:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-[15px] font-semibold text-[#0F172A]">Lead Activity</h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Latest opportunities across your active pipeline
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('leads')}
                className="text-xs font-medium text-[#2563EB] hover:underline whitespace-nowrap cursor-pointer"
              >
                All Leads
              </button>
            </div>

            {snapshot.recentLeads.length === 0 ? (
              <p className="text-xs text-[#64748B] py-8 text-center">
                No leads recorded in {range.toLowerCase()}.
              </p>
            ) : (
            <div className="overflow-x-auto crm-scroll -mx-2 px-2">
              <table className="w-full min-w-[540px] border-collapse">
                <thead>
                  <tr className="border-b border-[#EDF2F8] text-left text-[11.5px] font-medium text-[#64748B]">
                    <th className="pb-2.5 pr-3 font-medium">Contact</th>
                    <th className="pb-2.5 px-2 font-medium">Company</th>
                    <th className="pb-2.5 px-2 font-medium">Date</th>
                    <th className="pb-2.5 px-2 font-medium">Time</th>
                    <th className="pb-2.5 px-2 font-medium">Status</th>
                    <th className="pb-2.5 pl-2 text-right font-medium">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {snapshot.recentLeads.map((lead) => {
                    const st = STAGE_STYLE[lead.stage];
                    return (
                      <tr
                        key={lead.id}
                        onClick={() => onNavigate('leads')}
                        className="hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                      >
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar
                              name={lead.name}
                              initials={lead.initials}
                              color={lead.avatarColor}
                              size="sm"
                            />
                            <span className="text-[13px] font-semibold text-[#0F172A] whitespace-nowrap">
                              {lead.name}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-2 text-[12.5px] text-[#334155] whitespace-nowrap">
                          {lead.company}
                        </td>
                        <td className="py-3 px-2 text-[12px] text-[#64748B] font-mono tabular-nums whitespace-nowrap">
                          {lead.date}
                        </td>
                        <td className="py-3 px-2 text-[12px] text-[#64748B] font-mono tabular-nums whitespace-nowrap">
                          {lead.time}
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${st.text}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                            {lead.stage}
                          </span>
                        </td>
                        <td className="py-3 pl-2 text-right text-[13px] font-mono tabular-nums font-semibold text-[#0F172A] whitespace-nowrap">
                          {formatCurrency(lead.value)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            )}
          </Card>

          {/* Pipeline by Stage */}
          <Card className="p-5 lg:p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-[15px] font-semibold text-[#0F172A]">Pipeline by Stage</h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Bars show share of total deal value across all stages
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('pipeline')}
                className="text-xs font-medium text-[#2563EB] hover:underline whitespace-nowrap cursor-pointer"
              >
                Open Board
              </button>
            </div>

            <div className="space-y-4">
              {snapshot.stageSummary.map((item) => {
                const st = STAGE_STYLE[item.stage];
                const valuePct = item.valuePercentage ?? item.percentage;
                const countPct = item.countPercentage ?? 0;
                return (
                  <div key={item.stage}>
                    <div className="flex items-center justify-between gap-3 text-xs mb-1.5">
                      <span className="font-semibold text-[#0F172A]">{item.stage}</span>
                      <div className="flex items-center gap-2 text-[#64748B] font-mono tabular-nums">
                        <span>
                          {item.count} {item.count === 1 ? 'deal' : 'deals'} ({countPct}%)
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#0F172A]">
                          {formatCurrency(item.value)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-right">{valuePct}% val</span>
                      </div>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${item.value > 0 ? Math.max(4, valuePct) : 0}%`,
                          backgroundColor: st.bar,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* RIGHT COLUMN */}
        <div className="flex flex-col gap-5 min-w-0">
          {/* Revenue Goal */}
          <Card className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-[#64748B]">Revenue Goal</p>
                <p className="text-[24px] font-bold text-[#0F172A] tracking-[-0.025em] mt-1 font-mono tabular-nums leading-none">
                  {formatCurrency(kpis.wonRevenue)}
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums font-semibold text-[#2563EB]">
                {revenueGoalPct}%
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-1.5 tabular-nums">
              Won revenue · Goal {formatCurrency(kpis.wonRevenueTarget, true)}
            </p>

            <div className="mt-3">
              <RevenueTrendChart data={snapshot.revenueTrend} />
            </div>

            <div className="grid grid-cols-2 gap-2.5 mt-4 pt-3.5 border-t border-[#EDF2F8]">
              <Button size="sm" onClick={onOpenAddLead} className="w-full">
                <Plus className="w-3.5 h-3.5" />
                Add Lead
              </Button>
              <Button variant="secondary" size="sm" onClick={onOpenAddTask} className="w-full">
                <Plus className="w-3.5 h-3.5" />
                Task
              </Button>
            </div>
          </Card>

          {/* Rule-Based Pipeline Insights (Demo) */}
          <Card className="p-5 bg-gradient-to-b from-[#F5FAFF] to-white border-[#D6E6FA]">
            <div className="flex items-center gap-2.5 mb-2.5">
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#2563EB] via-[#0EA5E9] to-[#06B6D4] flex items-center justify-center text-white shrink-0 shadow-[0_3px_10px_rgba(14,165,233,0.28)]">
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
                  <path d="M12 2c.6 5.4 4.6 9.4 10 10-5.4.6-9.4 4.6-10 10-.6-5.4-4.6-9.4-10-10 5.4-.6 9.4-4.6 10-10Z" />
                </svg>
              </span>
              <div>
                <h2 className="text-[14.5px] font-semibold text-[#0F172A] leading-tight">
                  Pipeline Insights
                </h2>
                <p className="text-[11px] font-medium text-[#2563EB]">
                  Rule-based demo · Not AI
                </p>
              </div>
            </div>

            {!aiInsights && !aiError && (
              <p className="text-xs text-[#475569] leading-relaxed mb-4">
                Calculate a local, rule-based summary of deal health, weighted forecast, risks, and next actions from your saved demo data.
              </p>
            )}

            {aiError && (
              <div className="mb-3.5 p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C] leading-relaxed">
                {aiError}
              </div>
            )}

            {aiInsights && (
              <div className="mb-4 space-y-3 text-xs text-[#334155]">
                <p className="leading-relaxed text-[#0F172A] font-medium">{aiInsights.summary}</p>
                <p className="text-[#475569] leading-relaxed">{aiInsights.forecastNote}</p>

                {aiInsights.risks.length > 0 && (
                  <div className="pt-2 border-t border-[#E2ECF8]">
                    <p className="text-[11px] font-semibold text-[#B45309] mb-1">Key risks</p>
                    <ul className="space-y-1 text-[#475569] list-disc pl-4">
                      {aiInsights.risks.map((risk, idx) => (
                        <li key={idx}>{risk}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {aiInsights.actions.length > 0 && (
                  <div className="pt-2 border-t border-[#E2ECF8]">
                    <p className="text-[11px] font-semibold text-[#0369A1] mb-1">Recommended actions</p>
                    <ul className="space-y-1 text-[#475569] list-disc pl-4">
                      {aiInsights.actions.map((action, idx) => (
                        <li key={idx}>{action}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {aiGeneratedAt && (
                  <p className="text-[10.5px] text-[#94A3B8]">
                    Updated {new Date(aiGeneratedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                )}
              </div>
            )}

            <Button
              size="sm"
              onClick={onAnalyzePipeline}
              disabled={aiLoading}
              className="w-full"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Analyzing Pipeline...
                </>
              ) : aiInsights ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5" />
                  Refresh Insights
                </>
              ) : (
                'Analyze Pipeline'
              )}
            </Button>
          </Card>

          {/* Leads by Source */}
          <Card className="p-5">
            <h2 className="text-[15px] font-semibold text-[#0F172A] mb-2">Leads by Source</h2>
            <LeadsSourceChart
              sources={snapshot.sourceSummary}
              totalLeads={kpis.totalLeads}
            />
          </Card>

          {/* Top Open Deals */}
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <h2 className="text-[15px] font-semibold text-[#0F172A]">Top Open Deals</h2>
              <button
                type="button"
                onClick={() => onNavigate('pipeline')}
                className="text-xs font-medium text-[#2563EB] hover:underline whitespace-nowrap cursor-pointer"
              >
                Pipeline
              </button>
            </div>

            {snapshot.topOpenDeals.length === 0 ? (
              <p className="text-xs text-[#64748B] py-4 text-center">No active open deals.</p>
            ) : (
              <ol className="divide-y divide-[#F1F5F9]">
                {snapshot.topOpenDeals.map((deal) => {
                  const st = STAGE_STYLE[deal.stage];
                  return (
                    <li
                      key={deal.id}
                      onClick={() => onNavigate('pipeline')}
                      className="py-2.5 first:pt-1 last:pb-1 flex items-center gap-3 cursor-pointer hover:bg-[#F8FAFC] -mx-2 px-2 rounded-lg transition-colors"
                    >
                      <span className="w-6 h-6 rounded-lg bg-[#EFF6FF] text-[#2563EB] text-xs font-mono font-semibold flex items-center justify-center shrink-0 tabular-nums">
                        {deal.rank}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-semibold text-[#0F172A] truncate">
                          {deal.company}
                        </p>
                        <p className={`text-[11px] font-medium ${st.text}`}>{deal.stage}</p>
                      </div>
                      <span className="text-[13px] font-mono tabular-nums font-semibold text-[#0F172A] shrink-0">
                        {formatCurrency(deal.value, true)}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
