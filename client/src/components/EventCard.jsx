import { Link } from 'react-router-dom';
import { Calendar, MapPin, UserRound, Users } from 'lucide-react';
import StatusBadge from './StatusBadge';
import SeatAvailability from './SeatAvailability';
import Countdown from './Countdown';
import { useAuth } from '../context/AuthContext';

const TYPE_COLORS = {
  Workshop:    'bg-blue-50 text-blue-700',
  Seminar:     'bg-purple-50 text-purple-700',
  Technical:   'bg-cyan-50 text-cyan-700',
  Academic:    'bg-indigo-50 text-indigo-700',
  Hackathon:   'bg-orange-50 text-orange-700',
  Competition: 'bg-rose-50 text-rose-700',
  Webinar:     'bg-teal-50 text-teal-700',
  Other:       'bg-gray-50 text-gray-600',
};

export default function EventCard({ event, onDelete, onRegister, onCancel, registrationLoading }) {
  const { user } = useAuth();

  if (!event) return null;

  const canRegister = event.status === 'Registration Open' && event.availableSeats > 0;
  const isCompleted = event.status === 'Event Completed';
  const typeStyle = TYPE_COLORS[event.eventType] || TYPE_COLORS.Other;

  const formattedDate = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric',
      })
    : 'TBA';

  return (
    <article className="bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden">
      {/* Card header strip */}
      <div className={`h-1.5 w-full ${canRegister ? 'bg-indigo-500' : isCompleted ? 'bg-purple-400' : 'bg-slate-200'}`} />

      <div className="p-5 flex flex-col gap-3 flex-1">
        {/* Top row: type + status */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${typeStyle}`}>
            {event.eventType || 'Event'}
          </span>
          <StatusBadge status={event.status} />
        </div>

        {/* Title */}
        <h3 className="text-lg font-bold text-slate-900 leading-snug line-clamp-2 min-h-[3rem]">
          {event.eventName || 'Untitled Event'}
        </h3>

        {/* Meta info */}
        <div className="space-y-1.5 text-sm text-slate-500">
          <p className="flex items-center gap-2">
            <UserRound className="w-4 h-4 shrink-0 text-slate-400" />
            <span className="truncate">{event.resourcePerson || 'Campus Team'}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="w-4 h-4 shrink-0 text-slate-400" />
            <span>{formattedDate}</span>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="w-4 h-4 shrink-0 text-slate-400" />
            <span className="truncate">{event.venue || 'TBA'}</span>
          </p>
          <p className="flex items-center gap-2">
            <Users className="w-4 h-4 shrink-0 text-slate-400" />
            <span>Max {event.maximumParticipants} participants</span>
          </p>
        </div>

        {/* Seat bar */}
        <SeatAvailability event={event} />

        {/* Countdown */}
        {!isCompleted && (
          <Countdown date={event.eventDate} compact />
        )}

        {/* Actions */}
        <div className="mt-auto pt-3 border-t border-slate-100 flex flex-wrap gap-2">
          <Link
            to={`/events/${event._id}`}
            className="flex-1 text-center px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
          >
            View Details
          </Link>

          {user?.role === 'student' && (
            <>
              {event.isRegistered ? (
                <button
                  onClick={() => onCancel?.(event._id)}
                  disabled={registrationLoading === event._id}
                  className="flex-1 px-3 py-2 rounded-lg border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                  {registrationLoading === event._id ? 'Cancelling…' : 'Cancel'}
                </button>
              ) : (
                <button
                  onClick={() => onRegister?.(event._id)}
                  disabled={!canRegister || registrationLoading === event._id}
                  className={`flex-1 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    canRegister
                      ? 'border border-indigo-200 text-indigo-600 hover:bg-indigo-50'
                      : 'border border-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {registrationLoading === event._id ? 'Registering…' : canRegister ? 'Register' : 'Unavailable'}
                </button>
              )}
            </>
          )}

          {user?.role === 'admin' && (
            <>
              <Link
                to={`/edit-event/${event._id}`}
                className="px-3 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                Edit
              </Link>
              <button
                onClick={() => onDelete?.(event._id)}
                className="px-3 py-2 rounded-lg border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition-colors"
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
