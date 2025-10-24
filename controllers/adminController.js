import { body, validationResult } from 'express-validator';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Feedback from '../models/Feedback.js';

export const dashboard = async (req, res) => {
  const [eventsCount, registrationsCount, revenueAgg] = await Promise.all([
    Event.countDocuments({ createdBy: req.session.user.id }),
    Registration.countDocuments({}),
    Registration.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, revenue: { $sum: '$amountPaid' } } }
    ])
  ]);
  const revenue = revenueAgg[0]?.revenue || 0;
  res.render('admin/dashboard', { stats: { eventsCount, registrationsCount, revenue } });
};

export const listEvents = async (req, res) => {
  const events = await Event.find({ createdBy: req.session.user.id }).sort({ createdAt: -1 });
  res.render('admin/events', { events });
};

export const showCreate = (req, res) => {
  // Provide `old` and `errors` so the template can render safely when opened directly
  res.render('admin/create', { old: {}, errors: [] });
};

export const validateEvent = [
  body('title').trim().isLength({ min: 3 }).withMessage('Title must be at least 3 chars'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 chars'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('date').isISO8601().toDate().withMessage('Valid date required'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be >= 1'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be >= 0')
];

export const createEvent = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).render('admin/create', { errors: errors.array(), old: req.body });
  }
  try {
    await Event.create({
      title: req.body.title,
      description: req.body.description,
      location: req.body.location,
      date: req.body.date,
      capacity: req.body.capacity,
      price: req.body.price,
      createdBy: req.session.user.id
    });
    req.session.success = 'Event created.';
    res.redirect('/admin/events');
  } catch (err) {
    res.status(500).render('error', { message: err.message, error: err });
  }
};

export const showEdit = async (req, res) => {
  const event = await Event.findOne({ _id: req.params.id, createdBy: req.session.user.id });
  if (!event) return res.status(404).render('404');
  res.render('admin/edit', { event });
};

export const updateEvent = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const event = await Event.findById(req.params.id);
    return res.status(422).render('admin/edit', { event, errors: errors.array() });
  }
  try {
    const event = await Event.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.session.user.id },
      {
        title: req.body.title,
        description: req.body.description,
        location: req.body.location,
        date: req.body.date,
        capacity: req.body.capacity,
        price: req.body.price
      },
      { new: true }
    );
    if (!event) return res.status(404).render('404');
    req.session.success = 'Event updated.';
    res.redirect('/admin/events');
  } catch (err) {
    res.status(500).render('error', { message: err.message, error: err });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findOneAndDelete({ _id: req.params.id, createdBy: req.session.user.id });
    if (!event) return res.status(404).render('404');
    await Registration.deleteMany({ event: event._id });
    req.session.success = 'Event deleted.';
    res.redirect('/admin/events');
  } catch (err) {
    res.status(500).render('error', { message: err.message, error: err });
  }
};

export const participants = async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, createdBy: req.session.user.id });
    if (!event) return res.status(404).render('404');
    const regs = await Registration.find({ event: event._id }).populate('user');
    res.render('admin/participants', { event, regs });
  } catch (err) {
    res.status(500).render('error', { message: err.message, error: err });
  }
};

export const checkin = async (req, res) => {
  try {
    const reg = await Registration.findById(req.params.regId).populate('event');
    if (!reg) return res.status(404).render('404');
    reg.checkedIn = true;
    await reg.save();
    req.session.success = 'Participant checked in.';
    res.redirect(`/admin/events/${reg.event._id}/participants`);
  } catch (err) {
    res.status(500).render('error', { message: err.message, error: err });
  }
};

export const reports = async (req, res) => {
  try {
    const [registrations, revenueAgg, feedbackAgg] = await Promise.all([
      Registration.aggregate([
        { $lookup: { from: 'events', localField: 'event', foreignField: '_id', as: 'event' } },
        { $unwind: '$event' },
        { $group: { _id: '$event._id', title: { $first: '$event.title' }, registrations: { $sum: 1 } } }
      ]),
      Registration.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: null, revenue: { $sum: '$amountPaid' } } }
      ]),
      Feedback.aggregate([
        { $group: { _id: '$event', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
      ])
    ]);

    const revenue = revenueAgg[0]?.revenue || 0;
    res.render('admin/reports', { registrations, revenue, feedbackAgg });
  } catch (err) {
    res.status(500).render('error', { message: err.message, error: err });
  }
};



