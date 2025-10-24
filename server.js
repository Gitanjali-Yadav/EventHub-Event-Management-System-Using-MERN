import express from 'express';
import mongoose from 'mongoose';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import dotenv from 'dotenv';
import path from 'path';
import helmet from 'helmet';
import morgan from 'morgan';
import methodOverride from 'method-override';
import { fileURLToPath } from 'url';

// Load env
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// MongoDB connection
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/event_management_system';
mongoose
  .connect(mongoUri, { autoIndex: true })
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error:', err));

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(helmet());
app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

// Sessions
const sessionSecret = process.env.SESSION_SECRET || 'devsecret';
app.use(
  session({
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24, // 1 day
      secure: process.env.NODE_ENV === 'production'
    },
    store: MongoStore.create({ mongoUrl: mongoUri })
  })
);

// Expose session user to views
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.success = req.session.success || null;
  res.locals.error = req.session.error || null;
  delete req.session.success;
  delete req.session.error;
  next();
});

// Routes placeholders (will be implemented)
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import adminRoutes from './routes/admin.js';
import Event from './models/Event.js';

app.use('/', userRoutes);
app.use('/', authRoutes);
app.use('/admin', adminRoutes);

// DEBUG: temporary route to list events for troubleshooting
// Shows stored events and whether they match the 'upcoming' filter used in the UI
if (process.env.NODE_ENV !== 'production') {
  app.get('/__debug/events', async (req, res) => {
    try {
      const events = await Event.find({}).sort({ date: 1 }).lean();
      const now = new Date();
      const out = events.map(e => ({
        id: e._id,
        title: e.title,
        date: e.date,
        isoDate: e.date ? new Date(e.date).toISOString() : null,
        upcoming: e.date ? new Date(e.date) >= now : false,
        location: e.location,
        price: e.price,
        capacity: e.capacity,
        createdBy: e.createdBy
      }));
      res.json({ count: out.length, now: now.toISOString(), events: out });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
}

// 404 handler
app.use((req, res) => {
  res.status(404).render('404');
});

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500);
  res.render('error', { message: err.message || 'Internal Server Error', error: err });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running on http://localhost:${port}`));



