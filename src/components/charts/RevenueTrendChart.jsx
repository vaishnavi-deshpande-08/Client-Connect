import { useMemo } from 'react';
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { formatCurrency } from '../../services/api.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

export function RevenueTrendChart({ data }) {
  const hasData = Boolean(data && data.length >= 2 && data.some((d) => d.value > 0));

  const chartData = useMemo(
    () => ({
      labels: data.map((d) => d.label),
      datasets: [
        {
          label: 'Won Revenue',
          data: data.map((d) => d.value),
          borderColor: '#0EA5E9',
          borderWidth: 2.5,
          tension: 0.4,
          fill: true,
          backgroundColor: (context) => {
            const { chart } = context;
            const { ctx, chartArea } = chart;
            if (!chartArea) {
              return 'rgba(14, 165, 233, 0.14)';
            }
            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, 'rgba(14, 165, 233, 0.24)');
            gradient.addColorStop(1, 'rgba(14, 165, 233, 0.01)');
            return gradient;
          },
          pointRadius: (ctx) => (ctx.dataIndex === data.length - 1 ? 4 : 0),
          pointHoverRadius: 5,
          pointBackgroundColor: '#FFFFFF',
          pointBorderColor: '#0EA5E9',
          pointBorderWidth: 2.5,
          pointHoverBackgroundColor: '#FFFFFF',
          pointHoverBorderColor: '#2563EB',
          pointHoverBorderWidth: 2.5,
        },
      ],
    }),
    [data]
  );

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 280,
      },
      interaction: {
        mode: 'index',
        intersect: false,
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
            label: (ctx) => formatCurrency(ctx.parsed.y ?? 0),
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
            color: '#94A3B8',
            font: {
              family: 'Plus Jakarta Sans, sans-serif',
              size: 10,
              weight: 500,
            },
          },
        },
        y: {
          display: false,
          beginAtZero: true,
          suggestedMax: Math.max(...data.map((d) => d.value), 1) * 1.15,
        },
      },
    }),
    [data]
  );

  if (!hasData) {
    return (
      <div className="h-[116px] rounded-xl border border-dashed border-[#DCE5F2] bg-[#F8FAFC] flex items-center justify-center text-xs text-[#64748B] px-3 text-center">
        No closed-won revenue recorded in this period yet.
      </div>
    );
  }

  return (
    <div className="relative w-full h-[116px]">
      <Line
        data={chartData}
        options={options}
        aria-label="Smooth revenue trend chart"
      />
    </div>
  );
}
