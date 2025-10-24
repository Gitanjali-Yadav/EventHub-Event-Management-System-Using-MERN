import { Router } from 'express';
import { ensureAuthenticated } from '../middleware/auth.js';
import {
  home,
  listEvents,
  eventDetails,
  validateRegistration,
  registerForEvent,
  myRegistrations,
  showFeedbackForm,
  validateFeedback,
  submitFeedback
} from '../controllers/userController.js';

const router = Router();

router.get('/', home);
router.get('/events/:id', eventDetails);
router.get('/events', listEvents);
router.post('/events/:id/register', ensureAuthenticated, validateRegistration, registerForEvent);
router.get('/my/registrations', ensureAuthenticated, myRegistrations);
router.get('/events/:id/feedback', ensureAuthenticated, showFeedbackForm);
router.post('/events/:id/feedback', ensureAuthenticated, validateFeedback, submitFeedback);

export default router;



