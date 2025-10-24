import { Router } from 'express';
import { ensureAuthenticated, ensureRole } from '../middleware/auth.js';
import {
  dashboard,
  listEvents,
  showCreate,
  validateEvent,
  createEvent,
  showEdit,
  updateEvent,
  deleteEvent,
  participants,
  checkin,
  reports
} from '../controllers/adminController.js';

const router = Router();

router.use(ensureAuthenticated, ensureRole('admin'));

router.get('/', dashboard);
router.get('/events', listEvents);
router.get('/events/create', showCreate);
router.post('/events', validateEvent, createEvent);
router.get('/events/:id/edit', showEdit);
router.put('/events/:id', validateEvent, updateEvent);
router.delete('/events/:id', deleteEvent);
router.get('/events/:id/participants', participants);
router.post('/registrations/:regId/checkin', checkin);
router.get('/reports', reports);

export default router;



