# CampusConnect — Event & Workshop Management

A responsive full-stack campus platform for browsing, managing, and registering for college events. It demonstrates JWT authentication, student/admin role controls, event lifecycle management, atomic capacity updates, pagination, search/filter/sort, registrations, and an admin analytics dashboard.

## Technology

- Client: React, Vite, React Router, Axios, Recharts, responsive CSS
- Server: Node.js, Express, MongoDB/Mongoose, JWT, bcrypt

## Run locally

1. Install Node.js and MongoDB, then start MongoDB locally.
2. Copy `server/.env.example` to `server/.env` and set a secure `JWT_SECRET`.
3. Run `npm install`, then `npm run install:all`.
4. Run `npm run seed` to add demo users/events.
5. Run `npm run dev`. Open the Vite address (normally `http://localhost:5173`).

Demo accounts: `admin@campus.edu` / `Admin123`; `student@campus.edu` / `Student123`.

## Main API endpoints

`POST /api/auth/register`, `POST /api/auth/login`, `GET|POST /api/events`, `GET|PUT|DELETE /api/events/:id`, `POST|DELETE /api/events/:id/register`, `GET /api/registrations/me`, `GET /api/events/upcoming`, `GET /api/events/:id/statistics`, and `GET /api/admin/statistics`.

## Project layout

`client/src` contains pages, reusable components, authentication context and API client. `server/models` contains MongoDB schemas, while controllers, middleware, and routes keep the API modular. The seed script provides evaluation-ready demo data.

## Future enhancements

Email confirmations, image uploads, QR attendance, waitlists, and audit logging.
