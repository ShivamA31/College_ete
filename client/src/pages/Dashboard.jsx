import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  CalendarDays, Users, CheckCircle, TrendingUp, BookOpen, Plus, Calendar
} from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#f59e0b', '#ef4444', '#10b981', '#f97316', '#3b82f6'];

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className={`bg-white rounded-2xl border border-slate-100 shadow-sm p-5`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <p className="text-2xl font-extrabold text-slate-900">{value ?? '—'}</p>
      <p className="text-sm text-slate-500 font-medium mt-0.5">{label}</p>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(false);

  const load = async () => {
    setLoading(true);
    setError(false);
    try {
      const r = await api.get('/admin/statistics');
      setStats(r.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <LoadingSpinner message="Loading dashboard…" />
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <ErrorState
            title="Dashboard unavailable"
            message="Unable to load statistics. Please try again."
            onRetry={load}
          />
        </div>
      </div>
    );
  }

  const statCards = [
    { icon: CalendarDays, label: 'Total Events',        value: stats.totalEvents,        color: 'bg-indigo-500' },
    { icon: Calendar,     label: 'Upcoming Events',     value: stats.upcomingEvents,     color: 'bg-blue-500' },
    { icon: Users,        label: 'Total Registrations', value: stats.totalRegistrations, color: 'bg-emerald-500' },
    { icon: CheckCircle,  label: 'Completed Events',    value: stats.completedEvents,    color: 'bg-purple-500' },
  ];

  // Prepare PieChart data
  const pieData = (stats.byType || []).map((item, i) => ({
    name:  item._id || 'Unknown',
    value: item.count,
    fill:  COLORS[i % COLORS.length],
  }));

  // BarChart: capacity utilization for popular events
  const popularWithUtil = (stats.popular || []).map(e => ({
    name:       e.eventName?.length > 14 ? e.eventName.slice(0, 14) + '…' : e.eventName,
    registered: e.registered || 0,
  }));

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold text-indigo-600 tracking-widest uppercase mb-1">Admin Overview</p>
            <h1 className="text-3xl font-extrabold text-slate-900">Event Dashboard</h1>
          </div>
          <div className="flex gap-2">
            <Link
              to="/events"
              className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              <BookOpen className="w-4 h-4" /> All Events
            </Link>
            <Link
              to="/create-event"
              className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 rounded-xl text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-4 h-4" /> Create Event
            </Link>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {statCards.map(c => (
            <StatCard key={c.label} {...c} />
          ))}
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Events by type — BarChart */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-base font-bold text-slate-800 mb-1">Events by Type</h2>
            <p className="text-xs text-slate-400 mb-4">Distribution across all event categories</p>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={pieData} margin={{ top: 5, right: 10, bottom: 30, left: 0 }}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    angle={-25}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}
                    formatter={(val) => [val, 'Events']}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-40 flex items-center justify-center text-slate-400 text-sm">No data</div>
            )}
          </div>

          {/* Event Type Distribution — PieChart */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-base font-bold text-slate-800 mb-1">Type Distribution</h2>
            <p className="text-xs text-slate-400 mb-4">Proportion of each event type</p>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}
                    formatter={(val, name) => [val, name]}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-40 flex items-center justify-center text-slate-400 text-sm">No data</div>
            )}
          </div>
        </div>

        {/* Popular events + registration chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Most popular by registrations */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-base font-bold text-slate-800 mb-1">Most Popular Events</h2>
            <p className="text-xs text-slate-400 mb-4">Top 5 by registration count</p>
            {popularWithUtil.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={popularWithUtil} layout="vertical" margin={{ left: 0, right: 30 }}>
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}
                    formatter={(val) => [val, 'Registered']}
                  />
                  <Bar dataKey="registered" fill="#6366f1" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-40 flex items-center justify-center text-slate-400 text-sm">No registrations yet</div>
            )}
          </div>

          {/* Quick actions */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-base font-bold text-slate-800 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <Link
                to="/create-event"
                className="flex items-center gap-3 p-4 rounded-xl border border-dashed border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50 transition-colors group"
              >
                <div className="w-9 h-9 bg-indigo-100 rounded-lg flex items-center justify-center group-hover:bg-indigo-200 transition-colors">
                  <Plus className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Create New Event</p>
                  <p className="text-xs text-slate-500">Add a new workshop, seminar, or event</p>
                </div>
              </Link>
              <Link
                to="/events"
                className="flex items-center gap-3 p-4 rounded-xl border border-dashed border-slate-200 hover:border-slate-400 hover:bg-slate-50 transition-colors group"
              >
                <div className="w-9 h-9 bg-slate-100 rounded-lg flex items-center justify-center group-hover:bg-slate-200 transition-colors">
                  <TrendingUp className="w-5 h-5 text-slate-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Manage Events</p>
                  <p className="text-xs text-slate-500">Edit, publish, or delete existing events</p>
                </div>
              </Link>
            </div>

            {/* Summary numbers */}
            <div className="mt-5 pt-5 border-t border-slate-100 grid grid-cols-2 gap-3">
              {[
                { label: 'Registration Open', value: stats.openRegistrations ?? (stats.byStatus?.find(s => s._id === 'Registration Open')?.count || '—'), color: 'text-emerald-600' },
                { label: 'Draft Events', value: stats.byStatus?.find(s => s._id === 'Draft')?.count ?? '—', color: 'text-slate-500' },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-slate-50 rounded-xl p-3 text-center">
                  <p className={`text-xl font-bold ${color}`}>{value}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
