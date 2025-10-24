## Event Management System (Node.js + Express + MongoDB + EJS)

An end-to-end Event Management System built with Node.js, Express, MongoDB (Mongoose), and EJS templates. Supports session-based authentication, role-based access (admin vs user), event registrations with mock payments, attendance tracking, and feedback.

### Tech Stack
- Node.js, Express.js, Mongoose (MongoDB)
- EJS templates with Bootstrap 5
- express-session + connect-mongo
- bcrypt, dotenv, helmet, morgan, method-override, express-validator

### Features
- Authentication (signup/login/logout) with bcrypt password hashing
- Roles: admin and user
- User (participant)
  - Browse upcoming events, view details
  - Register for events (mock payment)
  - View "My Registrations"
  - Submit feedback after attending
- Admin (organizer)
  - Create/Edit/Delete events
  - View participants and check-in (attendance)
  - View reports (registrations, revenue, feedback)

### Project Structure
```
models/        # Mongoose schemas
controllers/   # Business logic
routes/        # Route definitions
views/         # EJS templates (admin/, user/, auth/, partials/)
public/        # Static assets (CSS/JS)
server.js      # Entry point
seed.js        # Seed initial data
```

### Getting Started
1) Clone and install
```bash
npm install
```

2) Configure environment
Create a `.env` file in the project root:
```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/event_management_system
SESSION_SECRET=supersecretchangeme
```

3) Seed database (creates an admin and sample events)
```bash
npm run seed
```

Admin credentials after seeding:
- Email: `admin@example.com`
- Password: `Admin@123`

4) Run the server
```bash
npm run dev
# or
npm start
```

Open `http://localhost:3000` in your browser.

### Routes
- Auth: `/signup`, `/login`, `/logout`
- User: `/`, `/events`, `/events/:id`, `/events/:id/register`, `/my/registrations`, `/events/:id/feedback`
- Admin: `/admin`, `/admin/events`, `/admin/events/create`, `/admin/events/:id/edit`, `/admin/events/:id/participants`, `/admin/reports`

### Validation & Security
- Server-side validation with `express-validator`
- Session store in MongoDB via `connect-mongo`
- `helmet` for secure HTTP headers
- Centralized error pages and 404 handler

### Screenshots (placeholders)
Insert screenshots for FA2 submission here:
- Home page
- Login/Signup
- Admin Dashboard
- Event List (User)
- Event Details
- My Registrations
- Feedback Form

### Notes
- This project uses EJS templates (no React). Bootstrap is loaded via CDN.
- For production, set strong `SESSION_SECRET` and configure `NODE_ENV=production`.





