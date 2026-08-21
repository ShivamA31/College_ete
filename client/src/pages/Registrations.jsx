import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Trash2, Eye, CalendarX } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';

export default function Registrations() {
  const toast = useToast();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [cancelModal, setCancelModal] = useState({ open: false, eventId: null, loading: false });

  const load = async () => {
    try {
      const r = await api.get('/registrations/me');
      // registrations[].eventId is the populated event object
      setRegistrations(r.data.registrations || []);
    } catch {
      toast.error('Failed to load your registrations.');
      setRegistrations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCancel = async () => {
    setCancelModal(prev => ({ ...prev, loading: true }));
    try {
      await api.delete(`/events/${cancelModal.eventId}/register`);
      toast.success('Registration cancelled successfully.');
      setCancelModal({ open: false, eventId: null, loading: false });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel registration.');
      setCancelModal(prev => ({ ...prev, loading: false }));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
          <LoadingSpinner message="Loading your registrations…" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Page header */}
        <div className="mb-8">
          <p className="text-xs font-bold text-indigo-600 tracking-widest uppercase mb-1">Your Schedule</p>
          <h1 className="text-3xl font-extrabold text-slate-900">My Registrations</h1>
          <p className="text-slate-500 text-sm mt-1">
            {registrations.length > 0
              ? `You are registered for ${registrations.length} event${registrations.length !== 1 ? 's' : ''}.`
              : 'You haven\'t registered for any events yet.'}
          </p>
        </div>

        {registrations.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
            <EmptyState
              icon="📅"
              title="No registrations yet"
              message="You haven't signed up for any events. Browse the events page to find something interesting!"
              action={
                <Link
                  to="/events"
                  className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-semibold text-sm hover:bg-indigo-700 transition-colors"
                >
                  Explore Events
                </Link>
              }
            />
          </div>
        ) : (
          <div className="space-y-3">
            {registrations.map(reg => {
              // FIXED: proper key prop
              const evt = reg.eventId;
              if (!evt) return null; // guard against orphaned registrations

              const isCompleted = evt.status === 'Event Completed';
              const regDate = new Date(reg.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric', month: 'short', year: 'numeric',
              });
              const evtDate = evt.eventDate
                ? new Date(evt.eventDate).toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
                  })
                : 'TBA';

              return (
                <article
                  key={reg._id}  /* FIXED: unique key on reg._id not index */
                  className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    {/* Event info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="text-xs font-bold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full">
                          {evt.eventType}
                        </span>
                        <StatusBadge status={evt.status} />
                      </div>

                      <h3 className="text-lg font-bold text-slate-900 truncate">{evt.eventName}</h3>

                      <div className="mt-2 space-y-1 text-sm text-slate-500">
                        <p className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 shrink-0" />
                          {evtDate}
                        </p>
                        <p className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 shrink-0" />
                          {evt.venue}
                        </p>
                        <p className="flex items-center gap-2">
                          <CalendarX className="w-4 h-4 shrink-0" />
                          Registered on {regDate}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 shrink-0">
                      <Link
                        to={`/events/${evt._id}`}
                        className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors"
                      >
                        <Eye className="w-4 h-4" /> Details
                      </Link>
                      {!isCompleted && (
                        <button
                          onClick={() => setCancelModal({ open: true, eventId: evt._id, loading: false })}
                          className="flex items-center gap-1.5 px-4 py-2 border border-red-200 text-red-600 rounded-lg text-sm font-semibold hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" /> Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        isOpen={cancelModal.open}
        title="Cancel Registration"
        message="Are you sure you want to cancel this registration? Your seat will be released."
        confirmLabel="Cancel Registration"
        confirmClass="bg-red-600 hover:bg-red-700 text-white"
        onConfirm={handleCancel}
        onCancel={() => setCancelModal({ open: false, eventId: null, loading: false })}
        loading={cancelModal.loading}
      />
    </div>
  );
}
