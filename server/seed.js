import dotenv from 'dotenv';
import connect from './config/db.js';
import User from './models/User.js';
import Event from './models/Event.js';
import Registration from './models/Registration.js';

dotenv.config();

await connect();

// Clear existing data
await Promise.all([
  User.deleteMany(),
  Event.deleteMany(),
  Registration.deleteMany(),
]);

console.log('🗑️  Cleared existing data.');

// Create demo users
const adminUser   = await User.create({ name: 'Campus Admin', email: 'admin@campus.edu', password: 'Admin123', role: 'admin' });
const studentUser = await User.create({ name: 'Priya Sharma', email: 'student@campus.edu', password: 'Student123', role: 'student' });
const student2    = await User.create({ name: 'Arjun Mehta', email: 'arjun@campus.edu', password: 'Student123', role: 'student' });

console.log('👥 Created users.');

const now = Date.now();
const day = 86400000;

const makeEvent = (name, type, daysOffset, status, maxSeats = 50, speaker = 'Dr. Ananya Sharma', takenSeats = 0) => ({
  eventName:          name,
  eventType:          type,
  resourcePerson:     speaker,
  eventDate:          new Date(now + daysOffset * day),
  venue:              'Innovation Hall',
  maximumParticipants: maxSeats,
  availableSeats:     maxSeats - takenSeats,
  description:        `Join ${name} for an engaging, practical learning experience with industry experts and campus leaders. This event is designed to give students hands-on exposure to the latest trends and technologies.`,
  status,
  createdBy:          adminUser._id,
});

const events = await Event.insertMany([
  // Registration Open events (upcoming)
  makeEvent('React & Next.js Advanced Workshop',   'Workshop',    7,  'Registration Open',   40, 'Prof. Ravi Nair',        8),
  makeEvent('AI/ML Foundations Seminar',           'Seminar',     14, 'Registration Open',   60, 'Dr. Sunita Krishnan',    22),
  makeEvent('CodeSprint 2026 Hackathon',           'Hackathon',   21, 'Registration Open',   80, 'Campus Tech Club',       5),
  makeEvent('Cloud Architecture Webinar',          'Webinar',     10, 'Registration Open',   100,'Mr. Karthik Iyer',      45),

  // Published (not yet accepting registration)
  makeEvent('Advanced DSA & Competitive Coding',  'Technical',   30, 'Published',           50, 'Prof. Meera Reddy'),
  makeEvent('Academic Research Writing Lab',      'Academic',    28, 'Published',           35, 'Dr. Pradeep Kumar'),

  // Draft (admin working on it)
  makeEvent('Cybersecurity Awareness Workshop',   'Workshop',    45, 'Draft',               40, 'Mr. Vikram Singh'),
  makeEvent('Entrepreneurship & Startup Summit',  'Competition', 60, 'Draft',               150,'Campus Startup Cell'),

  // Registration Closed (full)
  makeEvent('Python for Data Science Bootcamp',   'Technical',   5,  'Registration Closed', 30, 'Dr. Lakshmi Rao',        30),

  // Completed (past events)
  makeEvent('Intro to Machine Learning',          'Seminar',     -10,'Event Completed',     60, 'Dr. Ananya Sharma',      48),
  makeEvent('Web Dev Foundations Workshop',       'Workshop',    -20,'Event Completed',     40, 'Prof. Ravi Nair',        38),
  makeEvent('IoT & Embedded Systems Seminar',     'Technical',   -5, 'Event Completed',     45, 'Mr. Karthik Iyer',       31),
]);

console.log(`📅 Created ${events.length} events.`);

// Register students for some events
const regEvent0 = events[0]; // React Workshop
const regEvent1 = events[1]; // AI/ML Seminar
const regEvent2 = events[9]; // Completed: Intro to ML

await Registration.create([
  { userId: studentUser._id, eventId: regEvent0._id, status: 'Registered' },
  { userId: studentUser._id, eventId: regEvent2._id, status: 'Registered' },
  { userId: student2._id,    eventId: regEvent1._id, status: 'Registered' },
  { userId: student2._id,    eventId: regEvent0._id, status: 'Registered' },
]);

console.log('✅ Created registrations.');
console.log('');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('🌱 Seed complete!');
console.log('');
console.log('  Admin    → admin@campus.edu    / Admin123');
console.log('  Student  → student@campus.edu  / Student123');
console.log('  Student2 → arjun@campus.edu    / Student123');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

process.exit(0);
