/**
 * StatusBadge — safely renders an event status pill.
 * FIXED: Previously crashed with TypeError when status was undefined/null.
 */
const STATUS_STYLES = {
  'Draft':               'bg-slate-100 text-slate-600',
  'Published':           'bg-blue-50 text-blue-700 border border-blue-200',
  'Registration Open':   'bg-emerald-50 text-emerald-700 border border-emerald-200',
  'Registration Closed': 'bg-amber-50 text-amber-700 border border-amber-200',
  'Event Completed':     'bg-purple-50 text-purple-700 border border-purple-200',
};

const STATUS_DOTS = {
  'Registration Open': 'bg-emerald-500',
  'Published':         'bg-blue-500',
  'Draft':             'bg-slate-400',
  'Registration Closed': 'bg-amber-500',
  'Event Completed':   'bg-purple-500',
};

export default function StatusBadge({ status, size = 'sm' }) {
  // CRITICAL FIX: guard against undefined/null status
  if (!status) return null;

  const style = STATUS_STYLES[status] || 'bg-gray-100 text-gray-600';
  const dot = STATUS_DOTS[status];

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold whitespace-nowrap ${size === 'sm' ? 'text-xs' : 'text-sm'} ${style}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />}
      {status}
    </span>
  );
}
