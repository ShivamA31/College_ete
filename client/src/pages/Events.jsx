import { useEffect, useState, useCallback } from 'react';
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import EventCard from '../components/EventCard';
import SkeletonCard from '../components/SkeletonCard';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';

const EVENT_TYPES = ['Workshop', 'Seminar', 'Technical', 'Academic', 'Hackathon', 'Competition', 'Webinar', 'Other'];
const STATUSES   = ['Draft', 'Published', 'Registration Open', 'Registration Closed', 'Event Completed'];

export default function Events() {
  const { user } = useAuth();
  const toast = useToast();

  const [query, setQuery] = useState({ search: '', type: '', status: '', sort: 'date', date: '', page: 1 });
  const [data, setData] = useState({ events: [], totalPages: 1, totalEvents: 0 });
  const [loading, setLoading] = useState(true);
  const [regLoading, setRegLoading] = useState(null); // eventId being registered
  const [deleteModal, setDeleteModal] = useState({ open: false, eventId: null, loading: false });
  const [showFilters, setShowFilters] = useState(false);

  const fetchEvents = useCallback(async (q) => {
    setLoading(true);
    try {
      const r = await api.get('/events', { params: q });
      setData({
        events:      r.data.events      || [],
        totalPages:  r.data.totalPages  || 1,
        totalEvents: r.data.totalEvents || 0,
        currentPage: r.data.currentPage || 1,
      });
    } catch (err) {
      toast.error('Failed to load events. Please try again.');
      setData({ events: [], totalPages: 1, totalEvents: 0 });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => fetchEvents(query), 300);
    return () => clearTimeout(timer);
  }, [query, fetchEvents]);

  const change = (key, value) => setQuery(prev => ({ ...prev, [key]: value, page: 1 }));
  const clearFilters = () => setQuery({ search: '', type: '', status: '', sort: 'date', date: '', page: 1 });
  const hasFilters = query.search || query.type || query.status || query.date;

  // Student: register
  const handleRegister = async (eventId) => {
    if (!user) { toast.error('Please sign in to register for events.'); return; }
    setRegLoading(eventId);
    try {
      await api.post(`/events/${eventId}/register`);
      toast.success('Successfully registered! 🎉');
      fetchEvents(query);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setRegLoading(null);
    }
  };

  // Student: cancel
  const handleCancel = async (eventId) => {
    setRegLoading(eventId);
    try {
      await api.delete(`/events/${eventId}/register`);
      toast.success('Registration cancelled successfully.');
      fetchEvents(query);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel registration.');
    } finally {
      setRegLoading(null);
    }
  };

  // Admin: delete
  const handleDelete = async () => {
    setDeleteModal(prev => ({ ...prev, loading: true }));
    try {
      await api.delete(`/events/${deleteModal.eventId}`);
      toast.success('Event deleted successfully.');
      setDeleteModal({ open: false, eventId: null, loading: false });
      fetchEvents(query);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete event.');
      setDeleteModal(prev => ({ ...prev, loading: false }));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section
        className="relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)' }}
      >
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, #818cf8 0%, transparent 50%)' }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <p className="text-indigo-300 text-xs font-bold tracking-[0.2em] uppercase mb-3">
            Campus Events · All in One Place
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-4 leading-tight">
            Find what moves<br className="hidden sm:block" /> you forward.
          </h1>
          <p className="text-indigo-200 text-lg max-w-xl leading-relaxed">
            Workshops, talks, and hands-on experiences curated for curious students.
          </p>
        </div>
      </section>

      {/* Search bar — floating over the hero bottom */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-10">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-3 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by event name, speaker or venue…"
              value={query.search}
              onChange={e => change('search', e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400"
            />
          </div>
          <button
            onClick={() => setShowFilters(f => !f)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors ${
              showFilters || hasFilters
                ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {hasFilters && (
              <span className="bg-indigo-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                {[query.type, query.status, query.date].filter(Boolean).length}
              </span>
            )}
          </button>
        </div>

        {/* Expanded filters */}
        {showFilters && (
          <div className="bg-white rounded-2xl shadow border border-slate-100 mt-2 p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Event Type</label>
              <select
                value={query.type}
                onChange={e => change('type', e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              >
                <option value="">All types</option>
                {EVENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Status</label>
              <select
                value={query.status}
                onChange={e => change('status', e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              >
                <option value="">All statuses</option>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Date</label>
              <input
                type="date"
                value={query.date}
                onChange={e => change('date', e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Sort by</label>
              <select
                value={query.sort}
                onChange={e => change('sort', e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              >
                <option value="date">Upcoming first</option>
                <option value="name">Event name</option>
                <option value="availableSeats">Available seats</option>
              </select>
            </div>
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="col-span-2 sm:col-span-4 flex items-center justify-center gap-1.5 text-sm text-red-600 hover:text-red-700 font-medium py-1"
              >
                <X className="w-4 h-4" /> Clear all filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Event listing */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-0.5">What's Happening</p>
            <h2 className="text-2xl font-bold text-slate-800">Explore Events</h2>
          </div>
          <span className="text-sm text-slate-500 font-medium">
            {data.totalEvents} event{data.totalEvents !== 1 ? 's' : ''} found
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : data.events.length === 0 ? (
          <EmptyState
            icon="🔍"
            title="No events found"
            message={hasFilters ? 'Try adjusting your search or filters to find events.' : 'No events are available right now. Check back soon!'}
            action={hasFilters && (
              <button
                onClick={clearFilters}
                className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-medium text-sm hover:bg-indigo-700 transition-colors"
              >
                Clear Filters
              </button>
            )}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.events.map(event => (
              <EventCard
                key={event._id}
                event={event}
                onRegister={handleRegister}
                onCancel={handleCancel}
                onDelete={id => setDeleteModal({ open: true, eventId: id, loading: false })}
                registrationLoading={regLoading}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {data.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button
              onClick={() => setQuery(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
              disabled={query.page <= 1}
              className="flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>

            {Array.from({ length: data.totalPages }, (_, i) => i + 1).map(p => {
              const current = query.page;
              const show = p === 1 || p === data.totalPages || Math.abs(p - current) <= 1;
              const isEllipsis = !show;
              if (isEllipsis && (p === 2 || p === data.totalPages - 1)) {
                return <span key={p} className="px-2 text-slate-400">…</span>;
              }
              if (!show) return null;
              return (
                <button
                  key={p}
                  onClick={() => setQuery(prev => ({ ...prev, page: p }))}
                  className={`w-9 h-9 rounded-lg text-sm font-semibold transition-colors ${
                    p === current
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {p}
                </button>
              );
            })}

            <button
              onClick={() => setQuery(prev => ({ ...prev, page: Math.min(data.totalPages, prev.page + 1) }))}
              disabled={query.page >= data.totalPages}
              className="flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Delete confirmation modal */}
      <Modal
        isOpen={deleteModal.open}
        title="Delete Event"
        message="Are you sure you want to delete this event? This will also remove all registrations. This action cannot be undone."
        confirmLabel="Delete Event"
        confirmClass="bg-red-600 hover:bg-red-700 text-white"
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal({ open: false, eventId: null, loading: false })}
        loading={deleteModal.loading}
      />
    </div>
  );
}
