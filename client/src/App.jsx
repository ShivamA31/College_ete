import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar     from './components/Navbar';
import Footer     from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';

import Events       from './pages/Events';
import EventDetails from './pages/EventDetails';
import EventForm    from './pages/EventForm';
import AuthPage     from './pages/AuthPage';
import Registrations from './pages/Registrations';
import Dashboard    from './pages/Dashboard';
import NotFound     from './pages/NotFound';
import Protected    from './components/Protected';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        <ErrorBoundary>
          <Routes>
            <Route path="/"                 element={<Navigate to="/events" replace />} />
            <Route path="/events"           element={<Events />} />
            <Route path="/events/:id"       element={<EventDetails />} />
            <Route path="/login"            element={<AuthPage mode="login" />} />
            <Route path="/register"         element={<AuthPage mode="register" />} />

            <Route path="/my-registrations" element={
              <Protected><Registrations /></Protected>
            } />
            <Route path="/create-event"     element={
              <Protected admin><EventForm /></Protected>
            } />
            <Route path="/edit-event/:id"   element={
              <Protected admin><EventForm /></Protected>
            } />
            <Route path="/admin/dashboard"  element={
              <Protected admin><Dashboard /></Protected>
            } />

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ErrorBoundary>
      </main>

      <Footer />
    </div>
  );
}
