import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import mongoose from 'mongoose';

/** Auto-update lifecycle: mark past events as Completed */
const updateLifecycle = async () => {
  await Event.updateMany(
    { eventDate: { $lt: new Date() }, status: { $nin: ['Event Completed', 'Draft'] } },
    { $set: { status: 'Event Completed' } }
  );
};

// GET /api/events — list with search, filter, sort, pagination
export const list = async (req, res, next) => {
  try {
    await updateLifecycle();

    const { search, type, status, sort = 'date', page = 1, limit = 6, date } = req.query;
    const query = {};

    if (search) {
      query.$or = ['eventName', 'resourcePerson', 'venue'].map(f => ({
        [f]: { $regex: search, $options: 'i' },
      }));
    }
    if (type)   query.eventType = type;
    if (status) query.status    = status;
    if (date) {
      const d = new Date(date);
      if (!isNaN(d)) {
        query.eventDate = { $gte: d, $lt: new Date(d.getTime() + 86400000) };
      }
    }

    const order =
      sort === 'name'           ? { eventName: 1 } :
      sort === 'availableSeats' ? { availableSeats: -1 } :
      { eventDate: 1 };

    const pageNum  = Math.max(1, Number(page));
    const limitNum = Math.min(50, Math.max(1, Number(limit)));

    const [total, events] = await Promise.all([
      Event.countDocuments(query),
      Event.find(query).sort(order).skip((pageNum - 1) * limitNum).limit(limitNum),
    ]);

    // Attach isRegistered flag for authenticated users
    let enriched = events.map(e => e.toObject());
    if (req.user) {
      const ids = enriched.map(e => e._id);
      const myRegs = await Registration.find({
        userId:  req.user._id,
        eventId: { $in: ids },
        status:  'Registered',
      }).select('eventId');
      const regSet = new Set(myRegs.map(r => r.eventId.toString()));
      enriched = enriched.map(e => ({ ...e, isRegistered: regSet.has(e._id.toString()) }));
    }

    res.json({
      success:     true,
      events:      enriched,
      currentPage: pageNum,
      totalPages:  Math.max(1, Math.ceil(total / limitNum)),
      totalEvents: total,
    });
  } catch (e) {
    next(e);
  }
};

// GET /api/events/:id
export const get = async (req, res, next) => {
  try {
    // Validate ObjectId format first to avoid CastError reaching global handler
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Event not found (invalid ID)' });
    }

    await updateLifecycle();

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    let isRegistered = false;
    if (req.user) {
      isRegistered = !!(await Registration.findOne({
        userId:  req.user._id,
        eventId: event._id,
        status:  'Registered',
      }));
    }

    res.json({ success: true, event: { ...event.toObject(), isRegistered } });
  } catch (e) {
    next(e);
  }
};

// POST /api/events
export const create = async (req, res, next) => {
  try {
    const { eventName, eventType, eventDate, venue, maximumParticipants } = req.body;

    if (!eventName?.trim())  return res.status(400).json({ success: false, message: 'Event name is required.' });
    if (!eventType)          return res.status(400).json({ success: false, message: 'Event type is required.' });
    if (!eventDate)          return res.status(400).json({ success: false, message: 'Event date is required.' });
    if (!venue?.trim())      return res.status(400).json({ success: false, message: 'Venue is required.' });
    if (Number(maximumParticipants) < 1)
      return res.status(400).json({ success: false, message: 'Maximum participants must be greater than 0.' });
    if (new Date(eventDate) < new Date())
      return res.status(400).json({ success: false, message: 'Event date cannot be in the past.' });

    const event = await Event.create({
      ...req.body,
      maximumParticipants: Number(maximumParticipants),
      availableSeats:      Number(maximumParticipants),
      createdBy:           req.user._id,
    });

    res.status(201).json({ success: true, event });
  } catch (e) {
    next(e);
  }
};

// PUT /api/events/:id
export const edit = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const old = await Event.findById(req.params.id);
    if (!old) return res.status(404).json({ success: false, message: 'Event not found' });

    const body = { ...req.body };
    const registered = old.maximumParticipants - old.availableSeats;

    if (body.maximumParticipants) {
      const newMax = Number(body.maximumParticipants);
      if (newMax < registered) {
        return res.status(400).json({
          success: false,
          message: `Cannot reduce capacity below ${registered} (current registrations).`,
        });
      }
      body.availableSeats = newMax - registered;
      body.maximumParticipants = newMax;
    }

    const event = await Event.findByIdAndUpdate(req.params.id, body, { new: true, runValidators: true });
    res.json({ success: true, event });
  } catch (e) {
    next(e);
  }
};

// DELETE /api/events/:id
export const remove = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    await Registration.deleteMany({ eventId: event._id });
    await event.deleteOne();
    res.json({ success: true, message: 'Event deleted successfully' });
  } catch (e) {
    next(e);
  }
};

// GET /api/events/:id/statistics
export const statistics = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    const registered = event.maximumParticipants - event.availableSeats;
    res.json({
      success: true,
      maximumCapacity:       event.maximumParticipants,
      registeredStudents:    registered,
      availableSeats:        event.availableSeats,
      registrationPercentage: event.maximumParticipants > 0
        ? Math.round((registered / event.maximumParticipants) * 100)
        : 0,
    });
  } catch (e) {
    next(e);
  }
};

// GET /api/events/upcoming
export const upcoming = async (req, res, next) => {
  try {
    const events = await Event.find({
      eventDate: { $gte: new Date() },
      status:    { $in: ['Published', 'Registration Open'] },
    }).sort({ eventDate: 1 }).limit(6);
    res.json({ success: true, events });
  } catch (e) {
    next(e);
  }
};
