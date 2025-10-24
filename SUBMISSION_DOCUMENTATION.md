# Event Management System — Submission Documentation

Version: 1.0.0
Date: 2025-10-24
Author: (Your Name / Team)

---

## 1. Project Overview

Event Management System is a lightweight, college-focused web application built using Node.js, Express, MongoDB (Mongoose) and server-rendered EJS templates. It provides role-based functionality for administrators and students (users): admins can create and manage events, view participants and reports; users can browse upcoming events, register (mock payment), view their registrations, and provide feedback.

This document summarizes the application, how to set it up, run, test, and the project structure for submission.

---

## 2. Features (High-level)

- Authentication: signup, login, logout (session-based)
- Roles: `admin` and `user` with role-based access control
- Event listing and event detail pages (search, filter, sort)
- Admin CRUD for events (create, read, update, delete)
- Registration flow (mock payment) and capacity enforcement
- Attendance (check-in) and registration management
- Feedback collection and simple reporting (registrations, revenue, feedback)
- Server-side validation and basic security (helmet, session store in MongoDB)

---

## 3. Tech Stack and Dependencies

- Node.js (tested on v20+)
- Express.js (server)
- MongoDB with Mongoose (data layer)
- EJS (templating)
- Bootstrap 5 (UI via CDN)
- Libraries used (from package.json): bcrypt, connect-mongo, dotenv, ejs, express, express-session, express-validator, helmet, method-override, mongoose, morgan, nodemon (dev)

---

## 4. Project Structure

```
/ (project root)
  README.md
  SUBMISSION_DOCUMENTATION.md
  package.json
  server.js        # app entry
  seed.js          # seed data script
  /controllers     # route handlers
  /models          # Mongoose schemas
  /routes          # Express routers
  /views           # EJS templates
    /partials      # header/footer/navbar
    /admin
    /user
    /auth
  /public          # css/js/images
    /css/styles.css
    /js/app.js
```

---

## 5. Setup & Run (Windows / PowerShell)

Prerequisites:
- Node.js and npm installed (v16+ recommended, tested with v20)
- MongoDB running locally (or remote URI)

Steps:
1. Clone or copy the repository into a working directory.

2. Install dependencies:

```powershell
cd 'd:\Event Management System'
npm install
```

3. Create a `.env` file in the project root (optional; defaults provided):

```
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/event_management_system
SESSION_SECRET=replace_this_with_a_secret
NODE_ENV=development
```

4. Seed the database (creates an admin and sample events):

```powershell
npm run seed
```

Expected seed output (example):
- "Admin user created: admin@example.com (password: Admin@123)"
- "Sample events inserted: 3"

5. Start the server:

```powershell
# development (auto-reload if nodemon is installed)
npm run dev
# or production start
npm start
```

6. Open the app in a browser:

- http://localhost:3000

Admin credentials created by seed:
- Email: `admin@example.com`
- Password: `Admin@123`

---

## 6. Quick Manual Test Plan (Smoke Test)

1. Home page: visit `/` and verify hero, featured events, and navigation.
2. Events listing: `/events` — verify seeded events appear. Use search and filters.
3. Event details: `/events/:id` — verify details and registration panel.
4. Auth: `/signup` and `/login` — create a user and log in.
5. Registration: While logged in as a user, register for an event and confirm it appears under `/my/registrations`.
6. Admin: Log in as `admin@example.com` and visit `/admin`.
   - Create a new event via `/admin/events/create`.
   - Edit an event: `/admin/events/:id/edit`.
   - Delete an event using the admin events page.
   - View participants and check-in.
   - View `/admin/reports` for registration/revenue summary.

If anything fails, copy the server console error stack and the HTTP response (status and body) and include them when requesting help.

---

## 7. API / Routes Reference

This application is primarily server-rendered; core routes and their purpose are listed below.

Auth routes (routes/auth.js)
- GET `/signup` — signup form
- POST `/signup` — create account
- GET `/login` — login form
- POST `/login` — authenticate
- POST `/logout` — destroy session

User routes (routes/user.js)
- GET `/` — home page (shows upcoming events)
- GET `/events` — list / filter / search events
- GET `/events/:id` — event details
- POST `/events/:id/register` — register for event (protected)
- GET `/my/registrations` — user registrations (protected)
- GET `/events/:id/feedback` — feedback form (protected & only if registered)
- POST `/events/:id/feedback` — submit feedback (protected)

Admin routes (routes/admin.js) — all protected (must be logged in and role `admin`)
- GET `/admin` — admin dashboard
- GET `/admin/events` — list admin-created events
- GET `/admin/events/create` — show create form
- POST `/admin/events` — create event
- GET `/admin/events/:id/edit` — show edit form
- PUT `/admin/events/:id` — update event
- DELETE `/admin/events/:id` — delete event
- GET `/admin/events/:id/participants` — participants list
- POST `/admin/registrations/:regId/checkin` — mark checked-in
- GET `/admin/reports` — aggregated reports

---

## 8. Models (Summary)

- User
  - name, email, password (hashed), role (`user` or `admin`), timestamps

- Event
  - title, description, location, date (Date), capacity (Number), price (Number), createdBy (User._id), timestamps

- Registration
  - user (User._id), event (Event._id), paymentStatus, amountPaid, checkedIn, timestamps

- Feedback
  - user (User._id), event (Event._id), rating (1-5), comment, timestamps

---

## 9. UI / Styling Notes

- Server-rendered EJS templates using Bootstrap 5 for layout.
- Custom styles in `public/css/styles.css` provide a college-friendly theme (navy/gold gradients, glass cards, improved typography and spacing).
- Currency displayed as INR (₹) across views.

---

## 10. Testing & Automation

No full test-suite included. Small automated tests can be added using `mocha` and `supertest`. For submission, manual smoke tests (section 6) are sufficient.

Optional: to add a quick automated smoke script (example): write a Node script using `axios` to call `/events`, POST `/login` and check `/admin` response when logged in as admin.

---

## 11. Known Issues & Limitations

- Payment is mocked (no real payment gateway integration). The registration flow marks payments as `paid` automatically.
- No email sending functionality implemented.
- The app uses server sessions; for scaling, consider JWT or distributed session handling with Redis and secure cookies.
- No comprehensive automated test suite included; only manual smoke tests documented.

---

## 12. Security & Production Recommendations

- Set `NODE_ENV=production` and use a strong `SESSION_SECRET` env value.
- Run MongoDB with authentication or use a managed cloud DB and restrict IPs.
- Configure HTTPS (reverse proxy) and set `cookie.secure=true` in production.
- Enable rate-limiting and stronger input sanitization if exposed publicly.

---

## 13. Grading / Submission Checklist

- [ ] Project runs locally with `npm install` and `npm start` or `npm run dev`.
- [ ] Seed script inserts admin and sample events (`npm run seed`).
- [ ] Admin can create/edit/delete events and view participants.
- [ ] Users can signup/login, register for events, view registrations, and submit feedback.
- [ ] UI is functional and visually appealing (hero, cards, buttons).
- [ ] README and SUBMISSION_DOCUMENTATION.md available and clear.

---

## 14. Next Steps (Optional Enhancements)

- Integrate a real payment provider (Stripe / Razorpay) for paid events.
- Add email notifications for registration confirmations.
- Add role management UI to invite people and change roles.
- Add CSV import/export for participants and reports.
- Add automated tests and basic CI (GitHub Actions) for lint/build.

---

## 15. Contact / Support

For support or questions, please contact: <your-email@example.com>

---

Thank you — good luck with your submission!
