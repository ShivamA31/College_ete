import { useEffect, useState } from 'react';

function calcTimeLeft(dateStr) {
  if (!dateStr) return null;
  const diff = new Date(dateStr) - Date.now();
  if (isNaN(diff)) return null;
  if (diff <= 0) return { past: true };
  return {
    past: false,
    days:    Math.floor(diff / 86400000),
    hours:   Math.floor(diff / 3600000) % 24,
    minutes: Math.floor(diff / 60000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
  };
}

/**
 * Countdown — FIXED:
 * - No longer shows "Starts in Event started" for past events
 * - Handles null/undefined/invalid dates
 * - Updates every second for live countdown
 */
export default function Countdown({ date, compact = false }) {
  const [time, setTime] = useState(() => calcTimeLeft(date));

  useEffect(() => {
    if (!date) return;
    // Update every second for live feel
    const interval = setInterval(() => {
      setTime(calcTimeLeft(date));
    }, 1000);
    return () => clearInterval(interval);
  }, [date]);

  if (!time) return null;

  if (time.past) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
        <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
        Event Started
      </span>
    );
  }

  if (compact) {
    const parts = [];
    if (time.days > 0) parts.push(`${time.days}d`);
    parts.push(`${String(time.hours).padStart(2, '0')}h`);
    parts.push(`${String(time.minutes).padStart(2, '0')}m`);
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
        ⏰ {parts.join(' ')}
      </span>
    );
  }

  return (
    <div>
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Starts in</p>
      <div className="flex gap-2">
        {[
          { val: time.days,    label: 'Days' },
          { val: time.hours,   label: 'Hrs' },
          { val: time.minutes, label: 'Min' },
          { val: time.seconds, label: 'Sec' },
        ].map(({ val, label }) => (
          <div key={label} className="countdown-unit bg-indigo-50 rounded-lg p-2 min-w-[48px]">
            <span className="text-xl font-bold text-indigo-700 block text-center">
              {String(val).padStart(2, '0')}
            </span>
            <span className="text-[10px] text-indigo-400 font-medium text-center block">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
