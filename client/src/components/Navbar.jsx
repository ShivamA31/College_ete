import { Link, NavLink, useNavigate } from 'react-router-dom';
import { CalendarDays, Menu, X, LogOut, LayoutDashboard, Plus } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const close = () => setOpen(false);

  const handleLogout = () => {
    close();
    logout();
    navigate('/events');
  };

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${isActive ? 'text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`;

  return (
    <header className="bg-white/95 backdrop-blur border-b border-slate-100 sticky top-0 z-40">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          to="/events"
          onClick={close}
          className="flex items-center gap-2 font-bold text-xl text-slate-800 hover:text-indigo-600 transition-colors shrink-0"
        >
          <CalendarDays className="w-6 h-6 text-indigo-600" />
          CampusConnect
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-6">
          <NavLink to="/events" className={linkClass}>Explore Events</NavLink>
          {user && (
            <NavLink to="/my-registrations" className={linkClass}>My Registrations</NavLink>
          )}
          {user?.role === 'admin' && (
            <>
              <NavLink to="/create-event" className={linkClass}>Create Event</NavLink>
              <NavLink to="/admin/dashboard" className={linkClass}>Dashboard</NavLink>
            </>
          )}
        </div>

        {/* Desktop auth */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500">
                Hi, <span className="font-semibold text-slate-800">{user.name?.split(' ')[0]}</span>
                {user.role === 'admin' && (
                  <span className="ml-1.5 text-xs bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded-full font-semibold">Admin</span>
                )}
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-600 transition-colors font-medium"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors px-3 py-2">
                Sign in
              </Link>
              <Link to="/register" className="text-sm font-semibold bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
                Join now
              </Link>
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          onClick={() => setOpen(o => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-slate-100 bg-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
            <NavLink to="/events" onClick={close} className={linkClass + ' py-2.5'}>Explore Events</NavLink>
            {user && (
              <NavLink to="/my-registrations" onClick={close} className={linkClass + ' py-2.5'}>My Registrations</NavLink>
            )}
            {user?.role === 'admin' && (
              <>
                <NavLink to="/create-event" onClick={close} className={`${linkClass} py-2.5 flex items-center gap-2`}>
                  <Plus className="w-4 h-4" /> Create Event
                </NavLink>
                <NavLink to="/admin/dashboard" onClick={close} className={`${linkClass} py-2.5 flex items-center gap-2`}>
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </NavLink>
              </>
            )}
            <div className="border-t border-slate-100 mt-2 pt-3">
              {user ? (
                <div className="flex flex-col gap-2">
                  <p className="text-sm text-slate-500">
                    Signed in as <strong className="text-slate-800">{user.name}</strong>
                    {user.role === 'admin' && <span className="ml-1.5 text-xs bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded-full">Admin</span>}
                  </p>
                  <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-red-600 font-medium py-2">
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Link to="/login" onClick={close} className="flex-1 text-center px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600">Sign in</Link>
                  <Link to="/register" onClick={close} className="flex-1 text-center px-4 py-2 bg-indigo-600 rounded-lg text-sm font-semibold text-white">Join now</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
