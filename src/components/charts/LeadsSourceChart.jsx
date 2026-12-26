import { useMemo, useState } from 'react';
import {
  ArcElement,
  Chart as ChartJS,
  Tooltip,
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip);

const SOURCE_COLORS = {
  Website: '#2563EB',
  Referral: '#0EA5E9',
  'Cold Outreach': '#06B6D4',
  Event: '#38BDF8',
  Social: '#94A3B8',
};

export function LeadsSourceChart({ sources, totalLeads }) {
  const [hovered, setHovered] = useState(null);

  const hasLeads = sources.some((s) => s.count > 0);
  const activeItem = hovered ? sources.find((s) => s.source === hovered) : null;

  const chartData = useMemo(
    () =>
      hasLeads
        ? {
            labels: sources.map((s) => s.source),
            datasets: [
              {
                data: sources.map((s) => s.count),
                backgroundColor: sources.map((s) => {
                  const base = SOURCE_COLORS[s.source];
                  if (hovered && hovered !== s.source) {
                    return `${base}55`;
                  }
                  return base;
                }),
                borderColor: '#FFFFFF',
                borderWidth: 2,
                hoverOffset: 4,
              },
            ],
          }
        : {
            labels: ['No leads'],
            datasets: [
              {
                data: [1],
                backgroundColor: ['#F1F5F9'],
                borderWidth: 0,
              },
            ],
          },
    [hasLeads, hovered, sources]
  );

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: true,
      cutout: '70%',
      animation: {
        duration: 240,
      },
      onHover: (_event, elements) => {
        if (!hasLeads || elements.length === 0) {
          setHovered(null);
          return;
        }
        const idx = elements[0].index;
        setHovered(sources[idx]?.source ?? null);
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          enabled: hasLeads,
          backgroundColor: '#0F172A',
          titleColor: '#CBD5E1',
          bodyColor: '#FFFFFF',
          titleFont: { family: 'Plus Jakarta Sans, sans-serif', size: 11, weight: 'normal' },
          bodyFont: { family: 'JetBrains Mono, monospace', size: 12, weight: 'bold' },
          padding: 10,
          cornerRadius: 8,
          displayColors: true,
          callbacks: {
            label: (ctx) => {
              const item = sources[ctx.dataIndex];
              if (!item) return `${ctx.parsed}`;
              return ` ${item.count} (${item.percentage}%)`;
            },
          },
        },
      },
    }),
    [hasLeads, sources]
  );

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-[158px] h-[158px] my-1">
        <Doughnut
          data={chartData}
          options={options}
          aria-label="Leads by source doughnut chart"
        />

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
          <span className="text-[26px] font-bold text-[#0F172A] leading-none font-mono tabular-nums">
            {activeItem ? activeItem.count : totalLeads}
          </span>
          <span className="text-[11px] font-medium text-[#64748B] mt-1">
            {activeItem ? activeItem.source : totalLeads === 0 ? 'No leads' : 'Total Leads'}
          </span>
        </div>
      </div>

      {/* Legend */}
      <ul className="w-full mt-3 space-y-2">
        {sources.map((seg) => (
          <li
            key={seg.source}
            onMouseEnter={() => setHovered(seg.source)}
            onMouseLeave={() => setHovered(null)}
            className={`flex items-center justify-between text-xs px-2 py-1 rounded-lg transition-colors cursor-pointer ${
              hovered === seg.source ? 'bg-[#F6F8FB]' : ''
            }`}
          >
            <span className="flex items-center gap-2 text-[#334155] font-medium">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: SOURCE_COLORS[seg.source] }}
              />
              {seg.source}
            </span>
            <span className="font-mono tabular-nums text-[#64748B]">
              {seg.count} <span className="text-[#94A3B8]">· {seg.percentage}%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
