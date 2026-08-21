import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, CalendarDays } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const toast   = useToast();
  const nav     = useNavigate();

  const [form,    setForm]    = useState({ name: '', email: '', password: '', role: 'student' });
  const [err,     setErr]     = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw,  setShowPw]  = useState(false);

  const change = (k, v) => { setForm(prev => ({ ...prev, [k]: v })); setErr(''); };

  const submit = async (e) => {
    e.preventDefault();
    if (!isLogin && !form.name.trim()) { setErr('Name is required.'); return; }
    if (!form.email)    { setErr('Email is required.'); return; }
    if (form.password.length < 6) { setErr('Password must be at least 6 characters.'); return; }

    setLoading(true);
    setErr('');
    try {
      if (isLogin) {
        await login({ email: form.email, password: form.password });
        toast.success(`Welcome back! 👋`);
      } else {
        await register(form);
        toast.success('Account created! Welcome to CampusConnect 🎓');
      }
      nav('/events');
    } catch (e) {
      setErr(e.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition-colors bg-slate-50 focus:bg-white`;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/events" className="inline-flex items-center gap-2 text-2xl font-bold text-slate-800 hover:text-indigo-600 transition-colors">
            <CalendarDays className="w-7 h-7 text-indigo-600" />
            CampusConnect
          </Link>
          <p className="text-slate-500 text-sm mt-2">
            {isLogin ? 'Sign in to your account' : 'Create your student account'}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-7">
          <h1 className="text-2xl font-bold text-slate-900 mb-6">
            {isLogin ? 'Welcome back 👋' : 'Your next opportunity awaits'}
          </h1>

          {err && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 font-medium mb-5">
              {err}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={form.name}
                  onChange={e => change('name', e.target.value)}
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                placeholder="you@campus.edu"
                value={form.email}
                onChange={e => change('email', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={e => change('password', e.target.value)}
                  className={inputClass + ' pr-11'}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Role</label>
                <select
                  value={form.role}
                  onChange={e => change('role', e.target.value)}
                  className={inputClass}
                >
                  <option value="student">Student</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Please wait…</>
              ) : (
                isLogin ? 'Sign In' : 'Create Account'
              )}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-5">
            {isLogin ? 'New here? ' : 'Already a member? '}
            <Link
              to={isLogin ? '/register' : '/login'}
              className="text-indigo-600 font-semibold hover:underline"
            >
              {isLogin ? 'Create an account' : 'Sign in'}
            </Link>
          </p>

          {/* Demo credentials hint */}
          <div className="mt-5 pt-5 border-t border-slate-100">
            <p className="text-xs text-slate-400 text-center font-medium mb-2">Demo credentials</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => { setForm(prev => ({ ...prev, email: 'admin@campus.edu', password: 'Admin123' })); setErr(''); }}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-600 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 transition-colors font-medium"
              >
                👤 Admin login
              </button>
              <button
                type="button"
                onClick={() => { setForm(prev => ({ ...prev, email: 'student@campus.edu', password: 'Student123' })); setErr(''); }}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-600 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 transition-colors font-medium"
              >
                🎓 Student login
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
