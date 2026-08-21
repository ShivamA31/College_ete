import Event from '../models/Event.js';
import Registration from '../models/Registration.js';

export const stats = async (req, res, next) => {
  try {
    const now = new Date();

    const [
      totalEvents,
      upcomingEvents,
      completedEvents,
      totalRegistrations,
      openRegistrations,
      byType,
      byStatus,
      popular,
    ] = await Promise.all([
      Event.countDocuments(),
      Event.countDocuments({ eventDate: { $gte: now } }),
      Event.countDocuments({ status: 'Event Completed' }),
      Registration.countDocuments({ status: 'Registered' }),
      Event.countDocuments({ status: 'Registration Open' }),
      Event.aggregate([
        { $group: { _id: '$eventType', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Event.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Event.aggregate([
        {
          $project: {
            eventName: 1,
            registered: { $subtract: ['$maximumParticipants', '$availableSeats'] },
          },
        },
        { $sort: { registered: -1 } },
        { $limit: 5 },
      ]),
    ]);

    res.json({
      success: true,
      totalEvents,
      upcomingEvents,
      completedEvents,
      totalRegistrations,
      openRegistrations,
      byType,
      byStatus,
      popular,
    });
  } catch (e) {
    next(e);
  }
};
