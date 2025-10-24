import { body, validationResult } from 'express-validator';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Feedback from '../models/Feedback.js';

export const home = async (req, res) => {
  try {
    const events = await Event.find({ date: { $gte: new Date() } }).sort({ date: 1 }).limit(20);
    res.render('user/home', { events });
  } catch (err) {
    res.status(500).render('error', { message: err.message, error: err });
  }
};

export const listEvents = async (req, res) => {
  try {
    const { search, sort, filter, price } = req.query;
    let query = { date: { $gte: new Date() } };
    
    // Search functionality
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Filter by price
    if (price === 'free') {
      query.price = 0;
    } else if (price === 'paid') {
      query.price = { $gt: 0 };
    }
    
    // Filter by date range
    if (filter === 'today') {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      query.date = { $gte: today, $lt: tomorrow };
    } else if (filter === 'week') {
      const week = new Date();
      week.setDate(week.getDate() + 7);
      query.date = { $gte: new Date(), $lt: week };
    } else if (filter === 'month') {
      const month = new Date();
      month.setMonth(month.getMonth() + 1);
      query.date = { $gte: new Date(), $lt: month };
    }
    
    // Sorting
    let sortOption = { date: 1 }; // Default: earliest first
    if (sort === 'latest') {
      sortOption = { date: -1 };
    } else if (sort === 'price-low') {
      sortOption = { price: 1 };
    } else if (sort === 'price-high') {
      sortOption = { price: -1 };
    } else if (sort === 'title') {
      sortOption = { title: 1 };
    }
    
    const events = await Event.find(query).sort(sortOption);
    res.render('user/events', { events, search, sort, filter, price });
  } catch (err) {
    res.status(500).render('error', { message: err.message, error: err });
  }
};

export const eventDetails = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).render('404');
    let registration = null;
    if (req.session.user) {
      registration = await Registration.findOne({ user: req.session.user.id, event: event._id });
    }
    res.render('user/event-details', { event, registration });
  } catch (err) {
    res.status(500).render('error', { message: err.message, error: err });
  }
};

export const validateRegistration = [
  body('paymentMethod').isIn(['mock']).withMessage('Invalid payment method')
];

export const registerForEvent = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    req.session.error = errors.array()[0].msg;
    return res.redirect(`/events/${req.params.id}`);
  }
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).render('404');

    const existing = await Registration.findOne({ user: req.session.user.id, event: event._id });
    if (existing) {
      req.session.error = 'You are already registered for this event.';
      return res.redirect(`/events/${event._id}`);
    }

    const count = await Registration.countDocuments({ event: event._id });
    if (count >= event.capacity) {
      req.session.error = 'Event is full.';
      return res.redirect(`/events/${event._id}`);
    }

    // Mock payment success
    await Registration.create({
      user: req.session.user.id,
      event: event._id,
      paymentStatus: 'paid',
      amountPaid: event.price
    });

    req.session.success = 'Registration successful!';
    res.redirect('/my/registrations');
  } catch (err) {
    res.status(500).render('error', { message: err.message, error: err });
  }
};

export const myRegistrations = async (req, res) => {
  try {
    const regs = await Registration.find({ user: req.session.user.id }).populate('event');
    res.render('user/my-registrations', { regs });
  } catch (err) {
    res.status(500).render('error', { message: err.message, error: err });
  }
};

export const showFeedbackForm = async (req, res) => {
  try {
    const registration = await Registration.findOne({ user: req.session.user.id, event: req.params.id }).populate('event');
    if (!registration) return res.status(403).render('error', { message: 'Not registered for this event', error: { status: 403 } });
    res.render('user/feedback', { event: registration.event });
  } catch (err) {
    res.status(500).render('error', { message: err.message, error: err });
  }
};

export const validateFeedback = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating 1-5 required'),
  body('comment').optional().isLength({ max: 2000 }).withMessage('Comment too long')
];

export const submitFeedback = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    req.session.error = errors.array()[0].msg;
    return res.redirect(`/events/${req.params.id}/feedback`);
  }
  try {
    const registration = await Registration.findOne({ user: req.session.user.id, event: req.params.id });
    if (!registration) return res.status(403).render('error', { message: 'Not registered for this event', error: { status: 403 } });
    const existing = await Feedback.findOne({ user: req.session.user.id, event: req.params.id });
    if (existing) {
      req.session.error = 'Feedback already submitted for this event.';
      return res.redirect('/my/registrations');
    }
    await Feedback.create({ user: req.session.user.id, event: req.params.id, rating: req.body.rating, comment: req.body.comment });
    req.session.success = 'Thank you for your feedback!';
    res.redirect('/my/registrations');
  } catch (err) {
    res.status(500).render('error', { message: err.message, error: err });
  }
};



