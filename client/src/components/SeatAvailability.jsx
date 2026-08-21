/**
 * SeatAvailability — FIXED:
 * - Prevents division by zero when maximumParticipants is 0
 * - Shows visual capacity bar with color states
 */
export default function SeatAvailability({ event, showBar = true }) {
  const { availableSeats = 0, maximumParticipants = 0 } = event || {};

  // FIXED: guard against division by zero
  const pct = maximumParticipants > 0
    ? Math.round((availableSeats / maximumParticipants) * 100)
    : 0;

  const taken = maximumParticipants - availableSeats;
  const isFull = availableSeats <= 0;

  const barColor =
    isFull        ? 'seat-bar-full'   :
    pct <= 15     ? 'seat-bar-low'    :
    pct <= 40     ? 'seat-bar-medium' :
    'seat-bar-high';

  const label =
    isFull        ? 'Full'            :
    pct <= 15     ? 'Almost Full'     :
    pct <= 40     ? 'Limited Seats'   :
    'Available';

  const labelColor =
    isFull        ? 'text-gray-500'   :
    pct <= 15     ? 'text-red-600'    :
    pct <= 40     ? 'text-amber-600'  :
    'text-emerald-600';

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center text-xs">
        <span className="text-slate-500 font-medium">
          {isFull ? 'No seats remaining' : `${availableSeats} of ${maximumParticipants} seats left`}
        </span>
        <span className={`font-semibold ${labelColor}`}>{label}</span>
      </div>
      {showBar && (
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${barColor}`}
            style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
          />
        </div>
      )}
    </div>
  );
}
