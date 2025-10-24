import { Router } from 'express';
import { showSignup, showLogin, signup, login, logout, validateSignup, validateLogin } from '../controllers/authController.js';

const router = Router();

router.get('/signup', showSignup);
router.post('/signup', validateSignup, signup);
router.get('/login', showLogin);
router.post('/login', validateLogin, login);
router.post('/logout', logout);

export default router;



