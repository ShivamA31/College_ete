import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Lightbulb } from 'lucide-react';
import StatusBadge from './StatusBadge';

/**
 * Event Recommendations — suggests events based on the student's registration history.
 * Falls back gracefully when the student has no history.
 */
export default function Recommendations({ currentEventId }) {
  const { user } = useAuth();
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'student') return;

    const load = async () => {
      setLoading(true);
      try {
        // Get the student's registered events to find preferred types
        const myRegs = await api.get('/registrations/me');
        const registrations = myRegs.data.registrations || [];

        let typeFilter = '';

        if (registrations.length > 0) {
          // Find the most registered type
          const typeCounts = {};
          registrations.forEach(r => {
            const type = r.eventId?.eventType;
            if (type) typeCounts[type] = (typeCounts[type] || 0) + 1;
          });
          const topType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
          if (topType) typeFilter = topType;
        }

        // Fetch open events of that type (or just any open events as fallback)
        const params = {
          status: 'Registration Open',
          limit: 4,
          ...(typeFilter ? { type: typeFilter } : {}),
        };

        const r = await api.get('/events', { params });
        const events = (r.data.events || []).filter(e => e._id !== currentEventId).slice(0, 3);
        setRecs(events);
      } catch {
        setRecs([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user, currentEventId]);

  if (!user || user.role !== 'student' || recs.length === 0) return null;

  return (
    <section className="mt-12">
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb className="w-5 h-5 text-amber-500" />
        <h2 className="text-lg font-bold text-slate-800">You might also like</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {recs.map(event => (
          <Link
            key={event._id}
            to={`/events/${event._id}`}
            className="block bg-white border border-slate-100 rounded-xl p-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
          >
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                {event.eventType}
              </span>
              <StatusBadge status={event.status} />
            </div>
            <h3 className="font-semibold text-slate-800 text-sm line-clamp-2 mb-1">{event.eventName}</h3>
            <p className="text-xs text-slate-500">{event.venue}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
