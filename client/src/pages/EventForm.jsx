import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, Plus } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const TYPES    = ['Workshop', 'Seminar', 'Technical', 'Academic', 'Hackathon', 'Competition', 'Webinar', 'Other'];
const STATUSES = ['Draft', 'Published', 'Registration Open', 'Registration Closed', 'Event Completed'];

const BLANK = {
  eventName:          '',
  eventType:          'Workshop',
  resourcePerson:     '',
  eventDate:          '',
  venue:              '',
  maximumParticipants: '',
  description:        '',
  status:             'Draft',
};

function Field({ label, error, children, required }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-semibold text-slate-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
    </div>
  );
}

export default function EventForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const toast  = useToast();
  const nav    = useNavigate();

  const [form,    setForm]    = useState(BLANK);
  const [errors,  setErrors]  = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [saving,  setSaving]  = useState(false);
  const [apiErr,  setApiErr]  = useState('');

  // Load event for edit
  useEffect(() => {
    if (!isEdit) return;
    const load = async () => {
      try {
        const r = await api.get(`/events/${id}`);
        const e = r.data.event;
        setForm({
          eventName:          e.eventName          || '',
          eventType:          e.eventType          || 'Workshop',
          resourcePerson:     e.resourcePerson     || '',
          // Slice to datetime-local format (YYYY-MM-DDTHH:MM)
          eventDate:          e.eventDate ? e.eventDate.slice(0, 16) : '',
          venue:              e.venue              || '',
          maximumParticipants: e.maximumParticipants || '',
          description:        e.description        || '',
          status:             e.status             || 'Draft',
        });
      } catch (err) {
        toast.error('Failed to load event for editing.');
        nav('/events');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit, nav, toast]);

  const change = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors(prev => ({ ...prev, [key]: '' }));
    setApiErr('');
  };

  // Client-side validation
  const validate = () => {
    const e = {};
    if (!form.eventName.trim())      e.eventName = 'Event name is required.';
    if (!form.eventType)             e.eventType = 'Please select an event type.';
    if (!form.eventDate)             e.eventDate = 'Please select a date and time.';
    if (!form.venue.trim())          e.venue     = 'Venue is required.';
    const mp = Number(form.maximumParticipants);
    if (!form.maximumParticipants || mp < 1) {
      e.maximumParticipants = 'Maximum participants must be greater than 0.';
    }

    // For CREATE only: block past dates
    // For EDIT: don't block editing even if the event date is historic
    if (!isEdit && form.eventDate) {
      if (new Date(form.eventDate) < new Date()) {
        e.eventDate = 'Event date cannot be in the past.';
      }
    }

    return e;
  };

  const submit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    setApiErr('');

    const payload = {
      ...form,
      maximumParticipants: Number(form.maximumParticipants),
    };

    try {
      if (isEdit) {
        await api.put(`/events/${id}`, payload);
        toast.success('Event updated successfully!');
        nav(`/events/${id}`);
      } else {
        const r = await api.post('/events', payload);
        toast.success('Event created successfully!');
        nav(`/events/${r.data.event._id}`);
      }
    } catch (err) {
      setApiErr(err.response?.data?.message || 'Failed to save event. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const inputClass = (field) =>
    `w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-colors ${
      errors[field] ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-white'
    }`;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
          <p className="text-slate-500 text-sm">Loading event…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {/* Back */}
        <Link to="/events" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 mb-6 transition-colors font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Events
        </Link>

        {/* Page header */}
        <div className="mb-8">
          <p className="text-xs font-bold text-indigo-600 tracking-widest uppercase mb-1">Administration</p>
          <h1 className="text-3xl font-extrabold text-slate-900">
            {isEdit ? 'Edit Event' : 'Create a New Event'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {isEdit ? 'Update the event details below.' : 'Fill in the details to create a new campus event.'}
          </p>
        </div>

        <form onSubmit={submit} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8 space-y-6">
          {apiErr && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 font-medium">
              {apiErr}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Event Name */}
            <div className="sm:col-span-2">
              <Field label="Event Name" error={errors.eventName} required>
                <input
                  type="text"
                  value={form.eventName}
                  onChange={e => change('eventName', e.target.value)}
                  placeholder="e.g. React Advanced Workshop"
                  className={inputClass('eventName')}
                />
              </Field>
            </div>

            {/* Event Type */}
            <Field label="Event Type" error={errors.eventType} required>
              <select
                value={form.eventType}
                onChange={e => change('eventType', e.target.value)}
                className={inputClass('eventType')}
              >
                {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>

            {/* Resource Person */}
            <Field label="Resource Person / Speaker" error={errors.resourcePerson}>
              <input
                type="text"
                value={form.resourcePerson}
                onChange={e => change('resourcePerson', e.target.value)}
                placeholder="Dr. Jane Smith"
                className={inputClass('resourcePerson')}
              />
            </Field>

            {/* Event Date */}
            <Field label="Date & Time" error={errors.eventDate} required>
              <input
                type="datetime-local"
                value={form.eventDate}
                onChange={e => change('eventDate', e.target.value)}
                className={inputClass('eventDate')}
              />
            </Field>

            {/* Venue */}
            <Field label="Venue" error={errors.venue} required>
              <input
                type="text"
                value={form.venue}
                onChange={e => change('venue', e.target.value)}
                placeholder="Innovation Hall, Block A"
                className={inputClass('venue')}
              />
            </Field>

            {/* Max Participants */}
            <Field label="Maximum Participants" error={errors.maximumParticipants} required>
              <input
                type="number"
                min="1"
                value={form.maximumParticipants}
                onChange={e => change('maximumParticipants', e.target.value)}
                placeholder="50"
                className={inputClass('maximumParticipants')}
              />
            </Field>

            {/* Status */}
            <Field label="Lifecycle Status" error={errors.status}>
              <select
                value={form.status}
                onChange={e => change('status', e.target.value)}
                className={inputClass('status')}
              >
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>

            {/* Description */}
            <div className="sm:col-span-2">
              <Field label="Description" error={errors.description}>
                <textarea
                  value={form.description}
                  onChange={e => change('description', e.target.value)}
                  placeholder="Describe the event, what attendees will learn, agenda, etc."
                  rows={4}
                  maxLength={2000}
                  className={`${inputClass('description')} resize-y`}
                />
                <p className="text-xs text-slate-400 text-right">{form.description.length}/2000</p>
              </Field>
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-2 border-t border-slate-100">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 transition-colors disabled:opacity-50"
            >
              {saving ? (
                <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving…</>
              ) : isEdit ? (
                <><Save className="w-4 h-4" /> Save Changes</>
              ) : (
                <><Plus className="w-4 h-4" /> Create Event</>
              )}
            </button>
            <Link
              to="/events"
              className="px-6 py-3 border border-slate-200 rounded-xl text-slate-600 font-semibold text-sm hover:bg-slate-50 transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
