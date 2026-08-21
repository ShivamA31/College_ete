import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Calendar, MapPin, UserRound, Users, ArrowLeft,
  Edit, CheckCircle, XCircle, Clock
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import SeatAvailability from '../components/SeatAvailability';
import Countdown from '../components/Countdown';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';
import Recommendations from '../components/Recommendations';
import Modal from '../components/Modal';

const TYPE_COLORS = {
  Workshop:    'bg-blue-100 text-blue-800',
  Seminar:     'bg-purple-100 text-purple-800',
  Technical:   'bg-cyan-100 text-cyan-800',
  Academic:    'bg-indigo-100 text-indigo-800',
  Hackathon:   'bg-orange-100 text-orange-800',
  Competition: 'bg-rose-100 text-rose-800',
  Webinar:     'bg-teal-100 text-teal-800',
  Other:       'bg-gray-100 text-gray-700',
};

export default function EventDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // { status, message }
  const [regLoading, setRegLoading] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // -----------------------------------------------------------------------
  // CRITICAL FIX: Robust data fetching with full error handling
  // Previously: no try/catch → network error left event=undefined forever
  //             StatusBadge(undefined) → TypeError crash → white screen
  // -----------------------------------------------------------------------
  const loadEvent = useCallback(async () => {
    if (!id) {
      setError({ status: 404, message: 'No event ID provided.' });
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const r = await api.get(`/events/${id}`);

      // Verify response shape — guard against unexpected API responses
      const evt = r.data?.event;
      if (!evt) {
        setError({ status: 500, message: 'Invalid response from server. Please try again.' });
        return;
      }

      setEvent(evt);
    } catch (err) {
      const status = err.response?.status;
      const message = err.response?.data?.message;

      if (status === 404 || err.response?.data?.message?.includes('not found')) {
        setError({ status: 404, message: 'This event does not exist or has been deleted.' });
      } else if (status === 400 && message?.includes('Cast')) {
        // MongoDB CastError for invalid ID format
        setError({ status: 404, message: 'Invalid event ID. Please check the URL.' });
      } else if (!err.response) {
        setError({ status: 0, message: 'Network error. Please check your connection.' });
      } else {
        setError({ status: status || 500, message: message || 'Failed to load event. Please try again.' });
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  // Register
  const handleRegister = async () => {
    if (!user) {
      toast.error('Please sign in to register.');
      navigate('/login');
      return;
    }
    setRegLoading(true);
    try {
      await api.post(`/events/${id}/register`);
      toast.success('Successfully registered! 🎉');
      loadEvent();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setRegLoading(false);
    }
  };

  // Cancel
  const handleCancel = async () => {
    setRegLoading(true);
    try {
      await api.delete(`/events/${id}/register`);
      toast.success('Registration cancelled.');
      loadEvent();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel registration.');
    } finally {
      setRegLoading(false);
    }
  };

  // Delete (admin)
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/events/${id}`);
      toast.success('Event deleted.');
      navigate('/events');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete event.');
      setDeleting(false);
      setDeleteModal(false);
    }
  };

  // ---- Render states ----

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <div className="h-4 w-32 rounded skeleton mb-8" />
          <LoadingSpinner message="Loading event details…" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <Link to="/events" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Events
          </Link>
          <ErrorState
            title={error.status === 404 ? '404 — Event Not Found' : 'Unable to Load Event'}
            message={error.message}
            onRetry={error.status !== 404 ? loadEvent : undefined}
          />
          <div className="text-center mt-4">
            <Link to="/events" className="text-indigo-600 hover:underline text-sm font-medium">
              Browse all events →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Safety guard (shouldn't happen, but prevents any crash)
  if (!event) return null;

  const canRegister = event.status === 'Registration Open' && (event.availableSeats ?? 0) > 0;
  const isCompleted = event.status === 'Event Completed';
  const isClosed    = event.status === 'Registration Closed';
  const typeStyle   = TYPE_COLORS[event.eventType] || TYPE_COLORS.Other;

  const formattedDate = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString('en-IN', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      })
    : 'Date TBA';

  const formattedTime = event.eventDate
    ? new Date(event.eventDate).toLocaleTimeString('en-IN', {
        hour: '2-digit', minute: '2-digit', hour12: true,
      })
    : '';

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm mb-6">
          <Link to="/events" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-indigo-600 transition-colors font-medium">
            <ArrowLeft className="w-4 h-4" /> All Events
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-slate-700 font-medium truncate max-w-xs">{event.eventName}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
          {/* Main column */}
          <div className="space-y-6">
            {/* Header card */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8">
              <div className="flex flex-wrap gap-2 items-center mb-4">
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${typeStyle}`}>
                  {event.eventType}
                </span>
                <StatusBadge status={event.status} size="md" />
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight mb-4">
                {event.eventName}
              </h1>

              {event.description && (
                <p className="text-slate-600 text-base leading-relaxed">
                  {event.description}
                </p>
              )}
            </div>

            {/* Event meta */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Event Details</h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                    <UserRound className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-400 uppercase">Speaker / Resource Person</dt>
                    <dd className="text-sm font-semibold text-slate-800 mt-0.5">{event.resourcePerson || 'Campus Team'}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-400 uppercase">Date & Time</dt>
                    <dd className="text-sm font-semibold text-slate-800 mt-0.5">{formattedDate}</dd>
                    {formattedTime && <dd className="text-xs text-slate-500">{formattedTime}</dd>}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-rose-50 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-rose-500" />
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-400 uppercase">Venue</dt>
                    <dd className="text-sm font-semibold text-slate-800 mt-0.5">{event.venue}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-400 uppercase">Capacity</dt>
                    <dd className="text-sm font-semibold text-slate-800 mt-0.5">
                      {event.maximumParticipants} maximum participants
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            {/* Seat availability */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Seat Availability</h2>
              <SeatAvailability event={event} showBar />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Registration card */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sticky top-24">
              <StatusBadge status={event.status} size="md" />

              {/* Countdown */}
              {!isCompleted && event.eventDate && (
                <div className="mt-4">
                  <Countdown date={event.eventDate} />
                </div>
              )}

              <div className="mt-5 space-y-3">
                {/* Admin actions */}
                {user?.role === 'admin' ? (
                  <>
                    <Link
                      to={`/edit-event/${id}`}
                      className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
                    >
                      <Edit className="w-4 h-4" /> Edit Event
                    </Link>
                    <button
                      onClick={() => setDeleteModal(true)}
                      className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-red-200 text-red-600 rounded-xl font-semibold hover:bg-red-50 transition-colors"
                    >
                      <XCircle className="w-4 h-4" /> Delete Event
                    </button>
                  </>
                ) : user ? (
                  /* Student actions */
                  event.isRegistered ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 rounded-xl px-4 py-3 text-sm font-semibold">
                        <CheckCircle className="w-5 h-5" />
                        You are registered!
                      </div>
                      <button
                        onClick={handleCancel}
                        disabled={regLoading}
                        className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-red-200 text-red-600 rounded-xl font-semibold hover:bg-red-50 transition-colors disabled:opacity-50"
                      >
                        {regLoading ? (
                          <><span className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" /> Cancelling…</>
                        ) : (
                          <><XCircle className="w-4 h-4" /> Cancel Registration</>
                        )}
                      </button>
                    </div>
                  ) : canRegister ? (
                    <button
                      onClick={handleRegister}
                      disabled={regLoading}
                      className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50"
                    >
                      {regLoading ? (
                        <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Registering…</>
                      ) : (
                        <><CheckCircle className="w-4 h-4" /> Register Now</>
                      )}
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 text-slate-500 bg-slate-50 rounded-xl px-4 py-3 text-sm font-semibold">
                      <Clock className="w-5 h-5" />
                      {isCompleted ? 'Event has concluded' :
                       isClosed    ? 'Registration is closed' :
                       'Registration unavailable'}
                    </div>
                  )
                ) : (
                  /* Not logged in */
                  <Link
                    to="/login"
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
                  >
                    Sign in to Register
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <Recommendations currentEventId={id} />
      </div>

      {/* Delete confirmation */}
      <Modal
        isOpen={deleteModal}
        title="Delete Event"
        message="Are you sure you want to delete this event? All registrations will also be removed. This cannot be undone."
        confirmLabel="Delete Event"
        confirmClass="bg-red-600 hover:bg-red-700 text-white"
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal(false)}
        loading={deleting}
      />
    </div>
  );
}
