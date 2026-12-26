import { useMemo, useState } from 'react';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export function PipelineEngagementChart({ monthly, annual }) {
  const [mode, setMode] = useState('monthly');

  const data = mode === 'monthly' ? monthly : annual;
  const totalLeadsInView = data.reduce((sum, d) => sum + d.value, 0);
  const maxVal = Math.max(...data.map((d) => d.value), 0);
  const ceilVal = Math.max(4, Math.ceil(maxVal / 4) * 4);
  const peakIndex = data.reduce(
    (best, item, idx, arr) => (item.value > arr[best].value ? idx : best),
    0
  );

  const chartData = useMemo(
    () => ({
      labels: data.map((d) => d.label),
      datasets: [
        {
          label: 'New Leads',
          data: data.map((d) => d.value),
          backgroundColor: data.map((d, idx) =>
            d.value > 0 && idx === peakIndex ? '#0EA5E9' : '#BFDBFE'
          ),
          hoverBackgroundColor: '#2563EB',
          borderRadius: 8,
          borderSkipped: false,
          maxBarThickness: mode === 'monthly' ? 28 : 44,
        },
      ],
    }),
    [data, mode, peakIndex]
  );

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 280,
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: '#0F172A',
          titleColor: '#CBD5E1',
          bodyColor: '#FFFFFF',
          titleFont: { family: 'Plus Jakarta Sans, sans-serif', size: 11, weight: 'normal' },
          bodyFont: { family: 'JetBrains Mono, monospace', size: 12, weight: 'bold' },
          padding: 10,
          cornerRadius: 8,
          displayColors: false,
          callbacks: {
            label: (ctx) => `${ctx.parsed.y ?? 0} ${(ctx.parsed.y ?? 0) === 1 ? 'lead' : 'leads'}`,
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          border: {
            display: false,
          },
          ticks: {
            color: (ctx) => (ctx.index === peakIndex && totalLeadsInView > 0 ? '#0F172A' : '#64748B'),
            font: {
              family: 'Plus Jakarta Sans, sans-serif',
              size: 11,
              weight: 500,
            },
          },
        },
        y: {
          beginAtZero: true,
          suggestedMax: ceilVal,
          border: {
            display: false,
            dash: [4, 4],
          },
          grid: {
            color: '#E6ECF5',
            tickLength: 0,
          },
          ticks: {
            stepSize: Math.max(1, Math.round(ceilVal / 4)),
            precision: 0,
            color: '#94A3B8',
            padding: 8,
            font: {
              family: 'JetBrains Mono, monospace',
              size: 10,
            },
          },
        },
      },
    }),
    [ceilVal, peakIndex, totalLeadsInView]
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-[15px] font-semibold text-[#0F172A]">Pipeline Engagement</h2>
          <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
            {totalLeadsInView.toLocaleString()} new leads{' '}
            {mode === 'monthly' ? 'this year' : 'across 6 years'}
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-[#F1F5F9] rounded-xl border border-[#E6ECF5]">
          {['monthly', 'annual'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setMode(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer ${
                mode === tab
                  ? 'bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] text-white shadow-sm'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {tab === 'monthly' ? 'Monthly' : 'Annual'}
            </button>
          ))}
        </div>
      </div>

      <div className="relative w-full h-[210px]">
        {totalLeadsInView === 0 ? (
          <div className="h-full rounded-xl border border-dashed border-[#DCE5F2] bg-[#F8FAFC] flex items-center justify-center text-xs text-[#64748B]">
            No lead activity recorded for this period yet.
          </div>
        ) : (
          <Bar
            data={chartData}
            options={options}
            aria-label={`Bar chart showing ${mode} new leads`}
          />
        )}
      </div>
    </div>
  );
}
