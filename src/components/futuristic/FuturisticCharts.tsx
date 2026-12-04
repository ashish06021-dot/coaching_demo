import React from 'react';

interface CircularGaugeProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  label: string;
  sublabel?: string;
  colorFrom?: string;
  colorTo?: string;
}

export const CircularGauge: React.FC<CircularGaugeProps> = ({
  value,
  size = 96,
  strokeWidth = 8,
  label,
  sublabel,
  colorFrom = '#3b82f6',
  colorTo = '#22d3ee',
}) => {
  const clamped = Math.max(0, Math.min(100, value));
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;
  const gradId = `gauge-${label.replace(/[^a-zA-Z0-9]/g, '')}-${size}`;

  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={colorFrom} />
              <stop offset="100%" stopColor={colorTo} />
            </linearGradient>
          </defs>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-200 dark:text-slate-800"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-base sm:text-lg font-extrabold font-display text-slate-900 dark:text-white">
            {clamped}%
          </span>
        </div>
      </div>
      <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100 mt-1.5">{label}</p>
      {sublabel && <p className="text-[10px] text-slate-500 dark:text-slate-400">{sublabel}</p>}
    </div>
  );
};

export const TelemetryBarChart: React.FC<{
  items: { label: string; value: number; hint?: string }[];
  accent?: 'blue' | 'emerald' | 'violet';
}> = ({ items, accent = 'blue' }) => {
  const gradClass =
    accent === 'emerald'
      ? 'from-emerald-500 via-teal-400 to-cyan-400'
      : accent === 'violet'
        ? 'from-violet-600 via-indigo-500 to-blue-400'
        : 'from-blue-600 via-sky-500 to-cyan-400';

  if (items.length === 0) {
    return <p className="text-xs text-slate-500 py-8 text-center">No telemetry data recorded yet.</p>;
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const pct = Math.max(0, Math.min(100, item.value));
        return (
          <div key={item.label} className="space-y-1.5 group">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800 dark:text-slate-200">{item.label}</span>
              <span className="font-mono font-bold text-cyan-600 dark:text-cyan-300">
                {pct}% {item.hint ? <span className="text-slate-400 font-sans">({item.hint})</span> : null}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800/90 overflow-hidden p-0.5">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${gradClass} transition-all duration-700`}
                style={{ width: `${Math.max(4, pct)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const SmartWeekCalendar: React.FC<{
  scheduledDates: string[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
}> = ({ scheduledDates, selectedDate, onSelectDate }) => {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    return {
      iso,
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: d.getDate(),
      count: scheduledDates.filter((sd) => sd === iso).length,
    };
  });

  return (
    <div className="grid grid-cols-7 gap-1.5">
      {days.map((d) => {
        const active = selectedDate === d.iso;
        return (
          <button
            key={d.iso}
            type="button"
            onClick={() => onSelectDate(d.iso)}
            className={`flex flex-col items-center py-2.5 px-1 rounded-2xl border transition-all ${
              active
                ? 'bg-gradient-to-b from-blue-600 to-indigo-600 text-white border-cyan-400/50 shadow-glow-blue'
                : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-white/10 hover:border-cyan-400/40'
            }`}
          >
            <span className={`text-[10px] font-bold uppercase ${active ? 'text-blue-100' : 'text-slate-500'}`}>
              {d.dayName}
            </span>
            <span className="text-sm font-extrabold font-display mt-0.5">{d.dayNum}</span>
            <span
              className={`mt-1 w-1.5 h-1.5 rounded-full ${
                d.count > 0 ? (active ? 'bg-cyan-300' : 'bg-cyan-400') : 'bg-transparent'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
};
